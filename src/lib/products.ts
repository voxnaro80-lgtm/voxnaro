import { PRODUCTS } from '../../server/catalog'

// The launch range: the only products shown anywhere on the storefront.
// Names and prices come from server/catalog.ts (what Stripe charges); this file adds what the pages show.

export type StoreProduct = {
  id: string
  name: string
  /** Name without the brand prefix, for tight spaces such as tags and breadcrumbs. */
  shortName: string
  price: number // pounds, for display
  colour: string
  colourHex: string
  sku: string
  description: string
  details: string[]
  images: { src: string; thumb: string; label: string }[]
}

const img = (id: string, labels: string[]) =>
  labels.map((label, i) => ({ src: `/assets/products/${id}/${i + 1}.jpg`, thumb: `/assets/products/${id}/${i + 1}-thumb.jpg`, label }))

const make = (id: string, p: Omit<StoreProduct, 'id' | 'name' | 'price'>): StoreProduct => ({
  id,
  name: PRODUCTS[id].name,
  price: PRODUCTS[id].price / 100,
  ...p,
})

export const MATERIAL = '350 GSM · 80% COTTON, 20% POLYESTER'

export const STORE_PRODUCTS: StoreProduct[] = [
  make('voxnaro-og-tracksuit', {
    shortName: 'OG TRACKSUIT',
    colour: 'BLACK',
    colourHex: '#0a0d0b',
    sku: 'VX-OG-BLK',
    description:
      'The original. A black hoodie and jogger set printed with the VOXNARO wordmark and "Born From Chaos" across the chest and leg.',
    details: ['Hoodie and joggers set', 'VOXNARO / Born From Chaos print on chest and leg', MATERIAL, 'Relaxed fit, cuffed joggers'],
    images: img('voxnaro-og-tracksuit', ['Front', 'Stance', 'Side profile']),
  }),
  make('crowned-by-chaos-black', {
    shortName: 'CROWNED BY CHAOS - BLACK',
    colour: 'BLACK',
    colourHex: '#0a0d0b',
    sku: 'VX-CBC-BLK',
    description:
      'Black hoodie and joggers set with the embroidered gold-crowned crest on the chest and leg, and "Crowned by Chaos" script running down the sleeve and leg.',
    details: ['Hoodie and joggers set', 'Embroidered crowned crest on chest and leg', '"Crowned by Chaos" script embroidery', MATERIAL],
    images: img('crowned-by-chaos-black', ['Front', 'Studio portrait', 'Side profile']),
  }),
  make('crowned-by-chaos-grey', {
    shortName: 'CROWNED BY CHAOS - GREY',
    colour: 'GREY',
    colourHex: '#a7a9a8',
    sku: 'VX-CBC-GRY',
    description:
      'Grey marl hoodie and joggers set with the embroidered crowned crest on the chest and leg, and pink "Crowned by Chaos" script running down the sleeve and leg.',
    details: ['Hoodie and joggers set', 'Embroidered crowned crest on chest and leg', '"Crowned by Chaos" script embroidery', MATERIAL],
    images: img('crowned-by-chaos-grey', ['Front', 'Seated', 'Side profile']),
  }),
]

/** Product 1 — featured in the hero tag and the Trending section. */
export const FEATURED = STORE_PRODUCTS[0]

export const storeProduct = (id: string) => STORE_PRODUCTS.find((p) => p.id === id)
