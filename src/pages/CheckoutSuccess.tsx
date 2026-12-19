import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { fetchOrder, type OrderSummary } from '../lib/checkout'
import { ROUTES } from '../lib/routes'

// Step 04 — confirmation. Stripe sends the customer here after payment with ?session_id=cs_...
const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
const mono11 = 'font-mono text-[11px] leading-[14px] tracking-[0.66px] uppercase'

const fmt = (cents: number | null | undefined, currency: string | null) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: (currency ?? 'usd').toUpperCase() }).format((cents ?? 0) / 100)

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; order: OrderSummary }

export default function CheckoutSuccess() {
  const [params] = useSearchParams()
  const sessionId = params.get('session_id') ?? ''
  const { clear } = useCart()
  const [state, setState] = useState<State>(() =>
    sessionId ? { kind: 'loading' } : { kind: 'error', message: 'No order reference was found in this link.' },
  )
  const cleared = useRef(false)

  useEffect(() => {
    if (!sessionId) return
    let cancelled = false
    fetchOrder(sessionId)
      .then((order) => {
        if (cancelled) return
        setState({ kind: 'done', order })
        // The order exists at Stripe: empty the bag (async methods may still be settling).
        if (order.status === 'complete' && !cleared.current) {
          cleared.current = true
          clear()
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ kind: 'error', message: e instanceof Error ? e.message : 'Could not load your order.' })
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId])

  return (
    <div className="bg-[#fcfaec] px-[16px] lg:px-[32px] py-[48px] lg:py-[72px]">
      <div className="max-w-[720px] mx-auto flex flex-col gap-[24px]">
        <p className={`${mono9} font-bold text-[#444845]`}>04 CONFIRMATION</p>

        {state.kind === 'loading' && (
          <div role="status" className={`${mono11} bg-[#f6f4e6] p-[24px] text-[#0a0d0b]`}>
            CONFIRMING YOUR PAYMENT WITH STRIPE…
          </div>
        )}

        {state.kind === 'error' && (
          <div role="alert" className="bg-[#f6f4e6] p-[24px] flex flex-col gap-[12px]">
            <h1 className="font-display font-bold text-[24px] leading-[30px] tracking-[-0.025em] text-[#0a0d0b] uppercase">
              WE COULDN'T LOAD THIS ORDER
            </h1>
            <p className="font-sans text-[14px] leading-[21px] text-[#444845]">
              {state.message} If you completed a payment, it is safe: Stripe has emailed your receipt and we have your order.
              Contact us with the email you used if anything looks wrong.
            </p>
            <Link to={ROUTES.shop} className={`${mono9} font-bold self-start h-[36px] px-[16px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>
              BACK TO THE ARCHIVE
            </Link>
          </div>
        )}

        {state.kind === 'done' && <Summary order={state.order} />}
      </div>
    </div>
  )
}

function Summary({ order }: { order: OrderSummary }) {
  const paid = order.paymentStatus === 'paid' || order.paymentStatus === 'no_payment_required'
  const processing = order.status === 'complete' && !paid
  const title = paid ? 'ORDER CONFIRMED' : processing ? 'PAYMENT PROCESSING' : 'PAYMENT NOT COMPLETED'
  const body = paid
    ? `Thank you. Your payment was received${order.email ? ` and a receipt is on its way to ${order.email}` : ''}. We'll be in touch when your order ships.`
    : processing
      ? 'Your order is placed and your payment is still being confirmed by your bank. You will get an email as soon as it clears.'
      : 'This checkout was not paid. Nothing has been charged. Your bag is still saved.'

  return (
    <div className="bg-white shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1)] p-[24px] flex flex-col gap-[20px]">
      <div className="flex flex-col gap-[6px]">
        <span className={`${mono9} font-bold self-start h-[18px] px-[6px] flex items-center ${paid ? 'bg-[#d2e9ce] text-[#0d1f0f]' : 'bg-[#ebe8db] text-[#0a0d0b]'}`}>
          REF #{order.reference}
        </span>
        <h1 className="font-display font-bold text-[28px] leading-[34px] tracking-[-0.025em] text-[#0a0d0b] uppercase">{title}</h1>
        <p className="font-sans text-[14px] leading-[21px] text-[#444845]">{body}</p>
      </div>

      {order.items.length > 0 && (
        <ul className="border-t border-[#ebe8db]">
          {order.items.map((i, n) => (
            <li key={n} className="flex justify-between gap-[12px] py-[10px] border-b border-[#ebe8db]">
              <span className={`${mono11} text-[#0a0d0b]`}>
                {i.name} <span className="text-[#747875]">× {i.qty}</span>
              </span>
              <span className={`${mono11} font-bold text-[#0a0d0b]`}>{fmt(i.amount, order.currency)}</span>
            </li>
          ))}
        </ul>
      )}

      <dl className={`${mono11} flex flex-col gap-[6px] text-[#444845]`}>
        {order.amountDiscount > 0 && (
          <div className="flex justify-between">
            <dt>SAVINGS</dt>
            <dd className="text-[#4f644f]">-{fmt(order.amountDiscount, order.currency)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>DELIVERY</dt>
          <dd>{order.amountShipping ? fmt(order.amountShipping, order.currency) : 'FREE'}</dd>
        </div>
        <div className="flex justify-between pt-[8px] text-[#0a0d0b] font-bold text-[14px]">
          <dt>{paid ? 'TOTAL PAID' : 'TOTAL'}</dt>
          <dd>{fmt(order.amountTotal, order.currency)}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-[8px]">
        <Link to={paid || processing ? ROUTES.shop : ROUTES.bag} className={`${mono9} font-bold h-[40px] px-[16px] flex items-center bg-[#0a0d0b] text-[#fcfaec]`}>
          {paid || processing ? 'CONTINUE EXPLORING' : 'RETURN TO BAG'}
        </Link>
      </div>
    </div>
  )
}
