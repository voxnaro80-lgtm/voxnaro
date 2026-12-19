import { useState, type ReactNode } from 'react'
import { useCart } from '../../lib/cart'
import { IconBag } from '../home/mobile/icons'

// Product page lower sections — Figma 1:2449 (dossier), paired ensemble, core-principle band.
// Built from the Figma export Input/Main.png.
const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
const eyebrow = `${mono9} font-medium text-[#c47653]`
const h2 = 'font-display font-bold text-[26px] leading-[30px] lg:text-[32px] lg:leading-[38.5px] tracking-[-0.025em] uppercase'

const ico = (d: ReactNode) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    {d}
  </svg>
)
const ICONS = {
  compass: ico(<path d="M12 3v3M9 21l3-15 3 15M7.5 14h9" />),
  umbrella: ico(<path d="M3 12a9 9 0 0 1 18 0zM12 12v7a2 2 0 0 1-4 0" />),
  nfc: ico(<><rect x="4" y="4" width="16" height="16" rx="8" /><path d="M10 9v6M13 8a5 5 0 0 1 0 8M16 7a7 7 0 0 1 0 10" /></>),
  layers: ico(<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />),
  ruler: ico(<path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" />),
  truck: ico(<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7zM6 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01" />),
}

type Feature = { n: string; icon: keyof typeof ICONS; title: string; body: string; check: string }
// Tab 01 is exactly as designed; tabs 02–04 reuse copy that appears elsewhere on this page.
const TABS: { label: string; features: Feature[] }[] = [
  {
    label: '01 ARCHITECTURAL SPECS',
    features: [
      { n: '01', icon: 'compass', title: 'ARTICULATED RAGLAN SWING', body: 'Patterned with three-dimensional curved arm seams designed for active pedestrian locomotion without torso hem lift or resistance.', check: 'KINETIC MOBILITY CERTIFIED' },
      { n: '02', icon: 'umbrella', title: 'STORM-COLLAR DOUBLE HOOD', body: 'Dual-ply 480 GSM hood shell with an integrated high-stance throat guard. Retains structural form against heavy river headwinds and torrential rain.', check: 'HEADWIND DEFLECTING FORM' },
      { n: '03', icon: 'nfc', title: 'SUB-SURFACE TRANSIT VAULT', body: 'Concealed reverse-coil YKK zipper compartment engineered along the left forearm seam for low-friction contactless subway and RFID gate passes.', check: 'RAPID COMMUTER ACCESS' },
    ],
  },
  {
    label: '02 TEXTILE & COMPOSITION',
    features: [
      { n: '01', icon: 'layers', title: '480 GSM LOOPBACK TERRY', body: 'Heavy loopback terry with a dense, structured hand that holds its silhouette through long days in metropolitan transit.', check: 'DENSMETRIC 480G' },
      { n: '02', icon: 'umbrella', title: 'HYDRO-DWR FINISH', body: 'Fluorocarbon-free water-deflect shielding that beads off downpours without coating the cotton in forever chemicals.', check: 'FLUOROCARBON-FREE FINISH' },
      { n: '03', icon: 'nfc', title: 'PDX VAULT BATCH 03/500', body: 'Each piece is numbered within a limited batch of 500, finished and inspected at the PDX vault before dispatch.', check: 'NUMBERED ARCHIVE PIECE' },
    ],
  },
  {
    label: '03 SIZING & GEOMETRY',
    features: [
      { n: '01', icon: 'ruler', title: 'PROPORTIONS S — XXL', body: 'Cut in five proportions with an oversized, dropped-shoulder block. Choose your usual size for the intended relaxed fit.', check: 'SIZE SPECIFIER & FIT METRICS' },
      { n: '02', icon: 'compass', title: 'RAGLAN ARM GEOMETRY', body: 'Curved raglan seams follow the arm through its full swing so the hem stays put when you reach for a rail or a strap.', check: 'KINETIC MOBILITY CERTIFIED' },
      { n: '03', icon: 'umbrella', title: 'HIGH-STANCE HOOD', body: 'The double hood stands tall around the throat and collapses flat when worn down beneath an outer shell.', check: 'HEADWIND DEFLECTING FORM' },
    ],
  },
  {
    label: '04 EXPEDITION & RETURNS',
    features: [
      { n: '01', icon: 'truck', title: 'FREE GLOBAL FREIGHT', body: 'Free express shipping on all orders over $150. Ready-to-expedite pieces ship within 24h from the PDX vault via DHL Express.', check: 'SHIPS WITHIN 24H' },
      { n: '02', icon: 'layers', title: '30-DAY ARCHIVE RETURN', body: 'Changed your mind? Return within 30 days using the complimentary return label included with every dispatch.', check: 'COMPLIMENTARY RETURN LABEL' },
      { n: '03', icon: 'compass', title: 'LIFETIME SEAM PLEDGE', body: 'Every seam is backed by the tectonic repair guarantee — if a seam fails, we repair it.', check: 'TECTONIC REPAIR GUARANTEE' },
    ],
  },
]

export function Dossier() {
  const [tab, setTab] = useState(0)
  return (
    <section className="bg-[#f6f4e6] px-5 md:px-8 py-[48px] lg:py-[64px]">
      <div className="mx-auto max-w-[1216px]">
        <div className="flex flex-col lg:flex-row lg:items-start gap-[16px] border-b border-[#dcdacd] pb-[9px] lg:min-h-[109px]">
          <div className="lg:w-[483px] shrink-0 pt-[8px]">
            <p className={eyebrow}>ENGINEERING SCHEMATIC // REPORT 03</p>
            <h2 className={`mt-[2px] ${h2} text-[#0a0d0b]`}>
              TECHNICAL DOSSIER &amp;
              <br />
              SPECIFICATION
            </h2>
          </div>
          <div role="tablist" aria-label="Technical dossier" className="flex flex-wrap gap-[4px] lg:pt-[44px] -mx-5 px-5 md:mx-0 md:px-0 overflow-x-auto max-lg:flex-nowrap [scrollbar-width:none]">
            {TABS.map((t, i) => (
              <button
                key={t.label}
                role="tab"
                type="button"
                aria-selected={tab === i}
                onClick={() => setTab(i)}
                className={`h-[22px] px-[16px] shrink-0 font-mono font-medium text-[11px] leading-[14px] tracking-[1px] uppercase whitespace-nowrap ${
                  tab === i ? 'bg-[#0a0d0b] text-[#fcfaec]' : 'bg-[#ebe8db] text-[#444845] hover:text-[#0a0d0b]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div role="tabpanel" className="mt-[24px] grid grid-cols-1 md:grid-cols-3 gap-[16px]">
          {TABS[tab].features.map((f) => (
            <article key={f.title} className="bg-white p-[24px] min-h-[199px] flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                <span className={`${mono9} text-[#747875]`}>FEATURE // {f.n}</span>
                <span className="text-[#0a0d0b]">{ICONS[f.icon]}</span>
              </div>
              <h3 className="mt-[12px] font-display font-bold text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">{f.title}</h3>
              <p className="mt-[4px] font-sans text-[14px] leading-[21px] text-[#444845]">{f.body}</p>
              <p className={`mt-auto pt-[16px] ${mono9} font-medium text-[#4f644f]`}>✓ {f.check}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const PAIRED = [
  { id: 'ballistic-cargo-pants', badge: 'SYSTEM GEAR', badgeTone: 'bg-[#0a0d0b] text-[#fcfaec]', image: '/assets/product/pair-cargo.jpg', name: 'BALLISTIC CARGO PANTS', price: 195, body: 'Heavyweight 320 GSM Cordura blend with articulated knee accordion ribs.', stock: 'IN STOCK // SIZES 30-36', stockTone: 'text-[#4f644f]' },
  { id: 'modular-chest-rig', badge: 'ACCESSORY', badgeTone: 'bg-[#4f644f] text-[#fcfaec]', image: '/assets/product/pair-rig.jpg', name: 'MODULAR CHEST RIG', price: 85, body: 'Weather-sealed Fidlock closure with weather-shielded internal sleeve.', stock: 'ONLY 8 LEFT', stockTone: 'text-[#444845]' },
  { id: 'river-contour-tee', badge: 'BASE LAYER', badgeTone: 'bg-[#0a0d0b] text-[#fcfaec]', image: '/assets/product/pair-tee.jpg', name: 'RIVER CONTOUR TEE', price: 75, body: '300 GSM combed cotton jersey in raw ecru pigment wash with drop-shoulder cut.', stock: 'ALL SIZES IN STOCK', stockTone: 'text-[#4f644f]' },
]

export function PairedEnsemble({ hoodieImage }: { hoodieImage: string }) {
  const cart = useCart()
  const add = (p: (typeof PAIRED)[number], price = p.price) =>
    cart.add({ id: `${p.id}-paired`, name: p.name, variant: 'PAIRED ENSEMBLE', price, image: p.image })
  const bundle = () => {
    // $165 hoodie + $195 + $85 + $75 = $520 → $480.00 look bundle
    cart.add({ id: 'c03-kinetic-hoodie-look', name: 'C-03 KINETIC HOODIE', variant: 'LOOK BUNDLE', price: 150, image: hoodieImage })
    PAIRED.forEach((p) => add(p, Math.round(p.price * (330 / 355) * 100) / 100))
    cart.open()
  }
  return (
    <section className="px-5 md:px-8 pt-[48px] lg:pt-[64px] pb-[48px] lg:pb-[64px]">
      <div className="mx-auto max-w-[1216px]">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-[12px] border-b border-[#dcdacd] pb-[8px]">
          <div>
            <p className={eyebrow}>METROPOLITAN FLUIDITY // COMPLETE LOOK</p>
            <h2 className={`mt-[2px] ${h2} text-[#0a0d0b]`}>FREQUENTLY PAIRED ENSEMBLE</h2>
          </div>
          <button
            type="button"
            onClick={bundle}
            className="h-[34px] px-[16px] mb-[8px] flex items-center justify-center gap-[8px] bg-[#0a0d0b] text-[#fcfaec] font-mono font-bold text-[10px] leading-[14px] tracking-[0.8px] uppercase hover:bg-[#202321] active:scale-[0.99]"
          >
            <IconBag size={16} /> ADD LOOK BUNDLE ($480.00 — SAVE 10%)
          </button>
        </div>
        <div className="mt-[24px] flex md:grid md:grid-cols-3 gap-[16px] overflow-x-auto snap-x snap-mandatory -mx-5 px-5 md:mx-0 md:px-0 [scrollbar-width:none]">
          {PAIRED.map((p) => (
            <article key={p.id} className="shrink-0 w-[78%] md:w-auto snap-start bg-white flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="relative aspect-[395/493] overflow-hidden bg-[#ebe8db]">
                <img src={p.image} alt={p.name} loading="lazy" className="absolute inset-0 size-full object-cover" />
                <span className={`${mono9} font-bold absolute left-[8px] top-[8px] h-[16px] px-[6px] flex items-center ${p.badgeTone}`}>{p.badge}</span>
              </div>
              <div className="p-[16px] flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-[8px]">
                  <h3 className="font-display font-bold text-[16px] lg:text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">{p.name}</h3>
                  <span className="font-display font-bold text-[16px] lg:text-[18px] leading-[24px] text-[#0a0d0b]">${p.price.toFixed(2)}</span>
                </div>
                <p className="mt-[4px] font-sans text-[12px] leading-[18px] text-[#444845]">{p.body}</p>
                <div className="mt-auto pt-[12px] flex items-center justify-between gap-[8px]">
                  <span className={`${mono9} font-medium ${p.stockTone}`}>{p.stock}</span>
                  <button
                    type="button"
                    onClick={() => {
                      add(p)
                      cart.open()
                    }}
                    className={`${mono9} font-bold h-[24px] px-[8px] bg-[#f0eee1] text-[#0a0d0b] hover:bg-[#ebe8db] active:scale-95`}
                  >
                    + QUICK ADD
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function CorePrinciple() {
  const stats = [
    ['480', 'GSM DENSITY'],
    ['100%', 'ORGANIC COTTON'],
    ['0.00', 'FLUOROCARBONS'],
  ]
  return (
    <section className="bg-[#202321] px-5 md:px-8 py-[40px] lg:py-[48px]">
      <div className="mx-auto max-w-[1216px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[24px]">
        <div className="max-w-[640px]">
          <p className={eyebrow}>VOXNARO CORE PRINCIPLE</p>
          <h2 className={`mt-[4px] ${h2} text-[#fcfaec]`}>BORN FROM CHAOS. MADE TO MOVE.</h2>
          <p className="mt-[4px] font-sans text-[12px] leading-[18px] text-[#dcdacd]">
            Every garment from Drop 03 is stress-tested along Pacific Northwest river spillways and midnight concrete
            thoroughfares to guarantee thermal regulation and structural defiance.
          </p>
        </div>
        <dl className="flex items-stretch">
          {stats.map(([v, l], i) => (
            <div key={l} className={`flex flex-col items-center px-[16px] ${i ? 'border-l border-[#5f6360]' : 'pl-0 lg:pl-[16px]'} ${i === stats.length - 1 ? 'pr-0' : ''}`}>
              <dt className="order-2 font-mono text-[8px] lg:text-[9px] leading-[12px] tracking-[0.72px] text-[#dcdacd] uppercase whitespace-nowrap">{l}</dt>
              <dd className="font-display font-bold text-[22px] lg:text-[24px] leading-[32px] text-[#fcfaec]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
