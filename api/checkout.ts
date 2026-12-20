// POST /api/checkout — creates a Stripe Checkout Session for the bag and returns its payment page URL.
import { allowedOrigins, customerFromToken, errorResponse, json, stripe } from '../server/runtime.js'
import { checkOrigin, createCheckoutSession } from '../server/stripe-checkout.js'

export async function POST(request: Request): Promise<Response> {
  const origin = checkOrigin(request.headers.get('origin') ?? undefined, allowedOrigins(request))
  if (!origin) return json(403, { error: 'Checkout is not available from this site address.' })
  try {
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return json(400, { error: 'Invalid checkout request.' })
    }
    const customer = await customerFromToken(request)
    const result = await createCheckoutSession(stripe(), body, { origin, uid: customer?.uid, email: customer?.email })
    console.log('Checkout session created', { sessionId: result.sessionId, total: result.expectedTotal })
    return json(200, { url: result.url })
  } catch (e) {
    return errorResponse(e, 'checkout')
  }
}
