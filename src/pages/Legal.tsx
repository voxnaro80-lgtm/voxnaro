import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FREE_SHIPPING_THRESHOLD, SHIPPING } from '../../server/catalog'
import { COMPANY, LEGAL_UPDATED } from '../lib/company'
import { ROUTES } from '../lib/routes'

// Customer-facing policies: shipping, returns, terms of sale, privacy and contact.
// Business details come from src/lib/company.ts; prices from server/catalog.ts.

export type LegalPageId = 'shipping' | 'returns' | 'terms' | 'privacy' | 'contact'

const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'
const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`
const FREE_OVER = usd(FREE_SHIPPING_THRESHOLD)
const EXPRESS = usd(SHIPPING.express.amount)

const Mail = () => (
  <a href={`mailto:${COMPANY.email}`} className="underline underline-offset-2 hover:text-[#0a0d0b]">
    {COMPANY.email}
  </a>
)

const companyLine = () =>
  [
    `${COMPANY.legalName}, a company registered in ${COMPANY.country}`,
    COMPANY.number && `(company number ${COMPANY.number})`,
    COMPANY.registeredOffice && `with its registered office at ${COMPANY.registeredOffice}`,
    !COMPANY.registeredOffice && COMPANY.address && `of ${COMPANY.address}`,
  ]
    .filter(Boolean)
    .join(' ')

function H({ children }: { children: ReactNode }) {
  return <h2 className="font-display font-bold text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase pt-[12px]">{children}</h2>
}
function P({ children }: { children: ReactNode }) {
  return <p className="font-sans text-[14px] leading-[22px] text-[#444845]">{children}</p>
}
function UL({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc pl-[20px] flex flex-col gap-[6px] font-sans text-[14px] leading-[22px] text-[#444845]">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  )
}

const PAGES: Record<LegalPageId, { title: string; kicker: string; body: () => ReactNode }> = {
  shipping: {
    title: 'Shipping & Delivery',
    kicker: 'CUSTOMER SERVICE',
    body: () => (
      <>
        <P>All orders are dispatched by {COMPANY.legalName} from the United Kingdom. You choose a delivery option in your bag before paying, and the delivery cost is shown before you complete your order.</P>
        <H>Delivery options</H>
        <UL
          items={[
            <><b>Standard Courier — free.</b> Tracked delivery, usually 3–5 business days after dispatch within the UK. International deliveries can take longer depending on the destination and customs.</>,
            <><b>Urban Express — {EXPRESS}, free on orders over {FREE_OVER}.</b> Priority handling and next-business-day dispatch for orders placed before 12:00 (UK time) on a business day.</>,
          ]}
        />
        <H>Dispatch times</H>
        <P>Orders are usually dispatched within 1–2 business days (Monday to Friday, excluding UK bank holidays). You will receive an email confirmation when you order, and tracking details once your parcel is on its way. Made-to-order and limited pieces may take longer; any expected delay is shown on the product page.</P>
        <H>International orders, customs and duties</H>
        <P>We ship to the countries offered at checkout. Orders delivered outside the UK may be charged import duties, taxes or customs handling fees by the destination country. These are not included in our prices and are the responsibility of the recipient. If you refuse to pay them and the parcel is returned to us, we will refund the order minus the original delivery cost and any charges we incur.</P>
        <H>Delivery address</H>
        <P>Please check your shipping address carefully at checkout. If you spot a mistake, email <Mail /> as soon as possible; we can change the address only before the order is dispatched.</P>
        <H>Late, lost or damaged parcels</H>
        <P>If your order has not arrived within 10 business days of dispatch (UK) or 20 business days (international), or it arrives damaged, contact <Mail /> with your order reference and we will investigate with the courier and send a replacement or a refund. Under UK law, the goods remain our responsibility until they are delivered to you.</P>
      </>
    ),
  },

  returns: {
    title: 'Returns, Exchanges & Refunds',
    kicker: 'CUSTOMER SERVICE',
    body: () => (
      <>
        <H>30-day returns</H>
        <P>If you change your mind, you can return any item within <b>30 days of delivery</b> for a full refund of the item price. This is longer than, and in addition to, your legal right to cancel (below). Items must be unworn, unwashed and in their original condition with tags attached.</P>
        <H>How to return</H>
        <UL
          items={[
            <>Email <Mail /> with your order reference and the item(s) you are returning.</>,
            <>We will reply with a free return label and instructions{COMPANY.returnsAddress ? <> (returns address: {COMPANY.returnsAddress})</> : null}.</>,
            <>Pack the items securely and send them back within 14 days of telling us you want to return them. Keep your proof of postage.</>,
          ]}
        />
        <H>Exchanges</H>
        <P>Need a different size or colour? Return the original item for a refund and place a new order, so you are not waiting for the return to arrive. If you prefer, email us and we will help arrange the exchange.</P>
        <H>Refunds</H>
        <P>We refund to your original payment method within 14 days of receiving the returned items (or of you giving us proof of sending them, if earlier). If you return your whole order within the cancellation period, we also refund the standard delivery cost. If the items come back worn, washed or damaged, we may reduce the refund to reflect the loss in value.</P>
        <H>Your legal right to cancel</H>
        <P>Under the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013 you may cancel your order for any reason within 14 days of the day you receive the goods, by telling us clearly (for example by email to <Mail />). You then have 14 days to send the goods back.</P>
        <H>Faulty or incorrect items</H>
        <P>If an item is faulty, not as described or not what you ordered, email <Mail /> with photos. Under the Consumer Rights Act 2015 you are entitled to a full refund within 30 days of delivery, and after that to a repair or replacement (or a refund if that is not possible). We pay the return postage for faulty or incorrect items. These rights are not affected by this policy.</P>
      </>
    ),
  },

  terms: {
    title: 'Terms of Sale',
    kicker: 'LEGAL',
    body: () => (
      <>
        <H>1. About us</H>
        <P>This website is operated by {companyLine()} ("{COMPANY.brand}", "we", "us"). We design and sell streetwear and lifestyle clothing, including tracksuits, hoodies, sweatshirts, joggers, jackets and accessories. You can contact us at <Mail />.</P>
        <H>2. These terms</H>
        <P>These terms apply to every order placed on this website by consumers. Please read them, together with our <Link to={ROUTES.shipping} className="underline">Shipping</Link>, <Link to={ROUTES.returns} className="underline">Returns</Link> and <Link to={ROUTES.privacy} className="underline">Privacy</Link> policies, before ordering. Nothing in these terms affects your statutory rights.</P>
        <H>3. Placing an order</H>
        <P>When you pay at checkout you make an offer to buy the items in your bag. Our acceptance, and the contract between us, takes place when we email you to confirm your order. We may decline an order, for example if an item is out of stock or a price was shown in error; if so, we will tell you and refund any payment in full.</P>
        <H>4. Prices and payment</H>
        <P>Prices are shown in US dollars (USD) and include any applicable VAT. Delivery charges are shown before you pay. Your card or bank may apply its own currency conversion fees. Payments are processed securely by Stripe; we never see or store your full card details. If we discover a pricing error before dispatch, we will contact you and you may choose to proceed at the correct price or cancel for a full refund.</P>
        <H>5. Products</H>
        <P>We try to display our products accurately, but colours may vary slightly depending on your screen, and sizes may vary slightly between styles; please check the size guide. All items are subject to availability.</P>
        <H>6. Delivery</H>
        <P>Delivery options, timings and costs are set out in our <Link to={ROUTES.shipping} className="underline">Shipping policy</Link>. Ownership of and responsibility for the goods pass to you when they are delivered to the address you give us.</P>
        <H>7. Cancellations, returns and faulty goods</H>
        <P>Your right to cancel, our 30-day returns policy and your rights for faulty goods are explained in our <Link to={ROUTES.returns} className="underline">Returns policy</Link>.</P>
        <H>8. Our liability</H>
        <P>We are responsible for loss or damage you suffer that is a foreseeable result of us breaking these terms or failing to use reasonable care and skill. We do not exclude or limit our liability where it would be unlawful to do so, including for death or personal injury caused by our negligence, for fraud, or for breach of your rights under the Consumer Rights Act 2015. We are not liable for business losses; our products are for domestic and private use.</P>
        <H>9. Events outside our control</H>
        <P>We are not responsible for delays caused by events outside our reasonable control (such as courier disruption or extreme weather). If such an event is likely to cause a substantial delay, we will contact you and you may cancel for a full refund.</P>
        <H>10. Disputes and governing law</H>
        <P>If you have a complaint, please email <Mail /> first and we will try to resolve it quickly. These terms are governed by the law of England and Wales. You may bring proceedings in the courts of England and Wales, or, if you live in Scotland or Northern Ireland, in the courts of your home nation.</P>
        <H>11. Changes</H>
        <P>We may update these terms from time to time. The version that applies to your order is the one shown on this website when you placed it.</P>
      </>
    ),
  },

  privacy: {
    title: 'Privacy Policy',
    kicker: 'LEGAL',
    body: () => (
      <>
        <P>{COMPANY.legalName} is the controller of the personal data described here, under the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018. If you have any questions about your data, contact <Mail />.</P>
        <H>What we collect</H>
        <UL
          items={[
            <><b>Orders:</b> your name, email address, phone number, delivery and billing address, the items you bought, delivery notes you add, and payment status. Your card details are collected and processed by Stripe; we never receive your full card number.</>,
            <><b>Accounts (optional):</b> if you create an account, your name, email address and password (stored securely by Google Firebase), or your Google profile name, email and photo if you sign in with Google.</>,
            <><b>Messages:</b> anything you send us by email.</>,
            <><b>Your device:</b> the contents of your bag are saved in your browser so they are still there when you come back, and if you sign in, your session is stored in your browser. These are strictly necessary for the site to work. We do not use advertising or analytics cookies.</>,
          ]}
        />
        <H>How and why we use it</H>
        <UL
          items={[
            <>To take payment, deliver your order, handle returns and refunds, and contact you about your order — necessary to perform our contract with you.</>,
            <>To keep order and accounting records — to meet our legal obligations (for example HMRC record-keeping).</>,
            <>To prevent fraud and keep the website secure — our legitimate interests (Stripe also uses payment data for fraud prevention).</>,
          ]}
        />
        <P>We do not sell your data and we do not send marketing emails unless you have asked to receive them.</P>
        <H>Who we share it with</H>
        <UL
          items={[
            <><b>Stripe</b> — payment processing (stripe.com/privacy).</>,
            <><b>Google Firebase</b> — website hosting, customer accounts and order storage (firebase.google.com/support/privacy).</>,
            <><b>Couriers</b> — your name, address and phone number, to deliver your parcel.</>,
            <>Our professional advisers and authorities where the law requires it.</>,
          ]}
        />
        <P>Some of these providers process data outside the UK, including in the United States. Where they do, the transfer is protected by UK adequacy regulations or the UK International Data Transfer Agreement / Addendum.</P>
        <H>How long we keep it</H>
        <P>We keep order records for 6 years after the end of the financial year of the order, as required for tax purposes. Account data is kept until you delete your account or ask us to. Emails are kept for as long as needed to deal with your enquiry.</P>
        <H>Your rights</H>
        <P>You have the right to access your data, to have it corrected or deleted, to restrict or object to our use of it, and to receive a copy in a portable format. To use these rights, email <Mail />; we will respond within one month. If you are unhappy with how we handle your data, you can complain to the Information Commissioner's Office (ico.org.uk, 0303 123 1113).</P>
      </>
    ),
  },

  contact: {
    title: 'Contact Us',
    kicker: 'CUSTOMER SERVICE',
    body: () => (
      <>
        <P>For questions about an order, returns, sizing or anything else, email us and we will reply within 2 business days (Monday to Friday).</P>
        <div className="bg-[#f6f4e6] p-[20px] flex flex-col gap-[8px]">
          <p className={`${mono9} text-[#444845]`}>EMAIL</p>
          <p className="font-display font-bold text-[18px] leading-[24px] text-[#0a0d0b] break-all"><Mail /></p>
          <p className="font-sans text-[13px] leading-[20px] text-[#444845]">Please include your order reference (shown on your confirmation page and email) if your message is about an order.</p>
        </div>
        <H>Company details</H>
        <UL
          items={[
            <>{COMPANY.legalName}</>,
            <>Registered in {COMPANY.country}{COMPANY.number ? `, company number ${COMPANY.number}` : ''}</>,
            ...(COMPANY.registeredOffice ? [<>Registered office: {COMPANY.registeredOffice}</>] : []),
            ...(COMPANY.address && COMPANY.address !== COMPANY.registeredOffice ? [<>Address: {COMPANY.address}</>] : []),
            ...(COMPANY.phone ? [<>Phone: {COMPANY.phone}</>] : []),
            <>Director: {COMPANY.director}</>,
          ]}
        />
        <P>
          See also: <Link to={ROUTES.shipping} className="underline">Shipping</Link> · <Link to={ROUTES.returns} className="underline">Returns</Link> ·{' '}
          <Link to={ROUTES.terms} className="underline">Terms of Sale</Link> · <Link to={ROUTES.privacy} className="underline">Privacy</Link>
        </P>
      </>
    ),
  },
}

export default function Legal({ page }: { page: LegalPageId }) {
  const p = PAGES[page]
  return (
    <div className="bg-[#fcfaec] px-[16px] lg:px-[32px] py-[40px] lg:py-[64px]">
      <article className="max-w-[760px] mx-auto flex flex-col gap-[12px]">
        <p className={`${mono9} font-bold text-[#444845]`}>{p.kicker}</p>
        <h1 className="font-display font-bold text-[30px] leading-[36px] lg:text-[40px] lg:leading-[46px] tracking-[-0.025em] text-[#0a0d0b] uppercase">{p.title}</h1>
        <p className={`${mono9} text-[#747875] pb-[12px] border-b border-[#dcdacd]`}>
          {COMPANY.legalName} · LAST UPDATED {LEGAL_UPDATED.toUpperCase()}
        </p>
        {p.body()}
      </article>
    </div>
  )
}
