// GET /api/order?session_id=cs_... — order summary for the confirmation page (no address or card data).
import Stripe from 'stripe'
import { customerFromToken, errorResponse, json, listCustomerOrders, stripe } from '../server/runtime.js'
import { getOrderSummary } from '../server/stripe-checkout.js'
import { storefrontDenial } from '../server/storefront-request.js'

export async function GET(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  try {
    const customer = await customerFromToken(request)
    if (!customer) return json(401, { error: 'Sign in to view your order.' })
    const sessionId = new URL(request.url).searchParams.get('session_id')
    if (sessionId === null) return json(200, { orders: await listCustomerOrders(customer.uid) })
    const order = await getOrderSummary(stripe(), sessionId, customer.uid)
    return order ? json(200, order) : json(404, { error: 'Order not found.' })
  } catch (e) {
    if (e instanceof Stripe.errors.StripeInvalidRequestError) return json(404, { error: 'Order not found.' })
    return errorResponse(e, 'order')
  }
}
