// POST /api/stripe-webhook — Stripe tells us a Checkout Session was paid; we record the order.
// Stripe Dashboard → Developers → Webhooks → endpoint https://<your-domain>/api/stripe-webhook
// Events: checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed
import { orderStore, stripe, webhookSecret } from '../server/runtime.js'
import { handleWebhook } from '../server/stripe-checkout.js'

export function GET(): Response {
  return new Response('Method not allowed.', { status: 405, headers: { allow: 'POST', 'cache-control': 'no-store' } })
}

export async function POST(request: Request): Promise<Response> {
  const signature = request.headers.get('stripe-signature')
  if (!signature) return new Response('Missing Stripe-Signature header', { status: 400 })
  try {
    // The signature is computed over the exact raw body, so read it as text before anything parses it.
    const raw = await request.text()
    const result = await handleWebhook(stripe(), webhookSecret(), raw, signature, orderStore)
    return new Response(result.message, { status: result.status })
  } catch (e) {
    // 500 makes Stripe retry the delivery, so a paid order is never silently lost.
    console.error('Webhook processing failed', e instanceof Error ? e.name : 'Unknown error')
    return new Response('Webhook processing failed', { status: 500 })
  }
}
