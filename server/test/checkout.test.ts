import { randomUUID } from 'node:crypto'
import { GET as checkoutGet, POST as checkoutPost } from '../../api/checkout.js'
import { GET as orderGet } from '../../api/order.js'
import { GET as inventoryGet } from '../../api/inventory.js'
import { GET as webhookGet, POST as webhookPost } from '../../api/stripe-webhook.js'
import { STOREFRONT_HEADER } from '../storefront-request.js'
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import Stripe from 'stripe'
import { getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { CartError, inventoryId, priceCart, productVariants, resolveProductId } from '../catalog.js'
import { listCustomerOrders, orderStore, reserveCheckout } from '../runtime.js'
import {
  CheckoutInputError,
  buildSessionParams,
  checkOrigin,
  createCheckoutSession,
  handleWebhook,
  parseCheckoutInput,
  prepareCheckout,
  getOrderSummary,
  type OrderRecord,
} from '../stripe-checkout.js'

const context = {
  origin: 'http://localhost:5173',
  uid: 'buyer-account',
  reservationId: 'checkout-test',
  expiresAt: Math.floor(Date.now() / 1000) + 45 * 60,
}
const line = (productId: string, qty = 1) => ({
  productId, qty, variant: productVariants(resolveProductId(productId) ?? '')[0] ?? 'M',
})
const shopOrigin = 'https://shop.example'
const storefrontHeaders = {
  [STOREFRONT_HEADER]: '1',
  'sec-fetch-site': 'same-origin',
  'sec-fetch-mode': 'same-origin',
  'sec-fetch-dest': 'empty',
}

describe('priceCart', () => {
  it('prices lines from the catalog, ignoring any price the browser might send', () => {
    const p = priceCart([{ ...line('c03-kinetic-hoodie', 2), price: 1 } as never], 'standard')
    assert.equal(p.subtotal, 33000)
    assert.equal(p.total, 33000)
  })

  it('resolves the alternative ids used across the site', () => {
    const p = priceCart([line('current-ballistic-cargo', 1)], 'standard')
    assert.equal(p.lines[0].productId, 'ballistic-cargo-pant')
    assert.equal(p.total, 19500)
  })

  it('makes express free over $150, as the site promises', () => {
    assert.equal(priceCart([line('c03-kinetic-hoodie', 1)], 'express').shipping.amount, 0)
    assert.equal(priceCart([line('fluvial-waist-pack', 3)], 'express').shipping.amount, 1500)
  })

  it('adds express shipping', () => {
    assert.equal(priceCart([line('fluvial-waist-pack', 1)], 'express').total, 4500 + 1500)
  })

  it('applies the 3-piece discount', () => {
    const p = priceCart(
      [
        line('c03-kinetic-hoodie', 1),
        line('river-contour-relaxed-tee', 1),
        line('chaos-thermal-mockneck', 1),
      ],
      'standard',
    )
    assert.equal(p.subtotal, 38000)
    assert.equal(p.discountTotal, 3000)
    assert.equal(p.total, 35000)
  })

  it('applies a full-look bundle once per complete set, and never double counts a piece', () => {
    const suite = ['c03-kinetic-hoodie', 'river-contour-relaxed-tee', 'ballistic-cargo-pant', 'modular-crossbody-bag']
    const p = priceCart(suite.map((productId) => line(productId)).concat(line('modular-chest-rig', 1)), 'standard')
    // Suite bundle uses the hoodie/tee/cargo, so the Look bundle (which also needs them) is not complete.
    assert.deepEqual(p.discounts.map((d) => d.amount), [4000])
    assert.equal(p.total, 52000 + 8500 - 4000)
  })

  it('uses distinct catalog products for discounts and enforces total product quantity', () => {
    const hoodie = line('c03-kinetic-hoodie')
    assert.equal(priceCart([hoodie, hoodie, hoodie], 'standard').discountTotal, 0)
    assert.throws(() => priceCart([{ ...hoodie, qty: 6 }, { ...hoodie, qty: 5 }], 'standard'), CartError)
    assert.throws(() => priceCart([{ ...hoodie, variant: 'unavailable' }], 'standard'), CartError)
  })

  it('rejects unknown products, bad quantities, empty bags and unknown shipping', () => {
    assert.throws(() => priceCart([line('free-stuff', 1)], 'standard'), CartError)
    assert.throws(() => priceCart([line('c03-kinetic-hoodie', 0)], 'standard'), CartError)
    assert.throws(() => priceCart([line('c03-kinetic-hoodie', 1.5)], 'standard'), CartError)
    assert.throws(() => priceCart([line('c03-kinetic-hoodie', 99)], 'standard'), CartError)
    assert.throws(() => priceCart([], 'standard'), CartError)
    assert.throws(() => priceCart([line('c03-kinetic-hoodie', 1)], 'teleport' as never), CartError)
  })
})

describe('request validation', () => {
  it('accepts only exact allow-listed origins', () => {
    const allowed = ['https://voxnara-ecac7.web.app', 'http://localhost:5173']
    assert.equal(checkOrigin('https://voxnara-ecac7.web.app', allowed), 'https://voxnara-ecac7.web.app')
    assert.equal(checkOrigin('https://evil.example', allowed), null)
    assert.equal(checkOrigin('https://voxnara-ecac7.web.app.evil.example', allowed), null)
    assert.equal(checkOrigin(undefined, allowed), null)
  })

  it('rejects malformed bodies', () => {
    assert.throws(() => parseCheckoutInput(null), CheckoutInputError)
    assert.throws(() => parseCheckoutInput({ items: 'x', shipping: 'standard' }), CheckoutInputError)
    assert.throws(() => parseCheckoutInput({ items: [], shipping: 'warp' }), CheckoutInputError)
  })

  it('accepts only typed cart fields and drops sensitive extras', () => {
    const item = line('c03-kinetic-hoodie')
    const input = parseCheckoutInput({ shipping: 'standard', items: [{ ...item, image: '/assets/a.jpg' }], notes: 'private' })
    assert.deepEqual(input, { shipping: 'standard', items: [item] })
    assert.throws(() => parseCheckoutInput({ shipping: 'standard', items: [{ ...item, qty: '1' }] }), CheckoutInputError)
  })

  it('requires a signed-in customer for checkout and receipts', async () => {
    assert.equal((await checkoutPost(new Request(shopOrigin + '/api/checkout', {
      method: 'POST', headers: { ...storefrontHeaders, origin: shopOrigin }, body: '{}',
    }))).status, 401)
    assert.equal((await orderGet(new Request(shopOrigin + '/api/order', { headers: storefrontHeaders }))).status, 401)
  })

  it('denies storefront API navigations and cross-origin requests before calling providers', async () => {
    const navigation = { 'sec-fetch-mode': 'navigate', 'sec-fetch-site': 'none', 'sec-fetch-dest': 'document' }
    for (const [path, handler] of [['/api/inventory', inventoryGet], ['/api/order', orderGet]] as const) {
      for (const headers of [undefined, navigation, { ...storefrontHeaders, ...navigation },
        { ...storefrontHeaders, 'sec-fetch-site': 'same-site' }, { ...storefrontHeaders, 'sec-fetch-site': 'cross-site' }]) {
        const response = await handler(new Request(shopOrigin + path, { headers }))
        assert.equal(response.status, 403)
        assert.equal(response.headers.get('cache-control'), 'no-store')
      }
    }
    assert.equal(checkoutGet().status, 405)
    assert.equal((await checkoutPost(new Request(shopOrigin + '/api/checkout', {
      method: 'POST', headers: { ...navigation, origin: shopOrigin }, body: '{}',
    }))).status, 403)
    assert.equal(webhookGet().status, 405)
    assert.equal((await webhookPost(new Request(shopOrigin + '/api/stripe-webhook', { method: 'POST' }))).status, 400)
  })

  it('builds return URLs and delivers only to supported countries', () => {
    const { priced } = prepareCheckout({ shipping: 'standard', items: [line('c03-kinetic-hoodie')] })
    const params = buildSessionParams(priced, { ...context, origin: 'https://shop.example' }, null)
    assert.equal(params.success_url, 'https://shop.example/checkout/success?session_id={CHECKOUT_SESSION_ID}')
    assert.ok(params.shipping_address_collection?.allowed_countries.includes('GB'))
    assert.equal(params.line_items?.[0].price_data?.unit_amount, 16500)
    assert.equal(params.allow_promotion_codes, true)
  })

  it('reuses one Stripe key per coupon and session across checkout retries', async () => {
    const keys: (string | undefined)[] = []
    const fake = {
      coupons: { create: async (_params: unknown, options: Stripe.RequestOptions) => {
        keys.push(options.idempotencyKey)
        return { id: 'coupon-test' }
      } },
      checkout: { sessions: { create: async (_params: unknown, options: Stripe.RequestOptions) => {
        keys.push(options.idempotencyKey)
        return { id: 'cs_test_fixture123', url: 'https://checkout.stripe.com/test' }
      } } },
    } as unknown as Stripe
    const checkout = prepareCheckout({ shipping: 'standard', items: [
      line('c03-kinetic-hoodie'), line('river-contour-relaxed-tee'), line('modular-crossbody-bag'),
    ] })
    await createCheckoutSession(fake, checkout, context)
    await createCheckoutSession(fake, checkout, context)
    assert.deepEqual(keys, ['checkout-test:coupon', 'checkout-test:session', 'checkout-test:coupon', 'checkout-test:session'])
  })
})

describe('webhook', () => {
  const secret = 'whsec_unit_test_secret'
  const real = new Stripe('sk_test_unit')
  const session = {
    id: 'cs_test_unit123456',
    object: 'checkout.session',
    mode: 'payment',
    payment_status: 'paid',
    livemode: false,
    amount_subtotal: 16500,
    amount_total: 16500,
    currency: 'usd',
    created: 1_800_000_000,
    payment_intent: 'pi_123',
    total_details: { amount_discount: 0, amount_shipping: 0, amount_tax: 0 },
    customer_details: { email: 'buyer@example.com', name: 'Test Buyer', phone: '+15555550100' },
    collected_information: { shipping_details: { name: 'Test Buyer', address: { line1: '1 Main St', city: 'Portland', country: 'US', postal_code: '97201', state: 'OR', line2: null } } },
    metadata: { shipping_method: 'standard', firebase_uid: context.uid, reservation_id: context.reservationId },
  }
  const fakeStripe = {
    webhooks: real.webhooks,
    checkout: {
      sessions: {
        retrieve: async () => session,
        listLineItems: async function* () {
          yield { description: 'C-03 KINETIC HOODIE', quantity: 1, amount_total: 16500, price: { unit_amount: 16500, product: { name: 'C-03 KINETIC HOODIE', metadata: { product_id: 'c03-kinetic-hoodie', variant: 'ASPHALT / L' } } } }
        },
      },
    },
  } as unknown as Stripe

  const sign = (payload: string) => real.webhooks.generateTestHeaderString({ payload, secret })
  const eventOf = (type: string) => JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object: session } })

  it('saves a paid order from checkout.session.completed', async () => {
    const saved: OrderRecord[] = []
    const body = eventOf('checkout.session.completed')
    const r = await handleWebhook(fakeStripe, secret, body, sign(body), { save: async (o) => void saved.push(o) })
    assert.equal(r.status, 200)
    assert.equal(saved.length, 1)
    assert.equal(saved[0].status, 'paid')
    assert.equal(saved[0].amountTotal, 16500)
    assert.equal(saved[0].customer.email, 'buyer@example.com')
    assert.equal(saved[0].shipping.address?.city, 'Portland')
    assert.equal(saved[0].reservationId, 'checkout-test')
    assert.deepEqual(saved[0].items[0], { productId: 'c03-kinetic-hoodie', name: 'C-03 KINETIC HOODIE', variant: 'ASPHALT / L', qty: 1, unitAmount: 16500, amount: 16500 })
  })

  it('rejects forged or missing signatures without saving anything', async () => {
    const saved: OrderRecord[] = []
    const store = { save: async (o: OrderRecord) => void saved.push(o) }
    const body = eventOf('checkout.session.completed')
    const forged = real.webhooks.generateTestHeaderString({ payload: body, secret: 'whsec_wrong' })
    assert.equal((await handleWebhook(fakeStripe, secret, body, forged, store)).status, 400)
    assert.equal((await handleWebhook(fakeStripe, secret, body, undefined, store)).status, 400)
    const tampered = body.replace('16500', '1')
    assert.equal((await handleWebhook(fakeStripe, secret, tampered, sign(body), store)).status, 400)
    assert.equal(saved.length, 0)
  })

  it('returns a private receipt with line items only to its buyer', async () => {
    assert.equal(await getOrderSummary(fakeStripe, session.id, 'other-account'), null)
    const receipt = await getOrderSummary(fakeStripe, session.id, context.uid)
    assert.equal(receipt?.items.length, 1)
    assert.ok(receipt && !('email' in receipt))
  })

  it('ignores unrelated events', async () => {
    const body = eventOf('customer.created')
    const r = await handleWebhook(fakeStripe, secret, body, sign(body), { save: async () => assert.fail('should not save') })
    assert.equal(r.status, 200)
  })

  it('propagates storage failures so Stripe retries', async () => {
    const body = eventOf('checkout.session.completed')
    await assert.rejects(handleWebhook(fakeStripe, secret, body, sign(body), { save: async () => { throw new Error('db down') } }))
  })

  const useEmulators = process.env.VITE_FIREBASE_PROJECT_ID?.startsWith('demo-') &&
    process.env.FIRESTORE_EMULATOR_HOST?.startsWith('127.0.0.1:') &&
    process.env.FIREBASE_AUTH_EMULATOR_HOST?.startsWith('127.0.0.1:')
  it('publishes bounded catalog stock and excludes sold-out, missing, and malformed inventory', { skip: !useEmulators }, async () => {
    const app = getApps()[0] ?? initializeApp({ projectId: process.env.VITE_FIREBASE_PROJECT_ID })
    const db = getFirestore(app)
    const inventory = db.collection('inventory')
    const fixtures = [
      ['hydro-tech-storm-shell--s', 2],
      ['hydro-tech-storm-shell--m', 0],
      ['hydro-tech-storm-shell--l', -1],
      ['hydro-tech-storm-shell--xl', '4'],
      ['tectonic-ribbed-beanie--one-size', 500],
      ['internal-stock-record', 8],
    ] as const
    const batch = db.batch()
    for (const [id, available] of fixtures) batch.set(inventory.doc(id), { available, internal: 'private' })
    await batch.commit()
    try {
      const response = await inventoryGet(new Request(shopOrigin + '/api/inventory', { headers: storefrontHeaders }))
      assert.equal(response.status, 200)
      assert.equal(response.headers.get('cache-control'), 'no-store')
      assert.equal((await inventoryGet(new Request(shopOrigin + '/api/inventory'))).status, 403)
      const { stock } = await response.json()
      assert.equal(stock['hydro-tech-storm-shell--s'], 2)
      assert.equal(stock['tectonic-ribbed-beanie--one-size'], 10)
      for (const id of ['hydro-tech-storm-shell--m', 'hydro-tech-storm-shell--l',
        'hydro-tech-storm-shell--xl', 'hydro-tech-storm-shell--xxl', 'internal-stock-record']) {
        assert.equal(stock[id], undefined)
      }
      assert.equal(JSON.stringify(stock).includes('private'), false)
    } finally {
      const cleanup = db.batch()
      for (const [id] of fixtures) cleanup.delete(inventory.doc(id))
      await cleanup.commit()
    }
  })
  it('reserves stock atomically and releases an expired reservation once', { skip: !useEmulators }, async () => {
    const app = getApps()[0] ?? initializeApp({ projectId: process.env.VITE_FIREBASE_PROJECT_ID })
    const db = getFirestore(app)
    const item = { productId: 'ballistic-cargo-pant', variant: '34', qty: 1 }
    const stock = db.collection('inventory').doc(inventoryId(item.productId, item.variant))
    await stock.set({ available: 1 })
    const priced = priceCart([item], 'standard')
    const first = randomUUID()
    const second = randomUUID()
    const results = await Promise.allSettled([
      reserveCheckout(first, first, context.origin, priced),
      reserveCheckout(second, second, context.origin, priced),
    ])
    assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1)
    const index = results.findIndex((result) => result.status === 'fulfilled')
    const winner = results[index]
    assert.ok(winner.status === 'fulfilled')
    const uid = index === 0 ? first : second
    const retry = await reserveCheckout(uid, uid, context.origin, priced)
    assert.equal(retry.reservationId, winner.value.reservationId)
    assert.equal((await stock.get()).get('available'), 0)
    const orderId = 'cs_test_' + randomUUID().replaceAll('-', '')
    const expiredSession = { ...session, id: orderId, status: 'expired', payment_status: 'unpaid',
      metadata: { ...session.metadata, reservation_id: retry.reservationId } }
    const provider = { ...fakeStripe, checkout: { sessions: {
      ...fakeStripe.checkout.sessions, retrieve: async () => expiredSession,
    } } } as unknown as Stripe
    const payload = JSON.stringify({ type: 'checkout.session.expired', data: { object: expiredSession } })
    await handleWebhook(provider, secret, payload, sign(payload), orderStore)
    await handleWebhook(provider, secret, payload, sign(payload), orderStore)
    assert.equal((await stock.get()).get('available'), 1)
    const paid = { ...expiredSession, id: 'cs_test_' + randomUUID().replaceAll('-', ''),
      status: 'complete', payment_status: 'paid', metadata: { shipping_method: 'standard', firebase_uid: uid } }
    const paidProvider = { ...fakeStripe, checkout: { sessions: {
      ...fakeStripe.checkout.sessions, retrieve: async () => paid,
    } } } as unknown as Stripe
    const completed = JSON.stringify({ type: 'checkout.session.completed', data: { object: paid } })
    await handleWebhook(paidProvider, secret, completed, sign(completed), orderStore)
    assert.ok((await listCustomerOrders(uid)).some((order) => order.sessionId === paid.id && order.status === 'paid'))
    assert.ok(!(await listCustomerOrders(randomUUID())).some((order) => order.sessionId === paid.id))
    await stock.delete()
  })
})

// Live round-trip against Stripe test mode. Runs only when STRIPE_SECRET_KEY (sk_test_…) is set.
const liveKey = process.env.STRIPE_SECRET_KEY
describe('Stripe test mode (live API)', { skip: !liveKey?.startsWith('sk_test_') && 'set STRIPE_SECRET_KEY=sk_test_… to run' }, () => {
  it('creates a session whose total matches the bag exactly, including bundle savings and shipping', async () => {
    const stripe = new Stripe(liveKey!)
    const items = [
      { productId: 'c03-kinetic-hoodie', variant: 'ASPHALT CONCRETE / L', qty: 1 },
      { productId: 'river-contour-tee', variant: 'M', qty: 2 },
      { productId: 'ballistic-cargo', variant: '32', qty: 1 },
      { productId: 'modular-crossbody-bag', variant: 'ONE SIZE', qty: 1 },
    ]
    const expected = priceCart(items, 'express')
    const { url, sessionId } = await createCheckoutSession(stripe, prepareCheckout({ items, shipping: 'express' }), { ...context, reservationId: randomUUID() })
    assert.match(url, /^https:\/\/checkout\.stripe\.com\//)
    const s = await stripe.checkout.sessions.retrieve(sessionId)
    assert.equal(s.amount_total, expected.total)
    assert.equal(s.total_details?.amount_discount, expected.discountTotal)
    assert.equal(s.total_details?.amount_shipping, expected.shipping.amount)
    assert.equal(expected.shipping.amount, 0) // over $150: express is free
    assert.equal(s.currency, 'usd')
    assert.equal(s.payment_status, 'unpaid')
    await stripe.checkout.sessions.expire(sessionId)
  })

})
