import { FirebaseError } from 'firebase/app'
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions'
import type { ShippingId } from '../../functions/src/catalog'
import type { CartItem } from './cart'
import { app } from './firebase'

const functions = getFunctions(app, 'us-central1')
if (import.meta.env.VITE_USE_FUNCTIONS_EMULATOR === 'true') {
  connectFunctionsEmulator(functions, '127.0.0.1', 5001)
}

const createSession = httpsCallable<
  { items: { productId: string; variant: string; qty: number; image: string }[]; shipping: ShippingId; notes: string },
  { url: string }
>(functions, 'createCheckoutSession')

export type OrderSummary = {
  reference: string
  status: 'open' | 'complete' | 'expired' | null
  paymentStatus: 'paid' | 'unpaid' | 'no_payment_required'
  email: string | null
  currency: string | null
  amountSubtotal: number | null
  amountDiscount: number
  amountShipping: number
  amountTotal: number | null
  shippingMethod: string | null
  items: { name: string; qty: number; amount: number }[]
}

const getSession = httpsCallable<{ sessionId: string }, OrderSummary>(functions, 'getCheckoutSession')

const friendly = (e: unknown) => {
  if (e instanceof FirebaseError) {
    // invalid-argument / permission-denied / unavailable carry a message written for customers.
    if (['functions/invalid-argument', 'functions/permission-denied', 'functions/unavailable', 'functions/not-found'].includes(e.code)) {
      return e.message
    }
  }
  return 'Checkout is temporarily unavailable. Please try again in a moment.'
}

/** Creates a Stripe Checkout Session for the bag and sends the browser to Stripe's payment page. */
export async function startCheckout(items: CartItem[], shipping: ShippingId, notes: string): Promise<void> {
  try {
    const res = await createSession({
      items: items.map((i) => ({ productId: i.productId, variant: i.variant, qty: i.qty, image: i.image })),
      shipping,
      notes,
    })
    window.location.assign(res.data.url)
  } catch (e) {
    console.error('[checkout]', e)
    throw new Error(friendly(e))
  }
}

export async function fetchOrder(sessionId: string): Promise<OrderSummary> {
  try {
    return (await getSession({ sessionId })).data
  } catch (e) {
    throw new Error(friendly(e))
  }
}
