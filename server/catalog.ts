// What VOXNARO sells and what it costs: pricing rules shared by the server and the storefront.
//
// This file is used twice:
//   - by the /api functions, which price the Stripe Checkout Session with the catalog they read
//     from Firestore, so the amount a customer is charged never comes from the browser;
//   - by the storefront, which prices the bag with the catalog from /api/inventory, so the bag
//     shows exactly the total the customer will be charged.
//
// It must stay dependency-free and use only erasable TypeScript (no enums, no imports).
// All amounts are in the smallest currency unit (cents).

export const CURRENCY = 'gbp'

export const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const

export type Product = { name: string; price: number; sizes: readonly string[] }
/** A product as the shop shows it (from /api/inventory). Prices in pence. */
export type PublicProduct = {
  id: string
  name: string
  price: number
  sizes: string[]
  category: string
  colour: string
  description: string
  images: string[]
  builtIn: boolean
  createdAt: string
}

/** Products that can be bought right now, by id. */
export type Catalog = Readonly<Record<string, Product>>

/**
 * The launch range. The admin Stockroom can rename, reprice or hide these and add new products;
 * those changes live in Firestore "products" and are merged over this list by server/products.ts.
 */
export const BASE_PRODUCTS: Catalog = {
  'voxnaro-og-tracksuit': { name: 'VOXNARO OG TRACKSUIT', price: 8999, sizes: APPAREL_SIZES },
  'crowned-by-chaos-black': { name: 'VOXNARO CROWNED BY CHAOS - BLACK', price: 10999, sizes: APPAREL_SIZES },
  'crowned-by-chaos-grey': { name: 'VOXNARO CROWNED BY CHAOS - GREY', price: 10999, sizes: APPAREL_SIZES },
}

// The browser keeps the catalog it last loaded from /api/inventory here, so every page and the bag
// price from the same list. Server code always passes the catalog it read from Firestore explicitly.
let activeCatalog: Catalog = BASE_PRODUCTS
export const getActiveCatalog = (): Catalog => activeCatalog
export function setActiveCatalog(catalog: Catalog) {
  activeCatalog = catalog
}

// Other ids that may appear in links for the same products.
const ALIASES: Record<string, string> = {
  'og-tracksuit': 'voxnaro-og-tracksuit',
}

/** Canonical product id for any id used on the site, or null when it is not for sale. */
export function resolveProductId(id: string, catalog: Catalog = activeCatalog): string | null {
  const key = ALIASES[id] ?? id
  return Object.hasOwn(catalog, key) ? key : null
}

export type ShippingId = 'standard' | 'express'
/** `days` is the delivery estimate: [fewest, most]. */
export type ShippingOption = { label: string; amount: number; days: readonly [number, number]; collectAddress: boolean }

export const SHIPPING: Record<ShippingId, ShippingOption> = {
  // Tracked delivery anywhere in the UK, charged on every order.
  standard: { label: 'STANDARD DELIVERY', amount: 329, days: [3, 5], collectAddress: true },
  express: { label: 'EXPRESS DELIVERY', amount: 429, days: [2, 3], collectAddress: true },
}

export const isShippingId =(v: unknown): v is ShippingId => typeof v === 'string' && Object.prototype.hasOwnProperty.call(SHIPPING, v)

// "Buy the full look" bundles: every complete set in the bag takes `amountOff` off. None at launch.
export const BUNDLES: { id: string; label: string; productIds: string[]; amountOff: number }[] = []

// Bag-level offer shown on the Dispatch Bag: 3 or more different pieces take £30 off.
export const MULTI_PIECE = { label: 'Bundle Discount', minLines: 3, amountOff: 3000 }

export const MAX_QTY_PER_LINE = 10
export const MAX_LINES = 30

export type CartLineInput = { productId: string; variant?: string; qty: number }

export type PricedLine = {
  productId: string
  name: string
  variant: string
  qty: number
  unitAmount: number
  amount: number
}

export type PricedCart = {
  lines: PricedLine[]
  subtotal: number
  discounts: { label: string; amount: number }[]
  discountTotal: number
  shipping: { id: ShippingId; label: string; amount: number }
  total: number
}

export class CartError extends Error {}

/** Sizes a product is sold in. */
export function productVariants(id: string, catalog: Catalog = activeCatalog): readonly string[] {
  return Object.hasOwn(catalog, id) ? catalog[id].sizes : []
}

export const inventoryId = (productId: string, variant: string) =>
  `${productId}--${variant.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

export function availableUnits(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : 0
}

/**
 * Prices a bag. Throws CartError for anything that cannot be sold as asked
 * (unknown product, bad quantity, empty bag, unknown shipping method).
 */
export function priceCart(input: readonly CartLineInput[], shippingId: ShippingId, catalog: Catalog = activeCatalog): PricedCart {
  if (!Array.isArray(input) || input.length === 0) throw new CartError('Your bag is empty.')
  if (input.length > MAX_LINES) throw new CartError('Too many different items in one order.')
  if (!isShippingId(shippingId)) throw new CartError('Unknown delivery method.')

  const byVariant = new Map<string, PricedLine>()
  for (const raw of input) {
    const productId = typeof raw?.productId === 'string' ? resolveProductId(raw.productId, catalog) : null
    if (!productId) throw new CartError('An item in your bag is no longer available.')
    const variant = raw.variant ?? ''
    if (!productVariants(productId, catalog).includes(variant)) throw new CartError(`Choose a valid size and color for ${catalog[productId].name}.`)
    const key = inventoryId(productId, variant)
    const qty = raw.qty + (byVariant.get(key)?.qty ?? 0)
    if (!Number.isInteger(raw.qty) || raw.qty < 1 || qty > MAX_QTY_PER_LINE) {
      throw new CartError(`Quantity must be between 1 and ${MAX_QTY_PER_LINE}.`)
    }
    const product = catalog[productId]
    byVariant.set(key, { productId, name: product.name, variant, qty, unitAmount: product.price, amount: product.price * qty })
  }
  const lines = [...byVariant.values()].sort((a, b) => inventoryId(a.productId, a.variant).localeCompare(inventoryId(b.productId, b.variant)))

  const subtotal = lines.reduce((n, l) => n + l.amount, 0)

  // Bundles: allocate each piece to at most one complete set.
  const remaining = new Map<string, number>()
  for (const l of lines) remaining.set(l.productId, (remaining.get(l.productId) ?? 0) + l.qty)
  if ([...remaining.values()].some((qty) => qty > MAX_QTY_PER_LINE)) throw new CartError(`Maximum ${MAX_QTY_PER_LINE} units per product.`)
  const discounts: { label: string; amount: number }[] = []
  for (const b of BUNDLES) {
    const sets = Math.min(...b.productIds.map((id) => remaining.get(id) ?? 0))
    if (sets > 0) {
      for (const id of b.productIds) remaining.set(id, (remaining.get(id) ?? 0) - sets)
      discounts.push({ label: sets > 1 ? `${b.label} ×${sets}` : b.label, amount: b.amountOff * sets })
    }
  }
  if (discounts.length === 0 && remaining.size >= MULTI_PIECE.minLines) {
    discounts.push({ label: MULTI_PIECE.label, amount: MULTI_PIECE.amountOff })
  }

  // A discount can never take the items below zero.
  const discountTotal = Math.min(subtotal, discounts.reduce((n, d) => n + d.amount, 0))
  const ship = SHIPPING[shippingId]
  const shippingAmount = ship.amount
  return {
    lines,
    subtotal,
    discounts,
    discountTotal,
    shipping: { id: shippingId, label: ship.label, amount: shippingAmount },
    total: subtotal - discountTotal + shippingAmount,
  }
}
