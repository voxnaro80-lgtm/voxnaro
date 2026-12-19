import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { ROUTES } from '../lib/routes'
import BuyBox, { COLORWAYS, PRICE, type Colorway, type Size } from './product/BuyBox'
import Gallery from './product/Gallery'
import { CorePrinciple, Dossier, PairedEnsemble } from './product/Sections'

const THUMB = '/assets/product/thumb1.jpg'

// Figma screen 1:2226 (export: Input/Main.png): breadcrumbs, gallery, buy box, dossier, paired ensemble, core principle.

const crumb = 'font-mono font-medium text-[#444845] text-[9px] tracking-[0.45px] uppercase leading-[12px] whitespace-nowrap'
const sep = 'font-mono font-medium text-[#747875] text-[9px] tracking-[0.45px] leading-[12px]'

export default function Product() {
  const { add, open } = useCart()
  const [color, setColor] = useState<Colorway>(COLORWAYS[0])
  const [size, setSize] = useState<Size | null>('L')
  const [qty, setQty] = useState(1)
  const [wished, setWished] = useState(false)
  const [sizeError, setSizeError] = useState(false)
  const [added, setAdded] = useState(false)
  const [view, setView] = useState(0)

  const addToBag = () => {
    if (!size) {
      setSizeError(true)
      return
    }
    add(
      {
        id: `c03-kinetic-hoodie-${color.id}-${size}`,
        name: 'C-03 Kinetic Hoodie',
        variant: `${color.name} / ${size}`,
        price: PRICE,
        image: THUMB,
      },
      qty,
    )
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
    open()
  }

  return (
    <div className="pb-[72px] lg:pb-0">
      {/* 1:2229 — breadcrumbs & metadata */}
      <section className="bg-[#f6f4e6] px-5 md:px-8 py-[8px]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-y-[8px]">
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-[4px]">
            <Link to={ROUTES.home} className={`${crumb} hover:text-[#0a0d0b]`}>HOME</Link>
            <span className={sep}>/</span>
            <Link to={ROUTES.shop} className={`${crumb} hover:text-[#0a0d0b]`}>SHOP</Link>
            <span className={sep}>/</span>
            <Link to={ROUTES.shop} className={`${crumb} hover:text-[#0a0d0b]`}>HOODIES &amp; SWEATS</Link>
            <span className={sep}>/</span>
            <span aria-current="page" className="font-mono font-bold text-[#0a0d0b] text-[9px] tracking-[0.45px] uppercase leading-[12px] whitespace-nowrap">
              C-03 KINETIC HOODIE
            </span>
          </nav>
          <div className="hidden sm:flex items-center gap-[16px]">
            <div className="flex items-center gap-[6px]">
              <span className="bg-[#4f644f] rounded-full size-[8px]" />
              <span className={crumb}>VAULT DISPATCH: LIVE</span>
            </div>
            <span className={sep}>|</span>
            <span className={crumb}>LAT: 45.5152° N, 122.6784° W</span>
          </div>
        </div>
      </section>

      {/* 1:2254 — main product stagecraft */}
      <section className="px-5 md:px-8 pt-0 lg:pt-[40px] pb-[40px]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-[24px] lg:grid-cols-12 lg:gap-[40px]">
          <div className="lg:col-span-7">
            <Gallery active={view} onActive={setView} />
          </div>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[120px]">
              <BuyBox
                color={color}
                onColor={setColor}
                size={size}
                onSize={(s) => {
                  setSize(s)
                  setSizeError(false)
                }}
                qty={qty}
                onQty={setQty}
                onAdd={addToBag}
                wished={wished}
                onWish={() => setWished((w) => !w)}
                sizeError={sizeError}
                added={added}
              />
            </div>
          </div>
        </div>
      </section>

      <Dossier />
      <PairedEnsemble hoodieImage={THUMB} />
      <CorePrinciple />

      {/* Mobile sticky add-to-bag bar, above the layout's 64px bottom tab bar */}
      <div className="fixed inset-x-0 bottom-[64px] z-30 border-t border-[#e5e3d6] bg-[#fcf9ec]/95 backdrop-blur px-5 py-[8px] lg:hidden">
        <div className="flex items-center gap-[12px]">
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono font-bold text-[#0a0d0b] text-[11px] tracking-[0.66px] uppercase leading-[14px]">C-03 KINETIC HOODIE</p>
            <p className="truncate font-mono font-medium text-[#444845] text-[9px] tracking-[0.72px] uppercase leading-[12px]">
              {color.name} / {size ?? 'SELECT SIZE'} · ${(PRICE * qty).toFixed(2)}
            </p>
          </div>
          <button
            type="button"
            onClick={addToBag}
            className="flex h-[44px] shrink-0 items-center justify-center bg-[#0a0d0b] px-[16px] font-mono font-bold text-[12px] tracking-[0.6px] uppercase text-white"
          >
            {added ? 'ADDED' : 'ADD TO BAG'}
          </button>
        </div>
      </div>
    </div>
  )
}
