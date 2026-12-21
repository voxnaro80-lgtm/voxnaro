import { useEffect } from 'react'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { useInventory } from '../lib/inventory'
import { heldBagChanged, releaseHeldStock } from '../lib/checkout'

/** When the bag changes after going to the payment page, the held pieces go straight back on sale. */
export default function CheckoutHoldWatcher() {
  const { user } = useAuth()
  const { items } = useCart()
  const { refresh } = useInventory()
  const uid = user?.uid
  useEffect(() => {
    if (!uid || !heldBagChanged(uid, items)) return
    void releaseHeldStock(uid).then(refresh)
  }, [uid, items, refresh])
  return null
}
