// POST /api/stripe-webhook — Stripe tells us a Checkout Session was paid; we record the order.
// Stripe Dashboard → Developers → Webhooks → endpoint https://<your-domain>/api/stripe-webhook
// Events: checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed
import { orderStore, stripe, webhookSecret } from '../server/runtime.js'
import { handleWebhook } from '../server/stripe-checkout.js'

export async function POST(request: Request): Promise<Response> {
  try {
    // The signature is computed over the exact raw body, so read it as text before anything parses it.
    const raw = await request.text()
    const result = await handleWebhook(stripe(), webhookSecret(), raw, request.headers.get('stripe-signature') ?? undefined, orderStore)
    if (result.status === 200) console.log(result.message)
    else console.warn('Webhook rejected:', result.message)
    return new Response(result.message, { status: result.status })
  } catch (e) {
    // 500 makes Stripe retry the delivery, so a paid order is never silently lost.
    console.error('Webhook processing failed', e)
    return new Response('Webhook processing failed', { status: 500 })
  }
}
