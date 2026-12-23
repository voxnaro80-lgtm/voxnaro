import { useMemo } from 'react'
import { useStoreProducts, type StoreProduct } from '../../lib/products'

// Catalog shown on the Shop page: every product on sale (src/lib/products.ts, edited in the Stockroom).
export type Category = string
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

const toShopItem = (p: StoreProduct, i: number): ShopItem => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  trait: p.builtIn ? 'HOODIE & JOGGERS' : p.category.toUpperCase(),
  price: p.price,
  note: 'LIMITED RUN',
  overlay: p.builtIn ? `${p.colour} // 350 GSM` : [p.colour, p.category.toUpperCase()].filter(Boolean).join(' // '),
  image: p.images[0].src,
  badges: i === 0 ? [{ label: 'NEW DROP', tone: 'dark' }, { label: 'TRENDING', tone: 'light' }] : [{ label: 'NEW DROP', tone: 'dark' }],
  category: p.category.toUpperCase(),
  pigment: p.colour === 'GREY' ? 'GREY' : 'BLACK',
})

/** The Shop page's items; re-renders when the Stockroom changes the range. */
export function useShopCatalog(): ShopItem[] {
  const products = useStoreProducts()
  return useMemo(() => products.map(toShopItem), [products])
}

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
