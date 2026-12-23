// /api/admin — VOXNARO Stockroom backend. Every method requires an admin Firebase ID token.
//   GET                                   products, stock per size, recent paid orders
//   POST   { type: 'image', contentType, data }   upload a photo → { url }
//   POST   { name, price, stock, sizes, ... }     add a product
//   PATCH  { type: 'product', id, ...fields }     edit price / name / description / active
//   PATCH  { type: 'stock', id, size, delta }     change one size's stock → { available }
//   PATCH  { type: 'order', id, status }          move an order along the packing flow
//   DELETE ?id=                                   take a product off sale (undo: PATCH active: true)
import {
  adjustStock,
  AdminAuthError,
  AdminForbiddenError,
  AdminInputError,
  AdminNotFoundError,
  createProduct,
  readAdminSnapshot,
  requireAdminUser,
  saveImage,
  updateOrderStatus,
  updateProduct,
} from '../server/admin.js'
import { ConfigError, firestore, json } from '../server/runtime.js'
import { storefrontDenial } from '../server/storefront-request.js'

const MAX_BODY = 1_100_000 // one base64 photo of up to 700 KB, or a product

function handleError(e: unknown): Response {
  if (e instanceof AdminAuthError) return json(401, { error: e.message })
  if (e instanceof AdminForbiddenError) return json(403, { error: e.message })
  if (e instanceof AdminInputError) return json(400, { error: e.message })
  if (e instanceof AdminNotFoundError) return json(404, { error: e.message })
  if (e instanceof ConfigError) {
    console.error('admin api: server misconfigured:', e.message)
    return json(503, { error: 'The database is not connected. Set FIREBASE_SERVICE_ACCOUNT on the server.' })
  }
  console.error('admin api error:', e instanceof Error ? `${e.name}: ${e.message}` : 'Unknown error')
  return json(500, { error: 'Something went wrong while saving. Please try again.' })
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const raw = await request.text()
  if (raw.length > MAX_BODY) throw new AdminInputError('That upload is too large.')
  try {
    const body = JSON.parse(raw)
    if (body && typeof body === 'object' && !Array.isArray(body)) return body
  } catch {
    /* fall through */
  }
  throw new AdminInputError('Invalid request.')
}

/** Runs an admin action: storefront guard, then admin check, then the action. */
async function admin(request: Request, action: () => Promise<Response>): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  try {
    await requireAdminUser(request)
    return await action()
  } catch (e) {
    return handleError(e)
  }
}

export const GET = (request: Request) =>
  admin(request, async () => json(200, await readAdminSnapshot(firestore())))

export const POST = (request: Request) =>
  admin(request, async () => {
    const body = await readBody(request)
    if (body.type === 'image') return json(201, { url: await saveImage(firestore(), body) })
    return json(201, { product: await createProduct(firestore(), body) })
  })

export const PATCH = (request: Request) =>
  admin(request, async () => {
    const body = await readBody(request)
    const db = firestore()
    if (body.type === 'order') {
      await updateOrderStatus(db, body.id, body.status)
      return json(200, { ok: true })
    }
    if (body.type === 'stock') return json(200, { available: await adjustStock(db, body) })
    if (body.type === 'product') {
      await updateProduct(db, body)
      return json(200, { ok: true })
    }
    throw new AdminInputError('Unknown update.')
  })

export const DELETE = (request: Request) =>
  admin(request, async () => {
    await updateProduct(firestore(), { id: new URL(request.url).searchParams.get('id') ?? '', active: false })
    return json(200, { ok: true })
  })
