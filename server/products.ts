// The product catalog as stored in Firestore "products", merged over the launch range in catalog.ts.
//
// One document per product, id = product id:
//   { name, price (pence), sizes, category, colour, description, images, active, createdAt, updatedAt }
// A launch product needs no document; when the Stockroom edits one, its document holds only the
// fields that were changed. Removing a product sets active: false (orders keep pointing at it).
//
// Stock is not stored here: it lives in "inventory/{productId}--{size}" { available }, which checkout
// reserves from in a transaction.
import type { Firestore } from 'firebase-admin/firestore'
import { APPAREL_SIZES, BASE_PRODUCTS, type Catalog, type PublicProduct } from './catalog.js'

export const PRODUCTS_COLLECTION = 'products'
export const PRODUCT_SIZES: readonly string[] = APPAREL_SIZES
export const PRODUCT_CATEGORIES = ['Tracksuits', 'Hoodies and sweats', 'T-shirts', 'Joggers', 'Accessories'] as const
export const MAX_PRICE_PENCE = 10_000_00

/** A product with its on-sale flag; shoppers receive only active ones, without the flag. */
export type CatalogProduct = PublicProduct & { active: boolean }
export type { PublicProduct }

const BUILT_IN_CREATED = '2026-12-01T00:00:00.000Z'

/** Product photos are either bundled site assets or images uploaded through the Stockroom. */
export const isProductImage = (url: unknown): url is string =>
  typeof url === 'string' &&
  (/^\/api\/image\?id=[a-f0-9]{40}$/.test(url) || /^\/assets\/[A-Za-z0-9_\-/]+\.(?:jpe?g|png|webp|avif)$/.test(url))

const cleanText = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined)
const cleanPrice = (v: unknown) => (typeof v === 'number' && Number.isSafeInteger(v) && v > 0 && v <= MAX_PRICE_PENCE ? v : undefined)
const cleanSizes = (v: unknown) => {
  if (!Array.isArray(v)) return undefined
  const sizes = PRODUCT_SIZES.filter((s) => v.includes(s))
  return sizes.length > 0 ? sizes : undefined
}
const cleanImages = (v: unknown) => (Array.isArray(v) ? v.filter(isProductImage).slice(0, 6) : undefined)

/**
 * Merges Firestore product documents over the launch range. Pure, so it is unit-tested without a
 * database. Documents with bad fields fall back to the defaults instead of breaking the shop.
 */
export function mergeProducts(docs: readonly { id: string; data: Record<string, unknown> }[]): CatalogProduct[] {
  const byId = new Map<string, Record<string, unknown>>(docs.map((d) => [d.id, d.data]))
  const builtIn: CatalogProduct[] = Object.entries(BASE_PRODUCTS).map(([id, base]) => {
    const d = byId.get(id) ?? {}
    return {
      id,
      name: cleanText(d.name, 100) || base.name,
      price: cleanPrice(d.price) ?? base.price,
      sizes: cleanSizes(d.sizes) ?? [...base.sizes],
      category: cleanText(d.category, 60) || 'Tracksuits',
      colour: cleanText(d.colour, 30) ?? '',
      description: cleanText(d.description, 1000) ?? '',
      images: cleanImages(d.images) ?? [],
      builtIn: true,
      active: d.active !== false,
      createdAt: BUILT_IN_CREATED,
    }
  })

  const custom: CatalogProduct[] = []
  for (const { id, data: d } of docs) {
    if (Object.hasOwn(BASE_PRODUCTS, id)) continue
    const name = cleanText(d.name, 100)
    const price = cleanPrice(d.price)
    const sizes = cleanSizes(d.sizes)
    const images = cleanImages(d.images)
    // A document without a name, price, size or photo cannot be shown or sold.
    if (!name || !price || !sizes || !images?.length) continue
    custom.push({
      id,
      name,
      price,
      sizes,
      category: cleanText(d.category, 60) || 'Tracksuits',
      colour: cleanText(d.colour, 30) ?? '',
      description: cleanText(d.description, 1000) ?? '',
      images,
      builtIn: false,
      active: d.active !== false,
      createdAt: typeof d.createdAt === 'string' ? d.createdAt : BUILT_IN_CREATED,
    })
  }
  // Launch range first, then the newest additions.
  custom.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return [...builtIn, ...custom]
}

/** Pricing view of the products that are on sale. */
export function toCatalog(products: readonly CatalogProduct[]): Catalog {
  return Object.fromEntries(products.filter((p) => p.active).map((p) => [p.id, { name: p.name, price: p.price, sizes: p.sizes }]))
}

export const toPublic = (products: readonly CatalogProduct[]): PublicProduct[] =>
  products.filter((p) => p.active).map(({ active: _active, ...p }) => p)

/** Reads every product document (one small query; the range is a few dozen products at most). */
export async function loadProducts(db: Firestore): Promise<CatalogProduct[]> {
  const snap = await db.collection(PRODUCTS_COLLECTION).get()
  return mergeProducts(snap.docs.map((doc) => ({ id: doc.id, data: doc.data() })))
}
