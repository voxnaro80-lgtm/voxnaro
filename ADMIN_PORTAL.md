# VOXNARO Stockroom — Admin Portal

Documentation of what has been built in the **`admin-portal`** branch and the next steps to take it live in production.

---

## 1. What Has Been Done

### Admin Portal UI (`/admin`)
Replaced the unused legacy Figma admin files with the new standalone **VOXNARO Stockroom** portal matching the approved 4-tab design:

- **Routing & Styling**
  - Added lazy-loaded standalone `/admin` route (with `<Suspense>`) in `src/App.tsx`.
  - Loaded `Anton` condensed display font in `index.html` and added `--font-condensed` in `src/index.css`.
  - Built full-bleed crimson header (`VOXNARO STOCKROOM`) with 4 folder-style tabs (`TODAY`, `ORDERS`, `STOCK`, `+ ADD`).
  - Removed the `SAMPLE DATA` badge from the UI/UX (`LIVE DATA` badge shows only when connected to a live Firestore backend).
  - Added toast notifications with **Undo** support when removing products.

- **`TODAY` Tab (`src/pages/admin/TodayView.tsx`)**
  - 3 KPI action cards: **new orders to pack**, **packed, ready to ship**, and **products low or sold out** (threshold `<= 10`), each linking directly to the relevant tab/filter.
  - Dynamic summary metrics: **Total sales (`£`)**, **Items bought**, and **Delivered orders**.
  - **Best Sellers** ranked list with product thumbnails, bought counts, and proportional horizontal bars.

- **`ORDERS` Tab (`src/pages/admin/OrdersView.tsx`)**
  - 4-column fulfillment board: `NEW` → `PACKED` → `SHIPPED` → `DELIVERED`.
  - Order tickets display order number, customer, product name, size, price (`£`), and 1-click advance buttons (`Packed it` → `Sent it` → `It arrived`).

- **`STOCK` Tab (`src/pages/admin/StockView.tsx`)**
  - Search bar (`Search by product name`) and **`Running low only`** toggle button.
  - Hang-tag cream product cards with centered top hole, product photo, status badge (`In stock` / `Running low` / `Sold out`), `{n} bought` count, `−` / count / `+` total stepper, **`Add 10 more`** button, editable inline **`Price £`**, and **`Remove product`** link (with Undo toast).
  - **Always-visible per-size stock chart (`XS`, `S`, `M`, `L`, `XL`, `XXL`):**
    - Out-of-stock sizes (`0`) highlight solid **red** (`#b92632`).
    - In-stock sizes (`> 0`) stay light cream with their exact count.
    - Clicking any size chip opens an inline **`−` / `+`** editor for that exact size and automatically recalculates total stock.
    - Main `−` / `+` and `Add 10 more` keep per-size stock synchronized without overwriting single-size stock distributions.

- **`+ ADD` Tab (`src/pages/admin/AddProductView.tsx`)**
  - 3-step form:
    1. **Add Photos** — multi-image upload + drag-and-drop (up to 6 images), thumbnail strip, remove button, and **Set main** control.
    2. **Name and Price** — product name, price (`£`), stock count, and category dropdown.
    3. **Sizes and Details** — toggle pills for **`XS`, `S`, `M`, `L`, `XL`, `XXL`** and optional description textarea.
  - Sticky tilted **Shop Preview** polaroid card (with masking tape strip) updating live as fields/images/sizes change.
  - **`PUT IT ON THE RAIL`** submits the product to the backend (when live) or local state and navigates to `STOCK`.

### Sizing Alignment
- Standardized admin portal and backend sizes to **`XS, S, M, L, XL, XXL`**, matching the customer storefront (`server/catalog.ts`).

### Basic Backend API & Firestore Layer
- **`api/admin.ts`** — Vercel Serverless Function endpoint protected by `storefrontDenial` and admin token verification.
- **`server/admin.ts`** — Firestore helpers using `firebase-admin/firestore`:
  - `GET /api/admin` — reads `adminProducts`, paid `orders`, and per-size `inventory` docs.
  - `POST /api/admin` — validates and creates new products in `adminProducts` and initializes `inventory` docs (`product-id--xs` … `product-id--xxl`).
  - `PATCH /api/admin` — updates order `fulfillmentStatus` (`new` → `packed` → `shipped` → `delivered`) or product stock/price.
  - `DELETE /api/admin?id=...` — soft-removes a product (`removed: true`) and sets its variant stock to `0`.
  - Gracefully returns `503` `{ mode: 'sample' }` when Firebase credentials are not configured locally so `/admin` remains fully interactive via `localStorage` (`voxnaro_stockroom_sample_v3`).
- **`src/pages/admin/api.ts`** — frontend client using `storefrontFetch` + Firebase ID Bearer token.

### Verification Completed
- `npm run lint` — **0 errors** (2 pre-existing warnings in `src/components/AddressForm.tsx`).
- `npm run typecheck:server` — **passed**.
- `npm run build` — **passed**.
- `npm run test:server` — **21 passed, 0 failed** (3 skipped without emulator/Stripe key).
- Visually verified all 4 tabs, `SAMPLE DATA` removal, `XS–XXL` size pills, red out-of-stock size chips, inline per-size restocking, order advancing, low-stock filter, and live product preview in browser.

---

## 2. Files Changed

- **Modified:** `index.html`, `src/App.tsx`, `src/index.css`, `src/pages/Admin.tsx`
- **Added:** `ADMIN_PORTAL.md`, `api/admin.ts`, `server/admin.ts`, `src/pages/admin/AddProductView.tsx`, `src/pages/admin/OrdersView.tsx`, `src/pages/admin/StockView.tsx`, `src/pages/admin/TodayView.tsx`, `src/pages/admin/api.ts`, `src/pages/admin/stockroomData.ts`
- **Removed (unused legacy Figma files):** `src/pages/admin/Chrome.tsx`, `src/pages/admin/InventoryTable.tsx`, `src/pages/admin/Panels.tsx`, `src/pages/admin/data.ts`, `src/pages/admin/ui.tsx`

---

## 3. Next Steps To Do

1. **Connect Live Firebase Environment Variables**
   - In `.env.local` (for local testing) and Vercel Project Settings (for deployed preview/prod), set:
     - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`
     - `FIREBASE_SERVICE_ACCOUNT` (service account JSON for the same project)
     - `ADMIN_EMAILS` (comma-separated allowed admin emails, or assign `admin: true` Firebase custom claims)
2. **Add Admin Sign-In Gate UI**
   - On `/admin`, show a clean sign-in screen when running in live mode and the visitor is not signed in as an admin (reusing Firebase Auth).
3. **Sync Per-Size Stock Updates to Firestore `inventory` Docs**
   - Extend `PATCH /api/admin` (`updateAdminProduct`) to write individual `inventory` documents (`product-id--xs` … `product-id--xxl`) when `sizeStock` is passed from the Stock Rail size editor.
4. **Move Image Uploads to Cloud Storage**
   - Replace base64 data URLs with Firebase Storage or Vercel Blob uploads before adding large/high-resolution product photos in production.
5. **Reflect Newly Added Products on the Public Storefront**
   - Currently the storefront reads the static launch range from `server/catalog.ts` / `src/lib/products.ts`. To make products created via **`+ ADD`** appear live on `/shop` and checkout with Stripe, fetch `adminProducts` dynamically on the storefront and checkout pricing path.
6. **Review & Merge**
   - Open a Pull Request from `admin-portal` into `main` on GitHub once verified with live credentials and preview deployment.
