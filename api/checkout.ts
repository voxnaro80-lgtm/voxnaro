// POST /api/checkout — creates a Stripe Checkout Session for the bag and returns its payment page URL.
import { allowedOrigins, attachCheckoutSession, CheckoutEndedError, customerFromToken, errorResponse, firestore, json, stripe, reserveCheckout, webhookSecret } from '../server/runtime.js'
import { loadProducts, toCatalog } from '../server/products.js'
import { checkOrigin, createCheckoutSession, prepareCheckout } from '../server/stripe-checkout.js'
import { storefrontDenial } from '../server/storefront-request.js'

export function GET(): Response {
  return new Response('Method not allowed.', { status: 405, headers: { allow: 'POST', 'cache-control': 'no-store' } })
}

export async function POST(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  const origin = checkOrigin(request.headers.get('origin') ?? undefined, allowedOrigins(request))
  if (!origin) return json(403, { error: 'Checkout is not available from this site address.' })
  try {
    const customer = await customerFromToken(request)
    if (!customer) return json(401, { error: 'Sign in to continue to checkout.' })
    if (!customer.email) return json(403, { error: 'Verify your account email before checking out.' })
    const attempt = request.headers.get('idempotency-key')
    if (!attempt || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(attempt)) {
      return json(400, { error: 'Please restart checkout from your bag.' })
    }
    let body: unknown
    try {
      const raw = await request.text()
      if (raw.length > 16_384) return json(413, { error: 'Checkout request is too large.' })
      body = JSON.parse(raw)
    } catch {
      return json(400, { error: 'Invalid checkout request.' })
    }
    // Prices come from the products as they are in the database right now, never from the browser.
    const prepared = prepareCheckout(body, toCatalog(await loadProducts(firestore())))
    const payments = stripe()
    webhookSecret()
    const reservation = await reserveCheckout(customer.uid, attempt, origin, prepared.priced, prepared.address)
    if (reservation.sessionId) {
      const session = await payments.checkout.sessions.retrieve(reservation.sessionId)
      if (session.status === 'complete') {
        return json(200, { url: `${origin}/checkout/success?session_id=${encodeURIComponent(session.id)}`, sessionId: session.id })
      }
      if (session.status !== 'open' || !session.url) throw new CheckoutEndedError()
      return json(200, { url: session.url, sessionId: session.id })
    }
    const result = await createCheckoutSession(payments, prepared, { origin, ...customer, ...reservation })
    await attachCheckoutSession(reservation.reservationId, result.sessionId)
    return json(200, { url: result.url, sessionId: result.sessionId })
  } catch (e) {
    return errorResponse(e, 'checkout')
  }
}
