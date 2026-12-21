import { STORE_PRODUCTS } from '../../lib/products'

// Catalog shown on the Shop page: the launch range from src/lib/products.ts.
export type Category = 'TRACKSUITS'
export type Pigment = 'BLACK' | 'GREY'

export type ShopItem = {
  id: string
  sku: string
  name: string
  trait: string
  price: number
  note: string
  noteTone?: 'alert'
  overlay: string
  image: string
  badges: { label: string; tone: 'dark' | 'light' | 'moss' | 'alert' | 'peach'; dot?: boolean }[]
  category: Category
  pigment: Pigment
}

export const CATALOG: ShopItem[] = STORE_PRODUCTS.map((p, i) => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  trait: 'HOODIE & JOGGERS',
  price: p.price,
  note: 'LIMITED RUN',
  overlay: `${p.colour} // 350 GSM`,
  image: p.images[0].src,
  badges: i === 0 ? [{ label: 'NEW DROP', tone: 'dark' }, { label: 'TRENDING', tone: 'light' }] : [{ label: 'NEW DROP', tone: 'dark' }],
  category: 'TRACKSUITS',
  pigment: p.colour === 'GREY' ? 'GREY' : 'BLACK',
}))

// Sidebar module 01.
export const CATEGORIES: { key: Category | 'ALL'; label: string }[] = [
  { key: 'ALL', label: 'ALL APPAREL' },
  { key: 'TRACKSUITS', label: 'TRACKSUITS' },
]

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const

export const PIGMENTS: { key: Pigment; hex: string }[] = [
  { key: 'BLACK', hex: '#0a0d0b' },
  { key: 'GREY', hex: '#a7a9a8' },
]
