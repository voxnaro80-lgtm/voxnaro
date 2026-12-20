import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../lib/routes'
import { useCart } from '../../../lib/cart'

// Figma 1:129 — Section C: New Arrivals (four-column grid)
const imgWishlist = '/assets/862a076f9f1b54a7.svg'
const imgQuickAdd = '/assets/0c923b6a6e567c62.svg'
const imgViewAllArrow = '/assets/87e07216f389a32a.svg'

type Category = 'OUTERWEAR' | 'TEES & TOPS' | 'BOTTOMS' | 'ACCESSORIES'

type Product = {
  id: string
  name: string
  sub: string
  price: number
  stock: string
  stockColor: string
  colors: string[]
  badge?: { label: string; bg: string }
  image: string
  category: Category
}

const products: Product[] = [
  {
    id: 'c03-kinetic-hoodie',
    name: 'C-03 KINETIC HOODIE',
    sub: 'Asphalt Black • 480 GSM Thermal',
    price: 165,
    stock: 'IN STOCK (READY TO SHIP)',
    stockColor: 'text-[#4f644f]',
    colors: ['#202321', '#4f644f', '#747875'],
    badge: { label: 'NEW DROP', bg: 'bg-[#411400]' },
    image: '/assets/d6574d5616eb6776.png',
    category: 'OUTERWEAR',
  },
  {
    id: 'river-contour-relaxed-tee',
    name: 'RIVER CONTOUR RELAXED TEE',
    sub: 'Stone Sand • Raw Edge Rib',
    price: 75,
    stock: 'SHIPS NEXT BUSINESS DAY',
    stockColor: 'text-[#4f644f]',
    colors: ['#e5e3d6', '#dcdacd', '#202321'],
    badge: { label: 'ORGANIC COTTON', bg: 'bg-[#4f644f]' },
    image: '/assets/8e6c5ac7e10bd8b0.png',
    category: 'TEES & TOPS',
  },
  {
    id: 'chaos-thermal-mockneck',
    name: 'CHAOS THERMAL MOCKNECK',
    sub: 'Deep Moss • Waffle Weave',
    price: 140,
    stock: 'LOW STOCK: 6 LEFT',
    stockColor: 'text-[#411400]',
    colors: ['#4f644f', '#5c5f5c'],
    image: '/assets/c611dc3e277353ae.png',
    category: 'TEES & TOPS',
  },
  {
    id: 'current-ballistic-cargo-pant',
    name: 'CURRENT BALLISTIC CARGO PANT',
    sub: 'Concrete Grey • Cinch Hem',
    price: 195,
    stock: '10,000MM HYDRO-RATED',
    stockColor: 'text-[#4f644f]',
    colors: ['#5c5f5c', '#202321'],
    badge: { label: 'WATERPROOF', bg: 'bg-[#0a0d0b]' },
    image: '/assets/005f682450ec1fe8.png',
    category: 'BOTTOMS',
  },
]

const filters: Array<'ALL' | Category> = ['ALL', 'OUTERWEAR', 'TEES & TOPS', 'BOTTOMS', 'ACCESSORIES']

export default function NewArrivals() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('ALL')
  const [liked, setLiked] = useState<Record<string, boolean>>({})
  const cart = useCart()
  const shown = filter === 'ALL' ? products : products.filter((p) => p.category === filter)

  return (
    <section id="new-arrivals" className="bg-[#f6f4e6] border-b border-[#dcdacd] pb-[65px] pt-[64px]">
      <div className="mx-auto max-w-[1440px] px-[32px]">
        <div className="border-b border-[#dcdacd] flex items-center justify-between gap-[16px] pb-[25px]">
          <div className="flex flex-col gap-[4px]">
            <div className="flex gap-[4px] items-center">
              <span className="bg-[#411400] rounded-full size-[8px]" />
              <p className="font-mono font-medium text-[#747875] text-[9px] leading-[12px] tracking-[0.72px] uppercase whitespace-nowrap">
                {'CATALOG MATRIX // DIRECT TRANSACT'}
              </p>
            </div>
            <h2 className="font-display font-semibold text-[#0a0d0b] text-[32px] leading-[38px] tracking-[-0.8px] uppercase whitespace-nowrap">
              NEW ARRIVALS
            </h2>
          </div>
          <div className="flex flex-wrap gap-[4px] items-center justify-end">
            {filters.map((f) => {
              const active = f === filter
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  aria-pressed={active}
                  className={
                    active
                      ? 'bg-[#0a0d0b] drop-shadow-[0px_1px_1px_#0000000d] px-[16px] py-[6px] font-mono font-bold text-[11px] leading-[14px] text-white tracking-[0.66px] whitespace-nowrap'
                      : 'bg-[#f0eee1] hover:bg-[#ebe8db] px-[16px] py-[6px] font-mono font-medium text-[11px] leading-[14px] text-[#1c1c14] tracking-[0.66px] whitespace-nowrap'
                  }
                >
                  {f === 'ALL' ? 'ALL NEW (24)' : f}
                </button>
              )
            })}
            <Link to={ROUTES.shop} className="flex gap-[2px] items-center pl-[8px] hover:opacity-70">
              <span className="font-mono font-bold text-[#0a0d0b] text-[11px] leading-[14px] tracking-[0.66px] uppercase whitespace-nowrap">
                VIEW ALL
              </span>
              <img loading="lazy" decoding="async" alt="" src={imgViewAllArrow} className="block size-[16px]" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-[16px] pt-[24px]">
          {shown.map((p) => (
            <article key={p.id} className="group bg-white drop-shadow-[0px_1px_1px_#0000000d] flex flex-col justify-between">
              <div className="aspect-[4/5] bg-[#ebe8db] relative overflow-hidden w-full">
                <Link to={ROUTES.hoodie} aria-label={p.name}>
                  <img loading="lazy" decoding="async"
                    alt={p.name}
                    src={p.image}
                    className="absolute h-full left-[-64.69%] max-w-none top-0 w-[229.39%] transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>
                {p.badge && (
                  <span
                    className={`absolute ${p.badge.bg} left-[12px] top-[12px] px-[4px] py-[2px] font-mono font-bold text-[9px] leading-[12px] text-white tracking-[0.45px] uppercase whitespace-nowrap`}
                  >
                    {p.badge.label}
                  </span>
                )}
                <button
                  type="button"
                  aria-label="Add to wishlist"
                  aria-pressed={!!liked[p.id]}
                  onClick={() => setLiked((l) => ({ ...l, [p.id]: !l[p.id] }))}
                  className={`absolute h-[38px] right-[12px] top-[12px] w-[32px] transition ${liked[p.id] ? 'opacity-100 [filter:invert(14%)_sepia(60%)_saturate(2500%)_hue-rotate(5deg)]' : ''}`}
                >
                  <img loading="lazy" decoding="async" alt="" src={imgWishlist} className="block size-full" />
                </button>
              </div>
              <div className="flex flex-col flex-1 justify-between gap-[24px] p-[16px]">
                <div className="flex flex-col">
                  <div className="flex gap-[4px] items-center">
                    {p.colors.map((c) => (
                      <span key={c} className="size-[10px]" style={{ background: c }} />
                    ))}
                    <span className="pl-[4px] font-mono font-medium text-[#747875] text-[9px] leading-[12px] tracking-[0.72px] uppercase whitespace-nowrap">
                      {p.colors.length} COLORS
                    </span>
                  </div>
                  <h3 className="pt-[4px] font-display font-bold text-[#0a0d0b] text-[18px] leading-[24px] tracking-[-0.45px] uppercase">
                    <Link to={ROUTES.hoodie} className="hover:underline">
                      {p.name}
                    </Link>
                  </h3>
                  <p className="font-sans text-[#444845] text-[12px] leading-[18px] tracking-[0.12px]">{p.sub}</p>
                </div>
                <div className="pt-[16px]">
                  <div className="border-t border-[#dcdacd] flex items-center justify-between pt-[9px]">
                    <div className="flex flex-col gap-[0.5px] whitespace-nowrap">
                      <p className="font-display font-bold text-[#0a0d0b] text-[18px] leading-[24px]">${p.price.toFixed(2)}</p>
                      <p className={`font-mono font-semibold ${p.stockColor} text-[9px] leading-[12px] tracking-[0.72px] uppercase`}>{p.stock}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Add ${p.name} to bag`}
                      onClick={() => {
                        cart.add({ productId: p.id, variant: p.sub.toUpperCase(), image: p.image })
                        cart.open()
                      }}
                      className="h-[42px] w-[36px] shrink-0 hover:opacity-80 active:scale-95 transition"
                    >
                      <img loading="lazy" decoding="async" alt="" src={imgQuickAdd} className="block size-full" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {shown.length === 0 && (
            <p className="col-span-4 py-[48px] text-center font-mono text-[11px] tracking-[0.66px] text-[#747875] uppercase">
              No new arrivals in this category yet —{' '}
              <Link to={ROUTES.shop} className="underline text-[#0a0d0b]">
                browse the full catalog
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
