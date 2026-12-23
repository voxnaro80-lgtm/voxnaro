import StockOverlay from '../../../components/StockOverlay'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../lib/routes'
import { useFeatured, type StoreProduct } from '../../../lib/products'

// Figma 1:330 — Section E: Trending piece. One featured piece for now (no sort or filters).
const imgHeart = '/assets/62ba24381c5f2fd4.svg'

// Product 1 is the trending piece.
const piece = (FEATURED: StoreProduct) => ({
  ...FEATURED,
  category: `COLLECTION 01 // TRACKSUIT // ${FEATURED.colour}`,
  sub: FEATURED.description,
  image: FEATURED.images[0].src,
  specs: ['350 GSM', '80% COTTON, 20% POLYESTER', 'LIMITED RUN 50 UNITS'],
})

const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'

export default function Trending() {
  const [liked, setLiked] = useState(false)
  const featured = useFeatured()
  if (!featured) return null
  const p = piece(featured)

  return (
    <section id="trending-pieces" className="bg-[#fcfaec] pt-[64px] pb-[65px]">
      <div className="max-w-[1280px] mx-auto px-[32px]">
        <div className="flex flex-col gap-[8px] border-b border-[#dcdacd] pb-[24px]">
          <p className={`${mono9} tracking-[0.9px] leading-[14px] text-[#747875]`}>POPULAR VELOCITY</p>
          <h2 className="font-display font-bold text-[32px] leading-[40px] tracking-[-0.8px] text-[#0a0d0b] uppercase">
            TRENDING PIECE
          </h2>
        </div>

        <article className="mt-[16px] grid grid-cols-12 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
          <div className="col-span-5 relative aspect-[2/3] overflow-hidden bg-[#ebe8db]">
            <Link to={ROUTES.product(p.id)} aria-label={p.name}>
              <img loading="lazy" decoding="async" alt={p.name} src={p.image} className="absolute inset-0 size-full object-cover transition-transform duration-500 hover:scale-[1.03]" />
            </Link>
            <StockOverlay productId={p.id} />
            <button
              type="button"
              aria-label={liked ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
              aria-pressed={liked}
              onClick={() => setLiked((l) => !l)}
              className={`absolute z-[2] top-[12px] right-[12px] w-[32px] h-[38px] flex items-center justify-center transition-colors ${
                liked ? 'bg-[#ffb596]' : 'bg-[#f6f4e6]/90 hover:bg-[#f6f4e6]'
              }`}
            >
              <img loading="lazy" decoding="async" alt="" src={imgHeart} className="block w-[24.02px] h-[24px]" />
            </button>
          </div>

          <div className="col-span-7 flex flex-col p-[40px]">
            <p className={`${mono9} text-[#747875] font-medium`}>{p.category}</p>
            <h3 className="mt-[8px] font-display font-bold text-[32px] leading-[38px] tracking-[-0.8px] text-[#0a0d0b] uppercase">
              <Link to={ROUTES.product(p.id)} className="hover:underline underline-offset-4">
                {p.name}
              </Link>
            </h3>
            <p className="mt-[12px] font-sans text-[14px] leading-[21px] text-[#444845]">{p.sub}</p>
            <ul className="mt-[24px] flex flex-col gap-[8px]">
              {p.specs.map((s) => (
                <li key={s} className={`${mono9} font-medium text-[#0a0d0b] bg-[#f6f4e6] border-l-2 border-[#0a0d0b] px-[10px] py-[8px]`}>
                  {s}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-[32px]">
              <div className="border-t border-[#dcdacd] pt-[16px] flex items-center justify-between gap-[16px]">
                <span className="font-display font-bold text-[24px] leading-[30px] text-[#0a0d0b]">£{p.price.toFixed(2)}</span>
                <Link
                  to={ROUTES.product(p.id)}
                  className="h-[40px] px-[24px] flex items-center bg-[#0a0d0b] text-[#fcfaec] font-mono font-bold text-[11px] leading-[14px] tracking-[1.1px] uppercase hover:bg-[#202321] transition-colors"
                >
                  SHOP THE PIECE
                </Link>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
