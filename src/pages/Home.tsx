import { lazy, useSyncExternalStore } from 'react'

/**
 * The Figma file has two separate homepage designs: a 1280px desktop screen
 * and a 390px mobile screen. Only the one that fits the screen is downloaded and rendered
 * (previously both were built and one hidden with CSS, doubling the work on every visit).
 */
const HomeMobile = lazy(() => import('./home/HomeMobile'))
const HomeDesktop = lazy(() => import('./home/HomeDesktop'))

// Tailwind's `lg` breakpoint.
const QUERY = '(min-width: 1024px)'
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const isDesktop = () => window.matchMedia(QUERY).matches

export default function Home() {
  const desktop = useSyncExternalStore(subscribe, isDesktop, () => false)
  return desktop ? <HomeDesktop /> : <HomeMobile />
}
