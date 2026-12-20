import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const scrollToAnchor = () => {
        const anchor = document.getElementById(hash.slice(1))
        anchor?.scrollIntoView()
        return Boolean(anchor)
      }
      if (scrollToAnchor()) return
      const observer = new MutationObserver(() => {
        if (scrollToAnchor()) observer.disconnect()
      })
      observer.observe(document.body, { childList: true, subtree: true })
      return () => observer.disconnect()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}
