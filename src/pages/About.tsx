import { CoordinatesBar, DualityEtymology, HeroHeader } from './about/IntroSections'
import { CinematicBanner, CorePillars, GlobalLabs, ManifestoCTA } from './about/OutroSections'

// Figma screen 1:3294 — About & Brand Manifesto (export: Input/About.png).
export default function About() {
  return (
    <div className="w-full overflow-x-clip">
      <CoordinatesBar />
      <HeroHeader />
      <DualityEtymology />
      <CinematicBanner />
      <CorePillars />
      <GlobalLabs />
      <ManifestoCTA />
    </div>
  )
}
