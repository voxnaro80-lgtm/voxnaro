# VOXNARO storefront

Vite builds the storefront. Vercel serves it and runs the functions in `api/`. Firebase Authentication handles customer accounts, Firestore stores inventory and orders, and Stripe Checkout collects payment.

## Run locally

Use Node.js 26. Run `npm ci`, copy `.env.example` to `.env.local`, and use credentials for an isolated Firebase project and Stripe test mode. Run `npm run dev`. The same Vercel handlers run on the local Vite server.

`npm run lint`, `npm run test:server`, and `npm run build` check the project. Use a `sk_test_` key in the test command's environment to include the optional Stripe round trip. The test expires its dummy checkout after asserting the total.

Keep npm install scripts enabled. During installation, the repo patches Firebase Admin's `jwks-rsa` dependency to load `jose` with a dynamic import. The server tests disable `require(ESM)` to match Vercel's default and catch startup regressions.

## Prepare Vercel

1. Set `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID` for the intended Firebase web app. Enable your sign-in providers, add the storefront domains to Firebase Authorized Domains, and configure verification email delivery. Set a required password policy of at least 12 characters and enable email enumeration protection in Firebase Authentication.
2. Create the default Firestore database. Review `firestore.rules` against any services sharing the project before deploying `firebase deploy --only firestore:rules,firestore:indexes --project <project>`. These rules keep all collections server-only. Use a dedicated, least-privileged Firebase Admin service account with access to Firestore and user lookup. Put its JSON in the server-only `FIREBASE_SERVICE_ACCOUNT` environment variable. The project in that JSON must match the web configuration.
3. Create each approved variant in the Firestore `inventory` collection with an integer `available` field. The document ID format is `product-id--variant-slug`, such as `ballistic-cargo-pant--32` or `c03-kinetic-hoodie--asphalt-concrete-l`. The catalog in `server/catalog.ts` lists the variant choices. A missing variant has zero sellable inventory. Seed with counted stock and only update availability through an inventory process that accounts for outstanding reservations.
4. Set `SITE_ORIGINS` to your exact production HTTPS storefront origins, comma-separated. Scope `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` separately for test and live mode. Give Preview its own Firebase project and Stripe test keys, and enable Vercel Deployment Protection for Preview.
5. Register `POST /api/stripe-webhook` for `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded`, and `charge.dispute.created`, `charge.dispute.updated`, and `charge.dispute.closed`. Enter the signing secret for that exact endpoint in Vercel. Verify delivery in Stripe and configure payment receipt emails.
6. Apply Vercel Firewall rate limits to `POST /api/checkout` and `GET /api/order`. Route a Stripe test purchase through a preview and verify the payment, order document, confirmation, and order history. Also abandon a test checkout and confirm inventory returns when Stripe sends the expiry event.

## Operate orders

The storefront reads availability from `GET /api/inventory`. Missing, zero, or invalid stock is sold out, with a product card marked out of stock only once all variants are unavailable. The storefront refreshes stock periodically and checkout confirms it again before reserving inventory.

Inventory, checkout, and order lookups are called by the storefront in the background. Visiting their API URLs directly is blocked. The signed Stripe webhook remains a separate server-to-server endpoint. Check storefront inventory from a product page and check webhook deliveries in Stripe.

Fulfill from a paid order in Firestore after checking `paymentReview` for refunds or disputes. Stripe may take time to deliver events. Reconcile with Stripe when fulfillment records are missing or disagree.

Checkout holds inventory for the Stripe Session. Expired and failed sessions release stock from the signed webhook. If a provider or deployment failure left a reservation without a Session ID, use its reservation ID to reconcile with Stripe Session metadata before restoring stock. Missing local Session linkage alone cannot establish that Stripe never created the session.

On migration, review existing open Stripe sessions and expire legacy guest sessions that should no longer be payable. Preserve paid legacy orders for support and remove historical access codes from restricted stores and metadata according to your retention requirements.
