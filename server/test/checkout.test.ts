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
import { getAuth } from 'firebase-admin/auth'
import { CartError, inventoryId, priceCart, productVariants, resolveProductId } from '../catalog.js'
import { attachCheckoutSession, listCustomerOrders, orderStore, releaseExpiredHolds, releaseReservation, reserveCheckout } from '../runtime.js'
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

const address = {
  name: 'Test Buyer', phone: '+44 20 7946 0000', line1: '1 Test Street', line2: '', city: 'London', county: '', postcode: 'SW1A 1AA', country: 'GB',
}

const OG = 'voxnaro-og-tracksuit' // £89.99
const CBC_BLACK = 'crowned-by-chaos-black' // £109.99
const CBC_GREY = 'crowned-by-chaos-grey' // £109.99

describe('priceCart', () => {
  it('prices lines from the catalog, ignoring any price the browser might send', () => {
    const p = priceCart([{ ...line(OG, 2), price: 1 } as never], 'standard')
    assert.equal(p.subtotal, 17998)
    assert.equal(p.total, 17998 + 329)
  })

  it('sells only the three launch products, each in sizes XS to XXL', () => {
    for (const id of [OG, CBC_BLACK, CBC_GREY]) assert.deepEqual([...productVariants(id)], ['XS', 'S', 'M', 'L', 'XL', 'XXL'])
    assert.equal(resolveProductId('c03-kinetic-hoodie'), null)
    assert.equal(priceCart([line('og-tracksuit', 1)], 'standard').lines[0].productId, OG)
  })

  it('charges £3.29 for standard and £4.29 for express delivery, whatever the order size', () => {
    assert.equal(priceCart([line(OG, 1)], 'standard').total, 8999 + 329)
    assert.equal(priceCart([line(OG, 1)], 'express').total, 8999 + 429)
    assert.equal(priceCart([line(OG, 5)], 'standard').shipping.amount, 329)
    assert.equal(priceCart([line(OG, 5)], 'express').shipping.amount, 429)
    assert.equal(parseCheckoutInput({ shipping: 'express', items: [line(OG)], address }).shipping, 'express')
    assert.throws(() => priceCart([line(OG, 1)], 'free' as never), CartError)
  })

  it('applies the 3-piece discount', () => {
    const p = priceCart([line(OG, 1), line(CBC_BLACK, 1), line(CBC_GREY, 1)], 'standard')
    assert.equal(p.subtotal, 8999 + 10999 + 10999)
    assert.equal(p.discountTotal, 3000)
    assert.equal(p.total, 8999 + 10999 + 10999 - 3000 + 329)
  })

  it('uses distinct catalog products for discounts and enforces total product quantity', () => {
    const og = line(OG)
    assert.equal(priceCart([og, og, og], 'standard').discountTotal, 0)
    assert.throws(() => priceCart([{ ...og, qty: 6 }, { ...og, qty: 5 }], 'standard'), CartError)
    assert.throws(() => priceCart([{ ...og, variant: 'unavailable' }], 'standard'), CartError)
  })

  it('rejects unknown products, bad quantities, empty bags and unknown shipping', () => {
    assert.throws(() => priceCart([line('free-stuff', 1)], 'standard'), CartError)
    assert.throws(() => priceCart([{ productId: 'c03-kinetic-hoodie', variant: 'M', qty: 1 }], 'standard'), CartError)
    assert.throws(() => priceCart([line(OG, 0)], 'standard'), CartError)
    assert.throws(() => priceCart([line(OG, 1.5)], 'standard'), CartError)
    assert.throws(() => priceCart([line(OG, 99)], 'standard'), CartError)
    assert.throws(() => priceCart([], 'standard'), CartError)
    assert.throws(() => priceCart([line(OG, 1)], 'teleport' as never), CartError)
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
    const item = line(OG)
    const input = parseCheckoutInput({ shipping: 'standard', items: [{ ...item, image: '/assets/a.jpg' }], notes: 'private', address: { ...address, extra: 'x' } })
    assert.deepEqual(input, { shipping: 'standard', items: [item], address })
    assert.throws(() => parseCheckoutInput({ shipping: 'standard', items: [{ ...item, qty: '1' }], address }), CheckoutInputError)
  })

  it('requires a valid delivery address and tidies it', () => {
    const items = [line(OG)]
    assert.throws(() => parseCheckoutInput({ shipping: 'standard', items }), /Enter your full name/)
    assert.throws(() => parseCheckoutInput({ shipping: 'standard', items, address: { ...address, postcode: '12345' } }), /valid UK postcode/)
    for (const country of ['XX', 'FR', 'US', 'IE']) {
      assert.throws(() => parseCheckoutInput({ shipping: 'standard', items, address: { ...address, country } }), /only deliver within the United Kingdom/)
    }
    for (const postcode of ['SW1A1A', 'QQ1 1AA', '75001', 'D02 X285']) {
      assert.throws(() => parseCheckoutInput({ shipping: 'standard', items, address: { ...address, postcode } }), /valid UK postcode/)
    }
    for (const phone of ['call me', '+33 1 23 45 67 89', '12345']) {
      assert.throws(() => parseCheckoutInput({ shipping: 'standard', items, address: { ...address, phone } }), /valid UK phone/)
    }
    for (const phone of ['07123 456789', '+44 7123 456789', '+44 (0)20 7946 0000', '020-7946-0000']) {
      assert.doesNotThrow(() => parseCheckoutInput({ shipping: 'standard', items, address: { ...address, phone } }))
    }
    assert.equal(parseCheckoutInput({ shipping: 'standard', items, address: { ...address, postcode: 'tw59qa' } }).address.postcode, 'TW5 9QA')
    assert.throws(() => parseCheckoutInput({ shipping: 'standard', items, address: { ...address, city: '12345' } }), /real town or city/)
    const tidy = parseCheckoutInput({ shipping: 'standard', items, address: { ...address, postcode: 'sw1a1aa', line1: '  1   Test Street ' } })
    assert.equal(tidy.address.postcode, 'SW1A 1AA')
    assert.equal(tidy.address.line1, '1 Test Street')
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

  it('builds return URLs and sends the entered delivery address to Stripe', () => {
    const { priced } = prepareCheckout({ shipping: 'standard', items: [line(OG)], address })
    const params = buildSessionParams(priced, { ...context, origin: 'https://shop.example' }, null, address)
    assert.equal(params.success_url, 'https://shop.example/checkout/success?session_id={CHECKOUT_SESSION_ID}')
    assert.equal(params.shipping_address_collection, undefined)
    assert.equal(params.payment_intent_data?.shipping?.address.postal_code, 'SW1A 1AA')
    assert.equal(params.metadata?.ship_line1, '1 Test Street')
    assert.equal(params.line_items?.[0].price_data?.unit_amount, 8999)
    assert.equal(params.allow_promotion_codes, true)
  })

  it('sends the chosen delivery price and estimate to Stripe', () => {
    for (const [shipping, amount, min, max] of [['standard', 329, 3, 5], ['express', 429, 2, 3]] as const) {
      const { priced } = prepareCheckout({ shipping, items: [line(OG)], address })
      const params = buildSessionParams(priced, context, null, address)
      const rate = params.shipping_options?.[0].shipping_rate_data
      assert.equal(params.shipping_options?.length, 1)
      assert.equal(rate?.fixed_amount?.amount, amount)
      assert.equal(rate?.delivery_estimate?.minimum?.value, min)
      assert.equal(rate?.delivery_estimate?.maximum?.value, max)
      assert.equal(params.metadata?.shipping_method, shipping)
    }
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
    const checkout = prepareCheckout({ shipping: 'standard', address, items: [
      line(OG), line(CBC_BLACK), line(CBC_GREY),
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
    currency: 'gbp',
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
          yield { description: 'VOXNARO OG TRACKSUIT', quantity: 1, amount_total: 16500, price: { unit_amount: 16500, product: { name: 'VOXNARO OG TRACKSUIT', metadata: { product_id: 'voxnaro-og-tracksuit', variant: 'L' } } } }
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
    assert.deepEqual(saved[0].items[0], { productId: 'voxnaro-og-tracksuit', name: 'VOXNARO OG TRACKSUIT', variant: 'L', qty: 1, unitAmount: 16500, amount: 16500 })
  })

  it('stores the address entered on the bag page with the order', async () => {
    const saved: OrderRecord[] = []
    const withAddress = { ...session, collected_information: null, metadata: {
      ...session.metadata, ship_name: 'Test Buyer', ship_phone: '+44 20 7946 0000', ship_line1: '1 Test Street', ship_line2: 'Flat 2',
      ship_city: 'London', ship_county: '', ship_postcode: 'SW1A 1AA', ship_country: 'GB',
    } }
    const provider = { ...fakeStripe, checkout: { sessions: { ...fakeStripe.checkout.sessions, retrieve: async () => withAddress } } } as unknown as Stripe
    const body = eventOf('checkout.session.completed')
    await handleWebhook(provider, secret, body, sign(body), { save: async (o) => void saved.push(o) })
    assert.deepEqual(saved[0].shipping, {
      method: 'standard', name: 'Test Buyer', phone: '+44 20 7946 0000',
      address: { line1: '1 Test Street', line2: 'Flat 2', city: 'London', state: null, postal_code: 'SW1A 1AA', country: 'GB' },
    })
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
      ['crowned-by-chaos-grey--s', 2],
      ['crowned-by-chaos-grey--m', 0],
      ['crowned-by-chaos-grey--l', -1],
      ['crowned-by-chaos-grey--xl', '4'],
      ['voxnaro-og-tracksuit--m', 500],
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
      assert.equal(stock['crowned-by-chaos-grey--s'], 2)
      assert.equal(stock['voxnaro-og-tracksuit--m'], 10)
      for (const id of ['crowned-by-chaos-grey--m', 'crowned-by-chaos-grey--l',
        'crowned-by-chaos-grey--xl', 'crowned-by-chaos-grey--xxl', 'internal-stock-record']) {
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
    const item = { productId: 'crowned-by-chaos-black', variant: 'L', qty: 1 }
    const stock = db.collection('inventory').doc(inventoryId(item.productId, item.variant))
    await stock.set({ available: 1 })
    const priced = priceCart([item], 'standard')
    const first = randomUUID()
    const second = randomUUID()
    const results = await Promise.allSettled([
      reserveCheckout(first, first, context.origin, priced, address),
      reserveCheckout(second, second, context.origin, priced, address),
    ])
    assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1)
    const index = results.findIndex((result) => result.status === 'fulfilled')
    const winner = results[index]
    assert.ok(winner.status === 'fulfilled')
    const uid = index === 0 ? first : second
    const retry = await reserveCheckout(uid, uid, context.origin, priced, address)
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

  it('gives held stock back when the bag changes, and after 5 minutes unpaid, but never for a paid order', { skip: !useEmulators }, async () => {
    const app = getApps()[0] ?? initializeApp({ projectId: process.env.VITE_FIREBASE_PROJECT_ID })
    const db = getFirestore(app)
    const item = { productId: 'voxnaro-og-tracksuit', variant: 'XS', qty: 2 }
    const stock = db.collection('inventory').doc(inventoryId(item.productId, item.variant))
    await stock.set({ available: 5 })
    const priced = priceCart([item], 'standard')
    const sessions = new Map<string, string>()
    const expired: string[] = []
    const provider = { checkout: { sessions: {
      retrieve: async (id: string) => ({ id, status: sessions.get(id) }),
      expire: async (id: string) => {
        if (sessions.get(id) !== 'open') throw new Error('not open')
        sessions.set(id, 'expired')
        expired.push(id)
        return { id, status: 'expired' }
      },
    } } } as unknown as Stripe
    const hold = async (status: string) => {
      const uid = randomUUID()
      const r = await reserveCheckout(uid, uid, context.origin, priced, address)
      const sessionId = 'cs_test_' + randomUUID().replaceAll('-', '')
      sessions.set(sessionId, status)
      await attachCheckoutSession(r.reservationId, sessionId)
      return { uid, reservationId: r.reservationId, sessionId }
    }

    // 1. Customer removes the item from the bag: released at once, payment page closed.
    const changed = await hold('open')
    assert.equal((await stock.get()).get('available'), 3)
    assert.equal(await releaseReservation(changed.reservationId, 'someone-else', provider), 'missing')
    assert.equal(await releaseReservation(changed.reservationId, changed.uid, provider), 'released')
    assert.equal(await releaseReservation(changed.reservationId, changed.uid, provider), 'released')
    assert.equal((await stock.get()).get('available'), 5)
    assert.deepEqual(expired, [changed.sessionId])

    // 2. Nobody pays within 5 minutes: the sweep releases it; a paid one keeps its stock.
    const forgotten = await hold('open')
    const paid = await hold('complete')
    assert.equal((await stock.get()).get('available'), 1)
    await releaseExpiredHolds(10, provider)
    assert.equal((await stock.get()).get('available'), 1, 'holds younger than 5 minutes stay')
    const past = Math.floor(Date.now() / 1000) - 1
    for (const r of [forgotten, paid]) await db.collection('checkoutReservations').doc(r.reservationId).update({ holdUntil: past })
    await releaseExpiredHolds(10, provider)
    assert.equal((await stock.get()).get('available'), 3)
    assert.equal(sessions.get(forgotten.sessionId), 'expired')
    assert.equal(sessions.get(paid.sessionId), 'complete')
    assert.equal((await db.collection('checkoutReservations').doc(paid.reservationId).get()).get('holdUntil'), undefined)
    await stock.delete()
  })
})

// Live round-trip against Stripe test mode. Runs only when STRIPE_SECRET_KEY (sk_test_…) is set.
const liveKey = process.env.STRIPE_SECRET_KEY
describe('Stripe test mode (live API)', { skip: !liveKey?.startsWith('sk_test_') && 'set STRIPE_SECRET_KEY=sk_test_… to run' }, () => {
  it('creates a session whose total matches the bag exactly, including bundle savings and shipping', async () => {
    const stripe = new Stripe(liveKey!)
    const items = [
      { productId: 'voxnaro-og-tracksuit', variant: 'L', qty: 1 },
      { productId: 'crowned-by-chaos-black', variant: 'M', qty: 2 },
      { productId: 'crowned-by-chaos-grey', variant: 'XL', qty: 1 },
    ]
    const expected = priceCart(items, 'express')
    const { url, sessionId } = await createCheckoutSession(stripe, prepareCheckout({ items, shipping: 'express', address }), { ...context, reservationId: randomUUID() })
    assert.match(url, /^https:\/\/checkout\.stripe\.com\//)
    const s = await stripe.checkout.sessions.retrieve(sessionId)
    assert.equal(s.amount_total, expected.total)
    assert.equal(s.total_details?.amount_discount, expected.discountTotal)
    assert.equal(s.total_details?.amount_shipping, expected.shipping.amount)
    assert.equal(expected.shipping.amount, 429)
    assert.equal(s.currency, 'gbp')
    assert.equal(s.payment_status, 'unpaid')
    await stripe.checkout.sessions.expire(sessionId)
  })

  const emulated = process.env.VITE_FIREBASE_PROJECT_ID?.startsWith('demo-') &&
    process.env.FIREBASE_AUTH_EMULATOR_HOST?.startsWith('127.0.0.1:') &&
    process.env.SITE_ORIGINS?.split(',').includes(shopOrigin)
  it('lets a customer with an unverified email check out; Stripe collects the email', { skip: !emulated && 'needs emulators and SITE_ORIGINS=' + shopOrigin }, async () => {
    const app = getApps()[0] ?? initializeApp({ projectId: process.env.VITE_FIREBASE_PROJECT_ID })
    const auth = getAuth(app)
    const email = 'unverified-buyer@example.com', password = 'unverified-pass-1'
    const user = await auth.getUserByEmail(email).catch(() => auth.createUser({ email, password }))
    await auth.updateUser(user.uid, { password, emailVerified: false })
    const signIn = await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }),
    })
    const { idToken } = await signIn.json() as { idToken: string }
    assert.ok(idToken)
    const db = getFirestore(app)
    await db.collection('inventory').doc('voxnaro-og-tracksuit--m').set({ available: 3 })
    const response = await checkoutPost(new Request(shopOrigin + '/api/checkout', {
      method: 'POST',
      headers: { ...storefrontHeaders, origin: shopOrigin, authorization: 'Bearer ' + idToken, 'idempotency-key': randomUUID(), 'content-type': 'application/json' },
      body: JSON.stringify({ items: [{ productId: OG, variant: 'M', qty: 1 }], shipping: 'standard', address }),
    }))
    const body = await response.json() as { url?: string; sessionId?: string; error?: string }
    assert.equal(response.status, 200, body.error)
    assert.match(body.url!, /^https:\/\/checkout\.stripe\.com\//)
    const session = await new Stripe(liveKey!).checkout.sessions.retrieve(body.sessionId!)
    assert.equal(session.customer_email, null)
    await new Stripe(liveKey!).checkout.sessions.expire(session.id)
    const held = await db.collection('checkoutReservations').where('uid', '==', user.uid).get()
    for (const doc of held.docs) await releaseReservation(doc.id)
    await auth.deleteUser(user.uid)
  })
})
