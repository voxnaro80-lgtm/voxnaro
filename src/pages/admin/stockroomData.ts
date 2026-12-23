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

export const CATEGORIES = [
  'Hoodies and sweats',
  'Tracksuits',
  'T-shirts',
  'Joggers',
  'Accessories',
] as const

export const LOW_STOCK_THRESHOLD = 10

export const STORAGE_KEY = 'voxnaro_stockroom_sample_v3'

export function distributeSizeStock(total: number, sizes: readonly AdminSize[]): Partial<Record<AdminSize, number>> {
  const result: Partial<Record<AdminSize, number>> = {}
  if (sizes.length === 0) return result
  const safeTotal = Math.max(0, Math.floor(total))
  const base = Math.floor(safeTotal / sizes.length)
  let remainder = safeTotal % sizes.length
  for (const size of sizes) {
    result[size] = base + (remainder > 0 ? 1 : 0)
    if (remainder > 0) remainder -= 1
  }
  return result
}

export const SAMPLE_PRODUCTS: AdminProduct[] = [
  {
    id: 'chaos-wordmark-set',
    name: 'Chaos Wordmark Set',
    price: 150,
    stock: 22,
    bought: 64,
    category: 'Tracksuits',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeStock: distributeSizeStock(22, ['XS', 'S', 'M', 'L', 'XL', 'XXL']),
    description: 'Black hoodie and joggers set with VOXNARO wordmark across chest and leg. 350 GSM heavyweight cotton blend.',
    images: ['/assets/products/voxnaro-og-tracksuit/1.jpg'],
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'crest-black-set',
    name: 'Crest Black Set',
    price: 150,
    stock: 6,
    bought: 51,
    category: 'Tracksuits',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeStock: { XS: 0, S: 6, M: 0, L: 0, XL: 0, XXL: 0 },
    description: 'Black hoodie and joggers set featuring embroidered crowned crest and Born From Chaos sleeve script.',
    images: ['/assets/products/crowned-by-chaos-black/1.jpg'],
    createdAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'chaos-wordmark-hoodie',
    name: 'Chaos Wordmark Hoodie',
    price: 95,
    stock: 31,
    bought: 47,
    category: 'Hoodies and sweats',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeStock: distributeSizeStock(31, ['XS', 'S', 'M', 'L', 'XL', 'XXL']),
    description: 'Relaxed fit heavyweight black hoodie with bold VOXNARO wordmark print.',
    images: ['/assets/products/voxnaro-og-tracksuit/2.jpg'],
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 'chaos-tee-washed-black',
    name: 'Chaos Tee Washed Black',
    price: 45,
    stock: 40,
    bought: 88,
    category: 'T-shirts',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeStock: distributeSizeStock(40, ['XS', 'S', 'M', 'L', 'XL', 'XXL']),
    description: 'Heavyweight washed black box tee with distressed VOXNARO front print.',
    images: ['/assets/products/voxnaro-og-tracksuit/3.jpg'],
    createdAt: '2026-12-04T10:00:00.000Z',
  },
  {
    id: 'crest-grey-pink-joggers',
    name: 'Crest Grey Pink Joggers',
    price: 70,
    stock: 0,
    bought: 29,
    category: 'Joggers',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeStock: distributeSizeStock(0, ['XS', 'S', 'M', 'L', 'XL', 'XXL']),
    description: 'Grey marl cuffed joggers with embroidered crest and pink Born From Chaos leg script.',
    images: ['/assets/products/crowned-by-chaos-grey/1.jpg'],
    createdAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'night-bus-hoodie',
    name: 'Night Bus Hoodie',
    price: 90,
    stock: 9,
    bought: 18,
    category: 'Hoodies and sweats',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeStock: { XS: 0, S: 4, M: 5, L: 0, XL: 0, XXL: 0 },
    description: 'Deep black drop-shoulder hoodie with contrast puff print graphic.',
    images: ['/assets/products/crowned-by-chaos-black/2.jpg'],
    createdAt: '2026-12-06T10:00:00.000Z',
  },
]

export const SAMPLE_ORDERS: AdminOrder[] = [
  {
    id: 'ord-1042',
    orderNumber: '#1042',
    customer: 'Customer A',
    productId: 'chaos-wordmark-set',
    productName: 'Chaos Wordmark Set',
    size: 'M',
    price: 150,
    status: 'new',
    createdAt: '2026-12-23T08:15:00.000Z',
  },
  {
    id: 'ord-1041',
    orderNumber: '#1041',
    customer: 'Customer B',
    productId: 'chaos-tee-washed-black',
    productName: 'Chaos Tee Washed Black',
    size: 'L',
    price: 45,
    status: 'new',
    createdAt: '2026-12-23T08:02:00.000Z',
  },
  {
    id: 'ord-1040',
    orderNumber: '#1040',
    customer: 'Customer C',
    productId: 'chaos-wordmark-hoodie',
    productName: 'Chaos Wordmark Hoodie',
    size: 'S',
    price: 95,
    status: 'packed',
    createdAt: '2026-12-22T18:45:00.000Z',
  },
  {
    id: 'ord-1039',
    orderNumber: '#1039',
    customer: 'Customer D',
    productId: 'crest-black-set',
    productName: 'Crest Black Set',
    size: 'XL',
    price: 150,
    status: 'shipped',
    createdAt: '2026-12-21T14:20:00.000Z',
  },
  {
    id: 'ord-1038',
    orderNumber: '#1038',
    customer: 'Customer E',
    productId: 'night-bus-hoodie',
    productName: 'Night Bus Hoodie',
    size: 'M',
    price: 90,
    status: 'delivered',
    createdAt: '2026-12-19T11:10:00.000Z',
  },
]

export function formatGBP(amount: number): string {
  return `£${Math.round(amount).toLocaleString('en-GB')}`
}

export function loadSampleState(): { products: AdminProduct[]; orders: AdminOrder[] } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { products: SAMPLE_PRODUCTS, orders: SAMPLE_ORDERS }
    const parsed = JSON.parse(raw) as { products?: AdminProduct[]; orders?: AdminOrder[] }
    if (Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
      return { products: parsed.products, orders: parsed.orders }
    }
  } catch {
    // ignore corrupt localStorage
  }
  return { products: SAMPLE_PRODUCTS, orders: SAMPLE_ORDERS }
}

export function saveSampleState(products: AdminProduct[], orders: AdminOrder[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ products, orders }))
  } catch {
    // ignore storage quota errors (e.g. very large uploaded images)
  }
}

export function clearSampleState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
