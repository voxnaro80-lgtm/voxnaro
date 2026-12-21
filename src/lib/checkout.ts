import type { ShippingId } from '../../server/catalog'
import type { ShippingAddress } from '../../server/address'
import type { CartItem } from './cart'
import { currentIdToken } from './auth'
import { storefrontFetch } from './storefront-fetch'

// Talks to the payment API in /api (Vercel Functions in production, the Vite dev server locally).

export type OrderSummary = {
  reference: string
  status: 'open' | 'complete' | 'expired' | null
  paymentStatus: 'paid' | 'unpaid' | 'no_payment_required'
  currency: string | null
  amountSubtotal: number | null
  amountDiscount: number
  amountShipping: number
  amountTotal: number | null
  shippingMethod: string | null
  shippingAddress: { name: string | null; line1: string | null; line2: string | null; city: string | null; state: string | null; postal_code: string | null; country: string | null } | null
  items: { productId: string | null; variant: string | null; name: string; qty: number; amount: number }[]
}

const UNAVAILABLE = 'Checkout is temporarily unavailable. Please try again in a moment.'
const ATTEMPT_KEY = 'voxnaro.checkout-attempt'
// Matches HOLD_SECONDS on the server: unpaid pieces go back on sale after 5 minutes.
const HOLD_MS = 5 * 60_000
const SNAPSHOT_PREFIX = 'voxnaro.checkout-bag.'

async function call<T>(path: string, init: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await storefrontFetch(path, init)
  } catch {
    throw new Error('Could not connect. Check your internet connection and try again.')
  }
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null
  if (!res.ok || !body) {
    if (res.status === 409 && path === '/api/checkout') sessionStorage.removeItem(ATTEMPT_KEY)
    throw new Error(body?.error ?? UNAVAILABLE)
  }
  return body
}

/** Creates a Stripe Checkout Session for the bag and sends the browser to Stripe's payment page. */
export async function startCheckout(uid: string, items: CartItem[], shipping: ShippingId, address: ShippingAddress): Promise<void> {
  const token = await currentIdToken()
  if (!token) throw new Error('Sign in to continue to checkout.')
  const body = JSON.stringify({ items: items.map(({ productId, variant, qty }) => ({ productId, variant, qty })), shipping, address })
  const saved = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) ?? 'null') as { id: string; uid: string; body: string; until: number } | null
  const attempt = saved?.uid === uid && saved.body === body && saved.until > Date.now()
    ? saved
    : { id: crypto.randomUUID(), uid, body, until: Date.now() + HOLD_MS }
  sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt))
  const { url, sessionId } = await call<{ url: string; sessionId: string }>('/api/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, 'idempotency-key': attempt.id },
    body,
  })
  sessionStorage.setItem(SNAPSHOT_PREFIX + sessionId, JSON.stringify({ uid, lines: cartSnapshot(items) }))
  window.location.assign(url)
}

type SavedAttempt = { id: string; uid: string; body: string; until: number }
const savedAttempt = () => {
  try {
    return JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) ?? 'null') as SavedAttempt | null
  } catch {
    return null
  }
}
const lines = (items: { productId: string; variant: string; qty: number }[]) =>
  items.map(({ productId, variant, qty }) => `${productId}:${variant}:${qty}`).sort().join('|')

/** True when this customer has stock held for a checkout and the bag no longer matches it. */
export function heldBagChanged(uid: string, items: CartItem[]) {
  const saved = savedAttempt()
  if (!saved || saved.uid !== uid) return false
  try {
    return lines(JSON.parse(saved.body).items) !== lines(items)
  } catch {
    return true
  }
}

/** Gives back the pieces held for this customer's last checkout (bag changed or payment page left). */
export async function releaseHeldStock(uid: string) {
  const saved = savedAttempt()
  if (!saved || saved.uid !== uid) return
  sessionStorage.removeItem(ATTEMPT_KEY)
  if (saved.until < Date.now()) return // the server has already put them back
  const token = await currentIdToken()
  if (!token) return
  try {
    await storefrontFetch('/api/checkout-release', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'idempotency-key': saved.id },
    })
  } catch {
    // Offline: the server releases the hold by itself after 5 minutes.
  }
}

const cartSnapshot = (items: CartItem[]) => items.map(({ id, qty }) => `${id}:${qty}`).sort().join('\n')

export function consumeCheckoutBag(sessionId: string, uid: string, items: CartItem[]) {
  const key = SNAPSHOT_PREFIX + sessionId
  const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null') as { uid: string; lines: string } | null
  if (saved?.uid !== uid) return false
  sessionStorage.removeItem(key)
  if (cartSnapshot(items) !== saved.lines) return false
  sessionStorage.removeItem(ATTEMPT_KEY)
  return true
}

export async function fetchOrder(sessionId: string): Promise<OrderSummary> {
  const token = await currentIdToken()
  if (!token) throw new Error('Sign in to view your order.')
  return call<OrderSummary>(`/api/order?session_id=${encodeURIComponent(sessionId)}`, {
    method: 'GET', headers: { authorization: `Bearer ${token}` },
  })
}

export type OrderHistoryItem = {
  sessionId: string
  reference: string
  status: 'paid' | 'awaiting_payment' | 'payment_failed' | 'expired'
  createdAt: string
  amountRefunded: number
}

export async function fetchOrderHistory(signal: AbortSignal) {
  const token = await currentIdToken()
  if (!token) throw new Error('Sign in to view your orders.')
  const result = await call<{ orders: OrderHistoryItem[] }>('/api/order', {
    headers: { authorization: `Bearer ${token}` }, signal,
  })
  return result.orders
}
