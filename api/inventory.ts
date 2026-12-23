// GET /api/inventory — what the shop shows: the products on sale and the units left in each size.
// One response per page load; each server instance reuses it for 15 seconds, so a busy shop costs
// a handful of Firestore reads per instance per 15 s however many shoppers there are.
import { firestore, json, releaseExpiredHolds, storefrontInventory } from '../server/runtime.js'
import { loadProducts, toCatalog, toPublic, type PublicProduct } from '../server/products.js'
import { storefrontDenial } from '../server/storefront-request.js'

type Storefront = { products: PublicProduct[]; stock: Record<string, number> }

// STOREFRONT_CACHE_MS lets the tests read straight through; production uses 15 s.
const TTL_MS = Number(process.env.STOREFRONT_CACHE_MS ?? 15_000)
let cached: { data: Storefront; expiresAt: number } | undefined
let pending: Promise<Storefront> | undefined

async function readStorefront(): Promise<Storefront> {
  if (cached && cached.expiresAt > Date.now()) return cached.data
  pending ??= (async () => {
    await sweepHolds()
    const products = await loadProducts(firestore())
    const stock = await storefrontInventory(toCatalog(products))
    const data = { products: toPublic(products), stock }
    cached = { data, expiresAt: Date.now() + TTL_MS }
    return data
  })().finally(() => { pending = undefined })
  return pending
}

// Pieces held for an unpaid payment page go back on sale after 5 minutes. The sweep runs here,
// at most every 15 seconds per server, so stock is freed while shoppers are on the site.
async function sweepHolds() {
  try {
    await releaseExpiredHolds()
  } catch (error) {
    console.error('Hold sweep failed', error instanceof Error ? error.name : 'Unknown error')
  }
}

export async function GET(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  try {
    // Cache data inside the function so every HTTP request still passes the guard.
    return json(200, await readStorefront())
  } catch (error) {
    console.error('Inventory lookup failed', error instanceof Error ? error.name : 'Unknown error')
    return json(503, { error: 'Stock is temporarily unavailable.' })
  }
}
