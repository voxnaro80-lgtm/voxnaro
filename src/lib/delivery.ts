import { SHIPPING, type ShippingId } from '../../server/catalog'

// Delivery prices and times for display, read from the same table the payment server charges from.
export const deliveryPrice = (id: ShippingId) => `£${(SHIPPING[id].amount / 100).toFixed(2)}`
export const deliveryDays = (id: ShippingId) => `${SHIPPING[id].days[0]}–${SHIPPING[id].days[1]} days`
