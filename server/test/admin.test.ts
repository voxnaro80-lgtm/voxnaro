// Stockroom tests. The pure tests always run; the database tests run against the Firebase emulators:
//   VITE_FIREBASE_PROJECT_ID=demo-voxnaro FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 \
//   FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 STOREFRONT_CACHE_MS=0 npm run test:server
import assert from 'node:assert/strict'
import { describe, it, before } from 'node:test'
import { getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { DELETE as adminDelete, GET as adminGet, PATCH as adminPatch, POST as adminPost } from '../../api/admin.js'
import { GET as imageGet } from '../../api/image.js'
import { GET as inventoryGet } from '../../api/inventory.js'
import { BASE_PRODUCTS, CartError, inventoryId, priceCart } from '../catalog.js'
import { distribute } from '../admin.js'
import { isProductImage, loadProducts, mergeProducts, toCatalog, toPublic } from '../products.js'
import { prepareCheckout } from '../stripe-checkout.js'
import { STOREFRONT_HEADER } from '../storefront-request.js'

const OG = 'voxnaro-og-tracksuit'
const origin = 'https://shop.example'
const storefront = { [STOREFRONT_HEADER]: '1', 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'same-origin', 'sec-fetch-dest': 'empty' }
const address = { name: 'Test Buyer', phone: '+44 20 7946 0000', line1: '1 Test Street', line2: '', city: 'London', county: '', postcode: 'SW1A 1AA', country: 'GB' }
const IMG = '/api/image?id=' + 'a'.repeat(40)

describe('catalog merge (pure)', () => {
  it('starts from the launch range when the database is empty', () => {
    const products = mergeProducts([])
    assert.deepEqual(products.map((p) => p.id), Object.keys(BASE_PRODUCTS))
    assert.equal(products[0].price, 8999)
    assert.ok(products.every((p) => p.active && p.builtIn))
  })

  it('applies Stockroom overrides to a launch product and ignores bad fields', () => {
    const [og] = mergeProducts([{ id: OG, data: { price: 7499, name: 'OG SET', sizes: ['M', 'L', 'HUGE'], images: ['https://evil.example/x.jpg'] } }])
    assert.equal(og.price, 7499)
    assert.equal(og.name, 'OG SET')
    assert.deepEqual(og.sizes, ['M', 'L'])
    assert.deepEqual(og.images, [])
    const [bad] = mergeProducts([{ id: OG, data: { price: -5, name: '' } }])
    assert.equal(bad.price, 8999)
    assert.equal(bad.name, BASE_PRODUCTS[OG].name)
  })

  it('adds valid custom products (newest first) and skips incomplete ones', () => {
    const products = mergeProducts([
      { id: 'old-tee-aaaaaa', data: { name: 'Old Tee', price: 2500, sizes: ['M'], images: [IMG], createdAt: '2026-12-01T00:00:00Z' } },
      { id: 'new-tee-bbbbbb', data: { name: 'New Tee', price: 3000, sizes: ['S', 'M'], images: [IMG], createdAt: '2026-12-20T00:00:00Z' } },
      { id: 'no-photo-cccccc', data: { name: 'No Photo', price: 3000, sizes: ['M'], images: [] } },
      { id: 'no-price-dddddd', data: { name: 'No Price', sizes: ['M'], images: [IMG] } },
      { id: 'fractional-eeeeee', data: { name: 'Fractional', price: 10.5, sizes: ['M'], images: [IMG] } },
    ])
    assert.deepEqual(products.slice(3).map((p) => p.id), ['new-tee-bbbbbb', 'old-tee-aaaaaa'])
  })

  it('takes removed products off sale for pricing and for shoppers', () => {
    const products = mergeProducts([
      { id: OG, data: { active: false } },
      { id: 'tee-ffffff', data: { name: 'Tee', price: 2500, sizes: ['M'], images: [IMG], active: false } },
    ])
    const catalog = toCatalog(products)
    assert.equal(catalog[OG], undefined)
    assert.equal(catalog['tee-ffffff'], undefined)
    assert.equal(toPublic(products).some((p) => p.id === OG || 'active' in p), false)
    assert.throws(() => priceCart([{ productId: OG, variant: 'M', qty: 1 }], 'standard', catalog), CartError)
  })

  it('prices custom products and Stockroom prices exactly, and only in their sizes', () => {
    const catalog = toCatalog(mergeProducts([
      { id: OG, data: { price: 5000 } },
      { id: 'cap-aaaaaa', data: { name: 'Cap', price: 1999, sizes: ['M'], images: [IMG] } },
    ]))
    const priced = priceCart([{ productId: OG, variant: 'L', qty: 2 }, { productId: 'cap-aaaaaa', variant: 'M', qty: 1 }], 'standard', catalog)
    assert.equal(priced.subtotal, 5000 * 2 + 1999)
    assert.throws(() => priceCart([{ productId: 'cap-aaaaaa', variant: 'XL', qty: 1 }], 'standard', catalog), CartError)
  })

  it('accepts only site assets and uploaded photos as product images', () => {
    assert.equal(isProductImage(IMG), true)
    assert.equal(isProductImage('/assets/products/x/1.jpg'), true)
    for (const bad of ['https://evil.example/a.jpg', 'javascript:alert(1)', '/api/image?id=zz', '/assets/../secret.jpg', 'data:image/png;base64,AAAA']) {
      assert.equal(isProductImage(bad), false, bad)
    }
  })

  it('spreads starting stock over sizes', () => {
    assert.deepEqual(distribute(10, ['S', 'M', 'L']), { S: 4, M: 3, L: 3 })
    assert.deepEqual(distribute(0, ['M']), { M: 0 })
  })
})

const useEmulators = process.env.VITE_FIREBASE_PROJECT_ID?.startsWith('demo-') &&
  process.env.FIRESTORE_EMULATOR_HOST?.startsWith('127.0.0.1:') &&
  process.env.FIREBASE_AUTH_EMULATOR_HOST?.startsWith('127.0.0.1:')

describe('Stockroom against the database (emulators)', { skip: !useEmulators && 'start the Firebase emulators to run' }, () => {
  let adminToken = ''
  let shopperToken = ''

  const app = () => getApps()[0] ?? initializeApp({ projectId: process.env.VITE_FIREBASE_PROJECT_ID })
  const db = () => getFirestore(app())

  async function tokenFor(email: string, password: string, admin: boolean) {
    const auth = getAuth(app())
    const user = await auth.getUserByEmail(email).catch(() => auth.createUser({ email, password }))
    await auth.updateUser(user.uid, { password })
    await auth.setCustomUserClaims(user.uid, admin ? { admin: true } : null)
    const res = await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }),
    })
    const body = await res.json() as { idToken: string }
    assert.ok(body.idToken, 'emulator sign-in')
    return body.idToken
  }

  const call = (handler: (r: Request) => Promise<Response>, method: string, body?: unknown, opts: { token?: string; query?: string; headers?: Record<string, string> } = {}) =>
    handler(new Request(`${origin}/api/admin${opts.query ?? ''}`, {
      method,
      headers: { ...storefront, ...(opts.token === undefined ? { authorization: `Bearer ${adminToken}` } : opts.token ? { authorization: `Bearer ${opts.token}` } : {}), ...opts.headers },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    }))

  const shop = async () => {
    const res = await inventoryGet(new Request(`${origin}/api/inventory`, { headers: storefront }))
    assert.equal(res.status, 200)
    return res.json() as Promise<{ products: { id: string; name: string; price: number; sizes: string[] }[]; stock: Record<string, number> }>
  }

  // 1×1 PNG.
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

  before(async () => {
    // Clean slate for the collections these tests own.
    for (const name of ['products', 'productImages', 'inventory', 'orders']) {
      const snap = await db().collection(name).get()
      await Promise.all(snap.docs.map((d) => d.ref.delete()))
    }
    adminToken = await tokenFor('stockroom-admin@example.com', 'test-admin-pass-1', true)
    shopperToken = await tokenFor('shopper@example.com', 'shopper-pass-1', false)
  })

  it('lets only signed-in admins in, and only from the storefront', async () => {
    assert.equal((await call(adminGet, 'GET', undefined, { token: '' })).status, 401)
    assert.equal((await call(adminGet, 'GET', undefined, { token: 'not-a-token' })).status, 401)
    const shopper = await call(adminGet, 'GET', undefined, { token: shopperToken })
    assert.equal(shopper.status, 403)
    assert.match((await shopper.json()).error, /access/)
    for (const [handler, method] of [[adminPost, 'POST'], [adminPatch, 'PATCH'], [adminDelete, 'DELETE']] as const) {
      assert.equal((await call(handler, method, { type: 'stock', id: OG, size: 'M', delta: 5 }, { token: shopperToken, query: `?id=${OG}` })).status, 403)
    }
    const direct = await adminGet(new Request(`${origin}/api/admin`, { headers: { authorization: `Bearer ${adminToken}` } }))
    assert.equal(direct.status, 403, 'requests not sent by the storefront are refused')
    const ok = await call(adminGet, 'GET')
    assert.equal(ok.status, 200)
    const snap = await ok.json()
    assert.deepEqual(snap.products.map((p: { id: string }) => p.id), Object.keys(BASE_PRODUCTS))
    assert.equal(snap.products[0].price, 89.99)
  })

  it('changes one size atomically: parallel taps all count and stock never goes below zero', async () => {
    const results = await Promise.all(Array.from({ length: 15 }, () => call(adminPatch, 'PATCH', { type: 'stock', id: OG, size: 'M', delta: 1 })))
    assert.ok(results.every((r) => r.status === 200))
    assert.equal((await db().collection('inventory').doc(inventoryId(OG, 'M')).get()).get('available'), 15)
    const down = await call(adminPatch, 'PATCH', { type: 'stock', id: OG, size: 'M', delta: -40 })
    assert.equal((await down.json()).available, 0)
    await call(adminPatch, 'PATCH', { type: 'stock', id: OG, size: 'M', delta: 7 })
    assert.equal((await shop()).stock[inventoryId(OG, 'M')], 7, 'shoppers see the new stock')
    for (const bad of [{ size: 'XXXL', delta: 1 }, { size: 'M', delta: 0 }, { size: 'M', delta: 1.5 }, { size: 'M', delta: '5' }]) {
      assert.equal((await call(adminPatch, 'PATCH', { type: 'stock', id: OG, ...bad })).status, 400, JSON.stringify(bad))
    }
    assert.equal((await call(adminPatch, 'PATCH', { type: 'stock', id: 'no-such-product', size: 'M', delta: 1 })).status, 404)
  })

  it('reprices a launch product for the shop, the bag and checkout', async () => {
    assert.equal((await call(adminPatch, 'PATCH', { type: 'product', id: OG, price: 74.5 })).status, 200)
    const doc = (await db().collection('products').doc(OG).get()).data()
    assert.equal(doc?.price, 7450, 'stored in pence')
    assert.equal(doc?.name, undefined, 'only the changed field is stored for a launch product')
    assert.equal((await shop()).products.find((p) => p.id === OG)?.price, 7450)
    const { priced } = prepareCheckout({ items: [{ productId: OG, variant: 'M', qty: 2 }], shipping: 'standard', address }, toCatalog(await loadProducts(db())))
    assert.equal(priced.subtotal, 14900, 'checkout charges the new price')
    for (const price of [0, -1, 0.1, 'abc', 20000, null]) {
      assert.equal((await call(adminPatch, 'PATCH', { type: 'product', id: OG, price })).status, 400, String(price))
    }
    assert.equal((await call(adminPatch, 'PATCH', { type: 'product', id: OG })).status, 400, 'nothing to update')
  })

  it('stores uploaded photos once and serves them with long-lived caching', async () => {
    const up = await call(adminPost, 'POST', { type: 'image', contentType: 'image/png', data: png.toString('base64') })
    assert.equal(up.status, 201)
    const { url } = await up.json()
    assert.match(url, /^\/api\/image\?id=[a-f0-9]{40}$/)
    const again = await (await call(adminPost, 'POST', { type: 'image', contentType: 'image/png', data: png.toString('base64') })).json()
    assert.equal(again.url, url, 'same photo, same URL')
    const img = await imageGet(new Request(origin + url))
    assert.equal(img.status, 200)
    assert.equal(img.headers.get('content-type'), 'image/png')
    assert.match(img.headers.get('cache-control') ?? '', /immutable/)
    assert.deepEqual(Buffer.from(await img.arrayBuffer()), png)
    assert.equal((await imageGet(new Request(`${origin}/api/image?id=${'0'.repeat(40)}`))).status, 404)
    assert.equal((await imageGet(new Request(`${origin}/api/image?id=../../x`))).status, 404)
    // Not an image, a lie about the type, and too big.
    assert.equal((await call(adminPost, 'POST', { type: 'image', contentType: 'image/png', data: Buffer.from('<svg onload=alert(1)>').toString('base64') })).status, 400)
    assert.equal((await call(adminPost, 'POST', { type: 'image', contentType: 'image/jpeg', data: png.toString('base64') })).status, 400)
    assert.equal((await call(adminPost, 'POST', { type: 'image', contentType: 'image/svg+xml', data: png.toString('base64') })).status, 400)
    const huge = Buffer.concat([png, Buffer.alloc(750 * 1024)]).toString('base64')
    assert.equal((await call(adminPost, 'POST', { type: 'image', contentType: 'image/png', data: huge })).status, 400)
    assert.equal((await call(adminPost, 'POST', '{not json')).status, 400)
  })

  let customId = ''
  it('adds a product that shoppers can see and buy, with its starting stock', async () => {
    const { url } = await (await call(adminPost, 'POST', { type: 'image', contentType: 'image/png', data: png.toString('base64') })).json()
    const res = await call(adminPost, 'POST', {
      name: 'Chaos Beanie', price: 24.99, stock: 7, category: 'Accessories', colour: 'black', sizes: ['M', 'L'], description: 'Rib-knit beanie.', images: [url],
    })
    assert.equal(res.status, 201)
    customId = (await res.json()).product.id
    assert.match(customId, /^chaos-beanie-[a-f0-9]{6}$/)
    const { products, stock } = await shop()
    const listed = products.find((p) => p.id === customId)
    assert.equal(listed?.price, 2499)
    assert.deepEqual(listed?.sizes, ['M', 'L'])
    assert.equal(stock[inventoryId(customId, 'M')], 4)
    assert.equal(stock[inventoryId(customId, 'L')], 3)
    const { priced } = prepareCheckout({ items: [{ productId: customId, variant: 'L', qty: 1 }], shipping: 'express', address }, toCatalog(await loadProducts(db())))
    assert.equal(priced.lines[0].name, 'Chaos Beanie')
    assert.equal(priced.total, 2499 + 429)
    const snap = await (await call(adminGet, 'GET')).json()
    assert.equal(snap.products.find((p: { id: string }) => p.id === customId)?.stock, 7)
  })

  it('rejects products that could not be shown or sold properly', async () => {
    const good = { name: 'Tee', price: 20, stock: 1, category: 'T-shirts', sizes: ['M'], images: [IMG] }
    for (const bad of [
      { ...good, name: '  ' }, { ...good, name: 'x'.repeat(101) }, { ...good, price: 0 }, { ...good, sizes: [] },
      { ...good, sizes: ['HUGE'] }, { ...good, images: [] }, { ...good, images: ['https://evil.example/a.jpg'] },
      { ...good, category: 'Weapons' }, { ...good, stock: -1 }, { ...good, stock: 2.5 },
    ]) {
      assert.equal((await call(adminPost, 'POST', bad)).status, 400, JSON.stringify(bad))
    }
  })

  it('takes a product off sale everywhere and puts it back with Undo', async () => {
    assert.equal((await call(adminDelete, 'DELETE', undefined, { query: `?id=${customId}` })).status, 200)
    assert.equal((await shop()).products.some((p) => p.id === customId), false)
    assert.throws(
      () => prepareCheckout({ items: [{ productId: customId, variant: 'M', qty: 1 }], shipping: 'standard', address }, toCatalog(mergeProducts([]))),
    )
    const catalog = toCatalog(await loadProducts(db()))
    assert.throws(() => prepareCheckout({ items: [{ productId: customId, variant: 'M', qty: 1 }], shipping: 'standard', address }, catalog))
    assert.equal((await (await call(adminGet, 'GET')).json()).products.some((p: { id: string }) => p.id === customId), false)
    // Stock is kept while off sale, so Undo brings it back as it was.
    assert.equal((await call(adminPatch, 'PATCH', { type: 'product', id: customId, active: true })).status, 200)
    const { products, stock } = await shop()
    assert.ok(products.some((p) => p.id === customId))
    assert.equal(stock[inventoryId(customId, 'M')], 4)
    assert.equal((await call(adminDelete, 'DELETE', undefined, { query: '?id=does-not-exist' })).status, 404)
  })

  it('shows paid orders with totals and moves them through packing', async () => {
    await db().collection('orders').doc('cs_test_paid_1').set({
      status: 'paid', amountTotal: 18398, createdAt: '2026-12-22T10:00:00.000Z', shipping: { name: 'Sam Buyer' },
      items: [{ productId: OG, name: 'VOXNARO OG TRACKSUIT', variant: 'M', qty: 2, amount: 17998 }],
    })
    await db().collection('orders').doc('cs_test_unpaid').set({ status: 'expired', amountTotal: 999, createdAt: '2026-12-22T11:00:00.000Z', items: [] })
    const snap = await (await call(adminGet, 'GET')).json()
    assert.equal(snap.orders.length, 1, 'only paid orders')
    assert.deepEqual(
      { price: snap.orders[0].price, status: snap.orders[0].status, customer: snap.orders[0].customer, items: snap.orders[0].items },
      { price: 183.98, status: 'new', customer: 'Sam Buyer', items: 2 },
    )
    assert.equal(snap.products.find((p: { id: string }) => p.id === OG).bought, 2)
    assert.equal((await call(adminPatch, 'PATCH', { type: 'order', id: 'cs_test_paid_1', status: 'packed' })).status, 200)
    assert.equal((await db().collection('orders').doc('cs_test_paid_1').get()).get('fulfillmentStatus'), 'packed')
    assert.equal((await call(adminPatch, 'PATCH', { type: 'order', id: 'cs_test_paid_1', status: 'lost' })).status, 400)
    assert.equal((await call(adminPatch, 'PATCH', { type: 'order', id: 'cs_test_missing', status: 'packed' })).status, 404)
    assert.equal((await call(adminPatch, 'PATCH', { type: 'order', id: '../x', status: 'packed' })).status, 400)
    assert.equal((await db().collection('orders').doc('cs_test_missing').get()).exists, false, 'no stray order created')
  })

  it('keeps the shop working when a product document is malformed', async () => {
    await db().collection('products').doc('broken-aaaaaa').set({ name: 42, price: 'free' })
    await db().collection('products').doc(OG).set({ price: 'oops' }, { merge: true })
    const { products } = await shop()
    assert.equal(products.some((p) => p.id === 'broken-aaaaaa'), false)
    assert.equal(products.find((p) => p.id === OG)?.price, 8999, 'bad override falls back to the launch price')
  })
})
