import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type CartItem = {
  id: string
  name: string
  variant: string // e.g. "ASPHALT BLACK / L"
  price: number
  qty: number
  image: string // path under /assets
}

type CartCtx = {
  items: CartItem[]
  count: number
  subtotal: number
  isOpen: boolean
  open: () => void
  close: () => void
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  /** Replace the starting contents (used once by the layout to seed the bag shown in the Figma design). */
  seed: (items: CartItem[]) => void
}

const Ctx = createContext<CartCtx | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [seeded, setSeeded] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const value = useMemo<CartCtx>(() => {
    const count = items.reduce((n, i) => n + i.qty, 0)
    const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0)
    return {
      items,
      count,
      subtotal,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add: (item, qty = 1) =>
        setItems((prev) => {
          const hit = prev.find((p) => p.id === item.id)
          if (hit) return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + qty } : p))
          return [...prev, { ...item, qty }]
        }),
      setQty: (id, qty) =>
        setItems((prev) =>
          qty <= 0 ? prev.filter((p) => p.id !== id) : prev.map((p) => (p.id === id ? { ...p, qty } : p)),
        ),
      remove: (id) => setItems((prev) => prev.filter((p) => p.id !== id)),
      seed: (initial) => {
        if (seeded) return
        setSeeded(true)
        setItems(initial)
      },
    }
  }, [items, isOpen, seeded])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart must be used inside CartProvider')
  return c
}

// eslint-disable-next-line react-refresh/only-export-components
export const money = (n: number) => `$${n.toFixed(2)}`
