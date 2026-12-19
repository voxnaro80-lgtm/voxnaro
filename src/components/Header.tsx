import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { ROUTES } from '../lib/routes'

// Desktop header (Figma 1:700)
const imgProfile = '/assets/a26e4dc79cc17c0d.png'
const imgSearch = '/assets/69e187b671553e4f.svg'
const imgChevron = '/assets/1333544bea1f0c77.svg'
const imgHeart = '/assets/62ba24381c5f2fd4.svg'
const imgBag = '/assets/b6b5f97358d14fd0.svg'
// Mobile header (Figma 1:1343)
const imgMenu = '/assets/e45f926680d9e3f2.svg'
const imgSearchM = '/assets/77d0a82a442d23e5.svg'
const imgBagM = '/assets/2a436b56d6800ec7.svg'

const NAV = [
  { label: 'SHOP', to: ROUTES.shop, end: true },
  { label: 'NEW ARRIVALS', to: `${ROUTES.shop}#new-arrivals`, end: false },
  { label: 'COLLECTIONS', to: `${ROUTES.shop}#collections`, end: false },
  { label: 'ABOUT', to: ROUTES.about, end: true },
]

const pad = (n: number) => String(n).padStart(2, '0')

export default function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user } = useAuth()
  const { count, open } = useCart()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [wish] = useState(2)
  const accountTo = user ? ROUTES.profile : ROUTES.auth
  const accountLabel = user ? 'Profile' : 'Sign in'
  const initials =
    (user?.displayName || user?.email || 'VX')
      .trim()
      .slice(0, 2)
      .toUpperCase()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(q.trim() ? `${ROUTES.shop}?q=${encodeURIComponent(q.trim())}` : ROUTES.shop)
  }

  return (
    <>
      {/* ───────── Mobile header (< lg) ───────── */}
      <header className="lg:hidden fixed inset-x-0 top-0 z-40 flex flex-col backdrop-blur-[24px] bg-[#fcfaeccc] shadow-[0px_1px_8px_0px_#0000000a]">
        <div className="bg-[#202321] flex items-center justify-between gap-[8px] px-[16px] py-[4px] overflow-hidden">
          <p className="font-mono font-medium text-[#fcfaec] text-[9px] tracking-[0.9px] uppercase leading-[12px] whitespace-nowrap truncate">
            GLOBAL TRANSIT / SS-24 DROP 03
          </p>
          <p className="font-mono font-medium text-[#ffb596] text-[9px] tracking-[0.9px] uppercase leading-[12px] whitespace-nowrap shrink-0">
            [COORD 40.7128° N]
          </p>
        </div>
        <div className="flex h-[64px] items-center justify-between px-[16px]">
          <div className="flex gap-[8px] items-center">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Navigation menu"
              className="flex items-center justify-center size-[44px] -ml-[0px]"
            >
              <img alt="" src={imgMenu} className="block h-[24px] w-[24.02px]" />
            </button>
            <Link
              to={ROUTES.home}
              className="font-display font-bold text-[#0a0d0b] text-[24px] tracking-[-1.2px] uppercase leading-[30px] whitespace-nowrap"
            >
              VOXNARO
            </Link>
          </div>
          <div className="flex gap-[4px] items-center">
            <button
              type="button"
              aria-label="Search catalog"
              onClick={() => navigate(ROUTES.shop)}
              className="flex items-center justify-center size-[44px]"
            >
              <img alt="" src={imgSearchM} className="block size-[22px]" />
            </button>
            <button
              type="button"
              onClick={open}
              aria-label={`Bag with ${count} items`}
              className="relative flex items-center justify-center size-[44px]"
            >
              <img alt="" src={imgBagM} className="block size-[22px]" />
              {count > 0 && (
                <span className="absolute right-[6px] top-[8px] bg-[#411400] flex h-[16px] min-w-[16px] items-center justify-center rounded-[9999px] pb-[4px] pt-[3px] px-[4.94px] font-mono font-medium text-[#ffdbcd] text-[9px] text-center tracking-[0.72px] leading-[9px]">
                  {count}
                </span>
              )}
            </button>
            <Link to={accountTo} aria-label={accountLabel} className="flex h-[32px] w-[36px] pl-[4px] items-center">
              <span className="flex items-center justify-center rounded-[9999px] size-[32px] overflow-hidden shadow-[0px_0px_0px_1px_#c4c7c3] bg-[#0a0d0b] text-[#fcfaec] font-mono text-[10px] font-bold">
                {user?.photoURL ? (
                  <img alt="" src={user.photoURL} referrerPolicy="no-referrer" className="block size-full object-cover" />
                ) : user ? (
                  initials
                ) : (
                  <img alt="" src={imgProfile} className="block size-full object-cover" />
                )}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* ───────── Desktop header (lg+) ───────── */}
      <header className="hidden lg:flex fixed inset-x-0 top-0 z-40 flex-col">
        <div className="bg-[#202321] flex items-center justify-between gap-[16px] px-[32px] py-[4px] overflow-hidden">
          <div className="flex gap-[8px] items-center min-w-0">
            <span className="bg-[#ffb596] rounded-[9999px] shrink-0 size-[6px]" />
            <p className="font-mono font-medium text-[#e5e3d6] text-[9px] tracking-[0.9px] uppercase leading-[12px] whitespace-nowrap truncate">
              {'NEW DROP: URBAN CURRENT 03 // FREE EXPRESS SHIPPING WORLDWIDE ON ORDERS OVER $150 // BORN FROM CHAOS.'}
            </p>
          </div>
          <div className="flex gap-[16px] items-center shrink-0 font-mono font-medium text-[9px] tracking-[0.9px] uppercase leading-[12px] whitespace-nowrap">
            <span className="text-[#dcdacd]">DISPATCH STATUS: ACTIVE</span>
            <span className="text-[#747875]">|</span>
            <span className="text-[#dcdacd]">GLOBAL EXPEDITION</span>
          </div>
        </div>
        <div className="backdrop-blur-[24px] bg-[#fcfaece6] flex flex-col h-[80px] justify-center px-[32px] shadow-[0px_1px_8px_0px_#0000000a]">
          <div className="flex gap-[24px] items-center max-w-[1440px] w-full mx-auto">
            <div className="flex gap-[40px] items-center shrink-0">
              <Link to={ROUTES.home} className="flex gap-[8px] items-center">
                {/* "VOXNARO Brand Mark" slot (1:717) is empty in the design; keeps its width at xl */}
                <span className="hidden xl:block h-[32px] w-[186.95px]" aria-hidden />
                <span className="font-display font-semibold text-[#1c1c14] text-[18px] tracking-[-0.45px] uppercase leading-[24px] whitespace-nowrap">
                  VOXNARO
                </span>
              </Link>
              <nav className="flex gap-[16px] items-center" aria-label="Primary">
                {NAV.map((n) => (
                  <NavLink
                    key={n.label}
                    to={n.to}
                    end={n.end}
                    className={({ isActive }) =>
                      `font-mono text-[11px] tracking-[0.55px] uppercase leading-[14px] whitespace-nowrap ${
                        isActive && n.end
                          ? 'font-bold text-[#0a0d0b] underline decoration-[1px] [text-underline-position:from-font]'
                          : 'font-medium text-[#444845] hover:text-[#0a0d0b]'
                      }`
                    }
                  >
                    {n.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <form onSubmit={submit} role="search" className="relative flex flex-1 min-w-0 max-w-[576px] items-center">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search"
                placeholder="SEARCH HOODIES, TEES, COLLECTIONS, CARGO PANTS... [ENTER]"
                className="w-full bg-[#f6f4e6] pl-[64px] pr-[72px] py-[8px] h-[28px] font-mono font-medium text-[9px] tracking-[0.72px] uppercase text-[#1c1c14] placeholder:text-[#747875] outline-none focus:ring-1 focus:ring-[#0a0d0b]"
              />
              <span className="pointer-events-none absolute left-[16px] top-[4px] size-[20px] flex items-center justify-center">
                <img alt="" src={imgSearch} className="block size-[15px]" />
              </span>
              <span className="pointer-events-none absolute right-[8px] top-[6px] bg-[#ebe8db] px-[4px] py-[2px] font-mono font-medium text-[#444845] text-[9px] tracking-[0.72px] uppercase leading-[12px] whitespace-nowrap">
                DROP 03
              </span>
            </form>

            <div className="flex gap-[16px] items-center shrink-0 ml-auto">
              <button type="button" className="flex gap-[4px] items-center px-[8px] py-[4px]">
                <span className="font-mono font-medium text-[#1c1c14] text-[11px] text-center tracking-[0.66px] uppercase leading-[14px] whitespace-nowrap">
                  USD $
                </span>
                <img alt="" src={imgChevron} className="block size-[16px]" />
              </button>
              <button type="button" aria-label="Wishlist" className="relative flex items-center p-[4px]">
                <img alt="" src={imgHeart} className="block h-[24px] w-[24.02px]" />
                <span className="absolute bg-[#0a0d0b] flex items-center justify-center right-[-4px] size-[16px] top-[-4px] font-mono font-bold text-[9px] text-center text-white tracking-[0.72px] leading-[12px]">
                  {pad(wish)}
                </span>
              </button>
              <button
                type="button"
                onClick={open}
                aria-label={`Open bag, ${count} items`}
                className="relative flex items-center p-[4px]"
              >
                <img alt="" src={imgBag} className="block h-[24px] w-[24.02px]" />
                {count > 0 && (
                  <span className="absolute bg-[#0a0d0b] flex items-center justify-center right-[-4px] min-w-[16px] h-[16px] top-[-4px] font-mono font-bold text-[9px] text-center text-white tracking-[0.72px] leading-[12px]">
                    {pad(count)}
                  </span>
                )}
              </button>
              <Link to={accountTo} aria-label={accountLabel} className="pl-[4px] flex items-center gap-[8px]">
                <span className="flex items-center justify-center rounded-[9999px] shadow-[0px_0px_0px_1px_#c4c7c3] size-[32px] overflow-hidden bg-[#0a0d0b] text-[#fcfaec] font-mono text-[10px] font-bold">
                  {user?.photoURL ? (
                    <img alt="" src={user.photoURL} referrerPolicy="no-referrer" className="block size-full object-cover" />
                  ) : user ? (
                    initials
                  ) : (
                    <img alt="" src={imgProfile} className="block size-full object-cover" />
                  )}
                </span>
                <span className="font-mono font-medium text-[#1c1c14] text-[10px] tracking-[0.66px] uppercase leading-[14px] whitespace-nowrap">
                  {user ? 'PROFILE' : 'SIGN IN'}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
