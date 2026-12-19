import { initializeApp } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { logger } from 'firebase-functions'
import { HttpsError, onCall, onRequest } from 'firebase-functions/https'
import { defineSecret, defineString } from 'firebase-functions/params'
import Stripe from 'stripe'
import {
  CheckoutInputError,
  checkOrigin,
  createCheckoutSession as createSession,
  getOrderSummary as summarize,
  handleWebhook,
  type OrderStore,
} from './stripe-checkout.js'

initializeApp()

const STRIPE_SECRET_KEY = defineSecret('STRIPE_SECRET_KEY')
const STRIPE_WEBHOOK_SECRET = defineSecret('STRIPE_WEBHOOK_SECRET')
// Extra site origins allowed to start a checkout (e.g. a custom domain), comma separated.
const EXTRA_ORIGINS = defineString('SITE_ORIGINS', { default: '' })

const BUILT_IN_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'https://voxnara-ecac7.web.app',
  'https://voxnara-ecac7.firebaseapp.com',
]

const allowedOrigins = () => [
  ...BUILT_IN_ORIGINS,
  ...EXTRA_ORIGINS.value().split(',').map((s) => s.trim()).filter(Boolean),
]

let stripeClient: Stripe | null = null
const stripe = () => (stripeClient ??= new Stripe(STRIPE_SECRET_KEY.value(), { maxNetworkRetries: 2, timeout: 20_000 }))

const firestoreStore: OrderStore = {
  async save(order) {
    const ref = getFirestore().collection('orders').doc(order.sessionId)
    await ref.set({ ...order, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
  },
}

const asHttpsError = (e: unknown, what: string): HttpsError => {
  if (e instanceof HttpsError) return e
  if (e instanceof CheckoutInputError) return new HttpsError('invalid-argument', e.message)
  if (e instanceof Stripe.errors.StripeError) {
    logger.error(`${what}: Stripe error`, { type: e.type, code: e.code, message: e.message, requestId: e.requestId })
    return new HttpsError('unavailable', 'The payment service could not be reached. Please try again in a moment.')
  }
  logger.error(`${what}: unexpected error`, e)
  return new HttpsError('internal', 'Something went wrong. Please try again.')
}

/** Browser → creates a Stripe Checkout Session and returns the hosted payment page URL. */
export const createCheckoutSession = onCall(
  { secrets: [STRIPE_SECRET_KEY], maxInstances: 20, timeoutSeconds: 30 },
  async (request) => {
    const origin = checkOrigin(request.rawRequest.headers.origin, allowedOrigins())
    if (!origin) {
      logger.warn('Checkout refused for origin', { origin: request.rawRequest.headers.origin })
      throw new HttpsError('permission-denied', 'Checkout is not available from this site address.')
    }
    try {
      const token = request.auth?.token
      const result = await createSession(stripe(), request.data, {
        origin,
        uid: request.auth?.uid,
        email: token?.email && token.email_verified !== false ? token.email : undefined,
      })
      logger.info('Checkout session created', { sessionId: result.sessionId, total: result.expectedTotal })
      return { url: result.url }
    } catch (e) {
      throw asHttpsError(e, 'createCheckoutSession')
    }
  },
)

/** Confirmation page → order summary for a session id. */
export const getCheckoutSession = onCall(
  { secrets: [STRIPE_SECRET_KEY], maxInstances: 20, timeoutSeconds: 30 },
  async (request) => {
    try {
      return await summarize(stripe(), (request.data as { sessionId?: unknown } | null)?.sessionId)
    } catch (e) {
      if (e instanceof Stripe.errors.StripeInvalidRequestError) throw new HttpsError('not-found', 'Order not found.')
      throw asHttpsError(e, 'getCheckoutSession')
    }
  },
)

/** Stripe → records paid orders in Firestore (collection "orders", one document per Checkout Session). */
export const stripeWebhook = onRequest(
  { secrets: [STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET], maxInstances: 20, timeoutSeconds: 60 },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed')
      return
    }
    try {
      const sig = req.headers['stripe-signature']
      const result = await handleWebhook(
        stripe(),
        STRIPE_WEBHOOK_SECRET.value(),
        req.rawBody,
        Array.isArray(sig) ? sig[0] : sig,
        firestoreStore,
      )
      if (result.status === 200) logger.info(result.message)
      else logger.warn('Webhook rejected', { reason: result.message })
      res.status(result.status).send(result.message)
    } catch (e) {
      // 500 makes Stripe retry the delivery, so a paid order is never silently lost.
      logger.error('Webhook processing failed', e)
      res.status(500).send('Webhook processing failed')
    }
  },
)
