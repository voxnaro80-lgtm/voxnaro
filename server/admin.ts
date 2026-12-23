// Firestore reads and writes for the VOXNARO Stockroom (/api/admin).
//
// The Stockroom edits the same data the shop reads, so a change is live for shoppers on their next
// stock refresh (within ~45 s: 15 s server cache + 30 s browser refresh):
//   products/{id}                  name, price (pence), sizes, category, colour, description, images, active
//   inventory/{id}--{size}         available (units on sale; checkout reserves from it in a transaction)
//   productImages/{sha1}           uploaded photos, served by /api/image
//   orders/{sessionId}             written by the Stripe webhook; the Stockroom sets fulfillmentStatus
import { createHash, randomBytes } from 'node:crypto'
import { FieldValue, type Firestore } from 'firebase-admin/firestore'
import { availableUnits, BASE_PRODUCTS, inventoryId } from './catalog.js'
import { firebaseAuth } from './runtime.js'
import {
  isProductImage,
  loadProducts,
  MAX_PRICE_PENCE,
  mergeProducts,
  PRODUCT_CATEGORIES,
  PRODUCT_SIZES,
  PRODUCTS_COLLECTION,
  type CatalogProduct,
} from './products.js'

export type FulfillmentStatus = 'new' | 'packed' | 'shipped' | 'delivered'
export const FULFILLMENT_FLOW: readonly FulfillmentStatus[] = ['new', 'packed', 'shipped', 'delivered']

export type AdminProduct = {
  id: string
  name: string
  price: number // pounds
  stock: number
  bought: number
  category: string
  colour: string
  sizes: string[]
  sizeStock: Record<string, number>
  description: string
  images: string[]
  createdAt: string
  builtIn: boolean
}

export type AdminOrder = {
  id: string
  orderNumber: string
  customer: string
  productId: string
  productName: string
  size: string
  items: number
  price: number // pounds
  status: FulfillmentStatus
  createdAt: string
}

export class AdminAuthError extends Error {}
export class AdminForbiddenError extends Error {}
export class AdminInputError extends Error {}
export class AdminNotFoundError extends Error {}

export const MAX_STOCK_PER_SIZE = 9_999
export const MAX_IMAGE_BYTES = 700 * 1024
const ORDERS_SHOWN = 200

/**
 * Admins are accounts with the custom claim admin: true (set by scripts/create-admin.mjs), or a
 * verified email listed in ADMIN_EMAILS. The token is checked for revocation, so disabling the
 * account or revoking its sessions locks it out immediately.
 */
export async function requireAdminUser(request: Request): Promise<{ uid: string; email?: string }> {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) throw new AdminAuthError('Sign in with the admin account.')
  let decoded
  try {
    decoded = await firebaseAuth().verifyIdToken(token, true)
  } catch {
    throw new AdminAuthError('Your session expired. Sign in again.')
  }
  const allowlist = (process.env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
  const email = decoded.email_verified ? decoded.email?.toLowerCase() : undefined
  if (decoded.admin !== true && !(email && allowlist.includes(email))) {
    throw new AdminForbiddenError('This account does not have Stockroom access.')
  }
  return { uid: decoded.uid, email }
}

const pounds = (pence: number) => Math.round(pence) / 100

function penceFromPounds(value: unknown): number {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN
  const pence = Math.round(n * 100)
  if (!Number.isFinite(n) || pence < 50 || pence > MAX_PRICE_PENCE) throw new AdminInputError('Enter a price between £0.50 and £10,000.')
  return pence
}

function text(value: unknown, max: number, label: string, required = false): string | undefined {
  if (value === undefined) return undefined
  if (typeof value !== 'string') throw new AdminInputError(`Invalid ${label}.`)
  const t = value.trim()
  if (required && !t) throw new AdminInputError(`Enter a ${label}.`)
  if (t.length > max) throw new AdminInputError(`The ${label} can be at most ${max} characters.`)
  return t
}

function sizesFrom(value: unknown): string[] {
  const sizes = Array.isArray(value) ? PRODUCT_SIZES.filter((s) => value.includes(s)) : []
  if (sizes.length === 0) throw new AdminInputError('Select at least one size (XS–XXL).')
  return sizes
}

function categoryFrom(value: unknown): string {
  const c = text(value, 60, 'category') || PRODUCT_CATEGORIES[0]
  if (!(PRODUCT_CATEGORIES as readonly string[]).includes(c)) throw new AdminInputError('Choose a category from the list.')
  return c
}

const stockCount = (value: unknown) => {
  const n = Number(value ?? 0)
  if (!Number.isInteger(n) || n < 0 || n > MAX_STOCK_PER_SIZE * PRODUCT_SIZES.length) throw new AdminInputError('Enter a whole number of pieces.')
  return n
}

/** Spreads a total over the sizes, earlier sizes taking the remainder. */
export function distribute(total: number, sizes: readonly string[]): Record<string, number> {
  const base = Math.floor(total / sizes.length)
  const extra = total % sizes.length
  return Object.fromEntries(sizes.map((s, i) => [s, base + (i < extra ? 1 : 0)]))
}

const slug = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'product'

/**
 * Everything the Stockroom shows, in four reads: the products query, one batched read of their
 * stock, and the most recent orders. "Bought" counts paid units in those orders.
 */
export async function readAdminSnapshot(db: Firestore): Promise<{ products: AdminProduct[]; orders: AdminOrder[] }> {
  const [catalog, ordersSnap] = await Promise.all([
    loadProducts(db),
    db.collection('orders').orderBy('createdAt', 'desc').limit(ORDERS_SHOWN).get(),
  ])
  const live = catalog.filter((p) => p.active)
  const refs = live.flatMap((p) => p.sizes.map((s) => db.collection('inventory').doc(inventoryId(p.id, s))))
  const stockDocs = refs.length ? await db.getAll(...refs, { fieldMask: ['available'] }) : []
  const stockById = new Map(stockDocs.map((d) => [d.id, availableUnits(d.get('available'))]))

  const bought = new Map<string, number>()
  const orders: AdminOrder[] = []
  for (const doc of ordersSnap.docs) {
    const d = doc.data()
    if (d.status !== 'paid') continue
    const items = (Array.isArray(d.items) ? d.items : []) as { productId?: unknown; name?: unknown; variant?: unknown; qty?: unknown }[]
    let units = 0
    for (const item of items) {
      const qty = Number.isInteger(item.qty) ? (item.qty as number) : 1
      units += qty
      if (typeof item.productId === 'string') bought.set(item.productId, (bought.get(item.productId) ?? 0) + qty)
    }
    const first = items[0] ?? {}
    const firstName = typeof first.name === 'string' ? first.name : 'Order item'
    orders.push({
      id: doc.id,
      orderNumber: `#${doc.id.slice(-6).toUpperCase()}`,
      customer: d.shipping?.name || d.customer?.name || d.customer?.email || 'Customer',
      productId: typeof first.productId === 'string' ? first.productId : '',
      productName: items.length > 1 ? `${firstName} + ${items.length - 1} more` : firstName,
      size: typeof first.variant === 'string' ? first.variant : '',
      items: units,
      price: typeof d.amountTotal === 'number' ? pounds(d.amountTotal) : 0,
      status: FULFILLMENT_FLOW.includes(d.fulfillmentStatus) ? d.fulfillmentStatus : 'new',
      createdAt: typeof d.createdAt === 'string' ? d.createdAt : '',
    })
  }

  const products = live.map((p): AdminProduct => {
    const sizeStock = Object.fromEntries(p.sizes.map((s) => [s, stockById.get(inventoryId(p.id, s)) ?? 0]))
    return {
      id: p.id,
      name: p.name,
      price: pounds(p.price),
      stock: Object.values(sizeStock).reduce((a, b) => a + b, 0),
      bought: bought.get(p.id) ?? 0,
      category: p.category,
      colour: p.colour,
      sizes: p.sizes,
      sizeStock,
      description: p.description,
      images: p.images.length ? p.images : [`/assets/products/${p.id}/1-thumb.jpg`],
      createdAt: p.createdAt,
      builtIn: p.builtIn,
    }
  })
  return { products, orders }
}

/** Adds a product and its starting stock in one atomic batch. */
export async function createProduct(db: Firestore, raw: unknown): Promise<CatalogProduct> {
  if (!raw || typeof raw !== 'object') throw new AdminInputError('Invalid product.')
  const d = raw as Record<string, unknown>
  const name = text(d.name, 100, 'product name', true)!
  const price = penceFromPounds(d.price)
  const sizes = sizesFrom(d.sizes)
  const category = categoryFrom(d.category)
  const colour = (text(d.colour, 30, 'colour') ?? '').toUpperCase()
  const description = text(d.description, 1000, 'description') ?? ''
  const images = Array.isArray(d.images) ? d.images : []
  if (images.length === 0) throw new AdminInputError('Add at least one photo.')
  if (images.length > 6 || !images.every(isProductImage)) throw new AdminInputError('Upload the photos again (up to 6).')
  const total = stockCount(d.stock)

  const id = `${slug(name)}-${randomBytes(3).toString('hex')}`
  if (Object.hasOwn(BASE_PRODUCTS, id)) throw new AdminInputError('Choose a different product name.')
  const createdAt = new Date().toISOString()
  const product: CatalogProduct = {
    id, name, price, sizes, category, colour, description, images: images as string[], builtIn: false, active: true, createdAt,
  }
  const batch = db.batch()
  const { id: _id, builtIn: _builtIn, ...doc } = product
  batch.create(db.collection(PRODUCTS_COLLECTION).doc(id), { ...doc, updatedAt: FieldValue.serverTimestamp() })
  for (const [size, qty] of Object.entries(distribute(total, sizes))) {
    batch.set(db.collection('inventory').doc(inventoryId(id, size)), { available: qty })
  }
  await batch.commit()
  return product
}

async function findProduct(db: Firestore, id: unknown): Promise<CatalogProduct> {
  if (typeof id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(id)) throw new AdminInputError('Missing product id.')
  if (Object.hasOwn(BASE_PRODUCTS, id)) {
    return (await loadProducts(db)).find((p) => p.id === id)!
  }
  const doc = await db.collection(PRODUCTS_COLLECTION).doc(id).get()
  if (!doc.exists) throw new AdminNotFoundError('That product no longer exists.')
  // Same merge rules as the shop, so a product reads exactly as shoppers see it.
  const product = mergeProducts([{ id, data: doc.data() ?? {} }]).find((p) => p.id === id)
  if (!product) throw new AdminNotFoundError('That product no longer exists.')
  return product
}

/** Edits a product's details. Launch products get an override document holding only what changed. */
export async function updateProduct(db: Firestore, body: Record<string, unknown>): Promise<void> {
  const { id } = await findProduct(db, body.id)
  const updates: Record<string, unknown> = {}
  if (body.name !== undefined) updates.name = text(body.name, 100, 'product name', true)
  if (body.price !== undefined) updates.price = penceFromPounds(body.price)
  if (body.description !== undefined) updates.description = text(body.description, 1000, 'description')
  if (body.category !== undefined) updates.category = categoryFrom(body.category)
  if (body.colour !== undefined) updates.colour = (text(body.colour, 30, 'colour') ?? '').toUpperCase()
  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') throw new AdminInputError('Invalid product state.')
    updates.active = body.active
  }
  if (Object.keys(updates).length === 0) throw new AdminInputError('Nothing to update.')
  await db.collection(PRODUCTS_COLLECTION).doc(id).set({ ...updates, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
}

/**
 * Changes one size's stock by `delta` and returns the new count. Both ways are atomic alongside
 * checkouts reserving the same size:
 *   - adding is a single server-side increment (no read, never conflicts, however fast the taps);
 *   - taking away runs in a transaction so the count never goes below zero.
 */
export async function adjustStock(db: Firestore, body: Record<string, unknown>): Promise<number> {
  const product = await findProduct(db, body.id)
  const size = String(body.size ?? '')
  if (!product.sizes.includes(size)) throw new AdminInputError('That size is not sold for this product.')
  const delta = typeof body.delta === 'number' ? body.delta : NaN
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > MAX_STOCK_PER_SIZE) throw new AdminInputError('Invalid stock change.')
  const ref = db.collection('inventory').doc(inventoryId(product.id, size))
  if (delta > 0) {
    await ref.set({ available: FieldValue.increment(delta) }, { merge: true })
    return availableUnits((await ref.get()).get('available'))
  }
  return db.runTransaction(async (t) => {
    const current = availableUnits((await t.get(ref)).get('available'))
    const next = Math.max(0, current + delta)
    if (next !== current) t.set(ref, { available: next }, { merge: true })
    return next
  })
}

/** Moves a paid order along the packing flow. One write; fails cleanly if the order does not exist. */
export async function updateOrderStatus(db: Firestore, id: unknown, status: unknown): Promise<void> {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_]{1,255}$/.test(id)) throw new AdminInputError('Missing order id.')
  if (typeof status !== 'string' || !FULFILLMENT_FLOW.includes(status as FulfillmentStatus)) {
    throw new AdminInputError('Invalid fulfilment status.')
  }
  try {
    await db.collection('orders').doc(id).update({ fulfillmentStatus: status, updatedAt: FieldValue.serverTimestamp() })
  } catch (e) {
    if ((e as { code?: number }).code === 5) throw new AdminNotFoundError('Order not found.')
    throw e
  }
}

const IMAGE_TYPES: Record<string, (b: Buffer) => boolean> = {
  'image/webp': (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP',
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
}

/**
 * Stores an uploaded photo (already resized in the browser) and returns its URL. The id is the
 * content hash, so the same photo is stored once and its URL can be cached forever.
 */
export async function saveImage(db: Firestore, body: Record<string, unknown>): Promise<string> {
  const type = String(body.contentType ?? '')
  const check = IMAGE_TYPES[type]
  if (!check || typeof body.data !== 'string') throw new AdminInputError('Upload a JPG, PNG or WebP photo.')
  const bytes = Buffer.from(body.data, 'base64')
  if (bytes.length === 0 || !check(bytes)) throw new AdminInputError('That file is not a valid photo.')
  if (bytes.length > MAX_IMAGE_BYTES) throw new AdminInputError('That photo is too large. Use one under 700 KB.')
  const id = createHash('sha1').update(bytes).digest('hex')
  await db.collection('productImages').doc(id).set({ data: bytes, contentType: type, size: bytes.length, createdAt: new Date().toISOString() })
  return `/api/image?id=${id}`
}
