// GET /api/order?session_id=cs_... — order summary for the confirmation page (no address or card data).
import Stripe from 'stripe'
import { errorResponse, json, stripe } from '../server/runtime.js'
import { getOrderSummary } from '../server/stripe-checkout.js'

export async function GET(request: Request): Promise<Response> {
  try {
    const sessionId = new URL(request.url).searchParams.get('session_id')
    return json(200, await getOrderSummary(stripe(), sessionId))
  } catch (e) {
    if (e instanceof Stripe.errors.StripeInvalidRequestError) return json(404, { error: 'Order not found.' })
    return errorResponse(e, 'order')
  }
}
