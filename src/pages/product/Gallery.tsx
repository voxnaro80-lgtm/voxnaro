import { useRef, useState, type ReactNode, type UIEvent } from 'react'
import { IconGraphicEq } from '../home/mobile/icons'
import type { StoreProduct } from '../../lib/products'

// Figma 1:2256 (left column): main stage, thumbnails and material strip, filled with the product's own photos.
const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'

function Slot({ product, index, zoom = false }: { product: StoreProduct; index: number; zoom?: boolean }) {
  const view = product.images[index]
  return (
    <img
      fetchPriority={index === 0 ? 'high' : undefined}
      loading={index === 0 ? undefined : 'lazy'}
      decoding="async"
      src={view.src}
      alt={`${product.name} — ${view.label}`}
      className={`block h-full w-full object-cover transition-transform duration-500 ${zoom ? 'scale-[1.6] cursor-zoom-out' : ''}`}
    />
  )
}

function Badges() {
  return (
    <div className="absolute left-[16px] top-[16px] flex flex-col items-start gap-[4px] pointer-events-none">
      <span className={`${mono9} font-bold h-[16px] px-[4px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>COLLECTION 01</span>
      <span className={`${mono9} font-medium h-[16px] px-[4px] flex items-center bg-[#ebe8db] text-[#0a0d0b]`}>350 GSM</span>
    </div>
  )
}

export default function Gallery({
  product,
  active,
  onActive,
  overlay,
}: {
  product: StoreProduct
  active: number
  onActive: (i: number) => void
  overlay?: ReactNode
}) {
  const rail = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)
  const views = product.images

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
            {views.map((v, i) => (
              <div key={v.src} className="aspect-[2/3] w-full shrink-0 snap-center bg-[#ebe8db]">
                <Slot product={product} index={i} />
              </div>
            ))}
          </div>
          {overlay}
          <Badges />
        </div>
        <div className="flex justify-center gap-[6px] pt-[12px]">
          {views.map((v, i) => (
            <button
              key={v.src}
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

      {/* Desktop: main stage */}
      <div className="hidden lg:block relative aspect-[2/3] h-[min(860px,calc(100vh-140px))] max-w-full mx-auto overflow-hidden bg-[#ebe8db]">
        <button type="button" aria-label={zoom ? 'Zoom out' : 'Zoom in'} onClick={() => setZoom((z) => !z)} className="block size-full cursor-zoom-in">
          <Slot product={product} index={active} zoom={zoom} />
        </button>
        {overlay}
        <Badges />
        <div className="absolute right-[16px] bottom-[16px] z-[2] flex gap-[4px]">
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
            ZOOM
          </button>
        </div>
      </div>

      {/* Thumbnails strip */}
      <div className="grid grid-cols-3 gap-[8px]">
        {views.map((v, i) => (
          <button
            key={v.src}
            type="button"
            onClick={() => go(i)}
            aria-label={`View ${v.label}`}
            aria-current={i === active}
            className={`relative aspect-[2/3] border-2 p-0 bg-[#ebe8db] ${i === active ? 'border-[#0a0d0b]' : 'border-transparent opacity-80 hover:opacity-100'}`}
          >
            <img loading="lazy" decoding="async" src={v.thumb} alt="" className="block size-full object-cover" />
            <span className="absolute bottom-[2px] left-[2px] h-[12px] px-[4px] flex items-center bg-[#0a0d0b]/80 font-mono font-bold text-[8px] tracking-[0.5px] text-[#fcfaec]">
              {String(i + 1).padStart(2, '0')}
            </span>
          </button>
        ))}
      </div>

      {/* Material metric strip */}
      <div className="bg-[#f6f4e6] min-h-[56px] px-[16px] py-[12px] flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px]">
        <span className={`${mono9} text-[#444845]`}>80% COTTON, 20% POLYESTER</span>
        <span className={`${mono9} font-bold flex items-center gap-[6px] text-[#0a0d0b]`}>
          <IconGraphicEq size={24} />
          350 GSM
        </span>
        <span className={`${mono9} text-[#444845]`}>LIMITED RUN: 50 UNITS</span>
      </div>
    </div>
  )
}
