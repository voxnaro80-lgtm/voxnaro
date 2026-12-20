import type { ShippingId } from '../../server/catalog'
import type { CartItem } from './cart'
import { currentIdToken } from './auth'

// Talks to the payment API in /api (Vercel Functions in production, the Vite dev server locally).

export type OrderSummary = {
  reference: string
  status: 'open' | 'complete' | 'expired' | null
  paymentStatus: 'paid' | 'unpaid' | 'no_payment_required'
  email: string | null
  currency: string | null
  amountSubtotal: number | null
  amountDiscount: number
  amountShipping: number
  amountTotal: number | null
  shippingMethod: string | null
  items: { name: string; qty: number; amount: number }[]
}

const UNAVAILABLE = 'Checkout is temporarily unavailable. Please try again in a moment.'

async function call<T>(path: string, init: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, init)
  } catch {
    throw new Error('Could not connect. Check your internet connection and try again.')
  }
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null
  if (!res.ok || !body) {
    console.error(`[checkout] ${path} failed`, res.status, body)
    throw new Error(body?.error ?? UNAVAILABLE)
  }
  return body
}

/** Creates a Stripe Checkout Session for the bag and sends the browser to Stripe's payment page. */
export async function startCheckout(items: CartItem[], shipping: ShippingId, notes: string): Promise<void> {
  // Link the order to the signed-in account when possible; never hold up checkout for it.
  const token = await Promise.race([
    currentIdToken().catch(() => undefined),
    new Promise<undefined>((r) => window.setTimeout(() => r(undefined), 3000)),
  ])
  const { url } = await call<{ url: string }>('/api/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({
      items: items.map((i) => ({ productId: i.productId, variant: i.variant, qty: i.qty, image: i.image })),
      shipping,
      notes,
    }),
  })
  window.location.assign(url)
}

export async function fetchOrder(sessionId: string): Promise<OrderSummary> {
  return call<OrderSummary>(`/api/order?session_id=${encodeURIComponent(sessionId)}`, { method: 'GET' })
}
