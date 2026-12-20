import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import SiteLayout from './components/SiteLayout'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'

// Each page is its own download, so a visitor only loads the page they open.
// The rest are fetched in the background once the first page is showing (see prefetch below),
// which keeps navigation instant.
const pages = {
  shop: () => import('./pages/Shop'),
  product: () => import('./pages/Product'),
  bag: () => import('./pages/Bag'),
  checkoutSuccess: () => import('./pages/CheckoutSuccess'),
  legal: () => import('./pages/Legal'),
  about: () => import('./pages/About'),
  auth: () => import('./pages/Auth'),
  profile: () => import('./pages/Profile'),
}
const Shop = lazy(pages.shop)
const Product = lazy(pages.product)
const Bag = lazy(pages.bag)
const CheckoutSuccess = lazy(pages.checkoutSuccess)
const Legal = lazy(pages.legal)
const About = lazy(pages.about)
const Auth = lazy(pages.auth)
const Profile = lazy(pages.profile)
// The admin console is internal: keep it out of the storefront bundle (and out of the prefetch).
const Admin = lazy(() => import('./pages/Admin'))

function usePrefetchPages() {
  useEffect(() => {
    const order = [pages.shop, pages.product, pages.bag, pages.legal, pages.about, pages.checkoutSuccess, pages.auth, pages.profile]
    const run = () => order.reduce((p, load) => p.then(() => load().then(() => undefined, () => undefined)), Promise.resolve())
    const ric = 'requestIdleCallback' in window
    const handle = ric ? window.requestIdleCallback(run, { timeout: 4000 }) : window.setTimeout(run, 1500)
    return () => (ric ? window.cancelIdleCallback(handle) : window.clearTimeout(handle))
  }, [])
}

export default function App() {
  usePrefetchPages()
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="product/:slug" element={<Product />} />
          <Route path="bag" element={<Bag />} />
          <Route path="checkout/success" element={<CheckoutSuccess />} />
          <Route path="shipping" element={<Legal page="shipping" />} />
          <Route path="returns" element={<Legal page="returns" />} />
          <Route path="terms" element={<Legal page="terms" />} />
          <Route path="privacy" element={<Legal page="privacy" />} />
          <Route path="contact" element={<Legal page="contact" />} />
          <Route path="about" element={<About />} />
          <Route path="auth" element={<Auth />} />
          <Route path="login" element={<Auth initialMode="login" />} />
          <Route path="signup" element={<Auth initialMode="signup" />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Home />} />
        </Route>
        <Route
          path="admin"
          element={
            <Suspense fallback={<div className="min-h-screen bg-[#fcfaec]" />}>
              <Admin />
            </Suspense>
          }
        />
      </Routes>
    </>
  )
}
