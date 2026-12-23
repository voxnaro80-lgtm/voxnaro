import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { formatAuthError, useAuth } from '../lib/auth'
import { totalStock, type AdminOrder, type AdminProduct, type AdminSize, type FulfillmentStatus } from './admin/stockroomData'
import * as api from './admin/api'
import TodayView from './admin/TodayView'
import OrdersView from './admin/OrdersView'
import StockView from './admin/StockView'
import AddProductView, { type PreparedProduct } from './admin/AddProductView'

type Tab = 'today' | 'orders' | 'stock' | 'add'

const TABS: readonly { key: Tab; label: string }[] = [
  { key: 'today', label: 'TODAY' },
  { key: 'orders', label: 'ORDERS' },
  { key: 'stock', label: 'STOCK' },
  { key: 'add', label: '+ ADD' },
]

// The Stockroom's display font, loaded only here so it never slows the shop down.
function useAntonFont() {
  useEffect(() => {
    if (document.getElementById('anton-font')) return
    const link = document.createElement('link')
    link.id = 'anton-font'
    link.rel = 'stylesheet'
    link.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap'
    document.head.appendChild(link)
  }, [])
}

export default function Admin() {
  useAntonFont()
  const { user, loading } = useAuth()
  useEffect(() => {
    document.title = 'VOXNARO — Stockroom'
  }, [])
  if (loading) return <div className="min-h-screen bg-[#141414]" aria-busy="true" />
  if (!user) return <AdminSignIn />
  return <Stockroom key={user.uid} email={user.email ?? ''} />
}

function Shell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#141414] text-[#e6e2d6] font-sans">
      <header className="bg-[#b92632] pt-4">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 flex items-center justify-between gap-4 pb-4">
          <span className="flex items-baseline gap-2.5">
            <span className="font-condensed text-[28px] sm:text-[32px] leading-none tracking-[0.02em] text-white uppercase">VOXNARO</span>
            <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] text-white/90 uppercase">STOCKROOM</span>
          </span>
          {right}
        </div>
      </header>
      {children}
    </div>
  )
}

function AdminSignIn() {
  const { signInWithEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await signInWithEmail(email, password)
    } catch (err) {
      setError(formatAuthError(err))
      setBusy(false)
    }
  }

  const field = 'w-full bg-[#1b1b1a] border border-[#3a3a37] rounded-[6px] px-4 py-3 text-[15px] text-[#e6e2d6] placeholder-[#7c7970] focus:outline-none focus:border-[#e6e2d6]'
  return (
    <Shell>
      <main className="mx-auto max-w-[420px] px-4 pt-16 pb-20">
        <h1 className="font-condensed text-[42px] leading-none uppercase">Sign in</h1>
        <p className="mt-2 text-[14px] text-[#9f9c92]">Stockroom access is for VOXNARO admins only.</p>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#b5b2a8]">
            Email
            <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#b5b2a8]">
            Password
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          </label>
          {error && <p role="alert" className="text-[13px] text-[#ff8a93]">{error}</p>}
          <button type="submit" disabled={busy} className="mt-2 bg-[#b92632] hover:bg-[#a01f2a] disabled:opacity-60 text-white font-condensed text-[22px] uppercase tracking-[0.03em] py-3 rounded-[6px]">
            {busy ? 'Signing in…' : 'Open the Stockroom'}
          </button>
        </form>
      </main>
    </Shell>
  )
}

type Load = { state: 'loading' } | { state: 'ready' } | { state: 'denied' | 'error'; message: string }

const withSize = (p: AdminProduct, size: AdminSize, qty: number): AdminProduct => {
  const sizeStock = { ...p.sizeStock, [size]: qty }
  return { ...p, sizeStock, stock: totalStock(sizeStock) }
}

function Stockroom({ email }: { email: string }) {
  const { logout } = useAuth()
  const [tab, setTab] = useState<Tab>('today')
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ message: string; undo?: () => void; error?: boolean } | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = useCallback((message: string, opts: { undo?: () => void; error?: boolean } = {}) => {
    window.clearTimeout(toastTimer.current)
    setToast({ message, ...opts })
    toastTimer.current = window.setTimeout(() => setToast(null), opts.undo || opts.error ? 6000 : 3200)
  }, [])

  const reload = useCallback(async () => {
    try {
      const snap = await api.fetchSnapshot()
      setProducts(snap.products)
      setOrders(snap.orders)
      setLoad({ state: 'ready' })
    } catch (e) {
      const err = e as api.AdminApiError
      setLoad({ state: err.status === 403 || err.status === 401 ? 'denied' : 'error', message: err.message })
    }
  }, [])

  // A save failed: say why, then show what the database actually holds.
  const failed = useCallback((e: unknown) => {
    showToast((e as Error).message || 'Could not save. Please try again.', { error: true })
    void reload()
  }, [reload, showToast])

  useEffect(() => {
    void reload()
    // New orders arrive while the Stockroom is open: refresh when the tab comes back into view.
    const onVisible = () => { if (document.visibilityState === 'visible') void reload() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.clearTimeout(toastTimer.current)
    }
  }, [reload])

  // Stock clicks are shown at once and sent together: quick taps on + become one database change.
  const pending = useRef(new Map<string, { delta: number; timer?: number; chain: Promise<void> }>())
  const changeStock = (id: string, size: AdminSize, delta: number) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? withSize(p, size, Math.max(0, (p.sizeStock[size] ?? 0) + delta)) : p)))
    const key = `${id}|${size}`
    const entry = pending.current.get(key) ?? { delta: 0, chain: Promise.resolve() }
    entry.delta += delta
    window.clearTimeout(entry.timer)
    entry.timer = window.setTimeout(() => {
      entry.chain = entry.chain.then(async () => {
        const sending = entry.delta
        entry.delta = 0
        if (sending === 0) return
        try {
          const saved = await api.adjustStock(id, size, sending)
          setProducts((prev) => prev.map((p) => (p.id === id ? withSize(p, size, Math.max(0, saved + entry.delta)) : p)))
        } catch (e) {
          entry.delta = 0
          failed(e)
        }
      })
    }, 450)
    pending.current.set(key, entry)
  }

  const handleAdvanceOrder = (orderId: string, nextStatus: FulfillmentStatus) => {
    const target = orders.find((o) => o.id === orderId)
    if (!target) return
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)))
    api.setOrderStatus(orderId, nextStatus).then(
      () => showToast(`${target.orderNumber} moved to ${nextStatus.toUpperCase()}.`),
      failed,
    )
  }

  const handleUpdatePrice = (id: string, price: number) => {
    const product = products.find((p) => p.id === id)
    if (!product || product.price === price) return
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, price } : p)))
    api.updateProduct(id, { price }).then(() => showToast(`${product.name} is now £${price.toFixed(2)} in the shop.`), failed)
  }

  const handleRemoveProduct = (id: string) => {
    const removed = products.find((p) => p.id === id)
    if (!removed) return
    setProducts((prev) => prev.filter((p) => p.id !== id))
    api.removeProduct(id).then(
      () => showToast(`${removed.name} is off the shop.`, {
        undo: () => {
          api.updateProduct(id, { active: true }).then(() => {
            showToast(`${removed.name} is back in the shop.`)
            void reload()
          }, failed)
        },
      }),
      failed,
    )
  }

  const handleCreateProduct = async (input: PreparedProduct): Promise<boolean> => {
    setSubmitting(true)
    try {
      const images: string[] = []
      for (const photo of input.photos) images.push(await api.uploadImage(photo))
      await api.createProduct({ ...input, images })
      await reload()
      setLowStockOnly(false)
      setTab('stock')
      showToast(`${input.name} is live in the shop.`)
      return true
    } catch (e) {
      showToast((e as Error).message || 'Could not add the product.', { error: true })
      return false
    } finally {
      setSubmitting(false)
    }
  }

  const signOut = (
    <span className="flex items-center gap-3">
      <span className="hidden sm:inline font-mono text-[10px] tracking-[0.12em] text-white/80 uppercase">{email}</span>
      <button type="button" onClick={() => void logout()} className="rounded-[4px] border border-white/60 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-white/10">
        Sign out
      </button>
    </span>
  )

  if (load.state !== 'ready') {
    return (
      <Shell right={signOut}>
        <main className="mx-auto max-w-[640px] px-4 pt-16 pb-20 text-center" aria-busy={load.state === 'loading'}>
          {load.state === 'loading' ? (
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#9f9c92]">Loading stock and orders…</p>
          ) : (
            <>
              <h1 className="font-condensed text-[36px] uppercase">{load.state === 'denied' ? 'No Stockroom access' : 'Could not load the Stockroom'}</h1>
              <p className="mt-3 text-[14px] text-[#b5b2a8]">{load.message}</p>
              {load.state === 'error' && (
                <button type="button" onClick={() => { setLoad({ state: 'loading' }); void reload() }} className="mt-6 bg-[#e6e2d6] text-[#141414] font-bold px-5 py-2.5 rounded-[6px]">
                  Try again
                </button>
              )}
            </>
          )}
        </main>
      </Shell>
    )
  }

  return (
    <div className="min-h-screen bg-[#141414] text-[#e6e2d6] font-sans">
      <header className="bg-[#b92632] pt-4">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 pb-4">
            <button type="button" onClick={() => setTab('today')} className="flex items-baseline gap-2.5 text-left">
              <span className="font-condensed text-[28px] sm:text-[32px] leading-none tracking-[0.02em] text-white uppercase">VOXNARO</span>
              <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] text-white/90 uppercase">STOCKROOM</span>
            </button>
            <span className="flex items-center gap-3">
              <span className="rounded-[4px] border border-dashed border-[#d2e9ce] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d2e9ce]">
                LIVE DATA
              </span>
              {signOut}
            </span>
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
                    active ? 'bg-[#141414] text-[#e6e2d6]' : 'bg-[#8d1d27] text-white/90 hover:bg-[#9c212c] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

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
            onChangeStock={changeStock}
            onUpdatePrice={handleUpdatePrice}
            onRemoveProduct={handleRemoveProduct}
          />
        )}

        {tab === 'add' && <AddProductView submitting={submitting} onCreate={handleCreateProduct} />}
      </main>

      {toast && (
        <div
          role={toast.error ? 'alert' : 'status'}
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-[8px] border px-4 py-2.5 text-[13px] font-medium shadow-[0_10px_28px_rgba(0,0,0,0.5)] max-w-[calc(100vw-32px)] ${
            toast.error ? 'border-[#b92632] bg-[#3a1418] text-white' : 'border-[#3a3a37] bg-[#222220] text-[#e6e2d6]'
          }`}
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
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)} className="text-[#9f9c92] hover:text-white leading-none text-base pl-1">
            ×
          </button>
        </div>
      )}
    </div>
  )
}
