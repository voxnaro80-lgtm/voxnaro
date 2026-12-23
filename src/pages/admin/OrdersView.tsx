import { formatGBP, type AdminOrder, type FulfillmentStatus } from './stockroomData'

type ColumnDef = {
  key: FulfillmentStatus
  label: string
  nextStatus?: FulfillmentStatus
  actionLabel?: string
}

const COLUMNS: readonly ColumnDef[] = [
  { key: 'new', label: 'NEW', nextStatus: 'packed', actionLabel: 'Packed it' },
  { key: 'packed', label: 'PACKED', nextStatus: 'shipped', actionLabel: 'Sent it' },
  { key: 'shipped', label: 'SHIPPED', nextStatus: 'delivered', actionLabel: 'It arrived' },
  { key: 'delivered', label: 'DELIVERED' },
]

type Props = {
  orders: AdminOrder[]
  onAdvance: (orderId: string, nextStatus: FulfillmentStatus) => void
}

export default function OrdersView({ orders, onAdvance }: Props) {
  return (
    <div>
      <h1 className="font-condensed text-[42px] sm:text-[52px] leading-none tracking-[0.01em] uppercase text-[#e6e2d6]">
        ORDERS
      </h1>
      <p className="mt-2 text-[14px] text-[#9f9c92] mb-6">
        Press the button on a ticket to move it to the next column.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col) => {
          const items = orders.filter((o) => o.status === col.key)
          return (
            <section
              key={col.key}
              aria-label={`${col.label} orders`}
              className="bg-[#1b1b1a] border border-[#2a2a28] rounded-[12px] p-3.5"
            >
              <div className="flex items-baseline justify-between px-1 mb-3">
                <h2 className="font-condensed text-[24px] leading-none uppercase tracking-[0.02em] text-[#e6e2d6]">
                  {col.label}
                </h2>
                <span className="font-condensed text-[24px] leading-none text-[#dc5863]">{items.length}</span>
              </div>

              {items.length === 0 ? (
                <div className="rounded-[8px] border border-dashed border-[#343432] py-8 px-3 text-center text-[12px] text-[#7c7970]">
                  All clear here
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((order) => (
                    <article
                      key={order.id}
                      className="bg-[#e6e2d6] text-[#141414] rounded-[8px] p-3.5 shadow-[0_2px_0_rgba(0,0,0,0.35)]"
                    >
                      <div className="flex items-center justify-between text-[12px] font-medium text-[#524f47]">
                        <span>{order.orderNumber}</span>
                        <span className="truncate max-w-[140px]">{order.customer}</span>
                      </div>
                      <h3 className="mt-1.5 text-[14px] font-bold text-[#141414] leading-snug">
                        {order.productName}
                      </h3>

                      <div className="my-2.5 border-t border-dashed border-[#141414]/45" />

                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-medium text-[#3a3833]">Size {order.size}</span>
                        <span className="font-bold text-[#141414]">{formatGBP(order.price)}</span>
                      </div>

                      {col.nextStatus && col.actionLabel && (
                        <button
                          type="button"
                          onClick={() => onAdvance(order.id, col.nextStatus!)}
                          className="mt-3 w-full bg-[#b92632] hover:bg-[#9f1f2a] active:scale-[0.99] text-white font-bold text-[13px] py-2.5 rounded-[6px] transition-colors"
                        >
                          {col.actionLabel}
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
