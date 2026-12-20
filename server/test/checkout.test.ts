import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import Stripe from 'stripe'
import { CartError, priceCart } from '../catalog.js'
import {
  CheckoutInputError,
  buildSessionParams,
  checkOrigin,
  createCheckoutSession,
  handleWebhook,
  parseCheckoutInput,
  type OrderRecord,
} from '../stripe-checkout.js'

describe('priceCart', () => {
  it('prices lines from the catalog, ignoring any price the browser might send', () => {
    const p = priceCart([{ productId: 'c03-kinetic-hoodie', qty: 2, price: 1 } as never], 'standard')
    assert.equal(p.subtotal, 33000)
    assert.equal(p.total, 33000)
  })

  it('resolves the alternative ids used across the site', () => {
    const p = priceCart([{ productId: 'current-ballistic-cargo', qty: 1 }], 'standard')
    assert.equal(p.lines[0].productId, 'ballistic-cargo-pant')
    assert.equal(p.total, 19500)
  })

  it('makes express free over $150, as the site promises', () => {
    assert.equal(priceCart([{ productId: 'c03-kinetic-hoodie', qty: 1 }], 'express').shipping.amount, 0)
    assert.equal(priceCart([{ productId: 'fluvial-waist-pack', qty: 3 }], 'express').shipping.amount, 1500)
  })

  it('adds express shipping', () => {
    assert.equal(priceCart([{ productId: 'fluvial-waist-pack', qty: 1 }], 'express').total, 4500 + 1500)
  })

  it('applies the 3-piece discount', () => {
    const p = priceCart(
      [
        { productId: 'c03-kinetic-hoodie', qty: 1 },
        { productId: 'river-contour-relaxed-tee', qty: 1 },
        { productId: 'chaos-thermal-mockneck', qty: 1 },
      ],
      'standard',
    )
    assert.equal(p.subtotal, 38000)
    assert.equal(p.discountTotal, 3000)
    assert.equal(p.total, 35000)
  })

  it('applies a full-look bundle once per complete set, and never double counts a piece', () => {
    const suite = ['c03-kinetic-hoodie', 'river-contour-relaxed-tee', 'ballistic-cargo-pant', 'modular-crossbody-bag']
    const p = priceCart(suite.map((productId) => ({ productId, qty: 1 })).concat({ productId: 'modular-chest-rig', qty: 1 }), 'standard')
    // Suite bundle uses the hoodie/tee/cargo, so the Look bundle (which also needs them) is not complete.
    assert.deepEqual(p.discounts.map((d) => d.amount), [4000, 3000])
    assert.equal(p.total, 52000 + 8500 - 7000)
  })

  it('rejects unknown products, bad quantities, empty bags and unknown shipping', () => {
    assert.throws(() => priceCart([{ productId: 'free-stuff', qty: 1 }], 'standard'), CartError)
    assert.throws(() => priceCart([{ productId: 'c03-kinetic-hoodie', qty: 0 }], 'standard'), CartError)
    assert.throws(() => priceCart([{ productId: 'c03-kinetic-hoodie', qty: 1.5 }], 'standard'), CartError)
    assert.throws(() => priceCart([{ productId: 'c03-kinetic-hoodie', qty: 99 }], 'standard'), CartError)
    assert.throws(() => priceCart([], 'standard'), CartError)
    assert.throws(() => priceCart([{ productId: 'c03-kinetic-hoodie', qty: 1 }], 'teleport' as never), CartError)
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

  it('keeps only safe asset paths for product photos', () => {
    const r = parseCheckoutInput({
      shipping: 'standard',
      items: [
        { productId: 'c03-kinetic-hoodie', qty: 1, image: '/assets/img/a.jpg' },
        { productId: 'c03-kinetic-hoodie', qty: 1, image: 'https://evil.example/x.jpg' },
        { productId: 'c03-kinetic-hoodie', qty: 1, image: '/assets/../secret.jpg' },
      ],
    })
    assert.deepEqual(r.items.map((i) => i.image), ['/assets/img/a.jpg', undefined, undefined])
  })

  it('builds return URLs and shipping from the server, not the browser', () => {
    const input = parseCheckoutInput({ shipping: 'vault', items: [{ productId: 'c03-kinetic-hoodie', qty: 1, variant: 'STONE / M' }] })
    const params = buildSessionParams(priceCart(input.items, input.shipping), input, { origin: 'https://voxnara-ecac7.web.app' }, null)
    assert.equal(params.success_url, 'https://voxnara-ecac7.web.app/checkout/success?session_id={CHECKOUT_SESSION_ID}')
    assert.equal(params.shipping_address_collection, undefined) // pickup: no address
    assert.equal(params.line_items?.[0].price_data?.unit_amount, 16500)
    assert.equal(params.allow_promotion_codes, true)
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
    metadata: { shipping_method: 'standard', dispatch_notes: 'Gate 4' },
  }
  const fakeStripe = {
    webhooks: real.webhooks,
    checkout: {
      sessions: {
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
    assert.equal(saved[0].dispatchNotes, 'Gate 4')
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

  it('ignores unrelated events', async () => {
    const body = eventOf('customer.created')
    const r = await handleWebhook(fakeStripe, secret, body, sign(body), { save: async () => assert.fail('should not save') })
    assert.equal(r.status, 200)
  })

  it('propagates storage failures so Stripe retries', async () => {
    const body = eventOf('checkout.session.completed')
    await assert.rejects(handleWebhook(fakeStripe, secret, body, sign(body), { save: async () => { throw new Error('db down') } }))
  })
})

// Live round-trip against Stripe test mode. Runs only when STRIPE_SECRET_KEY (sk_test_…) is set.
const liveKey = process.env.STRIPE_SECRET_KEY
describe('Stripe test mode (live API)', { skip: !liveKey?.startsWith('sk_test_') && 'set STRIPE_SECRET_KEY=sk_test_… to run' }, () => {
  it('creates a session whose total matches the bag exactly, including bundle savings and shipping', async () => {
    const stripe = new Stripe(liveKey!)
    const items = [
      { productId: 'c03-kinetic-hoodie', variant: 'ASPHALT CONCRETE / L', qty: 1 },
      { productId: 'river-contour-tee', variant: 'STONE SAND / M', qty: 2 },
      { productId: 'ballistic-cargo', variant: 'CONCRETE GREY / 32', qty: 1 },
      { productId: 'modular-crossbody-bag', variant: 'ONE SIZE', qty: 1 },
    ]
    const expected = priceCart(items, 'express')
    const { url, sessionId } = await createCheckoutSession(stripe, { items, shipping: 'express', notes: 'test order' }, { origin: 'http://localhost:5173' })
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

  it('refuses a bag with an unknown product before contacting Stripe', async () => {
    const stripe = new Stripe(liveKey!)
    await assert.rejects(
      createCheckoutSession(stripe, { items: [{ productId: 'made-up', qty: 1 }], shipping: 'standard' }, { origin: 'http://localhost:5173' }),
      CheckoutInputError,
    )
  })
})
