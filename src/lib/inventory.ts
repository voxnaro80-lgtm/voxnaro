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
