import { NavLink, useLocation } from 'react-router-dom'
import { ROUTES } from '../lib/routes'

// Figma 1:1367 — mobile bottom tab bar
const TABS = [
  { label: 'DROPS', to: ROUTES.home, icon: '/assets/297dad2221a28404.svg', match: (p: string) => p === '/' },
  { label: 'INDEX', to: ROUTES.shop, icon: '/assets/7028a31a4bdf52eb.svg', match: (p: string) => p.startsWith('/shop') || p.startsWith('/product') },
  { label: 'TERRAIN', to: ROUTES.about, icon: '/assets/4885da966fbbf3c2.svg', match: (p: string) => p.startsWith('/about') },
  { label: 'VAULT', to: ROUTES.bag, icon: '/assets/46c4c3d4660d4a1b.svg', match: (p: string) => p.startsWith('/bag') },
]

export default function MobileBottomNav() {
  const { pathname } = useLocation()
  return (
    <nav
      aria-label="Bottom navigation"
      className="lg:hidden fixed inset-x-0 bottom-0 z-30 backdrop-blur-[24px] bg-[#fcfaeccc] shadow-[0px_-1px_8px_0px_#0000000a] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex h-[64px] items-center justify-around px-[16px]">
        {TABS.map((t) => {
          const active = t.match(pathname)
          return (
            <NavLink
              key={t.label}
              to={t.to}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col gap-[4px] items-center justify-center shrink-0 size-[56px]"
            >
              <img alt="" src={t.icon} className="block size-[22px]" />
              <span
                className={
                  active
                    ? 'font-sans font-semibold text-[#0a0d0b] text-[16px] tracking-[0.8px] uppercase leading-[24px] whitespace-nowrap'
                    : 'font-mono font-medium text-[#444845] text-[11px] tracking-[0.55px] uppercase leading-[14px] whitespace-nowrap'
                }
              >
                {t.label}
              </span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
