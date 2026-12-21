import { createContext, useContext } from 'react'
import { inventoryId, productVariants, resolveProductId } from '../../server/catalog'

type Stock = Record<string, number>
export type InventoryState = { status: 'loading' | 'unavailable' } | { status: 'ready'; stock: Stock }
type Inventory = InventoryState & { refresh: () => Promise<void> }
export const InventoryContext = createContext<Inventory | null>(null)

export function useInventory() {
  const inventory = useContext(InventoryContext)
  if (!inventory) throw new Error('InventoryProvider is required')
  return inventory
}

export function variantStock(inventory: InventoryState, productId: string, variant: string): number | null {
  return inventory.status === 'ready' ? inventory.stock[inventoryId(productId, variant)] ?? 0 : null
}

export function isSoldOut(inventory: InventoryState, productId: string, variants?: readonly string[]): boolean {
  const id = resolveProductId(productId)
  if (!id || inventory.status !== 'ready') return false
  return (variants ?? productVariants(id)).every((variant) => variantStock(inventory, id, variant) === 0)
}

/** At or below this many pieces the site tells shoppers stock is running out. */
export const LOW_STOCK = 5

/** Units left across the given sizes (null until stock has loaded). */
export function productStock(inventory: InventoryState, productId: string, variants?: readonly string[]): number | null {
  const id = resolveProductId(productId)
  if (!id || inventory.status !== 'ready') return null
  return (variants ?? productVariants(id)).reduce((n, variant) => n + (variantStock(inventory, id, variant) ?? 0), 0)
}

/** "LAST 4 PIECES" when 1–5 are left, otherwise null. */
export function lowStockLabel(units: number | null): string | null {
  if (units === null || units < 1 || units > LOW_STOCK) return null
  return units === 1 ? 'LAST PIECE' : `LAST ${units} PIECES`
}
