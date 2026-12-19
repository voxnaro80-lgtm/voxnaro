import HomeDesktop from './home/HomeDesktop'
import HomeMobile from './home/HomeMobile'

/**
 * The Figma file has two separate homepage designs: a 1280px desktop screen
 * and a 390px mobile screen. Each is rendered at the widths it was designed for.
 */
export default function Home() {
  return (
    <>
      <div className="lg:hidden">
        <HomeMobile />
      </div>
      <div className="hidden lg:block">
        <HomeDesktop />
      </div>
    </>
  )
}
