import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../lib/routes'
import { useCart } from '../../lib/cart'
import {
  IconArrowRight,
  IconArrowUpRight,
  IconBag,
  IconChevronRight,
  IconGraphicEq,
  IconLock,
  IconPause,
  IconPlay,
  IconPlus,
  IconStar,
  IconTune,
  IconWaves,
} from './mobile/icons'

// Mobile homepage — Figma 1:864 (390px). Rendered below lg by Home.tsx.
// Header (1:1343), bottom tab bar (1:1367) and footer (1:1293) live in SiteLayout.
// Announcement strip 1:867 sits under the fixed header in the design, so it is not repeated here.

const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
const mono11 = 'font-mono text-[11px] leading-[14px] tracking-[0.55px] uppercase'
const h2 = 'font-display font-bold text-[32px] leading-[32px] tracking-[-1.6px] uppercase'

/* ───────────────────────── 1:874 Hero ───────────────────────── */
function Hero() {
  return (
    <section id="hero" className="relative h-[488px] md:h-[600px] overflow-hidden bg-[#0a0d0b]">
      <img fetchPriority="high" decoding="async"
        src="/assets/img/3897a49690c9.jpg"
        alt="Model in a charcoal zip hoodie on a city riverfront at dusk"
        className="absolute inset-0 size-full object-cover"
      />
      {/* Hard tonal gradient scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0d0b00] from-45% via-[#0a0d0bb3] via-70% to-[#0a0d0b]" />
      <div className="absolute left-[16px] right-[16px] top-[16px] flex flex-wrap items-center justify-between gap-[4px]">
        <span className={`${mono9} backdrop-blur-[8px] bg-[#0a0d0bcc] text-[#fcfaec] px-[4px] py-[2px] whitespace-nowrap shadow-[0px_1px_2px_0px_#0000000d]`}>
          {'SS-24 // RELEASE 03'}
        </span>
        <span className="flex gap-[4px]">
          <span className={`${mono9} bg-[#d2e9ce] text-[#0c1f10] px-[4px] py-[2px] w-[100px] text-center whitespace-nowrap`}>480 GSM THERMAL</span>
          <span className={`${mono9} bg-[#411400] text-[#ffb596] px-[4px] py-[2px] w-[100px] text-center whitespace-nowrap`}>HYDRO REPELLENT</span>
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 px-[16px] pb-[16px]">
        <div className="flex items-center gap-[4px] text-[#ffb596]">
          <IconWaves size={14} />
          <span className={`${mono9} tracking-[0.9px]`}>GEOMORPHIC STREETWEAR</span>
        </div>
        <h1 className="mt-[8px] font-display font-bold text-[40px] leading-[40px] tracking-[-2px] uppercase text-[#fcfaec]">
          Find your
          <br />
          flow.
        </h1>
        <p className="mt-[8px] max-w-[252px] md:max-w-[420px] font-sans text-[12px] leading-[18px] text-[#dcdacd]">
          Born from urban chaos, engineered to glide through the metropolitan terrain.
        </p>
        <div className="mt-[12px] grid grid-cols-2 gap-[4px] md:max-w-[420px]">
          <Link
            to={ROUTES.shop}
            className={`${mono11} font-bold h-[32px] bg-[#fcfaec] text-[#0a0d0b] flex items-center justify-center gap-[4px] shadow-[0px_1px_2px_0px_#0000000d] active:scale-[0.98] transition`}
          >
            SHOP DROP <IconArrowRight size={16} />
          </Link>
          <Link
            to={ROUTES.about}
            className={`${mono11} font-bold h-[32px] bg-[#202321e6] border border-[#fcfaec1a] text-[#fcfaec] flex items-center justify-center gap-[4px] active:scale-[0.98] transition`}
          >
            LOOKBOOK <IconArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── 1:907 Collections ───────────────────────── */
const collections = [
  { name: 'HOODIES', sub: 'HEAVY FLEECE', styles: '26 STYLES', img: '/assets/img/1be13aece18d.jpg' },
  { name: 'CARGO & PANTS', sub: 'BALLISTIC WEAVE', styles: '14 STYLES', img: '/assets/img/1c36dacbbd17.jpg' },
  { name: 'T-SHIRTS', sub: '280 GSM JERSEY', styles: '34 STYLES', img: '/assets/img/41f5c1dd1344.jpg' },
  { name: 'SWEATSHIRTS', sub: 'MOCKNECK & CREW', styles: '08 STYLES', img: '/assets/img/64ebc740b78f.jpg' },
]

function Collections() {
  return (
    <section id="collections" className="bg-[#f6f4e6] pt-[16px] pb-[16px]">
      <div className="flex items-center justify-between px-[16px] h-[24px]">
        <div className="flex items-center gap-[4px]">
          <span className="size-[8px] bg-[#0a0d0b]" />
          <h2 className="font-display font-bold text-[20px] leading-[24px] tracking-[-0.5px] uppercase text-[#0a0d0b]">Taxonomy</h2>
        </div>
        <span className={`${mono9} text-[#444845] md:invisible`}>SWIPE TO NAV</span>
      </div>
      <div className="mt-[8px] pb-[4px] flex gap-[8px] overflow-x-auto snap-x snap-mandatory scroll-px-[16px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:px-[16px]">
        {collections.map((c) => (
          <Link
            key={c.name}
            to={ROUTES.shop}
            className="group snap-start shrink-0 w-[144px] md:w-auto md:flex-1 h-[208px] md:h-auto bg-white p-[4px] shadow-[0px_1px_2px_0px_#0000000d]"
          >
            <div className="relative h-[170px] md:h-auto md:aspect-[4/5] overflow-hidden bg-[#ebe8db]">
              <img loading="lazy" decoding="async" src={c.img} alt={c.name} className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              <span className={`${mono9} absolute bottom-[4px] right-0 bg-[#0a0d0b] text-white px-[4px] whitespace-nowrap`}>{c.styles}</span>
            </div>
            <p className={`${mono11} font-bold text-[#0a0d0b] mt-[4px] whitespace-nowrap`}>{c.name}</p>
            <p className={`${mono9} text-[#444845] whitespace-nowrap`}>{c.sub}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ───────────────────────── 1:956 New arrivals ───────────────────────── */
type Arrival = {
  id: string
  sku: string
  status: string
  statusClass: string
  name: string
  color: string
  price: number
  sizes: string[]
  img: string
  badge: { label: string; className: string; dot?: boolean }
}

const arrivals: Arrival[] = [
  {
    id: 'c03-kinetic-hoodie',
    sku: 'SKU: C-03-HOOD',
    status: 'IN STOCK',
    statusClass: 'text-[#4f644f]',
    name: 'C-03 KINETIC HOODIE',
    color: 'Asphalt Black',
    price: 165,
    sizes: ['S', 'M', 'L', 'XL'],
    img: '/assets/img/3ec8ccbfea05.jpg',
    badge: { label: 'NEW DROP', className: 'bg-[#0a0d0b] text-white' },
  },
  {
    id: 'river-contour-tee',
    sku: 'SKU: RIV-TEE-01',
    status: '280 GSM',
    statusClass: 'text-[#444845]',
    name: 'RIVER CONTOUR TEE',
    color: 'Stone Sand',
    price: 75,
    sizes: ['M', 'L', 'XL'],
    img: '/assets/img/1947ab9dee67.jpg',
    badge: { label: 'RAW EDGE', className: 'bg-[#d2e9ce] text-[#4f644f]' },
  },
  {
    id: 'chaos-thermal-mock',
    sku: 'SKU: CHS-MCK-99',
    status: 'SCARCE',
    statusClass: 'text-[#411400] font-bold',
    name: 'CHAOS THERMAL MOCK',
    color: 'Deep Moss',
    price: 140,
    sizes: ['S', 'M', 'L'],
    img: '/assets/img/2dfeba28b4f9.jpg',
    badge: { label: '3 LEFT', className: 'bg-[#411400] text-[#fcfaec]', dot: true },
  },
  {
    id: 'ballistic-cargo',
    sku: 'SKU: BLS-CRG-20',
    status: 'RESTOCKED',
    statusClass: 'text-[#4f644f]',
    name: 'BALLISTIC CARGO',
    color: 'Concrete Grey',
    price: 195,
    sizes: ['30', '32', '34'],
    img: '/assets/img/3fdfa4a637bc.jpg',
    badge: { label: '20,000 MM', className: 'bg-[#dcdacd] text-[#0a0d0b]' },
  },
]

function NewArrivals() {
  const cart = useCart()
  const [added, setAdded] = useState<string | null>(null)
  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(null), 1200)
    return () => clearTimeout(t)
  }, [added])

  return (
    <section id="new-arrivals" className="bg-[#fcfaec] px-[16px] pt-[24px] pb-[23px]">
      <div className="flex items-center gap-[4px] text-[#4f644f]">
        <IconTune size={14} />
        <span className={`${mono9} tracking-[0.9px]`}>AUTONOMOUS CURATION</span>
      </div>
      <div className="mt-[4px] flex items-end justify-between gap-[8px]">
        <h2 className={`${h2} text-[#0a0d0b] whitespace-nowrap`}>New arrivals</h2>
        <span className={`${mono11} text-[#444845] whitespace-nowrap`}>[04/28 ITEMS]</span>
      </div>
      <div className="mt-[18px] grid grid-cols-2 md:grid-cols-4 gap-[8px]">
        {arrivals.map((p) => (
          <article key={p.id} className="bg-white p-[4px] shadow-[0px_1px_2px_0px_#0000000d] flex flex-col">
            <div className="relative aspect-[167/223] overflow-hidden bg-[#ebe8db]">
              <Link to={ROUTES.hoodie} aria-label={p.name}>
                <img loading="lazy" decoding="async" src={p.img} alt={`${p.name} — ${p.color}`} className="absolute inset-0 size-full object-cover" />
              </Link>
              <span className={`${mono9} ${p.badge.className} absolute left-[6px] top-[6px] px-[6px] py-[2px] flex items-center gap-[4px] whitespace-nowrap`}>
                {p.badge.dot && <span className="size-[6px] rounded-full bg-[#ffb596]" />}
                {p.badge.label}
              </span>
              <button
                type="button"
                aria-label={`Quick add ${p.name}`}
                onClick={() => {
                  cart.add({ productId: p.id, variant: `${p.color.toUpperCase()} / ${p.sizes[1] ?? p.sizes[0]}`, image: p.img })
                  setAdded(p.id)
                  cart.open()
                }}
                className="absolute bottom-[6px] right-[6px] size-[32px] bg-[#fcfaec] text-[#0a0d0b] flex items-center justify-center shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] active:scale-90 transition"
              >
                {added === p.id ? <span className="font-mono text-[11px] font-bold">✓</span> : <IconPlus size={18} />}
              </button>
            </div>
            <div className="flex items-center justify-between gap-[4px] mt-[3px] h-[12px]">
              <span className={`${mono9} text-[#747875] whitespace-nowrap`}>{p.sku}</span>
              <span className={`${mono9} ${p.statusClass} whitespace-nowrap`}>{p.status}</span>
            </div>
            <h3 className={`${mono11} font-bold text-[#0a0d0b] h-[16px] pt-[1px] truncate`}>
              <Link to={ROUTES.hoodie}>{p.name}</Link>
            </h3>
            <p className="font-sans text-[12px] leading-[18px] text-[#444845]">{p.color}</p>
            <div className="mt-[6px] mb-[0px] h-[22px] bg-[#f6f4e6] px-[6px] flex items-center justify-between">
              <span className={`${mono11} font-bold text-[#0a0d0b]`}>${p.price.toFixed(2)}</span>
              <span className={`${mono9} text-[#444845] flex gap-[4px]`}>
                {p.sizes.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </span>
            </div>
          </article>
        ))}
      </div>
      <Link
        to={ROUTES.shop}
        className={`${mono11} font-bold mt-[19px] h-[30px] bg-[#e5e3d6] text-[#1c1c14] flex items-center justify-center hover:bg-[#dcdacd] transition`}
      >
        VIEW ALL 28 PIECES [DROP 03]
      </Link>
    </section>
  )
}

/* ───────────────────────── 1:1102 Brand frequency ───────────────────────── */
const waveHeights = [16, 32, 40, 24, 48, 20, 36, 44, 28, 12, 32, 48, 24, 36, 16, 40, 20, 28, 44, 16]
const waveColors = ['#ffb596', '#dcdacd', '#d2e9ce', '#fcfaec']

function BrandFrequency() {
  const [playing, setPlaying] = useState(false)
  const [sec, setSec] = useState(3 * 60 + 42)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setSec((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [playing])
  const time = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`

  return (
    <section id="frequency" className="bg-[#0a0d0b] px-[16px] pt-[24px] pb-[24px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[6px] text-[#ffb596]">
          <IconGraphicEq size={14} />
          <span className={`${mono9} tracking-[0.9px]`}>VOX ACOUSTIC RADAR</span>
        </div>
        <span className={`${mono9} text-[#dcdacd]`}>{'LIVE // 124 BPM'}</span>
      </div>
      <h2 className={`${h2} mt-[16px] text-[#fcfaec]`}>
        Make some
        <br />
        noise.
      </h2>
      <p className="mt-[4px] font-sans text-[12px] leading-[18px] text-[#dcdacd] md:max-w-[520px]">
        Sub-bass frequencies synced to city river currents. Stream the soundscape composed exclusively for Drop 03.
      </p>
      <div className="mt-[16px] bg-[#202321] p-[16px] shadow-[0px_10px_15px_-3px_#0000001a]">
        <div className="flex items-center gap-[4px]">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause audio preview' : 'Play acoustic audio preview'}
            className="size-[40px] bg-[#fcfaec] text-[#0a0d0b] flex items-center justify-center shrink-0 active:scale-95 transition"
          >
            {playing ? <IconPause size={20} /> : <IconPlay size={20} />}
          </button>
          <div className="flex-1 min-w-0">
            <p className={`${mono11} font-bold text-[#fcfaec]`}>CURRENT FREQ 03</p>
            <p className={`${mono9} text-[#747875]`}>PROD. VOX LABS</p>
          </div>
          <span className={`${mono9} text-[#ffb596]`}>{time}</span>
        </div>
        <div className="mt-[16px] h-[48px] flex items-center justify-between">
          {waveHeights.map((h, i) => (
            <span
              key={i}
              className="w-[4px] origin-center"
              style={{
                height: h,
                background: waveColors[i % 4],
                animation: playing ? `vx-eq ${0.5 + (i % 5) * 0.11}s ease-in-out ${i * 0.04}s infinite alternate` : undefined,
              }}
            />
          ))}
        </div>
        <div className="mt-[16px] flex items-center justify-between">
          <span className={`${mono9} text-[#dcdacd] flex items-center gap-[4px]`}>
            <span className={`size-[6px] rounded-full bg-[#d2e9ce] ${playing ? 'animate-pulse' : ''}`} />
            {'STREAMING VIA SPOTIFY & APPLE'}
          </span>
          <a href="https://open.spotify.com" target="_blank" rel="noreferrer" className={`${mono9} text-[#dcdacd] underline`}>
            OPEN TRACK
          </a>
        </div>
      </div>
      <style>{`@keyframes vx-eq { from { transform: scaleY(1) } to { transform: scaleY(0.3) } }`}</style>
    </section>
  )
}

/* ───────────────────────── 1:1156 Editorial manifest ───────────────────────── */
function EditorialManifest() {
  return (
    <section id="manifest" className="bg-[#ebe8db] px-[16px] pt-[24px] pb-[24px]">
      <div className="flex items-center gap-[4px]">
        <span className={`${mono9} bg-[#4f644f] text-white px-[6px] py-[2px]`}>TERRAIN REPORT</span>
        <span className={`${mono9} text-[#444845]`}>[REF: SS24-GEO]</span>
      </div>
      <h2 className={`${h2} mt-[4px] text-[#0a0d0b]`}>
        Follow your
        <br />
        own current.
      </h2>
      <Link
        to={ROUTES.about}
        className="mt-[16px] relative block h-[268px] md:h-[360px] bg-gradient-to-b from-[#202321] to-[#0f1110] shadow-[0px_10px_15px_-3px_#0000001a,0px_4px_6px_-4px_#0000001a]"
        aria-label="Editorial campaign: Willamette concrete basin — read the manifesto"
      >
        <div className="absolute left-[16px] bottom-[16px]">
          <p className={`${mono9} text-[#ffb596]`}>COORDINATES 45.5152° N, 122.6784° W</p>
          <p className={`${mono11} font-bold text-[#fcfaec]`}>WILLAMETTE CONCRETE BASIN</p>
        </div>
      </Link>
      <p className="mt-[16px] font-sans text-[14px] leading-[21px] text-[#444845] md:max-w-[620px]">
        Water cuts stone not by raw force, but by unrelenting persistence. Our SS-24 technical textiles fuse water-deflecting membrane
        laminates with softened 480 GSM biological ring-spun cotton.
      </p>
      <div className="mt-[12px] grid grid-cols-2 gap-[4px]">
        {[
          ['100%', 'ORGANIC RAW COTTON'],
          ['ZERO', 'PLASTIC PACKAGING'],
        ].map(([big, small]) => (
          <div key={big} className="bg-white p-[8px] shadow-[0px_1px_2px_0px_#0000000d]">
            <p className="font-display font-bold text-[20px] leading-[24px] tracking-[-0.5px] text-[#0a0d0b]">{big}</p>
            <p className={`${mono9} text-[#444845]`}>{small}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ───────────────────────── 1:1188 Trending essentials ───────────────────────── */
const reviews = [
  {
    id: 'vox-modular-chest-bag',
    name: 'VOX MODULAR CHEST BAG',
    price: 85,
    rating: 5,
    count: 142,
    quote: '"The waterproof seal survived downpours in Tokyo. Pocket orientation is unmatched."',
    badge: { label: 'SAME-DAY DISPATCH', className: 'bg-[#0a0d0b] text-white' },
    img: '/assets/img/3bd8e70f8856.jpg',
  },
  {
    id: 'tectonic-ribbed-beanie',
    name: 'TECTONIC RIBBED BEANIE',
    price: 45,
    rating: 4.5,
    count: 89,
    quote: '"Unbelievably snug fit without stretching out after weeks of everyday commute."',
    badge: { label: 'RESTOCKED', className: 'bg-[#d2e9ce] text-[#4f644f]' },
    img: '/assets/img/d6e50b011053.jpg',
  },
]

function TrendingEssentials() {
  const cart = useCart()
  return (
    <section id="trending" className="bg-[#fcfaec] pt-[24px] pb-[24px]">
      <div className="px-[16px] flex flex-wrap items-end justify-between gap-x-[8px] gap-y-[8px]">
        <div>
          <p className={`${mono9} text-[#4f644f] tracking-[0.9px]`}>VERIFIED ARCHIVE</p>
          <h2 className="font-display font-bold text-[26px] leading-[30px] tracking-[-1.3px] uppercase text-[#0a0d0b] whitespace-nowrap">
            Community ratings
          </h2>
        </div>
        <span className={`${mono11} bg-[#f0eee1] text-[#0a0d0b] h-[24px] px-[8px] flex items-center gap-[4px] whitespace-nowrap mb-[9px]`}>
          <IconStar size={16} /> 4.9 / 5.0
        </span>
      </div>
      <div className="mt-[16px] flex gap-[16px] overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:px-[16px]">
        {reviews.map((r) => (
          <article key={r.id} className="snap-start shrink-0 w-[288px] md:w-auto md:flex-1 bg-white p-[8px] shadow-[0px_1px_2px_0px_#0000000d]">
            <Link to={ROUTES.hoodie} className="relative block aspect-square overflow-hidden bg-[#ebe8db]">
              <img loading="lazy" decoding="async" src={r.img} alt={r.name} className="absolute inset-0 size-full object-cover" />
              <span className={`${mono9} ${r.badge.className} absolute left-[8px] top-[8px] px-[6px] py-[2px] whitespace-nowrap`}>{r.badge.label}</span>
            </Link>
            <div className="mt-[8px] flex items-center justify-between">
              <span className="flex text-[#0a0d0b]" aria-label={`${r.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <IconStar key={n} size={14} half={r.rating < n && r.rating > n - 1} className={r.rating < n - 0.5 ? 'opacity-20' : ''} />
                ))}
              </span>
              <span className={`${mono9} text-[#444845]`}>({r.count} REVIEWS)</span>
            </div>
            <div className="mt-[4px] flex items-center justify-between gap-[8px]">
              <h3 className={`${mono11} font-bold text-[#0a0d0b] truncate`}>{r.name}</h3>
              <span className={`${mono11} font-bold text-[#0a0d0b]`}>${r.price}</span>
            </div>
            <p className="mt-[4px] font-sans text-[12px] leading-[18px] text-[#444845] min-h-[36px]">{r.quote}</p>
            <button
              type="button"
              onClick={() => {
                cart.add({ productId: r.id, variant: 'ONE SIZE', image: r.img })
                cart.open()
              }}
              className={`${mono9} font-bold mt-[8px] w-full h-[22px] bg-[#0a0d0b] text-white flex items-center justify-center gap-[6px] active:scale-[0.99] transition`}
            >
              INSTANT BAG <IconBag size={14} />
            </button>
          </article>
        ))}
        <span className="shrink-0 w-[1px] md:hidden" aria-hidden />
      </div>
    </section>
  )
}

/* ───────────────────────── 1:1267 Dispatch subscription ───────────────────────── */
function DispatchSubscription() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setState(/^\S+@\S+\.\S+$/.test(email) ? 'done' : 'error')
  }
  return (
    <section id="subscribe" className="bg-[#ebe8db] px-[16px] pt-[24px] pb-[24px]">
      <div className="flex items-center gap-[4px]">
        <span className="size-[8px] bg-[#4f644f]" />
        <span className={`${mono9} text-[#444845] tracking-[0.9px]`}>SECURE TRANSMISSION</span>
      </div>
      <h2 className={`${h2} mt-[8px] text-[#0a0d0b]`}>
        Stay in the
        <br />
        current.
      </h2>
      <p className="mt-[8px] font-sans text-[12px] leading-[18px] text-[#444845] md:max-w-[520px]">
        Direct drop alerts 15 minutes before public drop. Zero marketing noise. Strictly inventory releases and coordinate coordinates.
      </p>
      {state === 'done' ? (
        <p className={`${mono11} font-bold mt-[12px] h-[33px] bg-[#d2e9ce] text-[#4f644f] flex items-center px-[8px]`} role="status">
          TRANSMISSION LOCKED — CHECK YOUR INBOX
        </p>
      ) : (
        <form onSubmit={submit} className="mt-[12px] flex md:max-w-[520px]" noValidate>
          <label htmlFor="m-sub-email" className="sr-only">
            Email
          </label>
          <input
            id="m-sub-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setState('idle')
            }}
            placeholder="ENTER TRANSMISSION EMAIL..."
            className={`flex-1 min-w-0 h-[33px] bg-white px-[8px] font-mono text-[16px] md:text-[11px] leading-[14px] tracking-[0.55px] uppercase text-[#0a0d0b] placeholder:text-[#444845] placeholder:text-[11px] outline-none focus:ring-1 focus:ring-[#0a0d0b] ${state === 'error' ? 'ring-1 ring-[#ba1a1a]' : ''}`}
          />
          <button type="submit" className={`${mono11} font-bold w-[81px] h-[33px] bg-[#0a0d0b] text-[#fcfaec] flex items-center justify-center gap-[4px]`}>
            JOIN <IconChevronRight size={16} />
          </button>
        </form>
      )}
      <p className={`${mono9} mt-[8px] h-[14px] text-[#444845] flex items-center gap-[8px] ${state === 'error' ? '!text-[#ba1a1a]' : ''}`}>
        <IconLock size={14} />
        {state === 'error' ? 'ENTER A VALID EMAIL ADDRESS' : 'ENCRYPTED SUBSCRIPTION // ONE-TAP OPTOUT'}
      </p>
    </section>
  )
}

export default function HomeMobile() {
  return (
    <div className="mx-auto w-full">
      <Hero />
      <Collections />
      <NewArrivals />
      <BrandFrequency />
      <EditorialManifest />
      <TrendingEssentials />
      <DispatchSubscription />
    </div>
  )
}
