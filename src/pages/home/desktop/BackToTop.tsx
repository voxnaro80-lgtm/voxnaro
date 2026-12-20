import { useEffect, useState } from 'react'

// Figma 1:591 — floating quick-access back-to-top button (desktop only)
const imgArrowUp = '/assets/fcb93d8eb4dfd36e.svg'

export default function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`hidden lg:flex fixed left-[24px] bottom-[24px] z-30 size-[46px] items-center justify-center bg-[#202321] border border-[#444845] shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] hover:bg-[#0a0d0b] transition-all duration-300 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[8px] pointer-events-none'
      }`}
    >
      <img loading="lazy" decoding="async" alt="" src={imgArrowUp} className="block size-[20px] invert" />
    </button>
  )
}
