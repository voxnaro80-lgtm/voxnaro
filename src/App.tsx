import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import SiteLayout from './components/SiteLayout'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Bag from './pages/Bag'
import CheckoutSuccess from './pages/CheckoutSuccess'
import Legal from './pages/Legal'
import About from './pages/About'
import Auth from './pages/Auth'
import Profile from './pages/Profile'
// The admin console is internal: keep it out of the storefront bundle.
const Admin = lazy(() => import('./pages/Admin'))

export default function App() {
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
