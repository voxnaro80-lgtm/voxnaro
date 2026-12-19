import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../lib/routes'
import { IconArrowRight, IconArrowUpRight } from '../home/mobile/icons'

// About & Brand Manifesto — sections 1:3423, 1:3454, 1:3543, 1:3626 (export: Input/About.png)
const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
const mono8 = 'font-mono text-[8px] leading-[12px] tracking-[0.64px] uppercase'
const h2 = 'font-display font-bold text-[26px] leading-[30px] md:text-[32px] md:leading-[38px] tracking-[-0.025em] uppercase'

const svg = (d: ReactNode, size = 18) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="shrink-0">
    {d}
  </svg>
)
const ICON = {
  drop: svg(<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />),
  compass: svg(<path d="M12 3v3M8 21l4-15 4 15M7.5 14h9" />),
  waves: svg(<path d="M3 8c3-2 6 2 9 0s6-2 9 0M3 13c3-2 6 2 9 0s6-2 9 0M3 18c3-2 6 2 9 0s6-2 9 0" />),
  shield: svg(<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />, 24),
  fit: svg(<path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M8 10h8v4H8z" />, 24),
  leaf: svg(<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15zM5 19l8-8" />, 24),
  people: svg(<><circle cx="12" cy="8" r="3" /><circle cx="5" cy="10" r="2" /><circle cx="19" cy="10" r="2" /><path d="M6 19a6 6 0 0 1 12 0zM1 19a4 4 0 0 1 5-4M23 19a4 4 0 0 0-5-4" /></>, 24),
}

/* 1:3423 — Full-width cinematic storytelling banner */
export function CinematicBanner() {
  return (
    <section className="bg-[#202321] px-4 md:px-[32px] py-[40px] md:py-[64px]">
      <div className="relative max-w-[1216px] mx-auto min-h-[480px] md:min-h-[580px] overflow-hidden flex items-center justify-center bg-gradient-to-b from-[#101311] via-[#0f1210] to-[#0a0c0b] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] px-[20px] py-[56px]">
        <div className="relative max-w-[880px] flex flex-col items-center text-center">
          <span className={`${mono8} md:text-[9px] h-[20px] px-[16px] flex items-center gap-[8px] bg-[#202321]/80 backdrop-blur text-[#dcdacd]`}>
            <span className="size-[8px] rounded-full bg-[#c47653]" />
            MANIC CONVERGENCE STATEMENT
          </span>
          <blockquote className="mt-[24px] font-display font-bold text-[28px] leading-[32px] md:text-[48px] md:leading-[52px] tracking-[-0.035em] text-[#fcfaec] uppercase">
            “WATER DOES NOT CONQUER CONCRETE BY FORCE, BUT BY UNYIELDING PERSISTENCE. WE BUILD GARMENTS THAT EMBODY THIS
            BALANCE.”
          </blockquote>
          <ul className={`${mono8} md:text-[9px] mt-[24px] flex flex-wrap justify-center items-center gap-x-[40px] gap-y-[12px] text-[#dcdacd]`}>
            {[
              [ICON.drop, 'HYDRO-RESISTANCE LAB TESTING'],
              [ICON.compass, 'CONCRETE ABRASION CERTIFIED'],
              [ICON.waves, 'FLUVIAL KINETIC DRAFTING'],
            ].map(([i, l], n) => (
              <li key={l as string} className="flex items-center gap-[4px]">
                {n > 0 && <span className="hidden md:inline text-[#5c5f5c] -ml-[22px] mr-[18px]">|</span>}
                <span className="text-[#fcfaec]">{i}</span>
                {l}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* 1:3454 — Four core architectural pillars */
const PILLARS = [
  { n: '01', title: 'RESILIENCE', icon: ICON.shield, iconTone: 'text-[#0a0d0b]', numTone: 'text-[#c4c7c3]', body: 'Engineered with 480 GSM dense-weave loopback fleece, ballistic 500D Cordura reinforcement at abrasion vertices, and double-needle lockstitching rated for extreme drag.', metric: 'ABRASION SPEC', value: '45,000 RUBS', pct: 92, bar: 'bg-[#0a0d0b]', valueTone: 'text-[#0a0d0b]' },
  { n: '02', title: 'FLUIDITY', icon: ICON.fit, iconTone: 'text-[#4f644f]', numTone: 'text-[#c4c7c3]', body: 'Zero restriction. Anatomical knee and elbow darts mimic riparian water displacement, allowing seamless agility through cramped transit coaches and open terrain.', metric: 'FLEX ANGLE', value: '140° ARREST', pct: 87, bar: 'bg-[#4f644f]', valueTone: 'text-[#0a0d0b]' },
  { n: '03', title: 'RESPONSIBILITY', icon: ICON.leaf, iconTone: 'text-[#c47653]', numTone: 'text-[#e8c6b3]', body: '100% GOTS certified organic raw cotton, closed-loop ozone wash circuits reducing clean-water demand by 64%, and compostable botanical packaging standard.', metric: 'WATER REDUCTION', value: '-64% SYSTEM', pct: 64, bar: 'bg-[#c47653]', valueTone: 'text-[#c47653]' },
  { n: '04', title: 'COMMUNITY', icon: ICON.people, iconTone: 'text-[#0a0d0b]', numTone: 'text-[#c4c7c3]', body: 'Independent drop mechanics designed to defeat algorithmic bots. VIP archive keys allocated directly to real creators, sound artists, and loyal supporters worldwide.', metric: 'BOT INTERCEPTION', value: '99.4% BLOCKED', pct: 99.4, bar: 'bg-[#0a0d0b]', valueTone: 'text-[#0a0d0b]' },
]

export function CorePillars() {
  return (
    <section className="bg-[#fcfaec] px-4 md:px-[32px] py-[48px] md:py-[64px]">
      <div className="max-w-[1216px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-[12px]">
          <div>
            <p className={`${mono8} md:text-[9px] font-medium text-[#c47653]`}>STRUCTURAL ETHOS</p>
            <h2 className={`mt-[8px] ${h2} text-[#0a0d0b]`}>FOUR CORE PILLARS</h2>
          </div>
          <p className="md:w-[448px] font-sans text-[12px] leading-[18px] text-[#444845]">
            Every silhouette in the Urban Current catalog is strictly audited against our four-dimensional design criteria
            prior to numbered archive dispatch.
          </p>
        </div>
        <div className="mt-[32px] md:mt-[64px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[16px] lg:gap-[24px]">
          {PILLARS.map((p) => (
            <article key={p.n} className="group bg-[#f6f4e6] p-[24px] flex flex-col hover:bg-[#f0eee1] transition-colors">
              <div className="h-[48px] flex items-center justify-between">
                <span className={`font-display font-bold text-[48px] leading-[48px] tracking-[-0.025em] ${p.numTone}`}>{p.n}</span>
                <span className={p.iconTone}>{p.icon}</span>
              </div>
              <h3 className="mt-[16px] font-display font-bold text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">{p.title}</h3>
              <p className="mt-[16px] font-sans text-[12px] leading-[18px] text-[#444845] lg:min-h-[90px]">{p.body}</p>
              <div className="mt-[24px] bg-[#fcfaec] p-[8px] flex flex-col gap-[6px]">
                <div className={`${mono8} flex justify-between`}>
                  <span className="text-[#444845]">{p.metric}</span>
                  <span className={`font-bold ${p.valueTone}`}>{p.value}</span>
                </div>
                <div className="h-[4px] bg-[#dcdacd]">
                  <div className={`h-full ${p.bar}`} style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* 1:3543 — Global labs & studios */
const LABS = [
  { n: '01', chip: 'ACTIVE TEST', name: 'PORTLAND LAB // TORRENT', coord: 'COORD: 45.5152° N, 122.6784° W', coordTone: 'text-[#444845]', body: 'Dedicated to precipitation endurance, cold-water deluge resilience, and wind-tunnel shear stress. Situated along the Willamette drainage corridor to test real-world hydrostatic performance in endless Pacific winter rain.', map: '/assets/about/map-portland.jpg', cell: 'WEATHER CELL ALPHA', stat: 'ANNUAL WATER TEST: 1,120mm', status: 'SATURATED' },
  { n: '02', chip: 'SONIC & SUB-CULTURE', name: 'TOKYO LAB // SHINJUKU', coord: 'COORD: 35.6938° N, 139.7034° E', coordTone: 'text-[#c47653]', body: "Focused on underground sound synthesis, high-density metropolitan mobility, and tactical textile hardware. Direct access to Tokyo's neon corridors allows testing reflective micro-piping and night-vision visibility profiles.", map: '/assets/about/map-tokyo.jpg', cell: 'NOCTURNAL DENSITY CELL', stat: 'PEDESTRIAN TRAFFIC: 3.6M/DAY', status: 'ACTIVE' },
  { n: '03', chip: 'PATTERN ARCHIVE', name: 'BERLIN LAB // KREUZBERG', coord: 'COORD: 52.4986° N, 13.4180° E', coordTone: 'text-[#0a0d0b] font-bold', body: 'Home to the VOXNARO Master Cutline Archive. Patternmakers and industrial designers sculpt heavy twill drape, test heavy metal hardware fasteners, and finalize architectural proportion balances before mass textile cutting.', map: '/assets/about/map-berlin.jpg', cell: 'ARCHITECTURAL DRAFT CELL', stat: 'ARCHIVE DRAFTS: 840 SILHOUETTES', status: 'CURATING' },
]

export function GlobalLabs() {
  return (
    <section className="bg-[#f0eee1] px-4 md:px-[32px] py-[48px] md:py-[64px]">
      <div className="max-w-[1216px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-[12px]">
          <div>
            <p className={`${mono8} md:text-[9px] font-medium text-[#444845]`}>METROPOLITAN INFRASTRUCTURE</p>
            <h2 className={`mt-[8px] ${h2} text-[#0a0d0b]`}>GLOBAL LABS &amp; STUDIOS</h2>
          </div>
          <p className={`${mono9} flex items-center gap-[8px] text-[#444845] md:pb-[3px]`}>
            <span className="size-[8px] rounded-full bg-[#4f644f] animate-pulse" />
            THREE NODES SYNCHRONIZED
          </p>
        </div>
        <div className="mt-[32px] md:mt-[40px] flex lg:grid lg:grid-cols-3 gap-[16px] lg:gap-[40px] overflow-x-auto snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 [scrollbar-width:none]">
          {LABS.map((l) => (
            <article key={l.n} className="shrink-0 w-[86%] sm:w-[60%] lg:w-auto snap-start bg-[#fcfaec] p-[24px] flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between gap-[8px]">
                <span className={`${mono8} md:text-[9px] text-[#747875]`}>FACILITY // {l.n}</span>
                <span className={`${mono8} font-bold h-[16px] px-[4px] flex items-center bg-[#ebe8db] text-[#0a0d0b]`}>{l.chip}</span>
              </div>
              <h3 className="mt-[8px] font-display font-bold text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">{l.name}</h3>
              <p className={`mt-[8px] ${mono8} ${l.coordTone}`}>{l.coord}</p>
              <p className="mt-[8px] font-sans text-[12px] leading-[18px] text-[#444845] lg:min-h-[94px]">{l.body}</p>
              <div className="mt-auto pt-[16px]">
                <div className="relative aspect-[331/176] overflow-hidden bg-[#dcdacd]">
                  <img src={l.map} alt={`Map — ${l.name}`} loading="lazy" className="absolute inset-0 size-full object-cover grayscale-[0.2]" />
                  <span className={`${mono8} font-bold absolute right-[4px] bottom-[4px] h-[12px] px-[4px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>{l.cell}</span>
                </div>
                <div className={`${mono8} mt-[8px] h-[28px] px-[8px] flex items-center justify-between gap-[8px] bg-[#f0eee1]`}>
                  <span className="text-[#444845] truncate">{l.stat}</span>
                  <span className="font-bold text-[#0a0d0b] whitespace-nowrap">STATUS: {l.status}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* 1:3626 — Manifesto call to action */
export function ManifestoCTA() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setState(/^\S+@\S+\.\S+$/.test(email.trim()) ? 'done' : 'error')
  }
  return (
    <section className="bg-[#202321] px-4 md:px-[32px] py-[40px] md:py-[64px]">
      <div className="relative max-w-[1216px] mx-auto overflow-hidden bg-[#0a0d0b] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] px-[20px] py-[40px] md:px-[64px] md:py-[72px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[32px]">
        <span aria-hidden className="absolute -right-[96px] top-[96px] size-[384px] rounded-full bg-[#411400]/50 blur-[80px]" />
        <div className="relative lg:w-[660px]">
          <span className={`${mono8} md:text-[9px] inline-flex h-[16px] px-[4px] items-center gap-[4px] bg-[#202321] text-[#dcdacd]`}>
            <span className="size-[5px] rounded-full bg-[#dcdacd]" />
            LIMITED ALLOCATION // DROP 03 ACCESS
          </span>
          <h2 className="mt-[16px] font-display font-bold text-[30px] leading-[34px] md:text-[48px] md:leading-[52px] tracking-[-0.03em] text-[#fcfaec] uppercase">
            JOIN THE CURRENT // CLAIM YOUR ARCHIVE KEY
          </h2>
          <p className="mt-[16px] font-sans text-[14px] leading-[21px] text-[#dcdacd]">
            We produce in strictly numbered seasonal dispatches. Register your hardware ID or electronic dispatch address to
            receive prioritized drop access codes, regional pop-up coordinates, and studio listening logs.
          </p>
          <p className={`${mono8} mt-[16px] flex flex-wrap gap-x-[16px] text-[#747875]`}>
            <span>NO RESELL BOTS</span>•<span>END-TO-END DISPATCH</span>•<span>ZERO COMPROMISE</span>
          </p>
        </div>
        <div className="relative lg:w-[376px] flex flex-col gap-[16px]">
          {state === 'done' ? (
            <div role="status" className="bg-[#202321] p-[16px] flex flex-col gap-[4px]">
              <p className={`${mono9} font-bold text-[#d2e9ce]`}>ARCHIVE KEY RESERVED</p>
              <p className="font-sans text-[12px] leading-[18px] text-[#dcdacd]">Your Drop 03 access code is on its way to {email.trim()}.</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="flex flex-col gap-[8px]">
              <label htmlFor="operator-email" className={`${mono8} text-[#dcdacd]`}>REGISTER OPERATOR EMAIL</label>
              <input
                id="operator-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setState('idle')
                }}
                aria-invalid={state === 'error'}
                placeholder="YOUR.NAME@NETWORK.COM"
                className={`h-[31px] px-[16px] bg-[#ebe8db] font-mono text-[10px] tracking-[0.5px] text-[#0a0d0b] placeholder:text-[#747875] outline-none focus:ring-2 ${state === 'error' ? 'ring-2 ring-[#c47653]' : 'focus:ring-[#c47653]'}`}
              />
              {state === 'error' && <p className={`${mono8} text-[#ffb596]`}>ENTER A VALID EMAIL ADDRESS.</p>}
              <button
                type="submit"
                className="h-[50px] bg-[#fcfaec] text-[#0a0d0b] flex items-center justify-center gap-[8px] font-mono font-bold text-[11px] leading-[14px] tracking-[1px] uppercase hover:bg-white active:scale-[0.99]"
              >
                CLAIM DISPATCH ACCESS <IconArrowRight size={16} />
              </button>
            </form>
          )}
          <Link to={ROUTES.shop} className={`${mono8} self-center flex items-center gap-[4px] text-[#fcfaec] hover:text-[#ffb596]`}>
            EXPLORE ACTIVE DROP 03 CATALOG <IconArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  )
}
