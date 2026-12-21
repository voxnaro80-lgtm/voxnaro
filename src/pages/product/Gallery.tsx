import { useRef, useState, type ReactNode, type UIEvent } from 'react'
import { IconGraphicEq } from '../home/mobile/icons'

// Figma 1:2256 (left column). Photos are cut from the Figma export (Input/Main.png):
// main stage 1:2258 and thumbnails 1:2283 / 1:2287 / 1:2291 / 1:2295 / 1:2299.
export type GalleryView = { id: string; label: string; src: string; thumb: string }
export const VIEWS: GalleryView[] = [
  { id: '01', label: 'Front View', src: '/assets/product/stage.jpg', thumb: '/assets/product/thumb1.jpg' },
  { id: '02', label: 'Back Fluvial Print', src: '/assets/product/thumb2.jpg', thumb: '/assets/product/thumb2.jpg' },
  { id: '03', label: 'Rain Profile', src: '/assets/product/thumb3.jpg', thumb: '/assets/product/thumb3.jpg' },
  { id: '04', label: 'Fabric Macro', src: '/assets/product/thumb4.jpg', thumb: '/assets/product/thumb4.jpg' },
  { id: '05', label: 'Hardware Detail', src: '/assets/product/thumb5.jpg', thumb: '/assets/product/thumb5.jpg' },
]

const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'

function Slot({ view, zoom = false }: { view: GalleryView; zoom?: boolean }) {
  return (
    <img fetchPriority="high" decoding="async"
      src={view.src}
      alt={`C-03 Kinetic Hoodie — ${view.label}`}
      className={`block h-full w-full object-cover transition-transform duration-500 ${zoom ? 'scale-[1.6] cursor-zoom-out' : ''}`}
    />
  )
}

function Badges() {
  return (
    <div className="absolute left-[16px] top-[16px] flex flex-col items-start gap-[4px] pointer-events-none">
      <span className={`${mono9} font-bold h-[16px] px-[4px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>SPECIMEN 03 // ARCHIVE</span>
      <span className={`${mono9} font-medium h-[16px] px-[4px] flex items-center bg-[#ebe8db] text-[#0a0d0b]`}>METRIC: 480 GSM</span>
    </div>
  )
}

export default function Gallery({ active, onActive, overlay }: { active: number; onActive: (i: number) => void; overlay?: ReactNode }) {
  const rail = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)
  const [spin, setSpin] = useState(false)

  const go = (i: number) => {
    onActive(i)
    setZoom(false)
    const el = rail.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }
  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i !== active) onActive(i)
  }
  const startSpin = () => {
    if (spin) return
    setSpin(true)
    VIEWS.forEach((_, i) => window.setTimeout(() => onActive(i), i * 450))
    window.setTimeout(() => {
      onActive(0)
      setSpin(false)
    }, VIEWS.length * 450)
  }

  return (
    <div className="flex flex-col gap-[16px] w-full">
      {/* Mobile: swipeable full-bleed carousel */}
      <div className="lg:hidden -mx-5 md:-mx-8">
        <div className="relative">
          <div
            ref={rail}
            onScroll={onScroll}
            className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-roledescription="carousel"
          >
            {VIEWS.map((v) => (
              <div key={v.id} className="aspect-[693/866] w-full shrink-0 snap-center">
                <Slot view={v} />
              </div>
            ))}
          </div>
          {overlay}
          <Badges />
        </div>
        <div className="flex justify-center gap-[6px] pt-[12px]">
          {VIEWS.map((v, i) => (
            <button
              key={v.id}
              type="button"
              aria-label={`Show ${v.label}`}
              aria-current={i === active}
              onClick={() => go(i)}
              className="flex h-[24px] items-center px-[2px]"
            >
              <span className={`block h-[3px] transition-all ${i === active ? 'w-[24px] bg-[#0a0d0b]' : 'w-[10px] bg-[#c4c8c3]'}`} />
            </button>
          ))}
        </div>
      </div>

      {/* Desktop: main stage (1:2257) */}
      <div className="hidden lg:block relative aspect-[693/866] w-full overflow-hidden bg-[#ebe8db]">
        <button type="button" aria-label={zoom ? 'Zoom out' : 'Zoom in'} onClick={() => setZoom((z) => !z)} className="block size-full cursor-zoom-in">
          <Slot view={VIEWS[active]} zoom={zoom} />
        </button>
        {overlay}
        <Badges />
        <div className="absolute right-[16px] bottom-[16px] z-[2] flex gap-[4px]">
          <button
            type="button"
            onClick={startSpin}
            className={`${mono9} font-bold h-[28px] px-[8px] flex items-center gap-[4px] bg-[#ebe8db] text-[#0a0d0b] shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#fcfaec]`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M3 8V4h4M21 8V4h-4M3 16v4h4M21 16v4h-4" />
              <circle cx="12" cy="12" r="4" />
            </svg>
            {spin ? 'SPINNING…' : '360° SPIN'}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => !z)}
            aria-pressed={zoom}
            className={`${mono9} font-bold h-[28px] px-[8px] flex items-center gap-[4px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] ${zoom ? 'bg-[#0a0d0b] text-[#fcfaec]' : 'bg-[#ebe8db] text-[#0a0d0b] hover:bg-[#fcfaec]'}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="10" cy="10" r="6" />
              <path d="M15 15l6 6M10 7v6M7 10h6" />
            </svg>
            HIGH-RES
          </button>
        </div>
      </div>

      {/* Thumbnails strip (1:2281) */}
      <div className="grid grid-cols-5 gap-[8px]">
        {VIEWS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`View ${v.label}`}
            aria-current={i === active}
            className={`relative aspect-square border-2 p-0 bg-[#ebe8db] ${i === active ? 'border-[#0a0d0b]' : 'border-transparent opacity-80 hover:opacity-100'}`}
          >
            <img loading="lazy" decoding="async" src={v.thumb} alt="" className="block size-full object-cover" />
            <span className="absolute bottom-[2px] left-[2px] h-[12px] px-[4px] flex items-center bg-[#0a0d0b]/80 font-mono font-bold text-[8px] tracking-[0.5px] text-[#fcfaec]">
              {v.id}
            </span>
          </button>
        ))}
      </div>

      {/* Material metric strip (1:2302) */}
      <div className="bg-[#f6f4e6] min-h-[56px] px-[16px] py-[12px] flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px]">
        <span className={`${mono9} flex items-center gap-[8px] text-[#444845]`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="text-[#0a0d0b]">
            <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
          </svg>
          HYDRO-DWR FLUOROCARBON-FREE FINISH
        </span>
        <span className={`${mono9} font-bold flex items-center gap-[6px] text-[#0a0d0b]`}>
          <IconGraphicEq size={24} />
          DENSMETRIC 480G
        </span>
        <span className={`${mono9} text-[#444845]`}>PDX VAULT BATCH: 03/500</span>
      </div>
    </div>
  )
}
