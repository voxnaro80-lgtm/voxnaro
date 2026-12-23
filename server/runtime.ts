// Shared plumbing for the /api functions (Vercel Functions, Node.js runtime, Web Request/Response).
import Stripe from 'stripe'
import { createHash } from 'node:crypto'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { availableUnits, inventoryId, MAX_QTY_PER_LINE, productVariants, type Catalog, type PricedCart } from './catalog.js'
import { CheckoutInputError, type OrderRecord, type OrderStore } from './stripe-checkout.js'
import type { ShippingAddress } from './address.js'

export class ConfigError extends Error {}
class CheckoutLimitError extends Error {}
export class CheckoutEndedError extends Error {}

function required(name: string): string {
  const v = process.env[name]?.trim()
  if (!v) throw new ConfigError(`${name} is not set`)
  return v
}

let stripeClient: Stripe | null = null
export function stripe() {
  if (stripeClient) return stripeClient
  const key = required('STRIPE_SECRET_KEY')
  if (process.env.VERCEL_ENV !== 'production' && /^(sk|rk)_live_/.test(key)) {
    throw new ConfigError('Live Stripe credentials are only supported in Vercel Production')
  }
  stripeClient = new Stripe(key, { maxNetworkRetries: 1, timeout: 8_000 })
  return stripeClient
}
export const webhookSecret = () => required('STRIPE_WEBHOOK_SECRET')

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

/** Production accepts configured HTTPS storefronts. Preview accepts its own deployment origin. */
export function allowedOrigins(request: Request): string[] {
  const extra = (process.env.SITE_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  if (process.env.VERCEL_ENV === 'production') return extra.filter((origin) => origin.startsWith('https://'))
  const deployment = process.env.VERCEL_URL
  return [...extra, ...(deployment ? [`https://${deployment}`] : [new URL(request.url).origin])]
}

/** Maps errors to safe customer-facing responses; details go to the function logs only. */
export function errorResponse(e: unknown, what: string): Response {
  if (e instanceof CheckoutInputError) return json(400, { error: e.message })
  if (e instanceof CheckoutLimitError) return json(429, { error: 'Too many checkout attempts. Wait a few minutes and try again.' })
  if (e instanceof CheckoutEndedError) return json(409, { error: 'This checkout has ended. Continue from your bag to start a new one.' })
  if (e instanceof ConfigError) {
    console.error(`${what}: server misconfigured: ${e.message}`)
    return json(503, { error: 'Checkout is temporarily unavailable. Please try again later.' })
  }
  if (e instanceof Stripe.errors.StripeError) {
    console.error(`${what}: Stripe error`, { type: e.type, code: e.code, requestId: e.requestId })
    return json(502, { error: 'The payment service could not be reached. Please try again in a moment.' })
  }
  console.error(`${what}: unexpected error`, e instanceof Error ? e.name : 'Unknown error')
  return json(500, { error: 'Something went wrong. Please try again.' })
}

function admin() {
  const existing = getApps()[0]
  if (existing) return existing
  const projectId = required('VITE_FIREBASE_PROJECT_ID')
  if (process.env.VERCEL && (process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST)) {
    throw new ConfigError('Firebase emulator variables cannot be used on Vercel')
  }
  if (!process.env.VERCEL && process.env.FIREBASE_AUTH_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId })
  }
  const raw = required('FIREBASE_SERVICE_ACCOUNT')
  try {
    const account = JSON.parse(raw)
    if (account.project_id !== projectId) throw new Error('Firebase project mismatch')
    return initializeApp({ credential: cert(account), projectId })
  } catch {
    throw new ConfigError('FIREBASE_SERVICE_ACCOUNT is invalid or belongs to a different Firebase project')
  }
}

/** The Firestore database (Admin SDK; bypasses the security rules, which deny all browser access). */
export const firestore = () => getFirestore(admin())
export const firebaseAuth = () => getAuth(admin())

export async function customerFromToken(request: Request): Promise<{ uid: string; email?: string } | null> {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return null
  const auth = getAuth(admin())
  try {
    const t = await auth.verifyIdToken(token, true)
    return { uid: t.uid, email: t.email_verified ? t.email : undefined }
  } catch (e) {
    const code = (e as { code?: string }).code
    if (code && ['auth/argument-error', 'auth/invalid-argument', 'auth/invalid-id-token', 'auth/id-token-expired',
      'auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found'].includes(code)) return null
    throw e
  }
}

/** Units on sale for every size of every product in the catalog (one batched read). */
export async function storefrontInventory(catalog: Catalog): Promise<Record<string, number>> {
  const db = getFirestore(admin())
  const inventory = db.collection('inventory')
  const refs = Object.keys(catalog).flatMap((id) => productVariants(id, catalog).map((variant) => inventory.doc(inventoryId(id, variant))))
  if (refs.length === 0) return {}
  const stock = await db.getAll(...refs, { fieldMask: ['available'] })
  return Object.fromEntries(stock.flatMap((doc) => {
    const qty = Math.min(MAX_QTY_PER_LINE, availableUnits(doc.get('available')))
    return qty > 0 ? [[doc.id, qty]] : []
  }))
}

export async function reserveCheckout(uid: string, attempt: string, origin: string, priced: PricedCart, address: ShippingAddress) {
  const db = getFirestore(admin())
  const reservationId = reservationIdFor(uid, attempt)
  const reservation = db.collection('checkoutReservations').doc(reservationId)
  const now = Math.floor(Date.now() / 1000)
  const limit = db.collection('checkoutLimits').doc(uid)
  const bucket = Math.floor(now / 600)
  const fingerprint = createHash('sha256').update(JSON.stringify([origin, priced, address])).digest('hex')
  const items = priced.lines.map((line) => ({ id: inventoryId(line.productId, line.variant), qty: line.qty }))
  return db.runTransaction(async (transaction) => {
    const previous = (await transaction.get(reservation)).data()
    if (previous) {
      if (previous.fingerprint !== fingerprint || previous.released || previous.expiresAt <= now || Number(previous.holdUntil ?? Infinity) <= now) {
        throw new CheckoutEndedError()
      }
      return { reservationId, expiresAt: Number(previous.expiresAt), sessionId: previous.sessionId as string | undefined }
    }
    const usage = (await transaction.get(limit)).data()
    const count = usage?.bucket === bucket ? Number(usage.count) : 0
    if (count >= 5) throw new CheckoutLimitError()
    const stock = await transaction.getAll(...items.map(({ id }) => db.collection('inventory').doc(id)))
    for (const [index, item] of items.entries()) {
      if (availableUnits(stock[index].get('available')) < item.qty) {
        const line = priced.lines[index]
        throw new CheckoutInputError(`${line.name} (${line.variant}) does not have enough stock for this order.`)
      }
    }
    // Stripe keeps a payment page open for at least 30 minutes, but the stock is only held for
    // HOLD_SECONDS: after that releaseExpiredHolds() closes the page and puts the pieces back.
    const expiresAt = now + 31 * 60
    const holdUntil = now + HOLD_SECONDS
    transaction.set(limit, { bucket, count: count + 1 })
    transaction.create(reservation, { uid, items, fingerprint, expiresAt, holdUntil, createdAt: now, released: false, address })
    for (const [index, item] of items.entries()) {
      transaction.update(stock[index].ref, { available: FieldValue.increment(-item.qty) })
    }
    return { reservationId, expiresAt, sessionId: undefined }
  })
}

/** How long pieces stay held for a customer who went to the payment page but has not paid. */
export const HOLD_SECONDS = 5 * 60

/** Puts a reservation's pieces back into stock, once. Returns false if it was already released. */
async function returnStock(reservationId: string) {
  const db = getFirestore(admin())
  const ref = db.collection('checkoutReservations').doc(reservationId)
  return db.runTransaction(async (transaction) => {
    const data = (await transaction.get(ref)).data()
    if (!data || data.released) return false
    for (const item of data.items as { id: string; qty: number }[]) {
      transaction.update(db.collection('inventory').doc(item.id), { available: FieldValue.increment(item.qty) })
    }
    transaction.update(ref, { released: true, holdUntil: FieldValue.delete() })
    return true
  })
}

export type ReleaseResult = 'released' | 'paid' | 'pending' | 'missing'

/**
 * Ends a hold: closes its Stripe payment page so it can no longer be paid, then returns the stock.
 * A page that was already paid is left alone (the order keeps its pieces).
 */
export async function releaseReservation(reservationId: string, uid?: string, provider?: Stripe): Promise<ReleaseResult> {
  const db = getFirestore(admin())
  const ref = db.collection('checkoutReservations').doc(reservationId)
  const data = (await ref.get()).data()
  if (!data || (uid !== undefined && data.uid !== uid)) return 'missing'
  if (data.released) return 'released'
  const sessionId = data.sessionId as string | undefined
  if (!sessionId) {
    // The payment page is still being created; releasing now could sell the same pieces twice.
    if (Math.floor(Date.now() / 1000) - Number(data.createdAt ?? 0) < 120) return 'pending'
  } else {
    const payments = provider ?? stripe()
    let session = await payments.checkout.sessions.retrieve(sessionId)
    if (session.status === 'open') {
      try {
        session = await payments.checkout.sessions.expire(sessionId)
      } catch {
        session = await payments.checkout.sessions.retrieve(sessionId)
      }
    }
    if (session.status !== 'expired') {
      // Paid (or being paid): keep the stock with the order and stop checking this hold.
      await ref.update({ holdUntil: FieldValue.delete() })
      return 'paid'
    }
  }
  await returnStock(reservationId)
  return 'released'
}

/** Releases holds older than HOLD_SECONDS. Runs whenever the shop reads its stock. */
export async function releaseExpiredHolds(limit = 10, provider?: Stripe) {
  const db = getFirestore(admin())
  const now = Math.floor(Date.now() / 1000)
  const stale = await db.collection('checkoutReservations').where('holdUntil', '<=', now).orderBy('holdUntil').limit(limit).get()
  for (const doc of stale.docs) {
    try {
      await releaseReservation(doc.id, undefined, provider)
    } catch (e) {
      console.error('Releasing an expired hold failed', e instanceof Error ? e.name : 'Unknown error')
    }
  }
}

/** The reservation id for a customer's checkout attempt (the same one /api/checkout uses). */
export const reservationIdFor = (uid: string, attempt: string) => createHash('sha256').update(JSON.stringify([uid, attempt])).digest('hex')

export async function attachCheckoutSession(reservationId: string, sessionId: string) {
  const db = getFirestore(admin())
  await db.collection('checkoutReservations').doc(reservationId).update({ sessionId })
}

export async function listCustomerOrders(uid: string) {
  const orders = await getFirestore(admin()).collection('orders')
    .where('firebaseUid', '==', uid).orderBy('createdAt', 'desc').limit(25).get()
  return orders.docs.map((doc) => {
    const order = doc.data() as OrderRecord & { paymentReview?: { amountRefunded: number; disputeStatus: string | null } }
    return {
      sessionId: doc.id,
      reference: doc.id.slice(-10).toUpperCase(),
      status: order.status,
      createdAt: order.createdAt,
      amountRefunded: order.paymentReview?.amountRefunded ?? 0,
    }
  })
}

export const orderStore: OrderStore = {
  async savePaymentReview(sessionId, review) {
    const db = getFirestore(admin())
    const ref = db.collection('orders').doc(sessionId)
    await db.runTransaction(async (transaction) => {
      const prior = (await transaction.get(ref)).get('paymentReview')
      if (prior?.eventCreated > review.eventCreated) return
      transaction.set(ref, { paymentReview: review }, { merge: true })
    })
  },
  async save(order: OrderRecord) {
    const db = getFirestore(admin())
    const ref = db.collection('orders').doc(order.sessionId)
    await db.runTransaction(async (transaction) => {
      const previous = (await transaction.get(ref)).data()
      if (previous?.status === 'paid' && order.status !== 'paid') return
      if (previous?.status === 'payment_failed' && order.status === 'awaiting_payment') return
      if ((order.status === 'expired' || order.status === 'payment_failed') && order.reservationId) {
        const reservation = db.collection('checkoutReservations').doc(order.reservationId)
        const data = (await transaction.get(reservation)).data()
        if (data && !data.released) {
          for (const item of data.items as { id: string; qty: number }[]) {
            transaction.update(db.collection('inventory').doc(item.id), { available: FieldValue.increment(item.qty) })
          }
          transaction.update(reservation, { released: true, holdUntil: FieldValue.delete() })
        }
      }
      if (order.status === 'paid' && order.reservationId) {
        const reservation = db.collection('checkoutReservations').doc(order.reservationId)
        if ((await transaction.get(reservation)).exists) transaction.update(reservation, { holdUntil: FieldValue.delete() })
      }
      transaction.set(ref, { ...order, dispatchNotes: FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() }, { merge: true })
    })
  },
}
