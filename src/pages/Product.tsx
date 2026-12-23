import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { APPAREL_SIZES, MAX_QTY_PER_LINE, resolveProductId } from '../../server/catalog'
import StockOverlay from '../components/StockOverlay'
import { useCart } from '../lib/cart'
import { isSoldOut, lowStockLabel, productStock, useInventory, variantStock } from '../lib/inventory'
import { useStoreProducts, type StoreProduct } from '../lib/products'
import { ROUTES } from '../lib/routes'
import BuyBox, { type Size } from './product/BuyBox'
import Gallery from './product/Gallery'
import { CorePrinciple, Dossier, PairedEnsemble } from './product/Sections'
import NotFound from './NotFound'

// Figma screen 1:2226 (export: Input/Main.png): breadcrumbs, gallery, buy box, dossier, paired ensemble, core principle.
// One layout for every product in the launch range (src/lib/products.ts).

const crumb = 'font-mono font-medium text-[#444845] text-[9px] tracking-[0.45px] uppercase leading-[12px] whitespace-nowrap'
const sep = 'font-mono font-medium text-[#747875] text-[9px] tracking-[0.45px] leading-[12px]'

export default function Product() {
  const { slug } = useParams()
  const products = useStoreProducts()
  const inventory = useInventory()
  const id = resolveProductId(slug ?? '')
  const product = id ? products.find((p) => p.id === id) : undefined
  // A product added in the Stockroom is known once the product list has loaded.
  if (!product && inventory.status === 'loading') return <div className="min-h-[100vh]" aria-busy="true" />
  if (!product) return <NotFound />
  return <ProductPage key={product.id} product={product} />
}

function ProductPage({ product }: { product: StoreProduct }) {
  const { add, open } = useCart()
  const inventory = useInventory()
  const [size, setSize] = useState<Size | null>(null)
  const [qty, setQty] = useState(1)
  const [wished, setWished] = useState(false)
  const [problem, setProblem] = useState<string>()
  const [added, setAdded] = useState(false)
  const [view, setView] = useState(0)

  const id = product.id
  const shownVariants = size ? [size] : product.sizes
  const stock = size ? variantStock(inventory, id, size) : null
  const low = size ? lowStockLabel(stock) : lowStockLabel(productStock(inventory, id))
  const stockNote = low && size ? `${low} IN SIZE ${size}` : low
  const addToBag = () => {
    const result = size
      ? add({ productId: id, variant: size, image: product.images[0].thumb }, qty)
      : isSoldOut(inventory, id) ? 'This product is out of stock.' : 'Choose a size to add this item.'
    setProblem(result)
    if (result) return
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
    open()
  }

  return (
    <div className="pb-[72px] lg:pb-0">
      {/* breadcrumbs */}
      <section className="bg-[#f6f4e6] px-5 md:px-8 py-[8px]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-y-[8px]">
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-[4px]">
            <Link to={ROUTES.home} className={`${crumb} hover:text-[#0a0d0b]`}>HOME</Link>
            <span className={sep}>/</span>
            <Link to={ROUTES.shop} className={`${crumb} hover:text-[#0a0d0b]`}>SHOP</Link>
            <span className={sep}>/</span>
            <Link to={ROUTES.shop} className={`${crumb} hover:text-[#0a0d0b]`}>TRACKSUITS</Link>
            <span className={sep}>/</span>
            <span aria-current="page" className="font-mono font-bold text-[#0a0d0b] text-[9px] tracking-[0.45px] uppercase leading-[12px] whitespace-nowrap">
              {product.shortName}
            </span>
          </nav>
          <div className="hidden sm:flex items-center gap-[6px]">
            <span className="bg-[#4f644f] rounded-full size-[8px]" />
            <span className={crumb}>UK DISPATCH: LIVE</span>
          </div>
        </div>
      </section>

      {/* main product stage */}
      <section className="px-5 md:px-8 pt-0 lg:pt-[40px] pb-[40px]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-[24px] lg:grid-cols-12 lg:gap-[40px]">
          <div className="lg:col-span-7">
            <Gallery product={product} active={view} onActive={setView} overlay={<StockOverlay productId={id} variants={shownVariants} />} />
          </div>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[120px]">
              <BuyBox
                product={product}
                size={size}
                onSize={(s) => {
                  setSize(s)
                  setQty(1)
                  setProblem(undefined)
                }}
                qty={qty}
                maxQty={Math.max(1, stock ?? MAX_QTY_PER_LINE)}
                soldOutSizes={APPAREL_SIZES.filter((s) => !product.sizes.includes(s) || variantStock(inventory, id, s) === 0)}
                onQty={(next) => { setQty(next); setProblem(undefined) }}
                onAdd={addToBag}
                wished={wished}
                onWish={() => setWished((w) => !w)}
                problem={problem}
                added={added}
                stockNote={stockNote}
              />
            </div>
          </div>
        </div>
      </section>

      <Dossier product={product} />
      <PairedEnsemble product={product} />
      <CorePrinciple />

      {/* Mobile sticky add-to-bag bar, above the layout's 64px bottom tab bar */}
      <div className="fixed inset-x-0 bottom-[64px] z-30 border-t border-[#e5e3d6] bg-[#fcf9ec]/95 backdrop-blur px-5 py-[8px] lg:hidden">
        <div className="flex items-center gap-[12px]">
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono font-bold text-[#0a0d0b] text-[11px] tracking-[0.66px] uppercase leading-[14px]">{product.name}</p>
            <p className="truncate font-mono font-medium text-[#444845] text-[9px] tracking-[0.72px] uppercase leading-[12px]">
              {product.colour} / {size ?? 'SELECT SIZE'} · £{(product.price * qty).toFixed(2)}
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
        {problem && <p role="alert" className="mt-1 text-sm font-medium text-[#93000a]">{problem}</p>}
      </div>
    </div>
  )
}
