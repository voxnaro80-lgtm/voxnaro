// /api/admin — VOXNARO Stockroom backend endpoint.
// Connects to Firestore when FIREBASE_SERVICE_ACCOUNT is configured; returns 503 mode:'sample'
// in local preview without credentials so the UI gracefully runs on sample data.
import {
  AdminAuthError,
  AdminConfigError,
  AdminInputError,
  createAdminProduct,
  getAdminDb,
  isAdminBackendConfigured,
  readAdminSnapshot,
  removeAdminProduct,
  requireAdminUser,
  updateAdminOrderStatus,
  updateAdminProduct,
} from '../server/admin.js'
import { json } from '../server/runtime.js'
import { storefrontDenial } from '../server/storefront-request.js'

function handleError(e: unknown) {
  if (e instanceof AdminConfigError) return json(503, { mode: 'sample', error: e.message })
  if (e instanceof AdminAuthError) return json(401, { mode: 'live', error: e.message })
  if (e instanceof AdminInputError) return json(400, { mode: 'live', error: e.message })
  console.error('admin api error:', e instanceof Error ? e.name : 'Unknown error')
  return json(500, { error: 'Something went wrong while updating stockroom data.' })
}

function unconfiguredResponse() {
  return json(503, { mode: 'sample', error: 'Firebase Admin is not configured. Using sample stockroom data.' })
}

export async function GET(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  if (!isAdminBackendConfigured()) return unconfiguredResponse()
  try {
    await requireAdminUser(request)
    const snapshot = await readAdminSnapshot(getAdminDb())
    return json(200, { mode: 'live', ...snapshot })
  } catch (e) {
    return handleError(e)
  }
}

export async function POST(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  if (!isAdminBackendConfigured()) return unconfiguredResponse()
  try {
    await requireAdminUser(request)
    const body = await request.json()
    const product = await createAdminProduct(getAdminDb(), body)
    return json(201, { mode: 'live', product })
  } catch (e) {
    return handleError(e)
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  if (!isAdminBackendConfigured()) return unconfiguredResponse()
  try {
    await requireAdminUser(request)
    const body = (await request.json()) as Record<string, unknown>
    const db = getAdminDb()
    if (body.type === 'order') {
      await updateAdminOrderStatus(db, String(body.id ?? ''), body.status)
      return json(200, { mode: 'live', ok: true })
    }
    if (body.type === 'product') {
      await updateAdminProduct(db, body)
      return json(200, { mode: 'live', ok: true })
    }
    throw new AdminInputError('Unknown update type.')
  } catch (e) {
    return handleError(e)
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const denial = storefrontDenial(request)
  if (denial) return denial
  if (!isAdminBackendConfigured()) return unconfiguredResponse()
  try {
    await requireAdminUser(request)
    const id = new URL(request.url).searchParams.get('id') ?? ''
    await removeAdminProduct(getAdminDb(), id)
    return json(200, { mode: 'live', ok: true })
  } catch (e) {
    return handleError(e)
  }
}
