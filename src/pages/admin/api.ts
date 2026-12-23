import { loadFirebaseAuth } from '../../lib/auth'
import { storefrontFetch } from '../../lib/storefront-fetch'
import type { AdminOrder, AdminProduct, AdminSize, FulfillmentStatus } from './stockroomData'

/** An /api/admin failure; `status` 401 = signed out, 403 = not an admin. */
export class AdminApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function call<T>(method: string, body?: unknown, query = ''): Promise<T> {
  const { auth } = await loadFirebaseAuth()
  await auth.authStateReady()
  // Cached token; the SDK refreshes it shortly before it expires.
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new AdminApiError('Sign in with the admin account.', 401)
  let res: Response
  try {
    res = await storefrontFetch(`/api/admin${query}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    })
  } catch {
    throw new AdminApiError('Could not reach the server. Check your connection and try again.', 0)
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new AdminApiError(data.error ?? `Request failed (${res.status}).`, res.status)
  return data as T
}

export const fetchSnapshot = () => call<{ products: AdminProduct[]; orders: AdminOrder[] }>('GET')

export const setOrderStatus = (id: string, status: FulfillmentStatus) =>
  call<{ ok: true }>('PATCH', { type: 'order', id, status })

/** Changes one size's stock by `delta`; resolves to the new count saved in the database. */
export const adjustStock = (id: string, size: AdminSize, delta: number) =>
  call<{ available: number }>('PATCH', { type: 'stock', id, size, delta }).then((r) => r.available)

export const updateProduct = (id: string, fields: { price?: number; name?: string; description?: string; active?: boolean }) =>
  call<{ ok: true }>('PATCH', { type: 'product', id, ...fields })

export const removeProduct = (id: string) => call<{ ok: true }>('DELETE', undefined, `?id=${encodeURIComponent(id)}`)

export type NewProduct = {
  name: string
  price: number
  stock: number
  category: string
  colour: string
  sizes: AdminSize[]
  description: string
  images: string[]
}

export const createProduct = (input: NewProduct) => call<{ product: { id: string } }>('POST', input)

/** Uploads one photo (already resized by preparePhoto) and returns its URL. */
export const uploadImage = (photo: { contentType: string; data: string }) =>
  call<{ url: string }>('POST', { type: 'image', ...photo }).then((r) => r.url)

const MAX_EDGE = 1600
const MAX_BYTES = 650 * 1024

/**
 * Shrinks a photo in the browser before upload: longest edge 1600 px, WebP (JPEG where WebP
 * encoding is unsupported), lowering quality until it is under 650 KB. Keeps uploads fast and each
 * stored photo well inside Firestore's 1 MiB document limit.
 */
export async function preparePhoto(file: File): Promise<{ contentType: string; data: string; preview: string }> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
  let blob: Blob | null = null
  for (const quality of [0.85, 0.75, 0.65, 0.5, 0.4]) {
    blob = await encode('image/webp', quality)
    if (blob?.type !== 'image/webp') blob = await encode('image/jpeg', quality)
    if (blob && blob.size <= MAX_BYTES) break
  }
  if (!blob || blob.size > MAX_BYTES) throw new Error('Photo too large')
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return { contentType: blob.type, data: btoa(binary), preview: URL.createObjectURL(blob) }
}
