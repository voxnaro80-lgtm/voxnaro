import { Link } from 'react-router-dom'
import { ROUTES } from '../../../lib/routes'

const imgTees = "/assets/246621d0b17a4898.png";
const imgHoodies = "/assets/7bd510a95cd6ba20.png";
const imgSweats = "/assets/4383e47584d61db7.png";
const imgArrow = "/assets/4d006f290a1d55be.svg";

type Category = { title: string; styles: string; badge: string; kicker: string; spec: string; image: string }

const categories: Category[] = [
  { title: 'T-SHIRTS', styles: '14 STYLES', badge: 'bg-[#4f644f]', kicker: 'CURRENT GRAPH TEES & BOX CUTS', spec: '280 GSM • RAW SEAM CONSTRUCTION', image: imgTees },
  { title: 'HOODIES', styles: '09 STYLES', badge: 'bg-[#411400]', kicker: 'SOUNDWAVE & ASPHALT FLEECE', spec: '480 GSM THERMAL FLEECE • DOUBLE-LINED', image: imgHoodies },
  { title: 'SWEATSHIRTS', styles: '08 STYLES', badge: 'bg-[#4f644f]', kicker: 'RIVER CONTOUR FRENCH TERRY', spec: '420 GSM FRENCH TERRY • RIB REINFORCED', image: imgSweats },
]

export default function ShopByCategory() {
  return (
    <section id="categories" className="bg-[#fcfaec] border-b border-[#dcdacd] pb-[65px] pt-[64px]">
      <div className="mx-auto max-w-[1440px] px-[32px] flex flex-col gap-[16px]">
        <div className="border-b border-[#dcdacd] flex items-end justify-between gap-[16px] pb-[25px]">
          <div className="flex flex-col gap-[3px] pt-[9px] uppercase">
            <p className="font-mono font-medium text-[#747875] text-[9px] leading-[12px] tracking-[0.9px]">TAXONOMY 03</p>
            <h2 className="font-display font-semibold text-[#0a0d0b] text-[32px] leading-[38px] tracking-[-0.8px] whitespace-nowrap">SHOP BY CATEGORY</h2>
          </div>
          <p className="font-mono font-medium text-[#444845] text-[11px] leading-[14px] tracking-[0.55px] uppercase text-right">
            SYSTEMATIC ARCHETYPES / ENGINEERED CUTS
          </p>
        </div>
        <div className="grid grid-cols-3 gap-[24px]">
          {categories.map((c) => (
            <Link
              key={c.title}
              to={ROUTES.shop}
              className="group bg-white flex flex-col overflow-hidden shadow-[0px_1px_2px_0px_#0000000d]"
            >
              <div className="aspect-[4/5] bg-[#f0eee1] relative overflow-hidden w-full">
                <img loading="lazy" decoding="async" alt={c.title} src={c.image} className="absolute h-full left-[-64.69%] max-w-none top-0 w-[229.39%] transition-transform duration-500 group-hover:scale-[1.03]" />
                <span className={`absolute ${c.badge} left-[16px] top-[16px] px-[4px] py-[2px] font-mono font-bold text-[9px] leading-[12px] text-white tracking-[0.45px] uppercase whitespace-nowrap`}>
                  {c.styles}
                </span>
                <div className="absolute inset-0 opacity-60 bg-gradient-to-t from-[#202321cc] via-[#20232100] via-50% to-[#20232100]" />
                <div className="absolute bottom-[16px] left-[16px] right-[16px] flex flex-col gap-[3px] pt-[9px]">
                  <p className="font-mono font-medium text-[#dcdacd] text-[9px] leading-[12px] tracking-[0.45px] uppercase">{c.kicker}</p>
                  <h3 className="font-display font-bold text-[#fcfaec] text-[24px] leading-[30px] tracking-[-0.6px] uppercase">{c.title}</h3>
                </div>
              </div>
              <div className="bg-[#f6f4e6] flex items-center justify-between gap-[8px] p-[16px] w-full">
                <p className="font-mono font-medium text-[#1c1c14] text-[9px] leading-[12px] tracking-[0.45px] uppercase">{c.spec}</p>
                <img loading="lazy" decoding="async" alt="" className="block size-[18px] shrink-0 transition-transform group-hover:translate-x-[3px]" src={imgArrow} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
