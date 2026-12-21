import Hero from './desktop/Hero'
import ShopByCategory from './desktop/ShopByCategory'
import VoxExperience from './desktop/VoxExperience'
import Trending from './desktop/Trending'
import Manifesto from './desktop/Manifesto'
import BackToTop from './desktop/BackToTop'

// Desktop homepage — Figma 1:2 (sections 1:5 → 1:591).
// Hidden for now (components kept so they can come back): NewArrivals,
// StreetMeetsNature ("Follow your own current") and FeaturedCollection ("The Hydro-Asphalt Suite").
export default function HomeDesktop() {
  return (
    <>
      <Hero />
      <ShopByCategory />
      <VoxExperience />
      <Trending />
      <Manifesto />
      {/* 64px gap between 1:4 container and footer 1:595 */}
      <div aria-hidden className="h-[64px]" />
      <BackToTop />
    </>
  )
}
