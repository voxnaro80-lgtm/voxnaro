import { useMemo } from 'react'
import { BASE_PRODUCTS, type PublicProduct } from '../../server/catalog'
import { catalogProducts, useCatalogVersion } from './catalog-store'

// The products shown on the storefront. Names, prices, sizes and which products are on sale come
// from the database via /api/inventory (edited in the admin Stockroom). This file adds what the
// pages show for the launch range (photos, colour, copy); products added in the Stockroom use the
// photos and text entered there.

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
  sizes: string[]
  category: string
  /** One of the launch range (the home page sections are designed around these). */
  builtIn: boolean
}

type LaunchCopy = Pick<StoreProduct, 'shortName' | 'colour' | 'colourHex' | 'sku' | 'description' | 'details' | 'images'>

const img = (id: string, labels: string[]) =>
  labels.map((label, i) => ({ src: `/assets/products/${id}/${i + 1}.jpg`, thumb: `/assets/products/${id}/${i + 1}-thumb.jpg`, label }))

export const MATERIAL = '350 GSM · 80% COTTON, 20% POLYESTER'

const LAUNCH: Record<string, LaunchCopy> = {
  'voxnaro-og-tracksuit': {
    shortName: 'OG TRACKSUIT',
    colour: 'BLACK',
    colourHex: '#0a0d0b',
    sku: 'VX-OG-BLK',
    description:
      'The original. A black hoodie and jogger set printed with the VOXNARO wordmark and "Born From Chaos" across the chest and leg.',
    details: ['Hoodie and joggers set', 'VOXNARO / Born From Chaos print on chest and leg', MATERIAL, 'Relaxed fit, cuffed joggers'],
    images: img('voxnaro-og-tracksuit', ['Front', 'Stance', 'Side profile']),
  },
  'crowned-by-chaos-black': {
    shortName: 'CROWNED BY CHAOS - BLACK',
    colour: 'BLACK',
    colourHex: '#0a0d0b',
    sku: 'VX-CBC-BLK',
    description:
      'Black hoodie and joggers set with the embroidered gold-crowned crest on the chest and leg, and "Born From Chaos" script running down the sleeve and leg.',
    details: ['Hoodie and joggers set', 'Embroidered crowned crest on chest and leg', '"Born From Chaos" script embroidery', MATERIAL],
    images: img('crowned-by-chaos-black', ['Front', 'Studio portrait', 'Side profile']),
  },
  'crowned-by-chaos-grey': {
    shortName: 'CROWNED BY CHAOS - GREY',
    colour: 'GREY',
    colourHex: '#a7a9a8',
    sku: 'VX-CBC-GRY',
    description:
      'Grey marl hoodie and joggers set with the embroidered crowned crest on the chest and leg, and pink "Born From Chaos" script running down the sleeve and leg.',
    details: ['Hoodie and joggers set', 'Embroidered crowned crest on chest and leg', '"Born From Chaos" script embroidery', MATERIAL],
    images: img('crowned-by-chaos-grey', ['Front', 'Seated', 'Side profile']),
  },
}

const COLOUR_HEX: Record<string, string> = {
  BLACK: '#0a0d0b', GREY: '#a7a9a8', GRAY: '#a7a9a8', WHITE: '#f4f4f0', CREAM: '#efe8d6', NAVY: '#1d2a44',
  RED: '#b92632', GREEN: '#3d5a40', BLUE: '#2f5d9e', BROWN: '#6b4a32', BEIGE: '#d8c8a8', PINK: '#e7a6b5',
}

function toStoreProduct(p: PublicProduct): StoreProduct {
  const launch = LAUNCH[p.id]
  const colour = p.colour || launch?.colour || ''
  const photos = p.images.map((src, i) => ({ src, thumb: src, label: i === 0 ? 'Front' : `View ${i + 1}` }))
  return {
    id: p.id,
    name: p.name,
    shortName: launch?.shortName && p.name === BASE_PRODUCTS[p.id]?.name ? launch.shortName : p.name.replace(/^VOXNARO\s+/i, ''),
    price: p.price / 100,
    colour,
    colourHex: COLOUR_HEX[colour.toUpperCase()] ?? launch?.colourHex ?? '#0a0d0b',
    sku: launch?.sku ?? `VX-${p.id.replace(/-[a-f0-9]{6}$/, '').toUpperCase().slice(0, 16)}`,
    description: p.description || launch?.description || '',
    details: launch?.details ?? [p.category, ...(colour ? [`Colour: ${colour}`] : []), `Sizes ${p.sizes.join(' / ')}`],
    images: photos.length > 0 ? photos : launch?.images ?? [],
    sizes: p.sizes,
    category: p.category,
    builtIn: p.builtIn,
  }
}

const LAUNCH_RANGE: PublicProduct[] = Object.entries(BASE_PRODUCTS).map(([id, p]) => ({
  id, name: p.name, price: p.price, sizes: [...p.sizes], category: 'Tracksuits', colour: '', description: '', images: [],
  builtIn: true, createdAt: '2026-12-01T00:00:00.000Z',
}))

let memo: { source: readonly PublicProduct[]; list: StoreProduct[] } | undefined

/** Every product on sale, launch range first (current value; use useStoreProducts in components). */
export function storeProducts(): StoreProduct[] {
  const source = catalogProducts() ?? LAUNCH_RANGE
  if (memo?.source !== source) memo = { source, list: source.map(toStoreProduct).filter((p) => p.images.length > 0) }
  return memo.list
}

export const storeProduct = (id: string) => storeProducts().find((p) => p.id === id)

/** Every product on sale; re-renders when the Stockroom changes the range. */
export function useStoreProducts(): StoreProduct[] {
  const version = useCatalogVersion()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => storeProducts(), [version])
}

/** The launch range that is still on sale (the home page sections are laid out for these). */
export function useLaunchProducts(): StoreProduct[] {
  const all = useStoreProducts()
  return useMemo(() => {
    const launch = all.filter((p) => p.builtIn)
    return launch.length > 0 ? launch : all.slice(0, 3)
  }, [all])
}

/** Product 1 — featured in the hero tag and the Trending section. */
export function useFeatured(): StoreProduct | undefined {
  return useLaunchProducts()[0]
}
