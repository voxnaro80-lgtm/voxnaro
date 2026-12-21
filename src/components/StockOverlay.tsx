import { isSoldOut, useInventory } from '../lib/inventory'

export default function StockOverlay({ productId, variants }: { productId: string; variants?: readonly string[] }) {
  const inventory = useInventory()
  if (!isSoldOut(inventory, productId, variants)) return null
  return (
    <span className="pointer-events-none absolute inset-0 z-[1] grid place-items-center bg-black/45 px-2">
      <span className="bg-[#0a0d0b] px-3 py-2 text-center font-mono text-xs font-bold uppercase tracking-wide text-white">
        Out of stock
      </span>
    </span>
  )
}
