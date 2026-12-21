import { json, storefrontInventory } from '../server/runtime.js'

export async function GET(): Promise<Response> {
  try {
    const response = json(200, { stock: await storefrontInventory() })
    response.headers.set('Vercel-CDN-Cache-Control', 'public, s-maxage=15')
    return response
  } catch (error) {
    console.error('Inventory lookup failed', error instanceof Error ? error.name : 'Unknown error')
    return json(503, { error: 'Stock is temporarily unavailable.' })
  }
}
