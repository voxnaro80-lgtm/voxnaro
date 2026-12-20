import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCart, money } from '../lib/cart'
import { ROUTES } from '../lib/routes'

// Bag drawer — Figma 1:757 ("Aside", 448 x 800, right side).
// Structure follows the Figma layer tree (header 1:760, progress 1:768, items 1:776, promo 1:822,
// footer 1:831, totals 1:832, checkout 1:853, note 1:859).
const FREE_SHIPPING_THRESHOLD = 150 // "free express shipping worldwide on orders over $150" (announcement bar, bag 1:2826)
const TAX_RATE = 0.08
const SHIPPING_FEE = 15
const pad = (n: number) => String(n).padStart(2, '0')

export default function CartDrawer() {
  const { items, count, subtotal, isOpen, close, setQty, remove } = useCart()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [code, setCode] = useState('')
  const [promoMsg, setPromoMsg] = useState<string | null>(null)

  // Esc to close + body scroll lock
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [isOpen, close])

  // close on route change
  useEffect(() => {
    close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  const shipping = items.length === 0 || remaining === 0 ? 0 : SHIPPING_FEE
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100
  const total = subtotal + shipping + tax

  const applyPromo = (e: FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setPromoMsg(`KEY "${code.trim().toUpperCase()}" RECEIVED — APPLIED AT CHECKOUT.`)
  }

  const checkout = () => {
    close()
    navigate(ROUTES.bag)
  }

  return (
    <div className={`fixed inset-0 z-[60] ${isOpen ? '' : 'pointer-events-none'}`} aria-hidden={!isOpen}>
      {/* backdrop */}
      <div
        onClick={close}
        className={`absolute inset-0 bg-[#0a0d0b66] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className={`absolute right-0 top-0 h-full w-full sm:w-[448px] bg-[#fcfaec] shadow-[-8px_0px_32px_0px_#0000001f] flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex-1 min-h-0 overflow-y-auto px-[16px] sm:px-[24px] pt-[24px] flex flex-col gap-[16px]">
          {/* header 1:760 */}
          <div className="flex items-start justify-between border-b border-[#c4c7c3] pb-[16px] h-[55px]">
            <div className="flex gap-[4px] items-center pt-[7px]">
              <h2 className="font-display font-bold text-[#0a0d0b] text-[18px] tracking-[-0.45px] uppercase leading-[24px] whitespace-nowrap">
                DISPATCH BAG
              </h2>
              <span className="bg-[#0a0d0b] px-[6px] py-[2px] font-mono font-bold text-white text-[9px] tracking-[0.72px] leading-[12px]">
                {pad(count)}
              </span>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close bag"
              className="flex items-center justify-center size-[38px] -mr-[4px] font-mono text-[20px] text-[#0a0d0b] leading-none"
            >
              ✕
            </button>
          </div>

          {/* free-shipping progress 1:768 */}
          <div className="bg-[#f6f4e6] p-[8px] flex flex-col gap-[4px]">
            <div className="flex items-center justify-between gap-[8px] font-mono font-medium text-[9px] tracking-[0.72px] uppercase leading-[12px]">
              <span className="text-[#444845] whitespace-nowrap">FREE EXPRESS SHIPPING</span>
              <span className="text-[#0a0d0b] text-right">
                {remaining > 0 ? `${money(remaining)} AWAY FROM UNLOCK` : 'UNLOCKED // SHIPS FREE'}
              </span>
            </div>
            <div className="h-[6px] w-full bg-[#ebe8db] overflow-hidden">
              <div className="h-full bg-[#4f644f] transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {/* items 1:776 */}
          {items.length === 0 ? (
            <div className="py-[48px] text-center flex flex-col gap-[16px] items-center">
              <p className="font-mono font-medium text-[#444845] text-[11px] tracking-[0.55px] uppercase leading-[14px]">
                YOUR BAG IS EMPTY.
              </p>
              <button
                type="button"
                onClick={() => {
                  close()
                  navigate(ROUTES.shop)
                }}
                className="bg-[#0a0d0b] text-[#fcfaec] px-[16px] h-[40px] font-mono font-bold text-[11px] tracking-[1.1px] uppercase"
              >
                SHOP THE DROP
              </button>
            </div>
          ) : (
            <ul className="flex flex-col gap-[16px]">
              {items.map((it) => (
                <li key={it.id} className="flex gap-[8px] p-[8px] min-h-[112px]">
                  <div className="shrink-0 w-[80px] h-[96px] bg-[#ebe8db] overflow-hidden">
                    <img loading="lazy" decoding="async" alt={it.name} src={it.image} className="block size-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex flex-col">
                      <div className="flex items-start justify-between gap-[8px] min-h-[24px]">
                        <h4 className="font-display font-bold text-[#0a0d0b] text-[12px] tracking-[0.24px] uppercase leading-[14px]">
                          {it.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => remove(it.id)}
                          aria-label={`Remove ${it.name}`}
                          className="shrink-0 size-[24px] -mt-[4px] -mr-[4px] flex items-center justify-center font-mono text-[14px] text-[#747875] hover:text-[#0a0d0b]"
                        >
                          ✕
                        </button>
                      </div>
                      <p className="font-mono font-medium text-[#747875] text-[9px] tracking-[0.72px] uppercase leading-[12px]">
                        {it.variant}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-[8px] pt-[8px]">
                      <div className="flex items-center border border-[#c4c7c3]">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setQty(it.id, it.qty - 1)}
                          className="size-[28px] font-mono text-[12px] text-[#0a0d0b]"
                        >
                          −
                        </button>
                        <span className="min-w-[44px] text-center font-mono font-medium text-[#444845] text-[9px] tracking-[0.72px] uppercase leading-[12px]">
                          QTY: {it.qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => setQty(it.id, it.qty + 1)}
                          className="size-[28px] font-mono text-[12px] text-[#0a0d0b]"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-mono font-bold text-[#0a0d0b] text-[12px] tracking-[0.24px] leading-[14px]">
                        {money(it.price * it.qty)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* promo 1:822 */}
          <form onSubmit={applyPromo} className="flex flex-col gap-[4px] pb-[16px]">
            <label
              htmlFor="promo"
              className="font-mono font-medium text-[#444845] text-[9px] tracking-[0.9px] uppercase leading-[12px]"
            >
              PROMO / AMBASSADOR KEY
            </label>
            <div className="flex gap-[4px]">
              <input
                id="promo"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ENTER CODE..."
                className="flex-1 min-w-0 h-[28px] bg-[#f6f4e6] border border-[#c4c7c3] px-[8px] font-mono font-medium text-[9px] tracking-[0.72px] uppercase text-[#0a0d0b] placeholder:text-[#747875] outline-none focus:border-[#0a0d0b]"
              />
              <button
                type="submit"
                className="h-[28px] px-[8px] bg-[#202321] text-[#fcfaec] font-mono font-bold text-[9px] tracking-[0.72px] uppercase"
              >
                APPLY
              </button>
            </div>
            {promoMsg && (
              <p className="font-mono text-[#4f644f] text-[9px] tracking-[0.72px] uppercase leading-[12px]">{promoMsg}</p>
            )}
          </form>
        </div>

        {/* footer 1:831 */}
        <div className="shrink-0 border-t border-[#c4c7c3] bg-[#f6f4e6] px-[16px] sm:px-[24px] pt-[25px] pb-[calc(24px+env(safe-area-inset-bottom))] flex flex-col gap-[16px]">
          <div className="flex flex-col gap-[4px] font-mono text-[11px] tracking-[0.55px] uppercase leading-[14px]">
            <div className="flex justify-between">
              <span className="text-[#444845]">SUBTOTAL</span>
              <span className="text-[#0a0d0b] font-medium">{money(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#444845]">EST. TAX (8%)</span>
              <span className="text-[#0a0d0b] font-medium">{money(tax)}</span>
            </div>
            <div className="flex justify-between pt-[4px]">
              <span className="text-[#444845]">EXPRESS SHIPPING</span>
              <span className="text-[#4f644f] font-bold">{shipping === 0 ? 'FREE' : money(shipping)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-[#c4c7c3] pt-[9px] mt-[4px]">
              <span className="font-display font-bold text-[#0a0d0b] text-[16px] tracking-[-0.32px] leading-[24px]">
                TOTAL (USD)
              </span>
              <span className="font-display font-bold text-[#0a0d0b] text-[18px] tracking-[-0.36px] leading-[24px]">
                {money(total)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={checkout}
            disabled={items.length === 0}
            className="w-full h-[48px] bg-[#0a0d0b] text-[#fcfaec] font-mono font-bold text-[11px] tracking-[1.1px] uppercase hover:bg-[#202321] disabled:opacity-50"
          >
            PROCEED TO SECURE CHECKOUT →
          </button>
          <p className="text-center font-mono font-medium text-[#747875] text-[9px] tracking-[0.72px] uppercase leading-[12px]">
            DUTIES INCLUDED // 30-DAY RETURNS // SHIPS IN 24H
          </p>
        </div>
      </aside>
    </div>
  )
}
