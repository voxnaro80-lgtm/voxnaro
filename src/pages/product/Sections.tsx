import { deliveryDays, deliveryPrice } from '../../lib/delivery'
import StockOverlay from '../../components/StockOverlay'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../lib/routes'
import { useStoreProducts, type StoreProduct } from '../../lib/products'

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
const tabsFor = (product: StoreProduct): { label: string; features: Feature[] }[] => [
  {
    label: '01 PRODUCT DETAILS',
    features: product.details.slice(0, 3).map((d, i) => ({
      n: String(i + 1).padStart(2, '0'),
      icon: (['layers', 'compass', 'nfc'] as const)[i],
      title: d.toUpperCase(),
      body: i === 0 ? product.description : `${product.shortName} — ${product.colour.toLowerCase()} colourway.`,
      check: 'COLLECTION 01',
    })),
  },
  {
    label: '02 FABRIC',
    features: [
      { n: '01', icon: 'layers', title: '350 GSM', body: 'A heavyweight fabric with a dense, structured hand for both the hoodie and the joggers.', check: 'HEAVYWEIGHT' },
      { n: '02', icon: 'umbrella', title: '80% COTTON, 20% POLYESTER', body: 'Cotton for comfort, with a touch of polyester to help the set keep its shape wash after wash.', check: 'COTTON-RICH BLEND' },
      { n: '03', icon: 'nfc', title: 'LIMITED RUN OF 50', body: 'Each design is made in a limited run of 50 units. Once they are gone, they are gone.', check: 'LIMITED RUN' },
    ],
  },
  {
    label: '03 SIZING',
    features: [
      { n: '01', icon: 'ruler', title: 'SIZES XS — XXL', body: 'Available in six sizes, XS to XXL. The hoodie and joggers are sold together as one set in the size you choose.', check: 'MATCHING SET' },
      { n: '02', icon: 'compass', title: 'RELAXED FIT', body: 'A relaxed, roomy fit through the body and leg. Choose your usual size.', check: 'TRUE TO SIZE' },
      { n: '03', icon: 'layers', title: 'QUESTIONS ON FIT?', body: 'Email info@voxnaro.co.uk with your height and usual size and we will help you choose.', check: 'SIZE HELP' },
    ],
  },
  {
    label: '04 DELIVERY & RETURNS',
    features: [
      { n: '01', icon: 'truck', title: 'UK SHIPPING', body: `Standard delivery ${deliveryPrice('standard')} (${deliveryDays('standard')}) or express delivery ${deliveryPrice('express')} (${deliveryDays('express')}), anywhere in the UK.`, check: 'TRACKED DELIVERY' },
      { n: '02', icon: 'layers', title: '7-DAY RETURNS', body: 'Changed your mind? Return within 7 days of placing your order. Refunds go back to your original bank account within 30 days of the return arriving.', check: 'SEE RETURNS POLICY' },
      { n: '03', icon: 'compass', title: 'SECURE CHECKOUT', body: 'Payments are processed securely by Stripe. We never see or store your full card details.', check: 'STRIPE CHECKOUT' },
    ],
  },
]

export function Dossier({ product }: { product: StoreProduct }) {
  const [tab, setTab] = useState(0)
  const TABS = tabsFor(product)
  return (
    <section className="bg-[#f6f4e6] px-5 md:px-8 py-[48px] lg:py-[64px]">
      <div className="mx-auto max-w-[1216px]">
        <div className="flex flex-col lg:flex-row lg:items-start gap-[16px] border-b border-[#dcdacd] pb-[9px] lg:min-h-[109px]">
          <div className="lg:w-[483px] shrink-0 pt-[8px]">
            <p className={eyebrow}>PRODUCT DOSSIER // COLLECTION 01</p>
            <h2 className={`mt-[2px] ${h2} text-[#0a0d0b]`}>
              DETAILS &amp;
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

export function PairedEnsemble({ product }: { product: StoreProduct }) {
  const navigate = useNavigate()
  const others = useStoreProducts().filter((p) => p.id !== product.id).slice(0, 2)
  return (
    <section className="px-5 md:px-8 pt-[48px] lg:pt-[64px] pb-[48px] lg:pb-[64px]">
      <div className="mx-auto max-w-[1216px]">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-[12px] border-b border-[#dcdacd] pb-[8px]">
          <div>
            <p className={eyebrow}>COLLECTION 01 // THE FULL RANGE</p>
            <h2 className={`mt-[2px] ${h2} text-[#0a0d0b]`}>COMPLETE THE COLLECTION</h2>
          </div>
          <Link to={ROUTES.shop} className="underline">Shop all</Link>
        </div>
        <div className="mt-[24px] flex md:grid md:grid-cols-2 gap-[16px] overflow-x-auto snap-x snap-mandatory -mx-5 px-5 md:mx-0 md:px-0 [scrollbar-width:none]">
          {others.map((p) => (
            <article key={p.id} className="shrink-0 w-[78%] md:w-auto snap-start bg-white flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="relative aspect-[2/3] overflow-hidden bg-[#ebe8db]">
                <img src={p.images[0].src} alt={p.name} loading="lazy" className="absolute inset-0 size-full object-cover" />
                <StockOverlay productId={p.id} />
                <span className={`${mono9} font-bold absolute left-[8px] top-[8px] h-[16px] px-[6px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>{p.colour}</span>
              </div>
              <div className="p-[16px] flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-[8px]">
                  <h3 className="font-display font-bold text-[16px] lg:text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">{p.name}</h3>
                  <span className="font-display font-bold text-[16px] lg:text-[18px] leading-[24px] text-[#0a0d0b]">£{p.price.toFixed(2)}</span>
                </div>
                <p className="mt-[4px] font-sans text-[12px] leading-[18px] text-[#444845]">{p.description}</p>
                <div className="mt-auto pt-[12px] flex items-center justify-between gap-[8px]">
                  <span className={`${mono9} font-medium text-[#4f644f]`}>SIZES XS — XXL</span>
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.product(p.id))}
                    className={`${mono9} font-bold h-[24px] px-[8px] bg-[#f0eee1] text-[#0a0d0b] hover:bg-[#ebe8db] active:scale-95`}
                  >
                    VIEW PRODUCT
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
    ['350', 'GSM DENSITY'],
    ['80/20', 'COTTON / POLYESTER'],
    ['50', 'UNITS PER DESIGN'],
  ]
  return (
    <section className="bg-[#202321] px-5 md:px-8 py-[40px] lg:py-[48px]">
      <div className="mx-auto max-w-[1216px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[24px]">
        <div className="max-w-[640px]">
          <p className={eyebrow}>VOXNARO CORE PRINCIPLE</p>
          <h2 className={`mt-[4px] ${h2} text-[#fcfaec]`}>BORN FROM CHAOS. THE VOICE OF A NEW GENERATION.</h2>
          <p className="mt-[4px] font-sans text-[12px] leading-[18px] text-[#dcdacd]">
            Collection 01 is three tracksuits made in a limited run of 50 units each, in 350 GSM fabric of 80% cotton and 20% polyester.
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
