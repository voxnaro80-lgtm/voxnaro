// Small line icons used on the mobile homepage (Figma 1:864).
// The design's icon vectors could not be exported (Figma MCP plan limit), so these
// are drawn to the same glyphs (Material Symbols style) at the design's sizes.
type P = { size?: number; className?: string }

const base = (size: number, className = '') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'square' as const,
  className: `block shrink-0 ${className}`,
  'aria-hidden': true,
})

export const IconWaves = ({ size = 14, className }: P) => (
  <svg {...base(size, className)}>
    <path d="M2 7c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" />
  </svg>
)
export const IconArrowRight = ({ size = 16, className }: P) => (
  <svg {...base(size, className)}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
)
export const IconArrowUpRight = ({ size = 16, className }: P) => (
  <svg {...base(size, className)}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)
export const IconTune = ({ size = 14, className }: P) => (
  <svg {...base(size, className)}>
    <path d="M3 6h9M16 6h5M14 3v6M3 12h3M10 12h11M8 9v6M3 18h11M18 18h3M16 15v6" />
  </svg>
)
export const IconPlus = ({ size = 18, className }: P) => (
  <svg {...base(size, className)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
export const IconGraphicEq = ({ size = 14, className }: P) => (
  <svg {...base(size, className)}>
    <path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4" />
  </svg>
)
export const IconPlay = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={`block shrink-0 ${className ?? ''}`} aria-hidden>
    <path d="M8 5.5v13l10.5-6.5z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)
export const IconPause = ({ size = 20, className }: P) => (
  <svg {...base(size, className)}>
    <path d="M8 5v14M16 5v14" />
  </svg>
)
export const IconStar = ({ size = 14, className, half }: P & { half?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={`block shrink-0 ${className ?? ''}`} aria-hidden>
    {half ? (
      <>
        <defs>
          <linearGradient id="vx-half">
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="50%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <path
          d="m12 2.8 2.8 6 6.5.6-4.9 4.4 1.4 6.4L12 16.9l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.6z"
          fill="url(#vx-half)"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </>
    ) : (
      <path d="m12 2.8 2.8 6 6.5.6-4.9 4.4 1.4 6.4L12 16.9l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.6z" fill="currentColor" />
    )}
  </svg>
)
export const IconBag = ({ size = 14, className }: P) => (
  <svg {...base(size, className)} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2M10 13l1.6 1.6L15 11.5" />
  </svg>
)
export const IconChevronRight = ({ size = 16, className }: P) => (
  <svg {...base(size, className)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)
export const IconChevronDown = ({ size = 18, className }: P) => (
  <svg {...base(size, className)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)
export const IconLock = ({ size = 14, className }: P) => (
  <svg {...base(size, className)} strokeLinecap="round">
    <rect x="5" y="10" width="14" height="11" rx="1" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" />
  </svg>
)
export const IconGlobe = ({ size = 16, className }: P) => (
  <svg {...base(size, className)} strokeLinecap="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </svg>
)

export const IconClose = ({ size = 14, className }: P) => (
  <svg {...base(size, className)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

export const IconGrid = ({ size = 16, className }: P) => (
  <svg {...base(size, className)} strokeWidth={2}>
    <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
  </svg>
)

export const IconViewAgenda = ({ size = 16, className }: P) => (
  <svg {...base(size, className)} strokeWidth={2}>
    <path d="M4 4h16v7H4zM4 13h16v7H4z" />
  </svg>
)
