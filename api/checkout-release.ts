// POST /api/checkout-release — the customer changed their bag or left the payment page:
// close that payment page and put the held pieces back on sale straight away.
import { customerFromToken, errorResponse, json, releaseReservation, reservationIdFor } from '../server/runtime.js'
import { storefrontDenial } from '../server/storefront-request.js'

export function GET(): Response {
  return new Response('Method not allowed.', { status: 405, headers: { allow: 'POST', 'cache-control': 'no-store' } })
}

export async function POST(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  try {
    const customer = await customerFromToken(request)
    if (!customer) return json(401, { error: 'Sign in to continue.' })
    const attempt = request.headers.get('idempotency-key')
    if (!attempt || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(attempt)) return json(400, { error: 'Invalid request.' })
    const result = await releaseReservation(reservationIdFor(customer.uid, attempt), customer.uid)
    return json(200, { result })
  } catch (e) {
    return errorResponse(e, 'checkout-release')
  }
}
