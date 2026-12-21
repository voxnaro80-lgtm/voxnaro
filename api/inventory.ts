import { json, storefrontInventory } from '../server/runtime.js'
import { storefrontDenial } from '../server/storefront-request.js'

let cached: { stock: Record<string, number>; expiresAt: number } | undefined
let pending: Promise<Record<string, number>> | undefined

async function readStock() {
  if (cached && cached.expiresAt > Date.now()) return cached.stock
  pending ??= storefrontInventory().then((stock) => {
    cached = { stock, expiresAt: Date.now() + 15_000 }
    return stock
  }).finally(() => { pending = undefined })
  return pending
}

export async function GET(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  try {
    // Cache data inside the function so every HTTP request still passes the guard.
    return json(200, { stock: await readStock() })
  } catch (error) {
    console.error('Inventory lookup failed', error instanceof Error ? error.name : 'Unknown error')
    return json(503, { error: 'Stock is temporarily unavailable.' })
  }
}
