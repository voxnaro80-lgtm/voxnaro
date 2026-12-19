import type { ReactNode } from 'react'

export const mono8 = 'font-mono text-[8px] leading-[12px] tracking-[0.05em] uppercase'
export const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.05em] uppercase'
export const mono10 = 'font-mono text-[10px] leading-[14px] tracking-[0.05em] uppercase'
export const mono11 = 'font-mono text-[11px] leading-[14px] tracking-[0.05em] uppercase'
export const panelTitle = 'font-display font-bold text-[18px] md:text-[20px] leading-[24px] tracking-[-0.05em] text-[#0a0d0b] uppercase'

const P: Record<string, ReactNode> = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>,
  trend: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  box: <><path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4" /></>,
  shirt: <path d="M8 3l-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3c-1 2-2.5 3-4 3S9 5 8 3z" />,
  truck: <path d="M2 6h12v10H2zM14 10h4l3 3v3h-7zM6 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01" />,
  layers: <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5" />,
  flask: <path d="M9 3h6M10 3v6L4 20h16l-6-11V3M7 15h10" />,
  key: <><circle cx="7" cy="12" r="4" /><path d="M11 12h10M17 12v3M20 12v3" /></>,
  chip: <><rect x="5" y="5" width="14" height="14" /><path d="M9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" /></>,
  bell: <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />,
  user: <><circle cx="12" cy="9" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  download: <path d="M12 4v11M7 10l5 5 5-5M4 20h16" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  clipboard: <path d="M9 4h6v3H9zM7 5H5v16h14V5h-2M9 14l2 2 4-4" />,
  gauge: <path d="M4 18a8 8 0 1 1 16 0M12 18l4-6" />,
  alert: <path d="M12 3l10 18H2zM12 10v5M12 18v.01" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  flame: <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-5 1-8z" />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  cycle: <path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4" />,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  addBox: <><rect x="4" y="4" width="16" height="16" /><path d="M12 8v8M8 12h8" /></>,
  swap: <path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4" />,
  more: <><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></>,
  tune: <path d="M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6" />,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /><path d="M12 8v4l3 2" /></>,
  route: <path d="M6 4h6v5H6zM12 7h4a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h10M15 16l3 3-3 3" />,
  check: <><circle cx="12" cy="12" r="8" /><path d="M8.5 12l2.5 2.5 5-5" /></>,
  terminal: <><rect x="3" y="4" width="18" height="16" /><path d="M7 9l3 3-3 3M12 15h5" /></>,
  logout: <path d="M14 4h6v16h-6M10 8l-4 4 4 4M6 12h11" />,
  radio: <><circle cx="12" cy="12" r="2" /><path d="M7.5 7.5a6 6 0 0 0 0 9M16.5 7.5a6 6 0 0 1 0 9M4.6 4.6a10 10 0 0 0 0 14.8M19.4 4.6a10 10 0 0 1 0 14.8" /></>,
  hub: <><circle cx="12" cy="12" r="2.5" /><circle cx="5" cy="5" r="2" /><circle cx="19" cy="5" r="2" /><circle cx="12" cy="20" r="2" /><path d="M6.5 6.5l3.8 3.8M17.5 6.5l-3.8 3.8M12 14.5V18" /></>,
  sku: <path d="M4 4h7l9 9-7 7-9-9zM8 8v.01" />,
  pin: <path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12zM12 11a2 2 0 1 0 0-.01" />,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  close: <path d="M5 5l14 14M19 5L5 19" />,
  archive: <path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4" />,
}

export function Ico({ name, size = 18, className = '', stroke = 2 }: { name: keyof typeof P | string; size?: number; className?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="square" aria-hidden className={`shrink-0 ${className}`}>
      {P[name]}
    </svg>
  )
}

export const nowUtc = () => new Date().toISOString().slice(11, 19) + ' UTC'
