import type Stripe from 'stripe'
import { CURRENCY, CartError, SHIPPING, isShippingId, priceCart, type CartLineInput, type PricedCart, type ShippingId } from './catalog.js'

// Countries a parcel can be shipped to. Stripe needs an explicit list; edit to match your couriers.
export const SHIP_TO_COUNTRIES: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[] = [
  'US', 'CA', 'MX', 'GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'LU', 'ES', 'PT', 'IT', 'AT', 'CH', 'DK', 'SE', 'NO', 'FI',
  'PL', 'CZ', 'GR', 'AU', 'NZ', 'JP', 'KR', 'SG', 'HK', 'TW', 'AE', 'SA', 'IN', 'IL', 'ZA', 'BR',
]

export class CheckoutInputError extends Error {}

export type CheckoutItemInput = CartLineInput & { image?: string }

export type CreateCheckoutInput = {
  items: CheckoutItemInput[]
  shipping: ShippingId
  notes?: string
}

// Product photos shown on the Stripe payment page: only the site's own /assets files.
const ASSET_PATH = /^\/assets\/[A-Za-z0-9_./-]{1,120}\.(jpg|jpeg|png|webp)$/

export type CreateCheckoutContext = {
  /** Site origin the customer returns to, already checked against the allow-list. */
  origin: string
  uid?: string
  email?: string
}

/** Validates the untrusted request body from the browser. */
export function parseCheckoutInput(data: unknown): CreateCheckoutInput {
  if (!data || typeof data !== 'object') throw new CheckoutInputError('Invalid checkout request.')
  const d = data as Record<string, unknown>
  if (!Array.isArray(d.items)) throw new CheckoutInputError('Invalid checkout request.')
  if (!isShippingId(d.shipping)) throw new CheckoutInputError('Please choose a delivery method.')
  const items = d.items.map((i) => {
    const o = (i ?? {}) as Record<string, unknown>
    const image = typeof o.image === 'string' && ASSET_PATH.test(o.image) && !o.image.includes('..') ? o.image : undefined
    return { productId: String(o.productId ?? ''), variant: typeof o.variant === 'string' ? o.variant : '', qty: Number(o.qty), image }
  })
  const notes = typeof d.notes === 'string' ? d.notes.trim().slice(0, 280) : ''
  return { items, shipping: d.shipping, notes }
}

/** Allows only exact origins from the list; returns the normalised origin or null. */
export function checkOrigin(origin: string | undefined, allowed: readonly string[]): string | null {
  if (!origin) return null
  const o = origin.replace(/\/+$/, '')
  return allowed.some((a) => a.replace(/\/+$/, '') === o) ? o : null
}

/** Builds the Checkout Session parameters. Every amount comes from the server-side catalog. */
export function buildSessionParams(
  priced: PricedCart,
  input: CreateCheckoutInput,
  ctx: CreateCheckoutContext,
  couponId: string | null,
): Stripe.Checkout.SessionCreateParams {
  const https = ctx.origin.startsWith('https://')
  const ship = SHIPPING[priced.shipping.id]
  const metadata: Record<string, string> = {
    shipping_method: priced.shipping.id,
    ...(input.notes ? { dispatch_notes: input.notes } : {}),
    ...(ctx.uid ? { firebase_uid: ctx.uid } : {}),
  }
  return {
    mode: 'payment',
    line_items: priced.lines.map((l, idx) => ({
      quantity: l.qty,
      price_data: {
        currency: CURRENCY,
        unit_amount: l.unitAmount,
        product_data: {
          name: l.name,
          ...(l.variant ? { description: l.variant } : {}),
          ...(https && input.items[idx]?.image ? { images: [`${ctx.origin}${input.items[idx].image}`] } : {}),
          metadata: { product_id: l.productId, variant: l.variant },
        },
      },
    })),
    shipping_options: [
      {
        shipping_rate_data: {
          type: 'fixed_amount',
          display_name: ship.label,
          fixed_amount: { amount: priced.shipping.amount, currency: CURRENCY },
        },
      },
    ],
    ...(ship.collectAddress ? { shipping_address_collection: { allowed_countries: SHIP_TO_COUNTRIES } } : {}),
    phone_number_collection: { enabled: true },
    billing_address_collection: 'auto',
    // Stripe cannot combine an applied discount with customer-entered promo codes.
    ...(couponId ? { discounts: [{ coupon: couponId }] } : { allow_promotion_codes: true }),
    ...(ctx.email ? { customer_email: ctx.email } : {}),
    ...(ctx.uid ? { client_reference_id: ctx.uid } : {}),
    customer_creation: 'always',
    metadata,
    payment_intent_data: { metadata },
    success_url: `${ctx.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${ctx.origin}/bag?checkout=cancelled`,
  }
}

/** Creates the Checkout Session and returns its hosted payment page URL. */
export async function createCheckoutSession(stripe: Stripe, rawInput: unknown, ctx: CreateCheckoutContext) {
  const input = parseCheckoutInput(rawInput)
  let priced: PricedCart
  try {
    priced = priceCart(input.items, input.shipping)
  } catch (e) {
    if (e instanceof CartError) throw new CheckoutInputError(e.message)
    throw e
  }
  if (priced.total < 50) throw new CheckoutInputError('Order total is too low to process.')

  // The bag's bundle/multi-piece savings are applied as a single-use coupon for exactly that amount.
  let couponId: string | null = null
  if (priced.discountTotal > 0) {
    const coupon = await stripe.coupons.create({
      amount_off: priced.discountTotal,
      currency: CURRENCY,
      duration: 'once',
      max_redemptions: 1,
      name: 'VOXNARO BAG SAVINGS',
      metadata: { breakdown: priced.discounts.map((d) => `${d.label}: ${d.amount}`).join('; ').slice(0, 500) },
    })
    couponId = coupon.id
  }

  const session = await stripe.checkout.sessions.create(buildSessionParams(priced, input, ctx, couponId))
  if (!session.url) throw new Error('Stripe did not return a checkout URL.')
  return { url: session.url, sessionId: session.id, expectedTotal: priced.total }
}

// ---------------------------------------------------------------- orders / webhook

export type OrderRecord = {
  sessionId: string
  status: 'paid' | 'awaiting_payment' | 'payment_failed'
  livemode: boolean
  amountSubtotal: number | null
  amountDiscount: number
  amountShipping: number
  amountTotal: number | null
  currency: string | null
  paymentIntentId: string | null
  customer: { email: string | null; name: string | null; phone: string | null }
  shipping: {
    method: string | null
    name: string | null
    address: Stripe.Address | null
  }
  dispatchNotes: string | null
  firebaseUid: string | null
  items: { productId: string | null; name: string; variant: string | null; qty: number; unitAmount: number | null; amount: number }[]
  createdAt: string
}

export interface OrderStore {
  save(order: OrderRecord): Promise<void>
}

const HANDLED = new Set([
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed',
])

/** Turns a completed Checkout Session into an order record (fetching its line items). */
export async function orderFromSession(stripe: Stripe, session: Stripe.Checkout.Session, eventType: string): Promise<OrderRecord> {
  const items: OrderRecord['items'] = []
  for await (const li of stripe.checkout.sessions.listLineItems(session.id, { limit: 100, expand: ['data.price.product'] })) {
    const product = li.price?.product && typeof li.price.product === 'object' && !('deleted' in li.price.product && li.price.product.deleted)
      ? (li.price.product as Stripe.Product)
      : null
    items.push({
      productId: product?.metadata?.product_id ?? null,
      name: li.description ?? product?.name ?? 'Item',
      variant: product?.metadata?.variant || null,
      qty: li.quantity ?? 1,
      unitAmount: li.price?.unit_amount ?? null,
      amount: li.amount_total,
    })
  }

  const status: OrderRecord['status'] =
    eventType === 'checkout.session.async_payment_failed'
      ? 'payment_failed'
      : session.payment_status === 'paid' || session.payment_status === 'no_payment_required'
        ? 'paid'
        : 'awaiting_payment'

  const shippingDetails = session.collected_information?.shipping_details ?? null
  return {
    sessionId: session.id,
    status,
    livemode: session.livemode,
    amountSubtotal: session.amount_subtotal,
    amountDiscount: session.total_details?.amount_discount ?? 0,
    amountShipping: session.total_details?.amount_shipping ?? 0,
    amountTotal: session.amount_total,
    currency: session.currency,
    paymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : (session.payment_intent?.id ?? null),
    customer: {
      email: session.customer_details?.email ?? null,
      name: session.customer_details?.name ?? null,
      phone: session.customer_details?.phone ?? null,
    },
    shipping: {
      method: session.metadata?.shipping_method ?? null,
      name: shippingDetails?.name ?? null,
      address: shippingDetails?.address ?? null,
    },
    dispatchNotes: session.metadata?.dispatch_notes ?? null,
    firebaseUid: session.metadata?.firebase_uid ?? null,
    items,
    createdAt: new Date(session.created * 1000).toISOString(),
  }
}

/**
 * Verifies and processes one webhook delivery. Returns the HTTP status to send back:
 * 400 for a bad signature (Stripe will not retry), 200 when done or ignored.
 * Throws on processing errors so the caller answers 500 and Stripe retries.
 */
export async function handleWebhook(
  stripe: Stripe,
  webhookSecret: string,
  rawBody: Buffer | string,
  signature: string | undefined,
  store: OrderStore,
): Promise<{ status: number; message: string }> {
  if (!signature) return { status: 400, message: 'Missing Stripe-Signature header' }
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch {
    return { status: 400, message: 'Invalid signature' }
  }
  if (!HANDLED.has(event.type)) return { status: 200, message: `Ignored ${event.type}` }

  const session = event.data.object as Stripe.Checkout.Session
  if (session.mode !== 'payment') return { status: 200, message: 'Ignored non-payment session' }
  const order = await orderFromSession(stripe, session, event.type)
  await store.save(order)
  return { status: 200, message: `Order ${session.id} saved as ${order.status}` }
}

// ---------------------------------------------------------------- confirmation page

const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/

/** Public summary of a session for the confirmation page. Contains no address or card data. */
export async function getOrderSummary(stripe: Stripe, rawSessionId: unknown) {
  if (typeof rawSessionId !== 'string' || !SESSION_ID.test(rawSessionId)) throw new CheckoutInputError('Invalid order reference.')
  const session = await stripe.checkout.sessions.retrieve(rawSessionId, { expand: ['line_items'] })
  return {
    reference: session.id.slice(-10).toUpperCase(),
    status: session.status,
    paymentStatus: session.payment_status,
    email: session.customer_details?.email ?? null,
    currency: session.currency,
    amountSubtotal: session.amount_subtotal,
    amountDiscount: session.total_details?.amount_discount ?? 0,
    amountShipping: session.total_details?.amount_shipping ?? 0,
    amountTotal: session.amount_total,
    shippingMethod: session.metadata?.shipping_method ?? null,
    items: (session.line_items?.data ?? []).map((li) => ({ name: li.description ?? 'Item', qty: li.quantity ?? 1, amount: li.amount_total })),
  }
}
