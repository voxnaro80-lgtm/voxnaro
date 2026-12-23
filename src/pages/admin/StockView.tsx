import { useMemo, useState } from 'react'
import { ADMIN_SIZES, LOW_STOCK_THRESHOLD, type AdminProduct, type AdminSize } from './stockroomData'

type Props = {
  products: AdminProduct[]
  lowStockOnly: boolean
  onToggleLowStock: () => void
  /** Changes one size's stock by delta (saved to the database). */
  onChangeStock: (id: string, size: AdminSize, delta: number) => void
  onUpdatePrice: (id: string, nextPrice: number) => void
  onRemoveProduct: (id: string) => void
}

function StockCard({
  product,
  onChangeStock,
  onUpdatePrice,
  onRemoveProduct,
}: {
  product: AdminProduct
  onChangeStock: Props['onChangeStock']
  onUpdatePrice: Props['onUpdatePrice']
  onRemoveProduct: Props['onRemoveProduct']
}) {
  const [priceDraft, setPriceDraft] = useState(String(product.price))
  const [editingSize, setEditingSize] = useState<AdminSize | null>(null)

  const status =
    product.stock <= 0
      ? { label: 'Sold out', cls: 'bg-[#b92632] text-white border border-[#b92632]' }
      : product.stock <= LOW_STOCK_THRESHOLD
        ? { label: 'Running low', cls: 'bg-[#141414] text-white border border-[#141414]' }
        : { label: 'In stock', cls: 'bg-[#dcd8cb] text-[#141414] border border-[#141414]/25' }

  const activeSizes = product.sizes.length > 0 ? product.sizes : [...ADMIN_SIZES]

  // Saved when the field is left or Enter is pressed, not on every keystroke.
  const commitPrice = () => {
    const num = Number(priceDraft)
    if (priceDraft.trim() !== '' && Number.isFinite(num) && num >= 0.5 && num <= 10_000) {
      onUpdatePrice(product.id, Math.round(num * 100) / 100)
    } else {
      setPriceDraft(String(product.price))
    }
  }

  const sizeQty = (size: AdminSize) => Math.max(0, product.sizeStock?.[size] ?? 0)

  const adjustSizeStock = (size: AdminSize, delta: number) => {
    if (delta < 0 && sizeQty(size) <= 0) return
    onChangeStock(product.id, size, delta)
  }

  // The big + adds to the size with the fewest pieces; − takes from the size with the most.
  const adjustTotalBy = (delta: number) => {
    const counts = new Map(activeSizes.map((s) => [s, sizeQty(s)]))
    const changes = new Map<AdminSize, number>()
    for (let i = 0; i < Math.abs(delta); i += 1) {
      const pick = activeSizes.reduce((best, s) => {
        const c = counts.get(s)!
        const b = counts.get(best)!
        return delta > 0 ? (c < b ? s : best) : (c >= b ? s : best)
      }, activeSizes[0])
      if (delta < 0 && counts.get(pick)! <= 0) break
      counts.set(pick, counts.get(pick)! + Math.sign(delta))
      changes.set(pick, (changes.get(pick) ?? 0) + Math.sign(delta))
    }
    for (const [size, change] of changes) onChangeStock(product.id, size, change)
  }

  return (
    <article className="bg-[#e6e2d6] text-[#141414] rounded-t-[34px] rounded-b-[14px] px-3 pt-3 pb-5 flex flex-col shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
      {/* Hang-tag punch hole */}
      <div className="size-3.5 rounded-full bg-[#141414] mx-auto mb-3 shrink-0" aria-hidden="true" />

      {/* Product photo frame */}
      <div className="bg-white rounded-[8px] overflow-hidden aspect-[4/4.35] border border-[#d6d2c4]">
        {product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="size-full object-cover object-top"
            loading="lazy"
          />
        ) : (
          <div className="size-full flex items-center justify-center bg-[#f4f1e8] text-xs font-mono uppercase text-[#6e6b62]">
            No photo
          </div>
        )}
      </div>

      {/* Product meta */}
      <div className="px-1.5 pt-3 flex-1 flex flex-col">
        <h2 className="text-[13.5px] font-bold text-[#141414] leading-snug truncate" title={product.name}>
          {product.name}
        </h2>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-bold leading-4 ${status.cls}`}>
            {status.label}
          </span>
          <span className="text-[12px] font-medium text-[#4a4740] whitespace-nowrap">
            {product.bought} bought
          </span>
        </div>

        <div className="my-3 border-t border-dashed border-[#141414]/40" />

        {/* Big stock adjuster */}
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            aria-label={`Decrease stock for ${product.name}`}
            onClick={() => adjustTotalBy(-1)}
            disabled={product.stock <= 0}
            className="size-9 rounded-full border border-[#141414]/60 flex items-center justify-center text-[18px] leading-none hover:bg-[#141414] hover:text-[#e6e2d6] disabled:opacity-35 transition-colors"
          >
            −
          </button>
          <div className="text-center leading-tight">
            <div className="font-condensed text-[42px] leading-none text-[#141414]">{product.stock}</div>
            <div className="text-[11px] font-medium text-[#4a4740] mt-0.5">in stock</div>
          </div>
          <button
            type="button"
            aria-label={`Increase stock for ${product.name}`}
            onClick={() => adjustTotalBy(1)}
            className="size-9 rounded-full border border-[#141414]/60 flex items-center justify-center text-[18px] leading-none hover:bg-[#141414] hover:text-[#e6e2d6] transition-colors"
          >
            +
          </button>
        </div>

        {/* Always-visible size stock chart: out-of-stock sizes highlighted red */}
        <div className="mt-3" aria-label={`Size stock for ${product.name}`}>
          <div className="grid grid-cols-3 gap-1.5">
            {activeSizes.map((size) => {
              const qty = sizeQty(size)
              const outOfStock = qty <= 0
              const selected = editingSize === size
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setEditingSize((cur) => (cur === size ? null : size))}
                  title={outOfStock ? `${size}: Out of stock (click to restock)` : `${size}: ${qty} in stock (click to adjust)`}
                  className={`rounded-[5px] px-1.5 py-1 flex items-center justify-between text-[10.5px] font-mono font-bold transition-all ${
                    outOfStock
                      ? 'bg-[#b92632] text-white border border-[#b92632] hover:bg-[#9c1f2a]'
                      : 'bg-[#f4f1e8] text-[#141414] border border-[#141414]/25 hover:border-[#141414]'
                  } ${selected ? 'ring-2 ring-[#141414] ring-offset-1 ring-offset-[#e6e2d6]' : ''}`}
                >
                  <span>{size}</span>
                  <span className={outOfStock ? 'text-white/95' : 'text-[#4a4740]'}>{qty}</span>
                </button>
              )
            })}
          </div>

          {editingSize && (
            <div className="mt-2 rounded-[6px] bg-[#141414] text-[#e6e2d6] px-2.5 py-1.5 flex items-center justify-between text-[11px]">
              <span className="font-mono font-bold">SIZE {editingSize}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Decrease ${product.name} size ${editingSize}`}
                  onClick={() => adjustSizeStock(editingSize, -1)}
                  disabled={sizeQty(editingSize) <= 0}
                  className="size-6 rounded-full border border-[#e6e2d6]/45 flex items-center justify-center leading-none hover:bg-[#e6e2d6] hover:text-[#141414] disabled:opacity-35"
                >
                  −
                </button>
                <span className="font-mono font-bold w-6 text-center">{sizeQty(editingSize)}</span>
                <button
                  type="button"
                  aria-label={`Increase ${product.name} size ${editingSize}`}
                  onClick={() => adjustSizeStock(editingSize, 1)}
                  className="size-6 rounded-full border border-[#e6e2d6]/45 flex items-center justify-center leading-none hover:bg-[#e6e2d6] hover:text-[#141414]"
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => adjustTotalBy(10)}
          className="mt-3 w-full bg-[#141414] hover:bg-[#2a2a28] text-[#e6e2d6] text-[12.5px] font-bold py-2.5 rounded-[6px] transition-colors"
        >
          Add 10 more
        </button>

        {/* Inline price input */}
        <div className="mt-3 flex items-center gap-2.5">
          <label htmlFor={`price-${product.id}`} className="text-[12px] leading-tight text-[#3a3833] shrink-0">
            Price<br />£
          </label>
          <input
            id={`price-${product.id}`}
            type="number"
            min={0.5}
            step="0.01"
            value={priceDraft}
            onChange={(e) => setPriceDraft(e.target.value)}
            onBlur={commitPrice}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
            className="w-full bg-white border border-[#141414]/20 rounded-[6px] px-3 py-2 text-[14px] font-medium text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#b92632]"
          />
        </div>

        <button
          type="button"
          onClick={() => onRemoveProduct(product.id)}
          className="mt-4 mx-auto text-[12px] font-medium text-[#3a3833] hover:text-[#b92632] underline underline-offset-2 transition-colors"
        >
          Remove product
        </button>
      </div>
    </article>
  )
}

export default function StockView({
  products,
  lowStockOnly,
  onToggleLowStock,
  onChangeStock,
  onUpdatePrice,
  onRemoveProduct,
}: Props) {
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      if (lowStockOnly && p.stock > LOW_STOCK_THRESHOLD) return false
      if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false
      return true
    })
  }, [products, query, lowStockOnly])

  return (
    <div>
      <h1 className="font-condensed text-[42px] sm:text-[52px] leading-none tracking-[0.01em] uppercase text-[#e6e2d6] mb-5">
        STOCK RAIL
      </h1>

      {/* Search + Low stock filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-7">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by product name"
          aria-label="Search by product name"
          className="flex-1 bg-[#1b1b1a] border border-[#3a3a37] rounded-[6px] px-4 py-2.5 text-[14px] text-[#e6e2d6] placeholder-[#7c7970] focus:outline-none focus:border-[#e6e2d6]"
        />
        <button
          type="button"
          onClick={onToggleLowStock}
          aria-pressed={lowStockOnly}
          className={`shrink-0 px-5 py-2.5 rounded-[6px] text-[13px] font-bold border transition-colors ${
            lowStockOnly
              ? 'bg-[#b92632] border-[#b92632] text-white'
              : 'bg-transparent border-[#e6e2d6]/70 text-[#e6e2d6] hover:bg-[#e6e2d6]/10'
          }`}
        >
          Running low only
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-[#3a3a37] py-14 px-6 text-center">
          <p className="font-condensed text-[26px] uppercase text-[#e6e2d6]">Nothing matches</p>
          <p className="mt-1 text-sm text-[#9f9c92]">
            {lowStockOnly ? 'Every visible product has healthy stock levels.' : 'Try clearing your search or add a new product.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
          {visible.map((product) => (
            <StockCard
              // A new saved price (after a save or refresh) resets the card's price field.
              key={`${product.id}:${product.price}`}
              product={product}
              onChangeStock={onChangeStock}
              onUpdatePrice={onUpdatePrice}
              onRemoveProduct={onRemoveProduct}
            />
          ))}
        </div>
      )}
    </div>
  )
}
