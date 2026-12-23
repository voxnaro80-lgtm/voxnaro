import { currentIdToken } from '../../lib/auth'
import { storefrontFetch } from '../../lib/storefront-fetch'
import type { AdminOrder, AdminProduct, AdminSize, FulfillmentStatus } from './stockroomData'

export type DataMode = 'live' | 'sample'

export type SnapshotResult =
  | { mode: 'live'; products: AdminProduct[]; orders: AdminOrder[] }
  | { mode: 'sample'; reason?: string }

async function authHeaders(): Promise<Record<string, string>> {
  try {
    const token = await currentIdToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

export async function fetchStockroomSnapshot(): Promise<SnapshotResult> {
  try {
    const headers = await authHeaders()
    const res = await storefrontFetch('/api/admin', { method: 'GET', headers })
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      return { mode: 'sample', reason: data.error }
    }
    const data = (await res.json()) as { mode?: string; products?: AdminProduct[]; orders?: AdminOrder[] }
    if (data.mode === 'live' && Array.isArray(data.products) && Array.isArray(data.orders)) {
      return { mode: 'live', products: data.products, orders: data.orders }
    }
    return { mode: 'sample' }
  } catch {
    return { mode: 'sample' }
  }
}

export async function syncOrderStatus(id: string, status: FulfillmentStatus): Promise<boolean> {
  try {
    const headers = await authHeaders()
    const res = await storefrontFetch('/api/admin', {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'order', id, status }),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function syncProductUpdate(
  id: string,
  updates: { stock?: number; price?: number; sizeStock?: Partial<Record<AdminSize, number>> },
): Promise<boolean> {
  try {
    const headers = await authHeaders()
    const res = await storefrontFetch('/api/admin', {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'product', id, ...updates }),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function syncCreateProduct(payload: {
  name: string
  price: number
  stock: number
  category: string
  sizes: AdminSize[]
  description: string
  images: string[]
}): Promise<AdminProduct | null> {
  try {
    const headers = await authHeaders()
    const res = await storefrontFetch('/api/admin', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) return null
    const data = (await res.json()) as { product?: AdminProduct }
    return data.product ?? null
  } catch {
    return null
  }
}

export async function syncRemoveProduct(id: string): Promise<boolean> {
  try {
    const headers = await authHeaders()
    const res = await storefrontFetch(`/api/admin?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers,
    })
    return res.ok
  } catch {
    return false
  }
}
