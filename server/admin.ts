// Shared types and Firestore helpers for the VOXNARO Stockroom admin API.
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { FieldValue, getFirestore, type Firestore } from 'firebase-admin/firestore'
import { availableUnits, inventoryId } from './catalog.js'

export const ADMIN_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const
export type AdminSize = (typeof ADMIN_SIZES)[number]

export type FulfillmentStatus = 'new' | 'packed' | 'shipped' | 'delivered'
export const FULFILLMENT_FLOW: readonly FulfillmentStatus[] = ['new', 'packed', 'shipped', 'delivered']

export type AdminProduct = {
  id: string
  name: string
  price: number // GBP pounds
  stock: number
  bought: number
  category: string
  sizes: AdminSize[]
  sizeStock?: Partial<Record<AdminSize, number>>
  description: string
  images: string[]
  createdAt: string
  isCustom?: boolean
}

export type AdminOrder = {
  id: string
  orderNumber: string
  customer: string
  productId: string
  productName: string
  size: AdminSize | string
  price: number // GBP pounds
  status: FulfillmentStatus
  createdAt: string
}

export class AdminConfigError extends Error {}
export class AdminAuthError extends Error {}
export class AdminInputError extends Error {}

export function isAdminBackendConfigured(): boolean {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID?.trim()
  if (!projectId) return false
  if (!process.env.VERCEL && process.env.FIREBASE_AUTH_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST) {
    return true
  }
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT?.trim())
}

function getAdminApp() {
  const existing = getApps()[0]
  if (existing) return existing
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID?.trim()
  if (!projectId) throw new AdminConfigError('VITE_FIREBASE_PROJECT_ID is not set')
  if (!process.env.VERCEL && process.env.FIREBASE_AUTH_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId })
  }
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim()
  if (!raw) throw new AdminConfigError('FIREBASE_SERVICE_ACCOUNT is not set')
  try {
    const account = JSON.parse(raw)
    if (account.project_id !== projectId) throw new Error('Firebase project mismatch')
    return initializeApp({ credential: cert(account), projectId })
  } catch {
    throw new AdminConfigError('FIREBASE_SERVICE_ACCOUNT is invalid or belongs to a different Firebase project')
  }
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp())
}

export async function requireAdminUser(request: Request): Promise<{ uid: string; email?: string }> {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) throw new AdminAuthError('Sign in with an admin account to manage live data.')
  const auth = getAuth(getAdminApp())
  let decoded
  try {
    decoded = await auth.verifyIdToken(token, true)
  } catch {
    throw new AdminAuthError('Your session expired. Sign in again.')
  }
  const allowlist = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  const email = decoded.email_verified ? decoded.email?.toLowerCase() : undefined
  const isClaimAdmin = decoded.admin === true
  const isAllowlisted = Boolean(email && allowlist.includes(email))
  if (!isClaimAdmin && !isAllowlisted) {
    throw new AdminAuthError('This account does not have stockroom admin access.')
  }
  return { uid: decoded.uid, email }
}

const slugify = (name: string) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || `product-${Date.now()}`

export async function readAdminSnapshot(db: Firestore): Promise<{ products: AdminProduct[]; orders: AdminOrder[] }> {
  const [productsSnap, ordersSnap, inventorySnap] = await Promise.all([
    db.collection('adminProducts').orderBy('createdAt', 'desc').get(),
    db.collection('orders').orderBy('createdAt', 'desc').limit(100).get(),
    db.collection('inventory').get(),
  ])

  const stockByProduct = new Map<string, number>()
  const sizeStockByProduct = new Map<string, Partial<Record<AdminSize, number>>>()
  for (const doc of inventorySnap.docs) {
    const qty = availableUnits(doc.get('available'))
    const [prodId, rawSize] = doc.id.split('--')
    if (!prodId) continue
    stockByProduct.set(prodId, (stockByProduct.get(prodId) ?? 0) + qty)
    const upper = rawSize?.toUpperCase() as AdminSize | undefined
    if (upper && (ADMIN_SIZES as readonly string[]).includes(upper)) {
      const current = sizeStockByProduct.get(prodId) ?? {}
      current[upper] = qty
      sizeStockByProduct.set(prodId, current)
    }
  }

  const boughtByProduct = new Map<string, number>()
  const orders: AdminOrder[] = []
  let seq = 1000
  for (const doc of ordersSnap.docs) {
    const d = doc.data()
    if (d.status !== 'paid') continue
    const items = Array.isArray(d.items) ? d.items : []
    for (const item of items) {
      const pid = typeof item?.productId === 'string' ? item.productId : ''
      const qty = typeof item?.qty === 'number' && Number.isFinite(item.qty) ? item.qty : 1
      if (pid) boughtByProduct.set(pid, (boughtByProduct.get(pid) ?? 0) + qty)
    }
    const first = items[0] ?? {}
    const rawFulfillment = d.fulfillmentStatus
    const status: FulfillmentStatus = FULFILLMENT_FLOW.includes(rawFulfillment) ? rawFulfillment : 'new'
    const amountTotal = typeof d.amountTotal === 'number' ? Math.round(d.amountTotal / 100) : Math.round((first.amount ?? 0) / 100)
    orders.push({
      id: doc.id,
      orderNumber: typeof d.orderNumber === 'string' ? d.orderNumber : `#${doc.id.slice(-4).toUpperCase() || String(++seq)}`,
      customer: d.shipping?.name || d.customer?.name || d.customer?.email || 'Customer',
      productId: typeof first.productId === 'string' ? first.productId : '',
      productName: typeof first.name === 'string' ? first.name : 'Order item',
      size: typeof first.variant === 'string' && first.variant ? first.variant : 'M',
      price: amountTotal,
      status,
      createdAt: typeof d.createdAt === 'string' ? d.createdAt : new Date().toISOString(),
    })
  }

  const products: AdminProduct[] = productsSnap.docs
    .filter((doc) => doc.get('removed') !== true)
    .map((doc) => {
      const d = doc.data()
      const sizes = Array.isArray(d.sizes)
        ? (d.sizes.filter((s: unknown): s is AdminSize => typeof s === 'string' && (ADMIN_SIZES as readonly string[]).includes(s)))
        : [...ADMIN_SIZES]
      const computedStock = stockByProduct.get(doc.id)
      return {
        id: doc.id,
        name: String(d.name ?? doc.id),
        price: typeof d.price === 'number' ? d.price : 0,
        stock: typeof computedStock === 'number' ? computedStock : typeof d.stock === 'number' ? d.stock : 0,
        bought: boughtByProduct.get(doc.id) ?? (typeof d.bought === 'number' ? d.bought : 0),
        category: String(d.category ?? 'Hoodies and sweats'),
        sizes: sizes.length > 0 ? sizes : [...ADMIN_SIZES],
        sizeStock: sizeStockByProduct.get(doc.id),
        description: String(d.description ?? ''),
        images: Array.isArray(d.images) ? d.images.filter((u: unknown): u is string => typeof u === 'string') : [],
        createdAt: typeof d.createdAt === 'string' ? d.createdAt : new Date().toISOString(),
        isCustom: Boolean(d.isCustom),
      }
    })

  return { products, orders }
}

export function validateNewProduct(raw: unknown): Omit<AdminProduct, 'id' | 'bought' | 'createdAt' | 'isCustom'> & { id: string } {
  if (!raw || typeof raw !== 'object') throw new AdminInputError('Invalid product payload.')
  const d = raw as Record<string, unknown>
  const name = typeof d.name === 'string' ? d.name.trim() : ''
  if (!name || name.length > 100) throw new AdminInputError('Enter a product name (max 100 characters).')
  const price = Number(d.price)
  if (!Number.isFinite(price) || price <= 0 || price > 100_000) throw new AdminInputError('Enter a valid price in £.')
  const stock = Math.max(0, Math.floor(Number(d.stock) || 0))
  const category = typeof d.category === 'string' && d.category.trim() ? d.category.trim().slice(0, 60) : 'Hoodies and sweats'
  const rawSizes = Array.isArray(d.sizes) ? d.sizes : [...ADMIN_SIZES]
  const sizes = rawSizes.filter((s): s is AdminSize => typeof s === 'string' && (ADMIN_SIZES as readonly string[]).includes(s))
  if (sizes.length === 0) throw new AdminInputError('Select at least one size (XS–XXL).')
  const description = typeof d.description === 'string' ? d.description.trim().slice(0, 1000) : ''
  const images = Array.isArray(d.images)
    ? d.images.filter((img): img is string => typeof img === 'string' && img.length > 0 && img.length < 2_500_000).slice(0, 6)
    : []
  return {
    id: `${slugify(name)}-${Date.now().toString(36).slice(-4)}`,
    name,
    price: Math.round(price * 100) / 100,
    stock,
    category,
    sizes,
    description,
    images,
  }
}

export async function createAdminProduct(db: Firestore, raw: unknown): Promise<AdminProduct> {
  const input = validateNewProduct(raw)
  const createdAt = new Date().toISOString()
  const product: AdminProduct = { ...input, bought: 0, createdAt, isCustom: true }
  const batch = db.batch()
  batch.set(db.collection('adminProducts').doc(product.id), { ...product, removed: false, updatedAt: FieldValue.serverTimestamp() })
  const perSize = Math.floor(product.stock / product.sizes.length)
  let remainder = product.stock % product.sizes.length
  const sizeStock: Partial<Record<AdminSize, number>> = {}
  for (const size of product.sizes) {
    const qty = perSize + (remainder > 0 ? 1 : 0)
    if (remainder > 0) remainder -= 1
    sizeStock[size] = qty
    batch.set(db.collection('inventory').doc(inventoryId(product.id, size)), { available: qty }, { merge: true })
  }
  await batch.commit()
  return { ...product, sizeStock }
}

export async function updateAdminOrderStatus(db: Firestore, id: string, status: unknown) {
  if (!id || typeof id !== 'string') throw new AdminInputError('Missing order id.')
  if (typeof status !== 'string' || !FULFILLMENT_FLOW.includes(status as FulfillmentStatus)) {
    throw new AdminInputError('Invalid fulfillment status.')
  }
  const ref = db.collection('orders').doc(id)
  if (!(await ref.get()).exists) throw new AdminInputError('Order not found.')
  await ref.update({ fulfillmentStatus: status, updatedAt: FieldValue.serverTimestamp() })
}

export async function updateAdminProduct(db: Firestore, body: Record<string, unknown>) {
  const id = typeof body.id === 'string' ? body.id : ''
  if (!id) throw new AdminInputError('Missing product id.')
  const ref = db.collection('adminProducts').doc(id)
  const updates: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() }
  if (body.price !== undefined) {
    const price = Number(body.price)
    if (!Number.isFinite(price) || price < 0 || price > 100_000) throw new AdminInputError('Invalid price.')
    updates.price = Math.round(price * 100) / 100
  }
  if (body.stock !== undefined) {
    const stock = Math.max(0, Math.floor(Number(body.stock)))
    if (!Number.isFinite(stock)) throw new AdminInputError('Invalid stock count.')
    updates.stock = stock
  }
  await ref.set(updates, { merge: true })
}

export async function removeAdminProduct(db: Firestore, id: string) {
  if (!id) throw new AdminInputError('Missing product id.')
  const batch = db.batch()
  batch.set(db.collection('adminProducts').doc(id), { removed: true, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
  for (const size of ADMIN_SIZES) {
    batch.set(db.collection('inventory').doc(inventoryId(id, size)), { available: 0 }, { merge: true })
  }
  await batch.commit()
}
