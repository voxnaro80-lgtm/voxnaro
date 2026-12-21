import { productVariants } from '../../server/catalog'
import type { CartItem } from '../lib/cart'
import { useInventory, variantStock } from '../lib/inventory'

export default function BagStockNote({ item }: { item: CartItem }) {
  const inventory = useInventory()
  const stock = variantStock(inventory, item.productId, item.variant)
  if (!productVariants(item.productId).includes(item.variant) || stock === null || stock >= item.qty) return null
  return (
    <p className="text-xs font-medium text-[#93000a]">
      {stock === 0 ? 'Out of stock for a new checkout.' : 'Less stock available than the quantity in your bag.'}
    </p>
  )
}
