import { useState } from 'react'
import { Link } from 'react-router-dom'
import { NAV } from './data'
import { Ico, mono8, mono9, mono10, mono11 } from './ui'

/* 1:4719 — sidebar (fixed on desktop, drawer on mobile) */
export function Sidebar({ open, onClose, onNav }: { open: boolean; onClose: () => void; onNav: (label: string) => void }) {
  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`lg:hidden fixed inset-0 z-40 bg-[#0a0d0b]/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />
      <aside
        aria-label="Archive operations navigation"
        className={`fixed inset-y-0 left-0 z-50 w-[288px] bg-[#f0eee1] flex flex-col transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="h-[82px] px-[24px] pt-[22px] flex flex-col gap-[6px] shrink-0">
          <div className="flex items-center justify-between">
            <Link to="/" className="font-mono font-bold text-[14px] leading-[20px] tracking-[0.05em] text-[#0a0d0b] uppercase hover:opacity-70">
              VOXNARO // ARCHIVE OPS
            </Link>
            <span className="size-[8px] rounded-full bg-[#4f644f] animate-pulse" />
            <button type="button" onClick={onClose} aria-label="Close navigation" className="lg:hidden -mr-[8px] size-[32px] flex items-center justify-center">
              <Ico name="close" size={18} />
            </button>
          </div>
          <p className={`${mono9} flex items-center gap-[4px] text-[#444845]`}>
            <Ico name="radio" size={14} /> LIVE STREAM // NODE: PORTLAND 01
          </p>
        </div>
        <p className={`${mono9} h-[37px] shrink-0 px-[16px] flex items-center bg-[#ebe8db] text-[#5c5f5c]`}>DIRECTIVES // TELEMETRY</p>
        <nav className="flex-1 overflow-y-auto px-[16px] py-[16px] flex flex-col gap-[4px]">
          {NAV.map((n) => {
            const active = n.id === 'inventory'
            return (
              <button
                key={n.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => (active ? onClose() : onNav(n.label))}
                className={`text-left flex items-center gap-[8px] px-[16px] ${
                  active
                    ? 'min-h-[58px] py-[8px] bg-[#202321] text-[#fcfaec] shadow-[3px_3px_0_0_#0a0d0b] font-sans font-semibold text-[14px] leading-[21px]'
                    : `min-h-[34px] py-[8px] text-[#444845] hover:bg-[#ebe8db] hover:text-[#0a0d0b] ${mono11}`
                }`}
              >
                <Ico name={n.icon} size={18} />
                <span>{n.label}</span>
              </button>
            )
          })}
        </nav>
        <div className="shrink-0 bg-[#f0eee1] border-t border-[#ebe8db] px-[16px] pt-[16px] pb-[16px] flex flex-col gap-[8px] lg:bg-[#ebe8db]/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[8px]">
              <span className="size-[32px] bg-[#202321] text-[#fcfaec] flex items-center justify-center">
                <Ico name="terminal" size={18} />
              </span>
              <span className="flex flex-col">
                <span className={`${mono10} font-bold text-[#0a0d0b]`}>OP: #VX-9082</span>
                <span className="font-mono text-[8px] leading-[12px] tracking-[0.05em] flex items-center gap-[4px] text-[#444845]">
                  <span className="size-[6px] rounded-full bg-[#4f644f]" />
                  14ms LATENCY
                </span>
              </span>
            </div>
            <Link to="/" aria-label="Exit to storefront" title="Exit to storefront" className="size-[28px] flex items-center justify-center text-[#0a0d0b] hover:bg-[#ebe8db]">
              <Ico name="logout" size={18} />
            </Link>
          </div>
          <div className={`${mono8} flex justify-between text-[#444845]`}>
            <span>ENV: OR-ZONE-WEST</span>
            <span>STABLE BLD: 03.92</span>
          </div>
        </div>
      </aside>
    </>
  )
}

/* 1:4682 — top header */
export function TopHeader({ onMenu, onAction }: { onMenu: () => void; onAction: (msg: string) => void }) {
  const [region, setRegion] = useState<'PROD' | 'APAC' | 'EU-C'>('PROD')
  const [searchOpen, setSearchOpen] = useState(false)
  const [unread, setUnread] = useState(true)
  return (
    <header className="sticky top-0 z-30 h-[64px] bg-[#f0eee1] px-[16px] md:px-[32px] flex items-center gap-[12px] md:gap-[16px]">
      <button type="button" onClick={onMenu} aria-label="Open navigation" className="lg:hidden size-[36px] -ml-[6px] flex items-center justify-center">
        <Ico name="menu" size={20} />
      </button>
      <div className={`h-[30px] flex items-center bg-[#f6f4e6] transition-[width] duration-300 ${searchOpen ? 'w-[200px] md:w-[240px]' : 'w-[56px]'}`}>
        <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Search the archive" className="h-full w-[56px] shrink-0 flex items-center justify-center text-[#444845]">
          <Ico name="search" size={18} />
        </button>
        {searchOpen && (
          <input
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && onAction(`SEARCH DISPATCHED: "${(e.target as HTMLInputElement).value.toUpperCase()}"`)}
            placeholder="SKU / OP / NODE…"
            className={`${mono9} min-w-0 flex-1 bg-transparent pr-[8px] outline-none placeholder:text-[#747875]`}
          />
        )}
      </div>
      <div className="flex-1 min-w-0 flex items-center justify-end gap-[16px]">
        <span className={`${mono9} hidden xl:flex h-[32px] px-[8px] items-center gap-[6px] bg-[#f0eee1] border border-[#ebe8db] text-[#444845] max-w-[273px]`}>
          <Ico name="route" size={14} /> GLOBAL TRANSIT: NOMINAL // DISPATCH LOAD 78%
        </span>
        <span className={`${mono9} hidden md:flex h-[32px] px-[8px] items-center gap-[6px] bg-[#f0eee1] border border-[#ebe8db] text-[#c47653] max-w-[207px]`}>
          <Ico name="clock" size={14} /> DROP 03 ALLOCATION: 84% DEPLETED
        </span>
        <div role="radiogroup" aria-label="Environment" className="hidden sm:flex h-[36px] p-[4px] gap-[2px] bg-[#ebe8db]/50">
          {(['PROD', 'APAC', 'EU-C'] as const).map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={region === r}
              onClick={() => setRegion(r)}
              className={`${mono9} px-[8px] ${region === r ? 'font-bold text-[#0a0d0b] bg-[#f6f4e6]' : 'text-[#747875] hover:text-[#0a0d0b]'}`}
            >
              {r}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onAction('NEW BATCH DRAFT OPENED — ASSIGN SPECIMENS IN THE RE-ALLOCATION DOCK BELOW.')}
          className={`${mono10} font-bold h-[44px] px-[16px] flex items-center gap-[8px] bg-[#0a0d0b] text-[#fcfaec] hover:bg-[#202321]`}
        >
          <Ico name="plus" size={18} />
          <span className="hidden md:inline leading-[12px] text-center">NEW<br />BATCH</span>
        </button>
        <button type="button" aria-label="Notifications" onClick={() => { setUnread(false); onAction('2 ALERTS: C03-CRG-20 BELOW 15% BUFFER · C03-HD-01 HIGH VELOCITY.') }} className="relative size-[32px] flex items-center justify-center text-[#0a0d0b]">
          <Ico name="bell" size={20} />
          {unread && <span className="absolute right-[5px] top-[4px] size-[8px] rounded-full bg-[#ba1a1a]" />}
        </button>
        <span className="size-[32px] rounded-full bg-[#0a0d0b] text-[#fcfaec] flex items-center justify-center shrink-0" title="OP: #VX-9082">
          <Ico name="user" size={18} />
        </span>
      </div>
    </header>
  )
}

/* 1:3832 — decorative coordinate bar */
export function CoordinateBar() {
  return (
    <div className={`${mono9} bg-[#ebe8db] px-[16px] md:px-[32px] min-h-[36px] py-[6px] flex items-center justify-between gap-[16px] text-[#444845] overflow-x-auto [scrollbar-width:none]`}>
      <div className="flex items-center gap-[16px] shrink-0">
        <span className="flex items-center gap-[4px] max-w-[144px]">
          <span className="size-[6px] bg-[#4f644f] shrink-0" /> SYS.ID: VOX-INV-CORE-V3
        </span>
        <span className="hidden md:block max-w-[263px]">GEO: 45°31'12"N 122°40'55"W // PORTLAND DEPOT</span>
        <span className="hidden lg:block max-w-[234px]">PROTOCOL: RF-TELEMETRY // BUFFER LOCK-IN</span>
      </div>
      <div className="flex items-center gap-[16px] shrink-0">
        <span className="max-w-[76px]">LATENCY: 14MS</span>
        <span className="font-bold text-[#0a0d0b] max-w-[163px]">STATE: AUTONOMOUS ROUTING ON</span>
      </div>
    </div>
  )
}
