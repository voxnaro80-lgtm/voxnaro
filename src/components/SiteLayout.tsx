import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import MobileMenu from './MobileMenu'
import MobileBottomNav from './MobileBottomNav'

/** Header heights: mobile 84 (20 announcement + 64 bar), desktop 100 (20 + 80) + 12 gap = 112. */
export default function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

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
