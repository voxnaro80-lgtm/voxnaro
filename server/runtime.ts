// Shared plumbing for the /api functions (Vercel Functions, Node.js runtime, Web Request/Response).
import Stripe from 'stripe'
import { CheckoutInputError, type OrderRecord, type OrderStore } from './stripe-checkout.js'

export class ConfigError extends Error {}

function required(name: string): string {
  const v = process.env[name]?.trim()
  if (!v) throw new ConfigError(`${name} is not set`)
  return v
}

let stripeClient: Stripe | null = null
export const stripe = () => (stripeClient ??= new Stripe(required('STRIPE_SECRET_KEY'), { maxNetworkRetries: 2, timeout: 20_000 }))
export const webhookSecret = () => required('STRIPE_WEBHOOK_SECRET')

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

/**
 * The site's own origin is always allowed (the API is served from the same domain as the site),
 * plus local development and anything listed in SITE_ORIGINS (comma separated).
 */
export function allowedOrigins(request: Request): string[] {
  const self = new URL(request.url).origin
  const extra = (process.env.SITE_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  return [self, 'http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173', ...extra]
}

/** Maps errors to safe customer-facing responses; details go to the function logs only. */
export function errorResponse(e: unknown, what: string): Response {
  if (e instanceof CheckoutInputError) return json(400, { error: e.message })
  if (e instanceof ConfigError) {
    console.error(`${what}: server misconfigured: ${e.message}`)
    return json(503, { error: 'Checkout is temporarily unavailable. Please try again later.' })
  }
  if (e instanceof Stripe.errors.StripeError) {
    console.error(`${what}: Stripe error`, { type: e.type, code: e.code, message: e.message, requestId: e.requestId })
    return json(502, { error: 'The payment service could not be reached. Please try again in a moment.' })
  }
  console.error(`${what}: unexpected error`, e)
  return json(500, { error: 'Something went wrong. Please try again.' })
}

// ------------------------------------------------------------------ Firebase Admin (optional)
// FIREBASE_SERVICE_ACCOUNT holds the JSON of a service-account key (Firebase console → Project settings →
// Service accounts → Generate new private key). It is needed only to save orders to Firestore; payments work without it.

type AdminApp = import('firebase-admin/app').App
let adminApp: Promise<AdminApp> | null = null

function admin(): Promise<AdminApp> {
  return (adminApp ??= (async () => {
    const { initializeApp, getApps, cert } = await import('firebase-admin/app')
    if (getApps().length) return getApps()[0]
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim()
    const projectId = process.env.VITE_FIREBASE_PROJECT_ID || 'voxnara-ecac7'
    return raw ? initializeApp({ credential: cert(JSON.parse(raw)), projectId }) : initializeApp({ projectId })
  })())
}

/** Signed-in customer from a Firebase ID token, or null. Verification needs no service account. */
export async function customerFromToken(request: Request): Promise<{ uid: string; email?: string } | null> {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return null
  try {
    const { getAuth } = await import('firebase-admin/auth')
    const t = await getAuth(await admin()).verifyIdToken(token)
    return { uid: t.uid, email: t.email && t.email_verified !== false ? t.email : undefined }
  } catch (e) {
    console.warn('Ignoring invalid ID token', (e as Error).message)
    return null
  }
}

export const firestoreConfigured = () => Boolean(process.env.FIREBASE_SERVICE_ACCOUNT?.trim())

export const orderStore: OrderStore = {
  async save(order: OrderRecord) {
    if (!firestoreConfigured()) {
      // Stripe still has the full order; this only skips the Firestore copy.
      console.log('Order (not saved to Firestore: FIREBASE_SERVICE_ACCOUNT not set)', JSON.stringify(order))
      return
    }
    const { getFirestore, FieldValue } = await import('firebase-admin/firestore')
    await getFirestore(await admin())
      .collection('orders')
      .doc(order.sessionId)
      .set({ ...order, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
  },
}
