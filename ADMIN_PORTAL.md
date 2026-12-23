# VOXNARO Stockroom — Admin Portal (`/admin`)

The Stockroom edits the same Firestore data the shop reads. Anything saved there is what shoppers
see and what Stripe charges, within about 45 seconds (15 s server cache + 30 s browser refresh).

## What the admin can do

| Tab | Action | Saved to |
| --- | --- | --- |
| TODAY | New / packed / low-stock counts, sales, best sellers | read only |
| ORDERS | Move a paid order: new → packed → shipped → delivered | `orders/{sessionId}.fulfillmentStatus` |
| STOCK | − / + per size, "Add 10 more", edit price, remove product (with Undo) | `inventory/{id}--{size}.available`, `products/{id}` |
| + ADD | New product: photos, name, price, stock, category, colour, sizes, description | `products/{id}`, `inventory/…`, `productImages/{sha1}` |

## Data model

- `products/{id}`: `name`, `price` (pence), `sizes`, `category`, `colour`, `description`, `images`,
  `active`, `createdAt`. The three launch tracksuits (in `server/catalog.ts`) need no document; when
  edited, their document holds only the changed fields. Removing sets `active: false` (orders keep
  their history; Undo sets it back).
- `inventory/{id}--{size}`: `available`. Checkout reserves from it in a transaction. Adding stock is an
  atomic increment; taking stock away is a transaction that never goes below zero.
- `productImages/{sha1}`: photos uploaded from the Stockroom (resized in the browser to ≤1600 px WebP,
  ≤650 KB), served by `/api/image?id=…` with a one-year cache.
- Firestore security rules deny all browser access; every read and write goes through `/api/*`
  with the Admin SDK.

## Who can sign in

`/api/admin` accepts a Firebase ID token whose account has the custom claim `admin: true`, or a
verified email listed in `ADMIN_EMAILS`. Create or reset the admin login (password is never stored in
the repository):

```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='…' node --env-file=.env scripts/create-admin.mjs
# remove access:
ADMIN_EMAIL=you@example.com node --env-file=.env scripts/create-admin.mjs --revoke
```

This needs `FIREBASE_SERVICE_ACCOUNT` and `VITE_FIREBASE_PROJECT_ID` in `.env`.

## Tests

```bash
npm run test:server          # pure tests + Stripe test mode
# database tests: start the emulators (firebase emulators:start --only auth,firestore --project demo-voxnaro), then
VITE_FIREBASE_PROJECT_ID=demo-voxnaro FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 \
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 STOREFRONT_CACHE_MS=0 npm run test:server
```
