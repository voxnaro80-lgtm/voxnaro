import { isSoldOut, lowStockLabel, productStock, useInventory } from '../lib/inventory'

export default function StockOverlay({ productId, variants }: { productId: string; variants?: readonly string[] }) {
  const inventory = useInventory()
  if (!isSoldOut(inventory, productId, variants)) {
    const low = lowStockLabel(productStock(inventory, productId, variants))
    if (!low) return null
    return (
      <span className="pointer-events-none absolute top-[8px] left-1/2 -translate-x-1/2 z-[1] whitespace-nowrap bg-[#a0401d] px-[8px] py-[3px] font-mono text-[10px] font-bold uppercase tracking-[0.6px] text-white">
        {low}
      </span>
    )
  }
  return (
    <span className="pointer-events-none absolute inset-0 z-[1] grid place-items-center bg-black/45 px-2">
      <span className="bg-[#0a0d0b] px-3 py-2 text-center font-mono text-xs font-bold uppercase tracking-wide text-white">
        Out of stock
      </span>
    </span>
  )
}
