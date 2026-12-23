import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { applyCatalog } from './catalog-store'
import { InventoryContext, type InventoryState } from './inventory'
import { storefrontFetch } from './storefront-fetch'

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<InventoryState>({ status: 'loading' })
  const pending = useRef<Promise<void> | null>(null)
  const refresh = useCallback(() => {
    if (pending.current) return pending.current
    pending.current = (async () => {
      try {
        const res = await storefrontFetch('/api/inventory', { signal: AbortSignal.timeout(8000) })
        if (!res.ok) throw new Error('Inventory request failed')
        const { stock, products } = await res.json()
        if (!stock || typeof stock !== 'object' || Array.isArray(stock)) throw new Error('Invalid inventory response')
        // Products first, so stock is never shown against a stale product list.
        applyCatalog(products)
        setState({ status: 'ready', stock })
      } catch {
        setState({ status: 'unavailable' })
      } finally {
        pending.current = null
      }
    })()
    return pending.current
  }, [])

  useEffect(() => {
    void refresh()
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    const timer = window.setInterval(refreshWhenVisible, 30_000)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    window.addEventListener('online', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
      window.removeEventListener('online', refresh)
    }
  }, [refresh])

  const value = useMemo(() => ({ ...state, refresh }), [state, refresh])
  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}
