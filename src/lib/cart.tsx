import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MAX_LINES, MAX_QTY_PER_LINE, getActiveCatalog, productVariants, resolveProductId } from '../../server/catalog'
import { isCatalogFresh, useCatalogVersion } from './catalog-store'
import { useInventory, variantStock } from './inventory'

// The bag stores only what the shopper chose (product, size, quantity). Names and prices are looked
// up in the current catalog, the same list the payment server charges from, so after a price change
// in the Stockroom the bag shows the new amount instead of the one from when the item was added.

export type CartItem = {
  id: string // line id: product + variant
  productId: string
  name: string
  variant: string // e.g. "ASPHALT BLACK / L"
  price: number // unit price in dollars, for display
  qty: number
  image: string // path under /assets
}

export type AddItem = { productId: string; variant: string; image: string }

type CartCtx = {
  items: CartItem[]
  count: number
  subtotal: number
  isOpen: boolean
  open: () => void
  close: () => void
  add: (item: AddItem, qty?: number) => string | undefined
  setQty: (id: string, qty: number) => string | undefined
  remove: (id: string) => void
  clear: () => void
}

const STORAGE_KEY = 'voxnaro.bag.v1'
const MAX_QTY = MAX_QTY_PER_LINE

const Ctx = createContext<CartCtx | null>(null)

type SavedLine = { productId: string; variant: string; image: string; qty: number }

function makeLine(productId: string, variant: string, image: string, qty: number): CartItem | null {
  const id = resolveProductId(productId)
  if (!id) return null
  const p = getActiveCatalog()[id]
  const v = variant.trim()
  return { id: `${id}|${v}`, productId: id, name: p.name, variant: v, price: p.price / 100, qty, image }
}

function load(): SavedLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown
    if (!Array.isArray(raw)) return []
    return raw
      .map((r) => {
        const o = (r ?? {}) as Record<string, unknown>
        const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(o.qty) || 1)))
        return { productId: String(o.productId ?? ''), variant: String(o.variant ?? '').trim(), image: String(o.image ?? ''), qty }
      })
      .filter((i) => i.productId !== '')
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const inventory = useInventory()
  const [saved, setSaved] = useState<SavedLine[]>(load)
  const [isOpen, setIsOpen] = useState(false)
  const catalogVersion = useCatalogVersion()
  // Lines for products not (yet) in the catalog are kept until the server's list arrives, so a
  // product added in the Stockroom is not dropped while the page is still loading.
  const items = useMemo(
    () => saved.flatMap((l) => makeLine(l.productId, l.variant, l.image, l.qty) ?? []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [saved, catalogVersion],
  )
  useEffect(() => {
    if (isCatalogFresh()) setSaved((prev) => (prev.every((l) => resolveProductId(l.productId)) ? prev : prev.filter((l) => resolveProductId(l.productId))))
  }, [catalogVersion])
  const setItems = (update: (prev: CartItem[]) => CartItem[]) =>
    setSaved((prev) => {
      const current = prev.flatMap((l) => makeLine(l.productId, l.variant, l.image, l.qty) ?? [])
      const pending = prev.filter((l) => !resolveProductId(l.productId))
      return [...update(current).map(({ productId, variant, image, qty }) => ({ productId, variant, image, qty })), ...pending]
    })

  // Keep the bag across reloads and the round trip to the payment page.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(saved),
      )
    } catch {
      /* storage unavailable (private mode): the bag still works for this visit */
    }
  }, [saved])

  // Sync the bag between open tabs.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setSaved(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo<CartCtx>(() => {
    const count = items.reduce((n, i) => n + i.qty, 0)
    const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0)
    const checkIncrease = (item: CartItem, wanted: number, current = 0) => {
      if (!Number.isInteger(wanted) || wanted <= current) return 'Choose a valid quantity.'
      if (!productVariants(item.productId).includes(item.variant)) return 'Choose a valid size or color first.'
      if (inventory.status === 'loading') return 'Checking stock. Try again in a moment.'
      if (inventory.status === 'unavailable') {
        void inventory.refresh()
        return 'Stock could not be checked. Try again in a moment.'
      }
      const available = variantStock(inventory, item.productId, item.variant) ?? 0
      if (available === 0) return 'This item is out of stock in the selected option.'
      const otherVariants = items.reduce((sum, line) =>
        line.productId === item.productId && line.id !== item.id ? sum + line.qty : sum, 0)
      if (wanted + otherVariants > MAX_QTY) return `You can add up to ${MAX_QTY} units of this product.`
      if (wanted > available) return 'There is not enough stock for that quantity, including what is already in your bag.'
      return undefined
    }
    return {
      items,
      count,
      subtotal,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add: (item, qty = 1) => {
        const line = makeLine(item.productId, item.variant, item.image, qty)
        if (!line) return 'This product is unavailable.'
        const hit = items.find((p) => p.id === line.id)
        if (!hit && items.length >= MAX_LINES) return 'Your bag has reached its maximum number of different variants.'
        const wanted = (hit?.qty ?? 0) + qty
        const problem = checkIncrease(line, wanted, hit?.qty)
        if (problem) return problem
        setItems((prev) => hit ? prev.map((p) => p.id === line.id ? { ...p, qty: wanted } : p) : [...prev, line])
      },
      setQty: (id, qty) => {
        const item = items.find((line) => line.id === id)
        if (!item) return
        if (qty > item.qty) {
          const problem = checkIncrease(item, qty, item.qty)
          if (problem) return problem
        }
        setItems((prev) =>
          qty <= 0 ? prev.filter((p) => p.id !== id) : prev.map((p) => p.id === id ? { ...p, qty } : p),
        )
      },
      remove: (id) => setItems((prev) => prev.filter((p) => p.id !== id)),
      clear: () => setSaved([]),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, isOpen, inventory])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart must be used inside CartProvider')
  return c
}

// eslint-disable-next-line react-refresh/only-export-components
export const money = (n: number) => `£${n.toFixed(2)}`
