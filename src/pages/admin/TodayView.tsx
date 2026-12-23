import { LOW_STOCK_THRESHOLD, formatGBP, type AdminOrder, type AdminProduct } from './stockroomData'

type Props = {
  products: AdminProduct[]
  orders: AdminOrder[]
  onOpenOrders: () => void
  onOpenLowStock: () => void
}

export default function TodayView({ products, orders, onOpenOrders, onOpenLowStock }: Props) {
  const newCount = orders.filter((o) => o.status === 'new').length
  const packedCount = orders.filter((o) => o.status === 'packed').length
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length
  const lowOrSoldOutCount = products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD).length

  const totalBought = products.reduce((sum, p) => sum + p.bought, 0)
  const totalSales = products.reduce((sum, p) => sum + p.price * p.bought, 0)

  const bestSellers = [...products].sort((a, b) => b.bought - a.bought).slice(0, 4)
  const maxBought = Math.max(1, bestSellers[0]?.bought ?? 1)

  return (
    <div>
      <h1 className="font-condensed text-[42px] sm:text-[52px] leading-none tracking-[0.01em] uppercase text-[#e6e2d6] mb-6">
        WHAT NEEDS YOU TODAY
      </h1>

      {/* 3 Action KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={onOpenOrders}
          className="group text-left bg-[#e6e2d6] text-[#141414] rounded-tl-[10px] rounded-bl-[10px] rounded-br-[10px] rounded-tr-[32px] p-6 sm:p-7 min-h-[168px] flex flex-col justify-between transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <div>
            <div className="font-condensed text-[60px] leading-none text-[#141414]">{newCount}</div>
            <p className="mt-2 text-[15px] font-semibold text-[#1e1e1c]">
              {newCount === 1 ? 'new order to pack' : 'new orders to pack'}
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#3a3833] group-hover:text-[#141414]">
            OPEN ORDERS <span aria-hidden="true">→</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenOrders}
          className="group text-left bg-[#252524] text-[#e6e2d6] rounded-tl-[10px] rounded-bl-[10px] rounded-br-[10px] rounded-tr-[32px] p-6 sm:p-7 min-h-[168px] flex flex-col justify-between transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <div>
            <div className="font-condensed text-[60px] leading-none text-[#9f9c92]">{packedCount}</div>
            <p className="mt-2 text-[15px] font-semibold text-[#e6e2d6]">packed, ready to ship</p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9f9c92] group-hover:text-[#e6e2d6]">
            OPEN ORDERS <span aria-hidden="true">→</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenLowStock}
          className="group text-left bg-[#b92632] text-white rounded-tl-[10px] rounded-bl-[10px] rounded-br-[10px] rounded-tr-[32px] p-6 sm:p-7 min-h-[168px] flex flex-col justify-between transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <div>
            <div className="font-condensed text-[60px] leading-none text-white">{lowOrSoldOutCount}</div>
            <p className="mt-2 text-[15px] font-semibold text-white">
              {lowOrSoldOutCount === 1 ? 'product low or sold out' : 'products low or sold out'}
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-white/85 group-hover:text-white">
            RESTOCK <span aria-hidden="true">→</span>
          </span>
        </button>
      </div>

      {/* Summary Stats Row */}
      <div className="my-8 border-t border-b border-dashed border-[#3a3a37] py-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <p className="text-[13px] font-medium text-[#9f9c92]">Total sales</p>
          <p className="mt-1 font-condensed text-[42px] leading-none text-[#e6e2d6]">{formatGBP(totalSales)}</p>
        </div>
        <div>
          <p className="text-[13px] font-medium text-[#9f9c92]">Items bought</p>
          <p className="mt-1 font-condensed text-[42px] leading-none text-[#e6e2d6]">{totalBought.toLocaleString('en-GB')}</p>
        </div>
        <div>
          <p className="text-[13px] font-medium text-[#9f9c92]">Delivered orders</p>
          <p className="mt-1 font-condensed text-[42px] leading-none text-[#e6e2d6]">{deliveredCount}</p>
        </div>
      </div>

      {/* Best Sellers */}
      <section aria-labelledby="best-sellers-heading">
        <h2
          id="best-sellers-heading"
          className="font-condensed text-[28px] leading-none uppercase tracking-[0.02em] text-[#e6e2d6] mb-5"
        >
          BEST SELLERS
        </h2>

        {bestSellers.length === 0 ? (
          <div className="rounded-[10px] border border-dashed border-[#3a3a37] p-8 text-center text-sm text-[#9f9c92]">
            No products yet. Add your first piece from the + ADD tab.
          </div>
        ) : (
          <div className="space-y-4">
            {bestSellers.map((product, index) => {
              const widthPct = Math.max(4, Math.round((product.bought / maxBought) * 100))
              return (
                <div key={product.id} className="flex items-center gap-4">
                  <span className="font-condensed text-[34px] leading-none text-[#dc5863] w-7 shrink-0 text-center">
                    {index + 1}
                  </span>
                  <div className="size-12 sm:size-13 rounded-[6px] overflow-hidden bg-white shrink-0 border border-[#2c2c2a]">
                    {product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="size-full object-cover object-top"
                      />
                    ) : (
                      <div className="size-full flex items-center justify-center bg-[#c9c5b8] text-[9px] font-mono uppercase text-[#4a4842]">
                        No img
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-3 mb-2">
                      <span className="text-[14px] font-medium text-[#e6e2d6] truncate">{product.name}</span>
                      <span className="text-[13px] font-semibold text-[#e6e2d6] whitespace-nowrap">
                        {product.bought} bought
                      </span>
                    </div>
                    <div className="h-[10px] w-full bg-[#242423] overflow-hidden rounded-[2px]">
                      <div
                        className="h-full bg-[#e6e2d6] transition-all duration-500 ease-out"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
