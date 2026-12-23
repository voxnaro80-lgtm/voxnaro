// Types and helpers for the VOXNARO Stockroom. The data itself always comes from /api/admin
// (Firestore); there is no sample or offline mode, so what the Stockroom shows is what shoppers see.

export const ADMIN_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const
export type AdminSize = (typeof ADMIN_SIZES)[number]

export type FulfillmentStatus = 'new' | 'packed' | 'shipped' | 'delivered'

export type AdminProduct = {
  id: string
  name: string
  price: number // GBP pounds
  stock: number
  bought: number
  category: string
  colour: string
  sizes: AdminSize[]
  sizeStock: Partial<Record<AdminSize, number>>
  description: string
  images: string[]
  createdAt: string
  /** One of the launch range: can be repriced, restocked or taken off sale. */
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
  price: number // GBP pounds
  status: FulfillmentStatus
  createdAt: string
}

/** Must match PRODUCT_CATEGORIES in server/products.ts (the server rejects anything else). */
export const CATEGORIES = ['Tracksuits', 'Hoodies and sweats', 'T-shirts', 'Joggers', 'Accessories'] as const

export const COLOURS = ['BLACK', 'GREY', 'WHITE', 'CREAM', 'NAVY', 'RED', 'GREEN', 'BROWN'] as const

export const LOW_STOCK_THRESHOLD = 10

export function formatGBP(amount: number): string {
  return `£${amount.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`
}

export const totalStock = (sizeStock: Partial<Record<AdminSize, number>>) =>
  Object.values(sizeStock).reduce<number>((sum, n) => sum + (n ?? 0), 0)
