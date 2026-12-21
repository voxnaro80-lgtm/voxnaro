import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CartError, FREE_SHIPPING_THRESHOLD, SHIPPING, priceCart, productVariants, type PricedCart, type ShippingId } from '../../server/catalog'
import { money, useCart, type CartItem } from '../lib/cart'
import { startCheckout } from '../lib/checkout'
import { useAuth } from '../lib/auth'
import { ROUTES } from '../lib/routes'
import { STORE_PRODUCTS } from '../lib/products'
import { IconArrowRight, IconLock } from './home/mobile/icons'
import BagStockNote from '../components/BagStockNote'
import AddressForm, { loadSavedAddress, saveAddress } from '../components/AddressForm'
import { EMPTY_ADDRESS, addressErrors, normaliseAddress, type AddressErrors, type ShippingAddress } from '../../server/address'

// Dispatch Bag & Checkout — Figma 1:2762 (export: Input/dispatch.png)
const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
const mono8 = 'font-mono text-[8px] leading-[12px] tracking-[0.64px] uppercase'
const imgTrash = '/assets/55574707435c0fa3.svg'
const FREE_FREIGHT = FREE_SHIPPING_THRESHOLD / 100

// Per-garment details shown on this screen (keyed by catalog product id).
const DETAILS: Record<string, { sku: string; tag: string; tagTone: string; image: string }> = Object.fromEntries(
  STORE_PRODUCTS.map((p) => [p.id, { sku: p.sku, tag: p.colour, tagTone: 'bg-[#0a0d0b]', image: p.images[0].thumb }]),
)

const details = (i: CartItem) => {
  const known = DETAILS[i.productId]
  return {
    sku: known?.sku ?? i.productId.toUpperCase().slice(0, 14),
    tag: known?.tag ?? 'NEW',
    tagTone: known?.tagTone ?? 'bg-[#0a0d0b]',
    image: known?.image ?? i.image,
    chips: i.variant
      .replace(/COLOR:\s*/i, '')
      .split(/[•/]/)
      .map((s) => s.trim())
      .filter(Boolean),
  }
}

// Delivery prices come from the shared catalog, the same numbers the payment server charges.
const ROUTES_OPTS: { id: ShippingId; name: string; price: number; body: string; est: string }[] = [
  { id: 'standard', name: 'STANDARD COURIER', price: SHIPPING.standard.amount / 100, body: 'Tracked delivery. International transit depends on destination and customs.', est: 'SEE SHIPPING POLICY' },
  { id: 'express', name: 'URBAN EXPRESS', price: SHIPPING.express.amount / 100, body: 'Priority dispatch. Transit time depends on destination.', est: 'PRIORITY DISPATCH' },
]

const STEPS = ['01 DISPATCH BAG', '02 EXPEDITION DETAILS', '03 SECURE PAYMENT', '04 CONFIRMATION']

const svg = (d: ReactNode, size = 16) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="shrink-0">
    {d}
  </svg>
)

export default function Bag() {
  const cart = useCart()
  const navigate = useNavigate()
  const { user, loading, sendVerification } = useAuth()
  const [route, setRoute] = useState<ShippingId>(() => sessionStorage.getItem('voxnaro.shipping') === 'express' ? 'express' : 'standard')
  const [params, setParams] = useSearchParams()
  const [notice, setNotice] = useState<{ text: string; tone: 'ok' | 'error' } | null>(() =>
    params.get('checkout') === 'cancelled' ? { text: 'YOU LEFT THE PAYMENT PAGE. YOUR BAG IS SAVED.', tone: 'ok' } : null,
  )
  const [paying, setPaying] = useState(false)
  const [stockProblem, setStockProblem] = useState<{ itemId: string; text: string }>()
  const [address, setAddress] = useState<ShippingAddress>(() => ({ ...EMPTY_ADDRESS, ...loadSavedAddress() }))
  const [checkAddress, setCheckAddress] = useState(false)
  const shownAddressErrors: AddressErrors = checkAddress ? addressErrors(normaliseAddress(address)) : {}
  const suggestion = STORE_PRODUCTS.find((p) => !cart.items.some((i) => i.productId === p.id))
  useEffect(() => { sessionStorage.setItem('voxnaro.shipping', route) }, [route])

  // Drop ?checkout=cancelled from the address bar once the notice is showing.
  useEffect(() => {
    if (params.has('checkout')) setParams({}, { replace: true })
  }, [params, setParams])

  // Leaving for Stripe and coming back with the browser's Back button restores this page from cache.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setPaying(false)
    }
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  const priced = useMemo<PricedCart | null>(() => {
    if (cart.items.length === 0) return null
    try {
      return priceCart(cart.items, route)
    } catch (e) {
      if (e instanceof CartError) return null
      throw e
    }
  }, [cart.items, route])

  const subtotal = priced ? priced.subtotal / 100 : cart.subtotal
  const discounts = priced?.discounts ?? []
  const freight = (priced?.shipping.amount ?? SHIPPING[route].amount) / 100
  const total = priced ? priced.total / 100 : null
  const unlocked = subtotal >= FREE_FREIGHT
  const weight = cart.items.reduce((n, i) => n + i.qty * 0.95, 0)

  const proceed = async () => {
    if (paying || loading) return
    if (cart.count === 0) {
      setNotice({ text: 'YOUR DISPATCH BAG IS EMPTY — ADD A PIECE TO CONTINUE.', tone: 'error' })
      return
    }
    if (!priced) {
      setNotice({ text: 'CHECK YOUR BAG FOR AN ITEM THAT NEEDS A SIZE OR REMOVE EXCESS QUANTITIES.', tone: 'error' })
      return
    }
    if (!user) {
      navigate(ROUTES.auth, { state: { from: ROUTES.bag } })
      return
    }
    const delivery = normaliseAddress(address)
    if (Object.keys(addressErrors(delivery)).length > 0) {
      setCheckAddress(true)
      setNotice({ text: 'ENTER YOUR DELIVERY ADDRESS TO CONTINUE.', tone: 'error' })
      document.getElementById('delivery-address')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    saveAddress(delivery)
    setPaying(true)
    setNotice(null)
    try {
      await startCheckout(user.uid, cart.items, route, delivery)
      // The browser is now navigating to Stripe; keep the button disabled.
    } catch (e) {
      setPaying(false)
      setNotice({ text: (e instanceof Error ? e.message : 'Checkout failed.').toUpperCase(), tone: 'error' })
    }
  }

  const verifyEmail = async () => {
    try {
      await sendVerification()
      setNotice({ text: 'Check your inbox for a verification link, then return here and continue to payment.', tone: 'ok' })
    } catch {
      setNotice({ text: 'Could not send a verification link. Wait a moment and try again.', tone: 'error' })
    }
  }

  const changeQty = (item: CartItem, delta: number) => {
    const text = cart.setQty(item.id, item.qty + delta)
    setStockProblem(text ? { itemId: item.id, text } : undefined)
  }

  return (
    <div className="bg-[#fcfaec]">
      {/* 1:2765 step indicator */}
      <div className="bg-[#f6f4e6]">
        <div className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] min-h-[56px] py-[12px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[8px]">
          <ol className="flex items-center gap-[8px] overflow-x-auto [scrollbar-width:none]">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-[8px] shrink-0">
                {i > 0 && <span className="font-mono text-[11px] text-[#c4c7c3]">———</span>}
                <span className={`flex items-center gap-[6px] font-mono text-[10px] lg:text-[11px] leading-[14px] tracking-[0.88px] uppercase whitespace-nowrap ${i === 0 ? 'font-bold text-[#0a0d0b]' : 'text-[#444845]'}`}>
                  <span className={`size-[8px] ${i === 0 ? 'bg-[#0a0d0b]' : 'bg-[#c4c7c3]'}`} />
                  {s}
                </span>
              </li>
            ))}
          </ol>
          <div className={`${mono9} hidden md:flex items-center gap-[16px] text-[#444845]`}>
            <span className="flex items-center gap-[4px]">
              {svg(<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4" />)}
              ENCRYPTED SECURE HUB
            </span>
            <span className="text-[#747875] text-[14px]">/</span>
            <span>
              SESSION ID: <b className="text-[#0a0d0b]">VX-9082-CUR</b>
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] pt-[28px] lg:pt-[40px] pb-[48px] lg:pb-[40px]">
        {/* 1:2797 header + express pay */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-[20px] pb-[24px] lg:pb-[40px]">
          <div className="flex flex-col gap-[4px]">
            <div className="flex items-center gap-[8px]">
              <span className={`${mono9} font-bold h-[16px] px-[4px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>TACTICAL DISPATCH</span>
              <span className={`${mono9} text-[#444845]`}>CURRENT PROTOCOL V3.4</span>
            </div>
            <h1 className="font-display font-bold text-[28px] leading-[34px] lg:text-[32px] lg:leading-[38px] tracking-[-0.025em] text-[#0a0d0b] uppercase">
              DISPATCH BAG &amp; CONCIERGE
            </h1>
          </div>
        </div>

        {notice && (
          <div
            role={notice.tone === 'error' ? 'alert' : 'status'}
            className={`${mono9} font-bold mb-[16px] px-[16px] py-[10px] flex items-center justify-between gap-[12px] ${notice.tone === 'error' ? 'bg-[#ffdad6] text-[#93000a]' : 'bg-[#d2e9ce] text-[#0d1f0f]'}`}
          >
            {notice.text}
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss" className="text-[14px] leading-none">×</button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-[24px] lg:gap-[32px] items-start">
          {/* LEFT COLUMN */}
          <div className="w-full lg:flex-[0_0_800px] lg:max-w-[calc(100%-416px)] flex flex-col gap-[24px] lg:gap-[40px]">
            {/* 1:2826 free shipping progress */}
            <div className="bg-[#f6f4e6] p-[16px] flex flex-col gap-[8px]">
              <div className="flex flex-wrap items-center justify-between gap-[8px]">
                <p className={`flex items-center gap-[6px] font-mono font-bold text-[11px] leading-[14px] tracking-[0.88px] uppercase ${unlocked ? 'text-[#4f644f]' : 'text-[#0a0d0b]'}`}>
                  {svg(<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7zM6 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01" />)}
                  {unlocked ? 'FREE GLOBAL EXPEDITION UNLOCKED!' : `${money(FREE_FREIGHT - subtotal)} AWAY FROM FREE EXPEDITION`}
                </p>
                <span className={`${mono8} lg:text-[9px] text-[#444845]`}>
                  {unlocked ? 'THRESHOLD REACHED: £150.00+ QUALIFIED' : 'THRESHOLD: £150.00'}
                </span>
              </div>
              <div className="h-[8px] bg-[#ebe8db]">
                <div className="h-full bg-[#4f644f] transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / FREE_FREIGHT) * 100)}%` }} />
              </div>
              <div className={`${mono8} flex justify-between text-[#444845]`}>
                <span>TRANSIT TIER: {unlocked ? 'AIR PRIORITY' : 'STANDARD'}</span>
                <span>{money(subtotal)} OF £150.00 GOAL</span>
              </div>
            </div>

            {/* 1:2842 items manifest */}
            <div className="bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className={`${mono8} hidden md:grid grid-cols-[1fr_140px_110px_110px_32px] gap-x-[16px] items-center h-[28px] px-[16px] bg-[#ebe8db] text-[#444845]`}>
                <span>GARMENT / SPECIFICATION</span>
                <span className="text-center">QUANTITY</span>
                <span className="text-right">UNIT PRICE</span>
                <span className="text-right">SUBTOTAL</span>
                <span />
              </div>
              {cart.items.length === 0 ? (
                <div className="py-[56px] px-[16px] flex flex-col items-center gap-[12px] text-center">
                  <p className={`${mono9} text-[#444845]`}>YOUR DISPATCH BAG IS EMPTY</p>
                  <Link to={ROUTES.shop} className={`${mono9} font-bold h-[32px] px-[16px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>
                    EXPLORE THE ARCHIVE
                  </Link>
                </div>
              ) : (
                <ul>
                  {cart.items.map((i) => {
                    const d = details(i)
                    return (
                      <li key={i.id} className="border-b border-[#ebe8db] p-[16px] grid grid-cols-[80px_1fr_auto] md:grid-cols-[80px_1fr_140px_110px_110px_32px] gap-x-[16px] gap-y-[8px] items-center">
                        <Link to={ROUTES.product(i.productId)} className="relative w-[80px] h-[96px] bg-[#ebe8db] row-span-2 md:row-span-1 block overflow-hidden">
                          <img loading="lazy" decoding="async" src={d.image} alt={i.name} className="absolute inset-0 size-full object-cover" />
                          <span className={`${mono8} font-bold absolute left-[4px] top-[4px] h-[14px] px-[3px] flex items-center text-[#fcfaec] ${d.tagTone}`}>{d.tag}</span>
                        </Link>
                        <div className="min-w-0 flex flex-col gap-[2px]">
                          <span className={`${mono8} text-[#747875]`}>SKU: {d.sku}</span>
                          <span className="font-display font-bold text-[15px] leading-[20px] md:text-[18px] md:leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">{i.name}</span>
                          {!productVariants(i.productId).includes(i.variant) && (
                            <Link className="text-sm underline" to={ROUTES.product(i.productId)}>Choose a valid size, then remove this line</Link>
                          )}
                          <BagStockNote item={i} />
                          {stockProblem?.itemId === i.id && <p role="alert" className="text-sm text-[#93000a]">{stockProblem.text}</p>}
                          <span className="flex flex-wrap gap-[4px] pt-[2px]">
                            {d.chips.map((c) => (
                              <span key={c} className={`${mono8} font-bold h-[16px] px-[6px] flex items-center bg-[#ebe8db] text-[#0a0d0b]`}>{c}</span>
                            ))}
                          </span>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${i.name}`}
                          onClick={() => cart.remove(i.id)}
                          className="md:hidden self-start size-[32px] flex items-center justify-center opacity-70 hover:opacity-100"
                        >
                          <img loading="lazy" decoding="async" src={imgTrash} alt="" className="block w-[16px] h-[24px]" />
                        </button>
                        <div className="col-start-2 col-span-2 md:col-span-1 md:col-start-auto flex md:justify-center items-center justify-between">
                          <div className="flex items-center h-[32px] bg-[#ebe8db] p-[4px] gap-[4px]">
                            <button type="button" aria-label="Decrease quantity" onClick={() => changeQty(i, -1)} className="size-[24px] bg-[#f6f4e6] font-mono text-[11px] hover:bg-white">-</button>
                            <span className="w-[24px] text-center font-mono font-bold text-[11px]" aria-live="polite">{i.qty}</span>
                            <button type="button" aria-label="Increase quantity" onClick={() => changeQty(i, 1)} className="size-[24px] bg-[#f6f4e6] font-mono text-[11px] hover:bg-white">+</button>
                          </div>
                          <span className="md:hidden font-mono font-bold text-[12px] text-[#0a0d0b]">{money(i.price * i.qty)}</span>
                        </div>
                        <span className="hidden md:block text-right font-mono font-bold text-[11px] text-[#0a0d0b]">{money(i.price)}</span>
                        <span className="hidden md:block text-right font-mono font-bold text-[11px] text-[#0a0d0b]">{money(i.price * i.qty)}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${i.name}`}
                          onClick={() => cart.remove(i.id)}
                          className="hidden md:flex justify-end opacity-70 hover:opacity-100"
                        >
                          <img loading="lazy" decoding="async" src={imgTrash} alt="" className="block w-[16px] h-[24px]" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
              <div className="bg-[#f6f4e6] min-h-[48px] px-[16px] py-[10px] flex flex-wrap items-center justify-between gap-[8px]">
                <Link to={ROUTES.shop} className={`${mono8} lg:text-[9px] flex items-center gap-[6px] text-[#0a0d0b] hover:underline`}>
                  {svg(<path d="M19 12H5M11 6l-6 6 6 6" />, 14)} CONTINUE EXPLORING ARCHIVES
                </Link>
                <span className={`${mono8} lg:text-[9px] text-[#444845]`}>
                  WEIGHT: {weight.toFixed(2)} KG &nbsp;/&nbsp; PARCEL COUNT: 1 CONSOLIDATED BOX
                </span>
              </div>
            </div>

            {/* 1:2974 transit options */}
            <fieldset className="bg-white p-[16px] lg:p-[24px] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between gap-[8px]">
                <legend className="contents">
                  <span className="font-display font-bold text-[16px] lg:text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">SELECT EXPEDITION SPEED &amp; METHOD</span>
                </legend>
                <span className={`${mono8} hidden sm:inline text-[#444845]`}>ALL ROUTES SECURED</span>
              </div>
              <div className="mt-[16px] grid grid-cols-1 md:grid-cols-3 gap-[12px] lg:gap-[16px]">
                {ROUTES_OPTS.map((r) => {
                  const on = route === r.id
                  return (
                    <label key={r.id} className={`cursor-pointer p-[16px] flex flex-col gap-[12px] border ${on ? 'bg-[#fcfaec] border-[#0a0d0b]/10' : 'bg-[#f6f4e6] border-transparent hover:bg-[#f0eee1]'}`}>
                      <input type="radio" name="route" className="sr-only" checked={on} onChange={() => setRoute(r.id)} />
                      <span className="flex items-center justify-between gap-[8px]">
                        <span className="flex items-center gap-[4px] font-mono font-bold text-[11px] leading-[14px] tracking-[0.66px] text-[#0a0d0b]">
                          <span className={`size-[16px] flex items-center justify-center ${on ? 'bg-[#0a0d0b]' : 'bg-[#c4c7c3]'}`}>
                            {on && <span className="size-[6px] bg-[#fcfaec]" />}
                          </span>
                          {r.name}
                        </span>
                        <span className={`${mono8} font-bold h-[16px] px-[6px] flex items-center ${r.price && !unlocked ? 'text-[#0a0d0b]' : 'bg-[#d2e9ce] text-[#0d1f0f]'}`}>
                          {r.price && !unlocked ? `+${money(r.price)}` : 'FREE'}
                        </span>
                      </span>
                      <span className="font-sans text-[12px] leading-[18px] text-[#444845]">{r.body}</span>
                      <span className={`${mono8} font-bold text-[#0a0d0b]`}>{r.est}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <AddressForm value={address} onChange={setAddress} errors={shownAddressErrors} />
          </div>

          {/* RIGHT COLUMN — 1:3028 */}
          <aside className="w-full lg:w-[384px] shrink-0 lg:sticky lg:top-[128px] flex flex-col gap-[24px]">
            <div className="bg-white p-[24px] shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] flex flex-col gap-[24px]">
              <div className="flex items-start justify-between">
                <div>
                  <p className={`${mono8} text-[#444845]`}>SUMMARY SPECIFICATION</p>
                  <h2 className="font-display font-bold text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">BAG TOTAL</h2>
                </div>
                <span className={`${mono9} font-bold h-[18px] px-[6px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>
                  {cart.count} {cart.count === 1 ? 'PIECE' : 'PIECES'}
                </span>
              </div>

              <dl className="flex flex-col gap-[8px]">
                <Row label="Items Subtotal" value={money(subtotal)} />
                {discounts.map((d) => (
                  <Row key={d.label} label={d.label} value={`-${money(d.amount / 100)}`} tone="text-[#4f644f]" />
                ))}
                <Row
                  label={route === 'express' ? 'Priority delivery' : 'Standard delivery'}
                  value={freight ? money(freight) : 'FREE (£0.00)'}
                  tone={freight ? 'text-[#0a0d0b]' : 'text-[#4f644f]'}
                  valueClass="font-medium"
                />
                <div className={`${mono8} flex justify-between text-[#444845] pt-[2px]`}>
                  <span>INTERNATIONAL IMPORT DUTIES</span>
                  <span>MAY BE DUE ON DELIVERY</span>
                </div>
                <div className="mt-[16px] bg-[#f0eee1] px-[8px] py-[6px]">
                  <div className="flex items-end justify-between">
                    <dt className="font-display font-bold text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">ESTIMATED TOTAL</dt>
                    <dd className="font-display font-bold text-[26px] leading-[30px] tracking-[-0.025em] text-[#0a0d0b]">{total === null ? 'Review bag' : money(total)}</dd>
                  </div>
                  <p className={`${mono8} text-[#444845]`}>CURRENCY LOCKED: GBP</p>
                </div>
              </dl>

              <div className="flex flex-col gap-[8px]">
                <button
                  type="button"
                  onClick={proceed}
                  disabled={paying || loading || !cart.count}
                  aria-busy={paying}
                  className="h-[52px] bg-[#0a0d0b] text-[#fcfaec] flex items-center justify-center gap-[8px] font-mono font-bold text-[12px] leading-[16px] tracking-[1.2px] uppercase hover:bg-[#202321] active:scale-[0.99] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] disabled:opacity-60 disabled:cursor-wait"
                >
                  {paying ? 'OPENING SECURE PAYMENT…' : <>{user ? 'PROCEED TO SECURE PAYMENT' : 'SIGN IN TO CHECK OUT'} <IconArrowRight size={18} /></>}
                </button>
                {user && !user.emailVerified && (
                  <button type="button" className="self-center underline text-sm" onClick={verifyEmail}>
                    Send email verification link
                  </button>
                )}
                {discounts.length === 0 && <p className="text-sm text-center">Enter any eligible promo code on the Stripe payment page.</p>}
                <p className={`${mono8} text-center text-[#444845]`}>
                  BY PAYING YOU AGREE TO OUR <Link to={ROUTES.terms} className="underline">TERMS OF SALE</Link>. SEE{' '}
                  <Link to={ROUTES.returns} className="underline">RETURNS</Link> &amp; <Link to={ROUTES.privacy} className="underline">PRIVACY</Link>.
                </p>
              </div>

              <ul className="bg-[#f6f4e6] p-[12px] flex flex-col gap-[10px]">
                {[
                  { i: <IconLock size={16} />, t: '256-BIT SSL ENCRYPTION', d: 'Bank-grade vault checkout protocol.' },
                  { i: svg(<path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4M9 12l2 2 4-4" />), t: '7-DAY RETURNS', d: 'Return within 7 days of ordering. Refunds within 30 days of the return arriving.' },
                ].map((r) => (
                  <li key={r.t} className="flex items-start gap-[8px] text-[#0a0d0b]">
                    <span className="pt-[2px]">{r.i}</span>
                    <span className="flex flex-col">
                      <span className={`${mono8} font-bold`}>{r.t}</span>
                      <span className="font-sans text-[11px] leading-[16px] text-[#444845]">{r.d}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className={`${mono8} flex justify-between text-[#444845]`}>
                <span>NEED EXPEDITION HELP?</span>
                <Link to={ROUTES.contact} className="font-bold text-[#0a0d0b] hover:underline">TALK TO CONCIERGE</Link>
              </div>
            </div>

            {/* 1:3117 editorial look teaser: the next launch piece not yet in the bag */}
            {suggestion && (
              <div className="relative overflow-hidden bg-[#ebe8db] p-[16px] flex gap-[12px]">
                <img src={suggestion.images[0].thumb} alt="" loading="lazy" className="w-[64px] h-[96px] object-cover object-top shrink-0" />
                <div className="relative flex flex-col gap-[8px]">
                  <p className={`${mono8} font-bold text-[#0a0d0b]`}>COLLECTION 01 // COMPLETE THE RANGE</p>
                  <p className="font-sans text-[12px] leading-[18px] text-[#0a0d0b]">
                    {suggestion.name} — £{suggestion.price.toFixed(2)}
                  </p>
                  <Link
                    to={ROUTES.product(suggestion.id)}
                    className={`${mono8} font-bold self-start h-[20px] px-[8px] flex items-center bg-[#0a0d0b] text-[#fcfaec] hover:bg-[#202321]`}
                  >
                    VIEW PRODUCT
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, tone = 'text-[#0a0d0b]', valueClass = 'font-bold' }: { label: string; value: string; tone?: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between gap-[12px]">
      <dt className={`font-sans text-[12px] lg:text-[13px] leading-[18px] ${tone === 'text-[#0a0d0b]' ? 'text-[#0a0d0b]' : tone}`}>{label}</dt>
      <dd className={`font-mono text-[11px] leading-[18px] tracking-[0.5px] ${valueClass} ${tone}`}>{value}</dd>
    </div>
  )
}
