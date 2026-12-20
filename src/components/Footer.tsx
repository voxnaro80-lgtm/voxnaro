import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../lib/routes'

// Desktop footer — Figma 1:595 (containers 1:597, 1:664, 1:695).
// Mobile footer — Figma "Global Footer" 1:1293.

type FooterLink = { label: string; to: string }
type Column = { title: string; links: FooterLink[] }

const COLUMNS: Column[] = [
  {
    title: 'SHOP',
    links: [
      { label: 'T-Shirts', to: ROUTES.shop },
      { label: 'Hoodies', to: ROUTES.shop },
      { label: 'Sweatshirts', to: ROUTES.shop },
      { label: 'Cargo & Pants', to: ROUTES.shop },
      { label: 'Accessories', to: ROUTES.shop },
    ],
  },
  {
    title: 'CUSTOMER SERVICE',
    links: [
      { label: 'Shipping & Global Delivery', to: ROUTES.shipping },
      { label: 'Returns & Exchanges', to: ROUTES.returns },
      { label: 'Size Guide', to: ROUTES.hoodie },
      { label: 'Order Help', to: ROUTES.contact },
      { label: 'Contact Us', to: ROUTES.contact },
    ],
  },
  {
    title: 'ABOUT',
    links: [
      { label: 'Urban Current Concept', to: ROUTES.about },
      { label: 'Sustainability & Craft', to: ROUTES.about },
      { label: 'Stockists', to: ROUTES.about },
      { label: 'Careers', to: ROUTES.about },
      { label: 'Press', to: ROUTES.about },
    ],
  },
]

const SOCIAL = [
  { label: 'INSTAGRAM', href: 'https://www.instagram.com/' },
  { label: 'DISCORD', href: 'https://discord.com/' },
  { label: 'SPOTIFY', href: 'https://open.spotify.com/' },
  { label: 'YOUTUBE', href: 'https://www.youtube.com/' },
]
const PAYMENTS = ['APPLE PAY', 'VISA', 'MASTERCARD', 'KLARNA']
// 1:608–1:617 waveform: [height, colour]
const BARS: [number, string][] = [
  [12, '#747875'], [20, '#dcdacd'], [32, '#fcfaec'], [16, '#747875'], [24, '#dcdacd'],
  [40, '#fcfaec'], [28, '#dcdacd'], [12, '#747875'], [20, '#dcdacd'], [8, '#747875'],
]

const mono9 = 'font-mono font-medium text-[9px] tracking-[0.66px] uppercase leading-[12px]'

function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setState(/^\S+@\S+\.\S+$/.test(email.trim()) ? 'done' : 'error')
  }
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-[6px]">
      <div className="flex gap-[4px]">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setState('idle')
          }}
          aria-label="Email address"
          aria-invalid={state === 'error'}
          placeholder="ENTER YOUR EMAIL..."
          className="w-[388px] h-[28px] px-[16px] bg-[#ebe8db] text-[#0a0d0b] font-mono font-medium text-[9px] tracking-[0.63px] uppercase placeholder:text-[#747875] outline-none focus:ring-1 focus:ring-[#ffb596]"
        />
        <button
          type="submit"
          className="w-[56px] h-[28px] bg-[#fcfaec] text-[#0a0d0b] font-mono font-bold text-[9px] tracking-[0.72px] uppercase hover:bg-white"
        >
          JOIN
        </button>
      </div>
      {state === 'done' && <p className={`${mono9} text-[#d2e9ce]`}>COORDINATES LOCKED — YOU'RE ON THE LIST.</p>}
      {state === 'error' && <p className={`${mono9} text-[#ffb596]`}>ENTER A VALID EMAIL ADDRESS.</p>}
    </form>
  )
}

function DesktopFooter() {
  return (
    <footer className="hidden lg:block bg-[#202321] text-[#dcdacd]">
      <div className="max-w-[1280px] mx-auto px-[32px] pt-[64px] pb-[41px]">
        {/* 1:597 */}
        <div className="flex justify-between h-[262px]">
          <div className="w-[438px] flex flex-col">
            <div className="flex items-center gap-[8px] h-[30px]">
              <Link
                to={ROUTES.home}
                className="font-display font-bold text-[#fcfaec] text-[24px] tracking-[-0.6px] uppercase leading-[30px]"
              >
                VOXNARO
              </Link>
              <span className="h-[16px] px-[4px] flex items-center bg-[#f0eee1] text-[#0a0d0b] font-mono font-bold text-[9px] tracking-[0.72px] uppercase leading-[12px]">
                CONCEPT 03
              </span>
            </div>
            <p className="mt-[16px] font-mono font-medium text-[#dcdacd] text-[11px] tracking-[0.55px] uppercase leading-[14px]">
              BORN FROM CHAOS. MADE TO MOVE.
            </p>
            <div className="mt-[16px] flex items-center gap-[4px] h-[48px]">
              {BARS.map(([h, c], i) => (
                <span key={i} className="w-[2px]" style={{ height: h, background: c }} />
              ))}
              <span className={`${mono9} tracking-[0.86px] text-[#dcdacd] pl-[8px]`}>FREQ 108.4 // CURRENT</span>
            </div>
            <p className="mt-[16px] w-[384px] font-sans text-[#dcdacd] text-[12px] leading-[18px]">
              Engineered tectonic apparel synthesizing sub-surface street archetypes with raw fluvial geomorphology.
              Built for movement through metropolitan density.
            </p>
          </div>
          <div className="flex gap-[41px]">
            {COLUMNS.map((c) => (
              <nav key={c.title} aria-label={c.title} className="w-[211px] flex flex-col gap-[16px]">
                <h4 className="font-mono font-bold text-[#fcfaec] text-[12px] tracking-[1.2px] uppercase leading-[16px]">
                  {c.title}
                </h4>
                <ul className="flex flex-col gap-[8px]">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="font-sans text-[#dcdacd] hover:text-[#fcfaec] text-[12px] leading-[18px]">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* 1:664 */}
        <div className="pt-[40px] flex justify-between items-start">
          <div className="w-[448px] flex flex-col">
            <h5 className="font-mono font-medium text-[#fcfaec] text-[11px] tracking-[0.55px] uppercase leading-[14px]">
              STAY IN THE CURRENT
            </h5>
            <p className="mt-[4px] font-sans text-[#dcdacd] text-[12px] leading-[18px]">
              Direct priority access to limited edition drops, secret coordinates, and warehouse restocks.
            </p>
            <div className="mt-[4px]">
              <Newsletter />
            </div>
          </div>
          <div className="w-[234px] pt-[23px] flex flex-col gap-[16px]">
            <div className="flex justify-between">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`${mono9} text-[#dcdacd] hover:text-[#ffb596]`}
                >
                  {s.label}
                </a>
              ))}
            </div>
            <div className="flex justify-between">
              {PAYMENTS.map((p) => (
                <span key={p} className={`${mono9} font-bold bg-[#f0eee1] text-[#0a0d0b] h-[16px] px-[4px] flex items-center`}>
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 1:695 */}
        <div className="mt-[63px] flex justify-between">
          <p className={`${mono9} text-[#dcdacd] flex flex-wrap gap-x-[12px]`}>
            <span>© 2026 VOXNARO LTD. ALL RIGHTS RESERVED.</span>
            <Link to={ROUTES.terms} className="underline hover:text-white">TERMS</Link>
            <Link to={ROUTES.privacy} className="underline hover:text-white">PRIVACY</Link>
            <Link to={ROUTES.returns} className="underline hover:text-white">RETURNS</Link>
            <Link to={ROUTES.contact} className="underline hover:text-white">CONTACT</Link>
          </p>
          <p className={`${mono9} text-[#dcdacd]`}>DESIGNED UNDER CONCEPT 03 // METROPOLITAN FLUVIAL SPECIFICATION</p>
        </div>
      </div>
    </footer>
  )
}

const ACCORDIONS: Column[] = [
  { title: 'CLIENT EXPEDITIONS & DISPATCH', links: COLUMNS[1].links },
  { title: 'TEXTILE SCIENCE & SUSTAINABILITY', links: COLUMNS[2].links },
  { title: 'VOX VAULT & MEMBERSHIP', links: COLUMNS[0].links },
]

// Mobile "Global Footer" — Figma 1:1293, matched to the exported mobile homepage.
function MobileFooter() {
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  const m9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
  return (
    <footer className="lg:hidden bg-[#f0eee1] text-[#0a0d0b] px-[16px] pt-[24px] pb-[24px]">
      {/* 1:1294 brand metadata header */}
      <div className="h-[40px] flex items-start justify-between gap-[12px]">
        <div>
          <Link to={ROUTES.home} className="font-display font-bold text-[20px] leading-[24px] tracking-[-1px] uppercase">
            VOXNARO
          </Link>
          <p className={`${m9} text-[#444845]`}>ARCHITECTURAL METROPOLITAN WEAR</p>
        </div>
        <p className={`${m9} text-right text-[#444845] pt-[6px]`}>
          {'LOC // PDX & NYC'}
          <br />
          <span className="text-[#4f644f]">SERVER STATUS: NOMINAL</span>
        </p>
      </div>

      {/* 1:1300 accordions */}
      <div className="mt-[16px] flex flex-col gap-[4px]">
        {ACCORDIONS.map((a, i) => {
          const open = openIdx === i
          return (
            <div key={a.title} className="bg-[#f6f4e6]">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : i)}
                className="w-full h-[34px] flex items-center justify-between px-[8px]"
              >
                <span className="font-mono font-bold text-[11px] leading-[14px] tracking-[0.55px] uppercase text-[#0a0d0b]">{a.title}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden
                  className={`transition-transform ${open ? 'rotate-180' : ''}`}>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {open && (
                <ul className="px-[8px] pb-[8px]">
                  {a.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="flex items-center min-h-[36px] font-sans text-[13px] leading-[18px] text-[#444845]">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      {/* 1:1319 region & currency */}
      <div className="mt-[16px] h-[32px] flex items-end justify-between">
        <label className="h-[28px] w-[130px] bg-white shadow-[0px_1px_2px_0px_#0000000d] flex items-center gap-[4px] px-[8px]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="shrink-0">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
          </svg>
          <select
            aria-label="Select currency and region"
            defaultValue="US"
            className="flex-1 min-w-0 bg-transparent outline-none appearance-none font-mono font-bold text-[9px] leading-[12px] tracking-[0.72px] uppercase text-[#1c1c14]"
          >
            <option value="US">US / USD ($)</option>
            <option value="EU">EU / EUR (€)</option>
            <option value="UK">UK / GBP (£)</option>
            <option value="JP">JP / JPY (¥)</option>
          </select>
        </label>
        <span className={`${m9} text-[#444845] flex items-center gap-[4px] mb-[8px]`}>
          <span className="size-[8px] rounded-full bg-[#d2e9ce]" />
          SSL SECURED 256-BIT
        </span>
      </div>

      {/* 1:1330 legal */}
      <div className="mt-[16px] pt-[4px]">
        <div className={`${m9} text-[#444845] flex justify-between gap-[8px]`}>
          <span>© 2026 VOXNARO LTD.</span>
          <span>ALL RIGHTS RESERVED.</span>
        </div>
        <div className={`${m9} mt-[4px] text-[#444845] flex flex-wrap gap-x-[8px]`}>
          <Link to={ROUTES.terms} className="underline">TERMS OF SALE</Link>
          <Link to={ROUTES.privacy} className="underline">PRIVACY</Link>
          <Link to={ROUTES.returns} className="underline">RETURNS</Link>
          <Link to={ROUTES.contact} className="underline">CONTACT</Link>
        </div>
      </div>
    </footer>
  )
}

export default function Footer() {
  return (
    <>
      <MobileFooter />
      <DesktopFooter />
    </>
  )
}
