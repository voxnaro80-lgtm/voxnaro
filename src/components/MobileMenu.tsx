import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useCart, money } from '../lib/cart'
import { ROUTES } from '../lib/routes'

// Mobile slide-out menu — Figma screen 1:1389: menu-state header 1:1555, backdrop 1:1395,
// drawer panel 1:1396 (343 wide). Structure follows the Figma layer tree.
const imgSearch = '/assets/77d0a82a442d23e5.svg'
const imgBag = '/assets/2a436b56d6800ec7.svg'
const FREE_SHIPPING_THRESHOLD = 500

const LINKS = [
  { label: 'HOODIES & SWEATS', count: '09', to: ROUTES.shop },
  { label: 'CARGOS & PANTS', count: '07', to: ROUTES.shop },
  { label: 'TEES & TOPS', count: '14', to: ROUTES.shop },
]

const COLLECTIONS = [
  { name: 'COLLECTION 01', tag: 'LIVE', dot: 'bg-[#ffb596]' },
  { name: 'RIVER CONTOUR', tag: 'SS-24', dot: 'bg-[#4f644f]' },
  { name: 'ASPHALT CORE', tag: 'CORE', dot: 'bg-[#747875]' },
]

const label = 'font-mono font-medium text-[9px] tracking-[0.9px] uppercase leading-[12px]'
const linkRow =
  'flex h-[44px] items-center justify-between border-b border-[#dcdacd] font-display font-bold text-[#0a0d0b] text-[18px] tracking-[-0.45px] uppercase leading-[24px]'

export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { subtotal, count, open: openBag } = useCart()
  const [collectionsOpen, setCollectionsOpen] = useState(true)
  const [q, setQ] = useState('')

  // close on route change
  useEffect(() => {
    onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // Esc + body scroll lock
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  const search = (e: FormEvent) => {
    e.preventDefault()
    onClose()
    navigate(q.trim() ? `${ROUTES.shop}?q=${encodeURIComponent(q.trim())}` : ROUTES.shop)
  }

  return (
    <div className={`lg:hidden fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open} inert={!open}>
      {/* menu-state header 1:1555 */}
      <div
        className={`absolute inset-x-0 top-0 h-[64px] z-[2] flex items-center gap-[8px] px-[16px] bg-[#fcfaec] shadow-[0px_1px_8px_0px_#0000000a] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Go back"
          className="flex items-center justify-center size-[44px] font-mono text-[22px] text-[#0a0d0b]"
        >
          ←
        </button>
        <h1 className="flex items-center">
          <img src="/assets/brand/logo-wordmark-dark.png" alt="VOXNARO" width={686} height={133} className="block h-[22px] w-auto" />
        </h1>
      </div>

      {/* backdrop 1:1395 */}
      <div
        onClick={onClose}
        className={`absolute inset-x-0 top-[64px] bottom-0 bg-[#0a0d0b99] backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* drawer panel 1:1396 */}
      <nav
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`absolute left-0 top-[64px] bottom-0 w-[88%] max-w-[343.19px] bg-[#fcfaec] shadow-[8px_0px_32px_0px_#00000033] overflow-y-auto overscroll-contain flex flex-col transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* top utility bar */}
        <div className="flex h-[56px] shrink-0 items-center justify-between px-[16px] border-b border-[#dcdacd]">
          <div className="flex flex-col">
            <span className={`${label} text-[#747875]`}>SYS.NAV // 03</span>
            <span className={`${label} text-[#0a0d0b]`}>SECURE SESSION ACTIVE</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation drawer"
            className="flex items-center justify-center size-[40px] font-mono text-[18px] text-[#0a0d0b]"
          >
            ✕
          </button>
        </div>

        {/* quick search */}
        <form onSubmit={search} className="px-[16px] py-[16px] shrink-0">
          <div className="flex h-[38px] items-center bg-[#f6f4e6] shadow-[inset_0px_0px_0px_1px_#dcdacd] px-[8px]">
            <img loading="lazy" decoding="async" alt="" src={imgSearch} className="block size-[18px] mr-[8px]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search"
              placeholder="SEARCH HOODIES, CARGOS, DROPS..."
              className="flex-1 min-w-0 bg-transparent outline-none font-mono font-medium text-[11px] tracking-[0.55px] uppercase text-[#0a0d0b] placeholder:text-[#747875]"
            />
            <button type="submit" className={`${label} text-[#444845] pl-[4px]`} aria-label="Submit search">
              ↵
            </button>
          </div>
        </form>

        {/* free shipping micro progress */}
        <div className="px-[16px] pb-[16px] shrink-0 flex flex-col gap-[6px]">
          <div className="flex justify-between">
            <span className={`${label} text-[#444845]`}>FREE EXPRESS SHIPPING</span>
            <span className={`${label} text-[#0a0d0b]`}>{remaining > 0 ? `${money(remaining)} AWAY` : 'UNLOCKED'}</span>
          </div>
          <div className="h-[6px] bg-[#ebe8db]">
            <div className="h-full bg-[#4f644f] transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* primary navigation */}
        <div className="px-[16px] flex flex-col shrink-0">
          <Link to={ROUTES.shop} className={linkRow}>
            <span className="flex items-center gap-[8px]">
              NEW IN
              <span className="bg-[#411400] text-[#ffdbcd] px-[6px] py-[2px] font-mono font-bold text-[9px] tracking-[0.72px] leading-[12px]">
                DROP 01
              </span>
            </span>
            <span className="font-mono text-[16px] text-[#444845]">›</span>
          </Link>
          {LINKS.map((l) => (
            <Link key={l.label} to={l.to} className={`${linkRow} mt-[4px]`}>
              <span className="flex items-start gap-[4px]">
                {l.label}
                <sup className={`${label} text-[#747875] top-0`}>{l.count}</sup>
              </span>
              <span className="font-mono text-[16px] text-[#444845]">›</span>
            </Link>
          ))}
          <Link to={ROUTES.hoodie} className={`${linkRow} mt-[4px]`}>
            <span>WATERPROOF MODULAR</span>
            <span className="font-mono text-[16px] text-[#444845]">›</span>
          </Link>

          {/* collections accordion */}
          <div className="mt-[16px] border border-[#dcdacd]">
            <button
              type="button"
              aria-expanded={collectionsOpen}
              onClick={() => setCollectionsOpen((v) => !v)}
              className="w-full flex items-center justify-between h-[32px] px-[10px]"
            >
              <span className={`${label} text-[#0a0d0b]`}>COLLECTIONS INDEX</span>
              <span className={`${label} text-[#747875]`}>{collectionsOpen ? '[ − ]' : '[ + ]'}</span>
            </button>
            {collectionsOpen && (
              <div className="bg-[#f6f4e6] p-[10px] flex flex-col gap-[4px]">
                {COLLECTIONS.map((c) => (
                  <Link key={c.name} to={ROUTES.shop} className="flex h-[29px] items-center justify-between">
                    <span className="flex items-center gap-[8px]">
                      <span className={`size-[6px] rounded-full ${c.dot}`} />
                      <span className="font-display font-bold text-[#0a0d0b] text-[14px] tracking-[-0.14px] uppercase leading-[21px]">
                        {c.name}
                      </span>
                    </span>
                    <span className={`${label} text-[#747875]`}>{c.tag}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* editorial lookbook & frequencies */}
          <div className="mt-[16px] flex flex-col gap-[12px] pb-[16px]">
            <Link to={ROUTES.about} className="flex h-[40px] items-center justify-between border-b border-[#dcdacd]">
              <span className="font-display font-bold text-[#0a0d0b] text-[16px] uppercase leading-[24px]">THE MANIFESTO</span>
              <span className={`${label} text-[#747875]`}>OUR STORY ›</span>
            </Link>
            <Link to={ROUTES.about} className="flex h-[44px] items-center gap-[10px] bg-[#202321] px-[10px]">
              <span className="flex items-end gap-[2px] h-[14px]">
                <span className="w-[4px] h-[14px] bg-[#ffb596]" />
                <span className="w-[4px] h-[8px] bg-[#ffb596]" />
                <span className="w-[4px] h-[12px] bg-[#ffb596]" />
              </span>
              <span className="flex flex-col">
                <span className={`${label} text-[#ffb596]`}>NOW STREAMING</span>
                <span className={`${label} text-[#e5e3d6]`}>URBAN CURRENT // FIELD REC. 01</span>
              </span>
            </Link>
          </div>
        </div>

        {/* dispatch bag CTA */}
        <div className="mt-auto px-[16px] py-[16px] border-t border-[#dcdacd] flex flex-col gap-[12px] shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose()
              openBag()
            }}
            className="flex h-[44px] items-center justify-between bg-[#0a0d0b] px-[12px] shadow-[4px_4px_0px_0px_#ffb596]"
          >
            <span className="flex items-center gap-[8px]">
              <img loading="lazy" decoding="async" alt="" src={imgBag} className="block size-[20px] invert" />
              <span className="font-mono font-bold text-[#fcfaec] text-[11px] tracking-[0.55px] uppercase leading-[14px]">
                VIEW BAG ({count})
              </span>
            </span>
            <span className="font-mono font-bold text-[#fcfaec] text-[11px] tracking-[0.55px] leading-[14px]">{money(subtotal)}</span>
          </button>
          <div className="grid grid-cols-2 gap-[8px]">
            <Link
              to={user ? ROUTES.profile : ROUTES.auth}
              className={`flex h-[32px] items-center justify-center border border-[#c4c7c3] ${label} text-[#0a0d0b]`}
            >
              {user ? 'PROFILE' : 'SIGN IN'}
            </Link>
            <Link
              to={ROUTES.about}
              className={`flex h-[32px] items-center justify-center border border-[#c4c7c3] ${label} text-[#0a0d0b]`}
            >
              SUPPORT
            </Link>
          </div>
        </div>

        {/* editorial drawer footer */}
        <div className="shrink-0 bg-[#202321] px-[16px] py-[12px] flex flex-col gap-[4px]">
          <div className="flex justify-between">
            <span className={`${label} text-[#dcdacd]`}>© VOXNARO // BORN FROM CHAOS</span>
            <span className={`${label} text-[#747875]`}>
              <button type="button" className="text-[#fcfaec]">EN</button> / <button type="button">FR</button> / <button type="button">JP</button>
            </span>
          </div>
          <div className="flex justify-between">
            <span className={`${label} text-[#747875]`}>40.7128° N</span>
            <Link to={ROUTES.about} className={`${label} text-[#ffb596]`}>
              OUR STORY →
            </Link>
          </div>
        </div>
      </nav>
    </div>
  )
}
