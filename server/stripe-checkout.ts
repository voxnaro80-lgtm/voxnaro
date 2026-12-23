import type Stripe from 'stripe'
import { CURRENCY, CartError, MAX_LINES, SHIPPING, isShippingId, priceCart, type CartLineInput, type Catalog, type PricedCart, type ShippingId } from './catalog.js'
import { addressErrors, normaliseAddress, type ShippingAddress } from './address.js'

export { SHIP_TO_COUNTRIES } from './address.js'

export class CheckoutInputError extends Error {}

export type CreateCheckoutInput = {
  items: CartLineInput[]
  shipping: ShippingId
  address: ShippingAddress
}

export type CreateCheckoutContext = {
  /** Site origin the customer returns to, already checked against the allow-list. */
  origin: string
  uid: string
  email?: string
  reservationId: string
  expiresAt: number
}

/** Validates the untrusted request body from the browser. */
export function parseCheckoutInput(data: unknown): CreateCheckoutInput {
  if (!data || typeof data !== 'object') throw new CheckoutInputError('Invalid checkout request.')
  const d = data as Record<string, unknown>
  if (!Array.isArray(d.items) || d.items.length > MAX_LINES) throw new CheckoutInputError('Invalid checkout request.')
  if (!isShippingId(d.shipping)) throw new CheckoutInputError('Please choose a delivery method.')
  const items = d.items.map((i) => {
    const o = (i ?? {}) as Record<string, unknown>
    if (typeof o.productId !== 'string' || typeof o.variant !== 'string' || typeof o.qty !== 'number') {
      throw new CheckoutInputError('Invalid item in your bag.')
    }
    return { productId: o.productId, variant: o.variant, qty: o.qty }
  })
  const address = normaliseAddress(d.address)
  const problem = Object.values(addressErrors(address))[0]
  if (problem) throw new CheckoutInputError(problem)
  return { items, shipping: d.shipping, address }
}

// The delivery address travels with the Checkout Session as metadata, so the webhook can store it on the order.
const ADDRESS_METADATA: Record<keyof ShippingAddress, string> = {
  name: 'ship_name', phone: 'ship_phone', line1: 'ship_line1', line2: 'ship_line2',
  city: 'ship_city', county: 'ship_county', postcode: 'ship_postcode', country: 'ship_country',
}

function addressMetadata(a: ShippingAddress): Record<string, string> {
  return Object.fromEntries((Object.keys(ADDRESS_METADATA) as (keyof ShippingAddress)[]).map((k) => [ADDRESS_METADATA[k], a[k]]))
}

/** Reads the delivery address back from a session's metadata (null for sessions made before addresses were collected on the site). */
export function addressFromMetadata(metadata: Stripe.Metadata | null | undefined): ShippingAddress | null {
  if (!metadata?.ship_line1) return null
  return normaliseAddress(Object.fromEntries((Object.keys(ADDRESS_METADATA) as (keyof ShippingAddress)[]).map((k) => [k, metadata[ADDRESS_METADATA[k]] ?? ''])))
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
  ctx: CreateCheckoutContext,
  couponId: string | null,
  address: ShippingAddress,
): Stripe.Checkout.SessionCreateParams {
  const ship = SHIPPING[priced.shipping.id]
  const metadata: Record<string, string> = {
    shipping_method: priced.shipping.id,
    firebase_uid: ctx.uid,
    reservation_id: ctx.reservationId,
    ...addressMetadata(address),
  }
  return {
    mode: 'payment',
    expires_at: ctx.expiresAt,
    allowed_payment_method_types: ['card'],
    line_items: priced.lines.map((l) => ({
      quantity: l.qty,
      price_data: {
        currency: CURRENCY,
        unit_amount: l.unitAmount,
        product_data: {
          name: l.name,
          ...(l.variant ? { description: l.variant } : {}),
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
          delivery_estimate: {
            minimum: { unit: 'day', value: ship.days[0] },
            maximum: { unit: 'day', value: ship.days[1] },
          },
        },
      },
    ],
    // The delivery address was entered on the bag page; it is shown on the payment in the Stripe Dashboard too.
    payment_intent_data: {
      shipping: {
        name: address.name,
        phone: address.phone,
        address: {
          line1: address.line1,
          line2: address.line2 || undefined,
          city: address.city,
          state: address.county || undefined,
          postal_code: address.postcode,
          country: address.country,
        },
      },
      metadata,
    },
    billing_address_collection: 'auto',
    // Stripe cannot combine an applied discount with customer-entered promo codes.
    ...(couponId ? { discounts: [{ coupon: couponId }] } : { allow_promotion_codes: true }),
    ...(ctx.email ? { customer_email: ctx.email } : {}),
    client_reference_id: ctx.uid,
    customer_creation: 'always',
    metadata,
    success_url: `${ctx.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${ctx.origin}/bag?checkout=cancelled`,
  }
}

/** Validates the request and prices the bag from the catalog (read from Firestore by /api/checkout). */
export function prepareCheckout(rawInput: unknown, catalog?: Catalog) {
  const input = parseCheckoutInput(rawInput)
  let priced: PricedCart
  try {
    priced = priceCart(input.items, input.shipping, catalog)
  } catch (e) {
    if (e instanceof CartError) throw new CheckoutInputError(e.message)
    throw e
  }
  if (priced.total < 50) throw new CheckoutInputError('Order total is too low to process.')
  return { priced, address: input.address }
}

export async function createCheckoutSession(stripe: Stripe, { priced, address }: ReturnType<typeof prepareCheckout>, ctx: CreateCheckoutContext) {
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
    }, { idempotencyKey: `${ctx.reservationId}:coupon` })
    couponId = coupon.id
  }

  const session = await stripe.checkout.sessions.create(buildSessionParams(priced, ctx, couponId, address), { idempotencyKey: `${ctx.reservationId}:session` })
  if (!session.url) throw new Error('Stripe did not return a checkout URL.')
  return { url: session.url, sessionId: session.id, expectedTotal: priced.total }
}

// ---------------------------------------------------------------- orders / webhook

export type OrderRecord = {
  sessionId: string
  status: 'paid' | 'awaiting_payment' | 'payment_failed' | 'expired'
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
    phone: string | null
    address: Stripe.Address | null
  }
  reservationId: string | null
  firebaseUid: string | null
  items: { productId: string | null; name: string; variant: string | null; qty: number; unitAmount: number | null; amount: number }[]
  createdAt: string
}

export interface OrderStore {
  save(order: OrderRecord): Promise<void>
  savePaymentReview?(sessionId: string, review: { amountRefunded: number; disputeStatus: string | null; eventCreated: number }): Promise<void>
}

const HANDLED = new Set([
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed',
  'checkout.session.expired',
])
const PAYMENT_REVIEW_EVENTS = new Set(['charge.refunded', 'charge.dispute.created', 'charge.dispute.updated', 'charge.dispute.closed'])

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
    session.payment_status === 'paid' || session.payment_status === 'no_payment_required'
      ? 'paid'
      : session.status === 'expired'
        ? 'expired'
        : eventType === 'checkout.session.async_payment_failed'
      ? 'payment_failed'
      : 'awaiting_payment'

  const shippingDetails = session.collected_information?.shipping_details ?? null
  const entered = addressFromMetadata(session.metadata)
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
      phone: session.customer_details?.phone ?? entered?.phone ?? null,
    },
    shipping: entered
      ? {
          method: session.metadata?.shipping_method ?? null,
          name: entered.name,
          phone: entered.phone,
          address: {
            line1: entered.line1,
            line2: entered.line2 || null,
            city: entered.city,
            state: entered.county || null,
            postal_code: entered.postcode,
            country: entered.country,
          },
        }
      : {
          method: session.metadata?.shipping_method ?? null,
          name: shippingDetails?.name ?? null,
          phone: null,
          address: shippingDetails?.address ?? null,
        },
    reservationId: session.metadata?.reservation_id ?? null,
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
  if (PAYMENT_REVIEW_EVENTS.has(event.type) && store.savePaymentReview) {
    const object = event.data.object as Stripe.Charge | Stripe.Dispute
    const intent = typeof object.payment_intent === 'string' ? object.payment_intent : object.payment_intent?.id
    if (intent) {
      const sessions = await stripe.checkout.sessions.list({ payment_intent: intent, limit: 1 })
      const session = sessions.data[0]
      if (session?.metadata?.shipping_method && session.mode === 'payment') {
        const [payment, disputes] = await Promise.all([
          stripe.paymentIntents.retrieve(intent, { expand: ['latest_charge'] }),
          stripe.disputes.list({ payment_intent: intent, limit: 1 }),
        ])
        const charge = payment.latest_charge
        await store.savePaymentReview(session.id, {
          amountRefunded: typeof charge === 'object' && charge ? charge.amount_refunded : 0,
          disputeStatus: disputes.data[0]?.status ?? null,
          eventCreated: event.created,
        })
      }
    }
    return { status: 200, message: 'Payment review updated' }
  }
  if (!HANDLED.has(event.type)) return { status: 200, message: `Ignored ${event.type}` }

  const snapshot = event.data.object as Stripe.Checkout.Session
  if (snapshot.mode !== 'payment' || !snapshot.metadata?.shipping_method) return { status: 200, message: 'Ignored unrelated session' }
  const session = await stripe.checkout.sessions.retrieve(snapshot.id)
  const order = await orderFromSession(stripe, session, event.type)
  await store.save(order)
  return { status: 200, message: 'Order updated' }
}

// ---------------------------------------------------------------- confirmation page

const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/

export async function getOrderSummary(stripe: Stripe, rawSessionId: unknown, uid: string) {
  if (typeof rawSessionId !== 'string' || !SESSION_ID.test(rawSessionId)) throw new CheckoutInputError('Invalid order reference.')
  const session = await stripe.checkout.sessions.retrieve(rawSessionId)
  if (session.metadata?.firebase_uid !== uid || !session.metadata.shipping_method || session.mode !== 'payment') return null
  const order = await orderFromSession(stripe, session, '')
  return {
    reference: session.id.slice(-10).toUpperCase(),
    status: session.status,
    paymentStatus: session.payment_status,
    currency: session.currency,
    amountSubtotal: session.amount_subtotal,
    amountDiscount: session.total_details?.amount_discount ?? 0,
    amountShipping: session.total_details?.amount_shipping ?? 0,
    amountTotal: session.amount_total,
    shippingMethod: session.metadata?.shipping_method ?? null,
    shippingAddress: order.shipping.address ? { name: order.shipping.name, ...order.shipping.address } : null,
    items: order.items.map(({ productId, name, variant, qty, amount }) => ({ productId, name, variant, qty, amount })),
  }
}
