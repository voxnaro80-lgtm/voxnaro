import { Link } from 'react-router-dom'
import { ROUTES } from '../../../lib/routes'
import { MATERIAL, useLaunchProducts } from '../../../lib/products'

const imgArrow = "/assets/4d006f290a1d55be.svg";

// The three launch products, each linking to its own product page.
const toCategory = (p: ReturnType<typeof useLaunchProducts>[number]) => ({
  id: p.id,
  title: p.shortName,
  styles: `£${p.price.toFixed(2)}`,
  badge: 'bg-[#0a0d0b]',
  kicker: `TRACKSUIT // ${p.colour}`,
  spec: MATERIAL,
  image: p.images[0].src,
})

export default function ShopByCategory() {
  const categories = useLaunchProducts().map(toCategory)
  return (
    <section id="categories" className="bg-[#fcfaec] border-b border-[#dcdacd] pb-[65px] pt-[64px]">
      <div className="mx-auto max-w-[1440px] px-[32px] flex flex-col gap-[16px]">
        <div className="border-b border-[#dcdacd] flex items-end justify-between gap-[16px] pb-[25px]">
          <div className="flex flex-col gap-[3px] pt-[9px] uppercase">
            <h2 className="font-display font-semibold text-[#0a0d0b] text-[32px] leading-[38px] tracking-[-0.8px] whitespace-nowrap">CHOOSE YOUR PICK</h2>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-[24px]">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={ROUTES.product(c.id)}
              className="group bg-white flex flex-col overflow-hidden shadow-[0px_1px_2px_0px_#0000000d]"
            >
              <div className="aspect-[2/3] bg-[#f0eee1] relative overflow-hidden w-full">
                <img loading="lazy" decoding="async" alt={c.title} src={c.image} className="absolute inset-0 size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                <span className={`absolute ${c.badge} left-[16px] top-[16px] px-[4px] py-[2px] font-mono font-bold text-[9px] leading-[12px] text-white tracking-[0.45px] uppercase whitespace-nowrap`}>
                  {c.styles}
                </span>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d0bf2] via-[#0a0d0b00] via-45% to-[#0a0d0b00]" />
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
