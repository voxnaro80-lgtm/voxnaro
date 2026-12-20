import { useState } from 'react'
import { useCart } from '../../../lib/cart'

// Figma 1:464 — Section G: Featured Collection (lookbook collage + bundle builder)
const imgTune = '/assets/bc6b0e4d695efd94.svg'
const imgBag = '/assets/cc3c1e440865b3ee.svg'

const LOOKS = [
  { src: '/assets/img/e642f96beafe.jpg', label: '01. DWR BEADING WEAVE', alt: 'Water beading on DWR-treated weave' },
  { src: '/assets/img/38ca4bdafe86.jpg', label: '02. MAGNETIC SNAP FIDLOCK', alt: 'Magnetic Fidlock snap buckle on webbing' },
]

const BUNDLE = [
  { id: 'c03-kinetic-hoodie', name: 'C-03 Kinetic Hoodie (Asphalt)', price: 165, image: '/assets/img/a5fab672fa39.jpg' },
  { id: 'river-contour-relaxed-tee', name: 'River Contour Relaxed Tee (Stone)', price: 75, image: '/assets/img/70fe4c630f04.jpg' },
  { id: 'current-ballistic-cargo', name: 'Current Ballistic Cargo (Concrete)', price: 195, image: '/assets/img/5f4d45ebd76c.jpg' },
  { id: 'modular-crossbody-bag', name: 'Modular Tactical Crossbody Bag', price: 85, image: '/assets/img/fe65f2a72f4f.jpg' },
]
const REGULAR = BUNDLE.reduce((n, b) => n + b.price, 0) // 520
const BUNDLE_PRICE = 480

const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'

export default function FeaturedCollection() {
  const cart = useCart()
  const [fitOpen, setFitOpen] = useState(false)

  const buyAll = () => {
    // Added at regular prices; the $40 full-look saving is applied in the bag (server/catalog.ts BUNDLES).
    BUNDLE.forEach((b) => cart.add({ productId: b.id, variant: 'HYDRO-ASPHALT SUITE', image: b.image }))
    cart.open()
  }

  return (
    <section id="featured" className="bg-[#f6f4e6] pt-[64px] pb-[65px]">
      <div className="max-w-[1280px] mx-auto px-[32px] flex gap-[40px] items-start">
        {/* 1:466 left: lookbook collage */}
        <div className="flex-[0_0_693px] flex flex-col gap-[16px]">
          <div className="h-[21px] border-b border-[#dcdacd] flex justify-between">
            <span className={`${mono9} text-[#747875]`}>TECTONIC LOOKBOOK ARCHIVE</span>
            <span className={`${mono9} font-bold text-[#0a0d0b]`}>SERIES 03.4 SPECIFICATION</span>
          </div>
          <div className="grid grid-cols-2 gap-[16px]">
            {LOOKS.map((l) => (
              <figure key={l.label} className="relative aspect-square overflow-hidden bg-[#ebe8db] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <img loading="lazy" decoding="async" alt={l.alt} src={l.src} className="absolute inset-0 size-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
                <figcaption className="absolute left-[8px] bottom-[8px] h-[16px] px-[4px] flex items-center bg-[#0a0d0b]/80 backdrop-blur-sm font-mono text-[9px] leading-[12px] tracking-[1px] text-[#fcfaec] uppercase">
                  {l.label}
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="bg-white border-l-[2px] border-[#0a0d0b] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <div className="h-[64px] pl-[16px] pr-[16px] flex items-center justify-between">
              <div className="flex flex-col">
                <p className="font-mono font-bold text-[11px] leading-[14px] tracking-[0.64px] text-[#0a0d0b] uppercase">
                  SYSTEM FIT: HYDRO-ASPHALT UNIFORM
                </p>
                <p className="font-sans text-[12px] leading-[18px] text-[#444845]">
                  Calibrated for rain, high wind, and temperature variance between +5°C and +24°C.
                </p>
              </div>
              <button
                type="button"
                aria-expanded={fitOpen}
                aria-label="Show fit calibration details"
                onClick={() => setFitOpen((o) => !o)}
                className="size-[32px] flex items-center justify-center hover:opacity-70 transition-opacity"
              >
                <img loading="lazy" decoding="async" alt="" src={imgTune} className="block size-[32px]" />
              </button>
            </div>
            {fitOpen && (
              <dl className="grid grid-cols-3 gap-[16px] px-[16px] pb-[16px] -mt-[4px]">
                {[
                  ['RAIN RATING', '20,000 MM'],
                  ['WIND BLOCK', 'UP TO 60 KM/H'],
                  ['THERMAL RANGE', '+5°C → +24°C'],
                ].map(([k, v]) => (
                  <div key={k} className="bg-[#f6f4e6] px-[8px] py-[6px]">
                    <dt className={`${mono9} text-[#747875]`}>{k}</dt>
                    <dd className="font-mono font-bold text-[11px] leading-[14px] text-[#0a0d0b]">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        {/* 1:489 right: bundle builder card */}
        <div className="flex-1 bg-white border-t-[4px] border-[#0a0d0b] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] px-[40px] pt-[40px] pb-[40px]">
          <div>
            <p className={`${mono9} font-bold text-[#411400]`}>CURATED COMPLETE SUITE</p>
            <h3 className="mt-[13px] font-display font-bold text-[32px] leading-[41px] tracking-[-0.8px] text-[#0a0d0b] uppercase whitespace-nowrap">
              THE HYDRO-ASPHALT SUITE
            </h3>
            <p className="mt-[4px] font-sans text-[14px] leading-[21px] tracking-[-0.2px] text-[#444845]">
              The core complete outfit worn during the Concept 03 visual expedition. 3 calibrated garments purchased
              together.
            </p>
          </div>
          <ul className="mt-[16px] border-t border-[#dcdacd] pt-[9px] flex flex-col gap-[8px]">
            {BUNDLE.map((b) => (
              <li key={b.id} className="h-[18px] flex items-center justify-between">
                <span className="font-sans font-medium text-[12.4px] leading-[18px] text-[#0a0d0b]">1x {b.name}</span>
                <span className="font-mono text-[10px] leading-[12px] text-[#747875]">${b.price.toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-[16px] border-t border-[#dcdacd] pt-[16px] h-[55px] flex items-end justify-between">
            <p className="flex items-end gap-[14px]">
              <span className={`${mono9} line-through text-[#747875] pb-[6px]`}>${REGULAR.toFixed(2)} REGULAR</span>
              <span className="font-display font-bold text-[32px] leading-[38px] tracking-[-0.8px] text-[#0a0d0b]">
                ${BUNDLE_PRICE.toFixed(2)}
              </span>
            </p>
            <span className={`${mono9} font-medium h-[16px] px-[8px] flex items-center bg-[#d2e9ce] text-[#0a0d0b] mb-[3px]`}>
              SAVE ${REGULAR - BUNDLE_PRICE} // BUNDLE
            </span>
          </div>
          <button
            type="button"
            onClick={buyAll}
            className="mt-[16px] w-full h-[50px] bg-[#0a0d0b] text-[#fcfaec] flex items-center justify-center gap-[4px] font-mono font-bold text-[11px] leading-[14px] tracking-[1.05px] uppercase shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] hover:bg-[#202321] active:scale-[0.99] transition"
          >
            BUY THE FULL LOOK (${BUNDLE_PRICE})
            <img loading="lazy" decoding="async" alt="" src={imgBag} className="block size-[18px]" />
          </button>
          <p className={`mt-[16px] text-center ${mono9} text-[#747875]`}>INCLUDES COMPLIMENTARY WATERPROOF DUFFEL</p>
        </div>
      </div>
    </section>
  )
}
