import Hero from './desktop/Hero'
import ShopByCategory from './desktop/ShopByCategory'
import NewArrivals from './desktop/NewArrivals'
import VoxExperience from './desktop/VoxExperience'
import Trending from './desktop/Trending'
import StreetMeetsNature from './desktop/StreetMeetsNature'
import FeaturedCollection from './desktop/FeaturedCollection'
import Manifesto from './desktop/Manifesto'
import Newsletter from './desktop/Newsletter'
import BackToTop from './desktop/BackToTop'

// Desktop homepage — Figma 1:2 (sections 1:5 → 1:591).
export default function HomeDesktop() {
  return (
    <>
      <Hero />
      <ShopByCategory />
      <NewArrivals />
      <VoxExperience />
      <Trending />
      <StreetMeetsNature />
      <FeaturedCollection />
      <Manifesto />
      <Newsletter />
      {/* 64px gap between 1:4 container and footer 1:595 */}
      <div aria-hidden className="h-[64px]" />
      <BackToTop />
    </>
  )
}
