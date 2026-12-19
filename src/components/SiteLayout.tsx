import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useCart, type CartItem } from '../lib/cart'
import Header from './Header'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import MobileMenu from './MobileMenu'
import MobileBottomNav from './MobileBottomNav'

// Bag contents shown in the Figma "Aside" bag drawer (1:757).
// NOTE: the drawer node could not be fetched (Figma rate limit) — names/variants come from the
// layer tree; prices match the Dispatch Bag screen (1:2762: $165 / $75 / $195 = $435).
const SEED: CartItem[] = [
  {
    id: 'c-03-kinetic-hoodie',
    name: 'C-03 KINETIC HOODIE',
    variant: 'COLOR: ASPHALT • SIZE: L',
    price: 165,
    qty: 1,
    image: '/assets/img/a5fab672fa39.jpg',
  },
  {
    id: 'river-contour-relaxed-tee',
    name: 'RIVER CONTOUR RELAXED TEE',
    variant: 'COLOR: STONE SAND • SIZE: M',
    price: 75,
    qty: 1,
    image: '/assets/img/70fe4c630f04.jpg',
  },
  {
    id: 'current-ballistic-cargo',
    name: 'CURRENT BALLISTIC CARGO PANT',
    variant: 'COLOR: CONCRETE GREY • SIZE: 32',
    price: 195,
    qty: 1,
    image: '/assets/img/5f4d45ebd76c.jpg',
  },
]

/** Header heights: mobile 84 (20 announcement + 64 bar), desktop 100 (20 + 80) + 12 gap = 112. */
export default function SiteLayout() {
  const { seed } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    seed(SEED)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    // Bottom padding (mobile only) keeps the footer clear of the fixed 64px bottom tab bar.
    <div className="min-h-screen bg-[#fcfaec] flex flex-col pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
      <Header onOpenMenu={() => setMenuOpen(true)} />
      <main className="flex-1 pt-[84px] lg:pt-[112px]">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <MobileMenu open={menuOpen} onClose={closeMenu} />
      <CartDrawer />
    </div>
  )
}
