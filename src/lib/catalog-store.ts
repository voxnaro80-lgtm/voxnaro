import { useSyncExternalStore } from 'react'
import { BASE_PRODUCTS, setActiveCatalog, type Catalog, type PublicProduct } from '../../server/catalog'

// The products on sale, as last loaded from /api/inventory (which reads Firestore). Until the first
// response the shop shows the launch range, or the list saved from the previous visit, so pages
// never wait on the network to render. Every change bumps `version`, re-rendering what uses it.

export type { PublicProduct }

const STORAGE_KEY = 'voxnaro.catalog.v1'

let products: PublicProduct[] | null = null
let version = 0
/** True once this visit has the server's list (not just the saved copy or the launch range). */
let fresh = false
const listeners = new Set<() => void>()

function isProduct(p: unknown): p is PublicProduct {
  const o = p as PublicProduct
  return (
    !!o && typeof o.id === 'string' && typeof o.name === 'string' && Number.isSafeInteger(o.price) && o.price > 0 &&
    Array.isArray(o.sizes) && o.sizes.length > 0 && Array.isArray(o.images) && typeof o.builtIn === 'boolean' &&
    (o.builtIn || o.images.length > 0)
  )
}

function toCatalog(list: readonly PublicProduct[]): Catalog {
  return Object.fromEntries(list.map((p) => [p.id, { name: p.name, price: p.price, sizes: p.sizes }]))
}

function install(list: PublicProduct[]) {
  products = list
  setActiveCatalog(toCatalog(list))
  version += 1
  for (const listener of listeners) listener()
}

// Start from the list saved on the previous visit, so products added in the Stockroom show at once.
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as unknown
  if (Array.isArray(saved) && saved.length > 0 && saved.every(isProduct)) install(saved)
} catch {
  /* no saved list: the launch range is used until the server answers */
}

/** Installs the server's product list. Ignored if the response is malformed. */
export function applyCatalog(list: unknown) {
  if (!Array.isArray(list) || !list.every(isProduct)) return
  fresh = true
  const same = products !== null && JSON.stringify(products) === JSON.stringify(list)
  if (!same) install(list)
  else {
    version += 1
    for (const listener of listeners) listener()
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    /* storage unavailable: fine, the list is reloaded next visit */
  }
}

/** The server's product list, or null before it is known (the launch range applies then). */
export const catalogProducts = (): readonly PublicProduct[] | null => products
export const isCatalogFresh = () => fresh

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Re-renders the caller whenever the product list changes. Returns a number that changes with it. */
export function useCatalogVersion(): number {
  return useSyncExternalStore(subscribe, () => version, () => version)
}

export const LAUNCH_IDS = Object.keys(BASE_PRODUCTS)
