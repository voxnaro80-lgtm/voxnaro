import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../lib/routes'
import { useCart } from '../../../lib/cart'

// Figma 1:330 — Section E: Trending Products (grid with sort & filters)
const imgHeart = '/assets/62ba24381c5f2fd4.svg'

type Tag = 'READY TO SHIP' | 'HEAVYWEIGHT' | 'WATER REPELLENT'
const TAGS: Tag[] = ['READY TO SHIP', 'HEAVYWEIGHT', 'WATER REPELLENT']

type Item = {
  id: string
  category: string
  name: string
  sub: string
  price: number
  rating: number
  reviews: number
  image: string
  tags: Tag[]
}

const ITEMS: Item[] = [
  {
    id: 'vox-oversized-puffer-vest',
    category: 'MODULAR OUTERWEAR',
    name: 'VOX OVERSIZED PUFFER VEST',
    sub: 'Dual-zip baffled construction',
    price: 210,
    rating: 4.9,
    reviews: 128,
    image: '/assets/img/40fb5e74e2e9.jpg',
    tags: ['READY TO SHIP', 'HEAVYWEIGHT', 'WATER REPELLENT'],
  },
  {
    id: 'hydro-tech-windbreaker',
    category: 'HYDRO ALL-WEATHER',
    name: 'HYDRO-TECH WINDBREAKER',
    sub: 'Taped storm hood & visor',
    price: 245,
    rating: 5.0,
    reviews: 94,
    image: '/assets/img/16f1895fd1c2.jpg',
    tags: ['READY TO SHIP', 'WATER REPELLENT'],
  },
  {
    id: 'chaos-heavyweight-crewneck',
    category: 'CORE MIDLAYER',
    name: 'CHAOS HEAVYWEIGHT CREWNECK',
    sub: '420 GSM Stone Brushed Cotton',
    price: 125,
    rating: 4.8,
    reviews: 210,
    image: '/assets/img/89940539fd81.jpg',
    tags: ['READY TO SHIP', 'HEAVYWEIGHT'],
  },
  {
    id: 'modular-crossbody-bag',
    category: 'EQUIPMENT & PACKS',
    name: 'MODULAR CROSSBODY BAG',
    sub: 'Cordura 1000D • Fidlock Snap',
    price: 85,
    rating: 4.9,
    reviews: 67,
    image: '/assets/img/fe65f2a72f4f.jpg',
    tags: ['READY TO SHIP', 'WATER REPELLENT'],
  },
]

const SORTS = {
  featured: 'FEATURED VELOCITY',
  priceAsc: 'PRICE: LOW → HIGH',
  priceDesc: 'PRICE: HIGH → LOW',
  rating: 'TOP RATED',
} as const
type SortKey = keyof typeof SORTS

const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'

export default function Trending() {
  const cart = useCart()
  const [active, setActive] = useState<Tag[]>(['READY TO SHIP'])
  const [sort, setSort] = useState<SortKey>('featured')
  const [liked, setLiked] = useState<Record<string, boolean>>({})

  const shown = useMemo(() => {
    const list = ITEMS.filter((i) => active.every((t) => i.tags.includes(t)))
    if (sort === 'priceAsc') list.sort((a, b) => a.price - b.price)
    if (sort === 'priceDesc') list.sort((a, b) => b.price - a.price)
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    return list
  }, [active, sort])

  const toggle = (t: Tag) => setActive((a) => (a.includes(t) ? a.filter((x) => x !== t) : [...a, t]))

  return (
    <section id="trending-pieces" className="bg-[#fcfaec] pt-[64px] pb-[65px]">
      <div className="max-w-[1280px] mx-auto px-[32px]">
        {/* 1:332 title + controls */}
        <div className="flex items-start justify-between gap-[24px] border-b border-[#dcdacd] pb-[24px]">
          <div className="flex flex-col gap-[8px]">
            <p className={`${mono9} tracking-[0.9px] leading-[14px] text-[#747875]`}>POPULAR VELOCITY</p>
            <h2 className="font-display font-bold text-[32px] leading-[40px] tracking-[-0.8px] text-[#0a0d0b] uppercase">
              TRENDING PIECES
            </h2>
          </div>
          <div className="flex items-center gap-[7px] pt-[16px]">
            <div className="flex items-center gap-[6px]">
              {TAGS.map((t) => {
                const on = active.includes(t)
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(t)}
                    className={`h-[24px] px-[8px] flex items-center gap-[4px] ${mono9} transition-colors ${
                      on ? 'bg-[#ebe8db] text-[#0a0d0b] font-bold' : 'bg-[#f6f4e6] text-[#444845] font-medium hover:bg-[#ebe8db]'
                    }`}
                  >
                    {on && <span className="size-[6px] rounded-full bg-[#4f644f]" />}
                    {t}
                  </button>
                )
              })}
            </div>
            <label className="relative h-[30px] w-[220px] border border-[#dcdacd] bg-[#f6f4e6] flex items-center gap-[4px] px-[16px]">
              <span className={`${mono9} text-[#747875]`}>SORT:</span>
              <span className="font-mono font-bold text-[11px] leading-[16px] tracking-[0.6px] text-[#0a0d0b] uppercase whitespace-nowrap">
                {SORTS[sort]}
              </span>
              <select
                aria-label="Sort trending pieces"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="absolute inset-0 opacity-0 cursor-pointer"
              >
                {Object.entries(SORTS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* 1:352 product grid */}
        <div className="mt-[16px] grid grid-cols-4 gap-[16px] min-h-[542px]">
          {shown.map((p) => (
            <article key={p.id} className="flex flex-col bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="relative h-[365px] overflow-hidden bg-[#ebe8db]">
                <Link to={ROUTES.hoodie} aria-label={p.name}>
                  <img loading="lazy" decoding="async" alt={p.name} src={p.image} className="absolute inset-0 size-full object-cover transition-transform duration-500 hover:scale-[1.03]" />
                </Link>
                <button
                  type="button"
                  aria-label={liked[p.id] ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
                  aria-pressed={!!liked[p.id]}
                  onClick={() => setLiked((l) => ({ ...l, [p.id]: !l[p.id] }))}
                  className={`absolute top-[12px] right-[12px] w-[32px] h-[38px] flex items-center justify-center transition-colors ${
                    liked[p.id] ? 'bg-[#ffb596]' : 'bg-[#f6f4e6]/90 hover:bg-[#f6f4e6]'
                  }`}
                >
                  <img loading="lazy" decoding="async" alt="" src={imgHeart} className="block w-[24.02px] h-[24px]" />
                </button>
                <div className="absolute left-[8px] bottom-[8px] h-[16px] px-[4px] flex items-center gap-[4px] bg-[#fcfaec]/90">
                  <span className="font-mono font-bold text-[9px] leading-[12px] tracking-[0.72px] text-[#0a0d0b]">
                    <span className="text-[#411400]">★</span> {p.rating.toFixed(1)}
                  </span>
                  <span className="font-mono text-[9px] leading-[12px] tracking-[0.72px] text-[#747875]">({p.reviews})</span>
                </div>
              </div>

              <div className="flex-1 flex flex-col px-[16px] pt-[16px] pb-[16px]">
                <p className={`${mono9} text-[#747875] font-medium h-[23px]`}>{p.category}</p>
                <h3 className="font-display font-bold text-[18px] leading-[24px] pt-[4px] pb-[1px] text-[#0a0d0b] uppercase">
                  <Link to={ROUTES.hoodie} className="hover:underline underline-offset-4">
                    {p.name}
                  </Link>
                </h3>
                <p className="font-sans text-[12px] leading-[18px] text-[#444845] pt-[2px]">{p.sub}</p>
                <div className="mt-auto pt-[16px]">
                  <div className="border-t border-[#dcdacd] pt-[9px] flex items-center justify-between">
                    <span className="font-display font-bold text-[18px] leading-[24px] text-[#0a0d0b]">${p.price.toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        cart.add({ productId: p.id, variant: p.category, image: p.image })
                        cart.open()
                      }}
                      className="h-[24px] px-[16px] bg-[#0a0d0b] text-[#fcfaec] font-mono font-bold text-[9px] leading-[12px] tracking-[1.35px] uppercase hover:bg-[#202321] active:scale-95 transition"
                    >
                      FAST ADD
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {shown.length === 0 && (
            <div className="col-span-4 flex flex-col items-center justify-center gap-[12px] bg-[#f6f4e6]">
              <p className={`${mono9} text-[#444845]`}>NO PIECES MATCH ALL ACTIVE FILTERS</p>
              <button type="button" onClick={() => setActive([])} className={`${mono9} font-bold underline underline-offset-4`}>
                CLEAR FILTERS
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
