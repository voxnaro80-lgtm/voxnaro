import { useEffect, useRef, useState } from 'react'
import {
  distributeSizeStock,
  loadSampleState,
  saveSampleState,
  type AdminOrder,
  type AdminProduct,
  type AdminSize,
  type FulfillmentStatus,
} from './admin/stockroomData'
import {
  fetchStockroomSnapshot,
  syncCreateProduct,
  syncOrderStatus,
  syncProductUpdate,
  syncRemoveProduct,
  type DataMode,
} from './admin/api'
import TodayView from './admin/TodayView'
import OrdersView from './admin/OrdersView'
import StockView from './admin/StockView'
import AddProductView from './admin/AddProductView'

type Tab = 'today' | 'orders' | 'stock' | 'add'

const TABS: readonly { key: Tab; label: string }[] = [
  { key: 'today', label: 'TODAY' },
  { key: 'orders', label: 'ORDERS' },
  { key: 'stock', label: 'STOCK' },
  { key: 'add', label: '+ ADD' },
]

export default function Admin() {
  const [tab, setTab] = useState<Tab>('today')
  const [mode, setMode] = useState<DataMode>('sample')
  const [products, setProducts] = useState<AdminProduct[]>(() => loadSampleState().products)
  const [orders, setOrders] = useState<AdminOrder[]>(() => loadSampleState().orders)
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = (message: string, undo?: () => void) => {
    window.clearTimeout(toastTimer.current)
    setToast({ message, undo })
    toastTimer.current = window.setTimeout(() => setToast(null), undo ? 6000 : 3200)
  }

  useEffect(() => {
    document.title = 'VOXNARO — Stockroom'
    let cancelled = false
    fetchStockroomSnapshot().then((res) => {
      if (cancelled) return
      if (res.mode === 'live') {
        setMode('live')
        setProducts(res.products)
        setOrders(res.orders)
      }
    })
    return () => {
      cancelled = true
      window.clearTimeout(toastTimer.current)
    }
  }, [])

  // Persist sample changes so refreshing preview keeps edits intact
  useEffect(() => {
    if (mode === 'sample') saveSampleState(products, orders)
  }, [mode, products, orders])

  const handleAdvanceOrder = (orderId: string, nextStatus: FulfillmentStatus) => {
    const target = orders.find((o) => o.id === orderId)
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)))
    if (mode === 'live') {
      void syncOrderStatus(orderId, nextStatus).then((ok) => {
        if (!ok) showToast('Could not sync order status with Firestore.')
      })
    }
    if (target) {
      const label = nextStatus === 'packed' ? 'PACKED' : nextStatus === 'shipped' ? 'SHIPPED' : 'DELIVERED'
      showToast(`${target.orderNumber} moved to ${label}.`)
    }
  }

  const handleUpdateStock = (
    id: string,
    nextStock: number,
    explicitSizeStock?: Partial<Record<AdminSize, number>>,
  ) => {
    const safeStock = Math.max(0, Math.floor(nextStock))
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p
        const sizeStock = explicitSizeStock ?? distributeSizeStock(safeStock, p.sizes)
        return { ...p, stock: safeStock, sizeStock }
      }),
    )
    if (mode === 'live') {
      void syncProductUpdate(id, { stock: safeStock, sizeStock: explicitSizeStock })
    }
  }

  const handleUpdatePrice = (id: string, nextPrice: number) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, price: nextPrice } : p)))
    if (mode === 'live') {
      void syncProductUpdate(id, { price: nextPrice })
    }
  }

  const handleRemoveProduct = (id: string) => {
    const index = products.findIndex((p) => p.id === id)
    if (index === -1) return
    const removed = products[index]
    setProducts((prev) => prev.filter((p) => p.id !== id))
    if (mode === 'live') {
      void syncRemoveProduct(id)
    }
    showToast(`Removed ${removed.name}.`, () => {
      setProducts((prev) => {
        if (prev.some((p) => p.id === removed.id)) return prev
        const next = [...prev]
        next.splice(Math.min(index, next.length), 0, removed)
        return next
      })
    })
  }

  const handleCreateProduct = async (input: {
    name: string
    price: number
    stock: number
    category: string
    sizes: AdminSize[]
    description: string
    images: string[]
  }) => {
    setSubmitting(true)
    try {
      let created: AdminProduct | null = null
      if (mode === 'live') {
        created = await syncCreateProduct(input)
      }
      if (!created) {
        const slug =
          input.name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
        created = {
          id: `${slug}-${Date.now().toString(36).slice(-4)}`,
          name: input.name,
          price: input.price,
          stock: input.stock,
          bought: 0,
          category: input.category,
          sizes: input.sizes,
          sizeStock: distributeSizeStock(input.stock, input.sizes),
          description: input.description,
          images: input.images,
          createdAt: new Date().toISOString(),
          isCustom: true,
        }
      }
      setProducts((prev) => [created, ...prev])
      setLowStockOnly(false)
      setTab('stock')
      showToast(`${created.name} added to the Stock Rail.`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#141414] text-[#e6e2d6] font-sans">
      {/* Crimson Header + Folder Tabs */}
      <header className="bg-[#b92632] pt-4">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 pb-4">
            <button
              type="button"
              onClick={() => setTab('today')}
              className="flex items-baseline gap-2.5 text-left"
            >
              <span className="font-condensed text-[28px] sm:text-[32px] leading-none tracking-[0.02em] text-white uppercase">
                VOXNARO
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] text-white/90 uppercase">
                STOCKROOM
              </span>
            </button>

            {mode === 'live' && (
              <span className="rounded-[4px] border border-dashed border-[#d2e9ce] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d2e9ce]">
                LIVE DATA
              </span>
            )}
          </div>

          <nav aria-label="Stockroom sections" className="grid grid-cols-4 gap-1.5">
            {TABS.map((item) => {
              const active = tab === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setTab(item.key)}
                  className={`rounded-t-[10px] py-2.5 sm:py-3 font-condensed text-[17px] sm:text-[21px] leading-none tracking-[0.03em] uppercase transition-colors ${
                    active
                      ? 'bg-[#141414] text-[#e6e2d6]'
                      : 'bg-[#8d1d27] text-white/90 hover:bg-[#9c212c] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1160px] px-4 sm:px-6 pt-8 pb-20">
        {tab === 'today' && (
          <TodayView
            products={products}
            orders={orders}
            onOpenOrders={() => setTab('orders')}
            onOpenLowStock={() => {
              setLowStockOnly(true)
              setTab('stock')
            }}
          />
        )}

        {tab === 'orders' && <OrdersView orders={orders} onAdvance={handleAdvanceOrder} />}

        {tab === 'stock' && (
          <StockView
            products={products}
            lowStockOnly={lowStockOnly}
            onToggleLowStock={() => setLowStockOnly((v) => !v)}
            onUpdateStock={handleUpdateStock}
            onUpdatePrice={handleUpdatePrice}
            onRemoveProduct={handleRemoveProduct}
          />
        )}

        {tab === 'add' && <AddProductView submitting={submitting} onCreate={handleCreateProduct} />}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-[8px] border border-[#3a3a37] bg-[#222220] px-4 py-2.5 text-[13px] font-medium text-[#e6e2d6] shadow-[0_10px_28px_rgba(0,0,0,0.5)] max-w-[calc(100vw-32px)]"
        >
          <span>{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.()
                setToast(null)
              }}
              className="font-bold text-[#dc5863] hover:text-[#ff7883] underline underline-offset-2 shrink-0"
            >
              Undo
            </button>
          )}
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-[#9f9c92] hover:text-white leading-none text-base pl-1"
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}
