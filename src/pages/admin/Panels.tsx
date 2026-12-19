import { useMemo, useState, type FormEvent } from 'react'
import { CURVES, HUBS, SPECIMENS, type AuditEntry, type CurvePoint } from './data'
import { Ico, mono8, mono9, mono10, panelTitle } from './ui'

const card = 'bg-[#f6f4e6] p-[16px]'

/* 1:3910 — KPI cards */
export function KpiCards({ critical }: { critical: { name: string; left: number }[] }) {
  const bars = [8, 12, 20, 16, 28, 24, 32, 20, 32, 28, 32]
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[16px] items-start">
      <article className={`${card} flex flex-col gap-[28px]`}>
        <Head label="TOTAL WAREHOUSE ASSETS" icon="clipboard" />
        <div className="-mt-[16px]">
          <Big>4,820</Big>
          <p className={`${mono10} text-[#444845]`}>$742,900 GROSS VALUE</p>
        </div>
        <div className={`${mono8} bg-[#f0eee1] p-[8px] flex items-center justify-between gap-[8px] text-[#444845]`}>
          <span className="flex items-center gap-[6px]"><Ico name="trend" size={14} className="text-[#4f644f]" /> +12.4% VS<br />DROP 02</span>
          <span>CAPACITY:<br />71.4%</span>
        </div>
      </article>

      <article className={`${card} flex flex-col gap-[20px]`}>
        <Head label="STOCK VELOCITY RATE" icon="gauge" />
        <div className="-mt-[8px]">
          <p className="flex items-baseline gap-[4px]">
            <Big>94.2</Big>
            <span className={`${mono9} text-[#444845]`}>U/HR</span>
          </p>
          <p className={`${mono10} text-[#c47653]`}>EST. SELLOUT: 42<br />HOURS</p>
        </div>
        <div className="flex items-end gap-[4px] h-[32px]">
          {bars.map((h, i) => (
            <span key={i} style={{ height: h }} className={`w-[4px] ${i >= 8 ? 'bg-[#c47653]' : 'bg-[#4f644f]'} origin-bottom animate-[pulse_2.4s_ease-in-out_infinite]`} />
          ))}
          <span className={`${mono8} ml-[4px] text-[#444845]`}>PEAK: 118 U/HR</span>
        </div>
      </article>

      <article className={`${card} flex flex-col gap-[16px]`}>
        <div className="flex items-start justify-between">
          <div>
            <p className={`${mono9} flex items-center gap-[4px] text-[#ba1a1a]`}>
              <Ico name="alert" size={14} /> CRITICAL STOCK ALERT
            </p>
            <Big tone="text-[#ba1a1a]">{String(critical.length > 0 ? 6 : 0).padStart(2, '0')}</Big>
            <p className={`${mono10} text-[#444845]`}>SKUS UNDER 15% BUFFER</p>
          </div>
          <span className="size-[32px] bg-[#ffdad6] text-[#ba1a1a] font-mono font-bold text-[14px] flex items-center justify-center">!</span>
        </div>
        <ul className="flex flex-col gap-[4px]">
          {critical.slice(0, 2).map((c) => (
            <li key={c.name} className="font-mono text-[8px] leading-[12px] tracking-[0.05em] h-[16px] px-[8px] flex items-center justify-between gap-[8px] bg-[#f0eee1] text-[#0a0d0b]">
              <span className="truncate">{c.name}</span>
              <span className="text-[#ba1a1a] whitespace-nowrap">{c.left} left</span>
            </li>
          ))}
        </ul>
      </article>

      <article className={`${card} flex flex-col gap-[16px]`}>
        <Head label="DISPATCH PIPELINE" icon="truck" />
        <div className="-mt-[4px]">
          <Big>312</Big>
          <p className={`${mono10} text-[#444845]`}>98.4% SAME-DAY<br />DISPATCH</p>
        </div>
        <div className={`${mono8} bg-[#f0eee1] p-[8px] flex items-center justify-between gap-[8px] text-[#444845]`}>
          <span>QUEUED: 218 NA /<br />94 APAC</span>
          <span className="flex items-center gap-[4px]"><span className="size-[5px] rounded-full bg-[#4f644f]" /> ON<br />SCHEDULE</span>
        </div>
      </article>
    </div>
  )
}

function Head({ label, icon }: { label: string; icon: string }) {
  return (
    <div className="flex items-start justify-between">
      <p className={`${mono9} text-[#444845]`}>{label}</p>
      <span className="size-[32px] bg-[#ebe8db] text-[#0a0d0b] flex items-center justify-center">
        <Ico name={icon} size={18} />
      </span>
    </div>
  )
}

function Big({ children, tone = 'text-[#0a0d0b]' }: { children: React.ReactNode; tone?: string }) {
  return <span className={`block font-display font-bold text-[44px] md:text-[48px] leading-[54px] tracking-[-0.025em] ${tone}`}>{children}</span>
}

/* 1:4009 — depletion curve chart */
type Mode = keyof typeof CURVES
const W = 581
const H = 256
const THRESH = 177

function smooth(pts: CurvePoint[]) {
  let d = `M${pts[0].x},${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x},${p2.y}`
  }
  return d
}

export function DepletionChart() {
  const [mode, setMode] = useState<Mode>('hourly')
  const pts = CURVES[mode]
  const defaultIdx = pts.findIndex((p) => p.dot === 'ink')
  const [hover, setHover] = useState<number | null>(null)
  const idx = hover ?? defaultIdx
  const line = useMemo(() => smooth(pts), [pts])
  const accent = pts.find((p) => p.dot === 'accent')!
  const tip = pts[idx]
  const tipW = Math.max(150, tip.label.length * 6.2 + 12)
  const tipX = Math.min(W - tipW - 4, Math.max(4, tip.x - tipW / 2 + 50))

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    let best = 0
    pts.forEach((p, i) => {
      if (Math.abs(p.x - x) < Math.abs(pts[best].x - x)) best = i
    })
    setHover(best)
  }

  return (
    <section aria-label="Stock velocity and depletion curve" className={`${card} flex flex-col`}>
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-[12px] pb-[16px]">
        <div>
          <h2 className={`${panelTitle} flex items-start gap-[8px]`}>
            <Ico name="trend" size={18} className="mt-[3px]" />
            <span className="max-w-[260px]">STOCK VELOCITY &amp; DEPLETION CURVE</span>
          </h2>
          <p className={`${mono8} mt-[6px] text-[#444845]`}>DROP 03 REAL-TIME RUN-RATE VS SAFETY REORDER BUFFER</p>
        </div>
        <div role="tablist" aria-label="Chart range" className="flex bg-[#f0eee1] self-start">
          {([
            ['hourly', 'HOURLY\nDEPLETION'],
            ['daily', 'DAILY\nCYCLE'],
            ['regional', 'REGIONAL'],
          ] as const).map(([k, l]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={mode === k}
              onClick={() => {
                setMode(k)
                setHover(null)
              }}
              className={`${mono8} h-[36px] px-[10px] md:px-[12px] whitespace-pre-line text-center ${mode === k ? 'bg-[#0a0d0b] text-[#fcfaec] font-bold' : 'text-[#444845] hover:text-[#0a0d0b]'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="relative bg-[#f0eee1]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto touch-none" onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label={`Depletion curve, ${mode}. ${tip.label}`}>
          <defs>
            <linearGradient id="dep-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4f644f" stopOpacity="0.32" />
              <stop offset="1" stopColor="#4f644f" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="dep-red" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#c47653" stopOpacity="0.18" />
              <stop offset="1" stopColor="#ba1a1a" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          {[40, 80, 120, 160, 200, 240].map((y) => (
            <line key={y} x1="16" x2={W - 8} y1={y} y2={y} stroke="#dcdacd" strokeWidth="1" />
          ))}
          <path d={`${line} L${pts[pts.length - 1].x},${H} L${pts[0].x},${H} Z`} fill="url(#dep-fill)" />
          <rect x="16" y={THRESH} width={W - 16 - 8} height={H - THRESH} fill="url(#dep-red)" />
          <line x1="16" x2={W - 8} y1={THRESH} y2={THRESH} stroke="#ba1a1a" strokeWidth="1" strokeDasharray="3 2" />
          <text x="24" y={THRESH - 7} className="font-mono" fontSize="8.5" letterSpacing="0.4" fill="#ba1a1a">
            REORDER SAFETY THRESHOLD (15% ASSETS)
          </text>
          <path d={`M${accent.x},${accent.y} C${accent.x + 40},${accent.y - 30} ${accent.x + 70},${accent.y - 70} ${accent.x + 105},${accent.y - 78} S${W - 30},${accent.y - 90} ${W - 16},${accent.y - 93}`} fill="none" stroke="#444845" strokeWidth="1.2" strokeDasharray="2 3" />
          <text x={W - 16} y={accent.y - 105} textAnchor="end" className="font-mono" fontSize="8.5" letterSpacing="0.5" fill="#444845">
            PROJECTED REST
          </text>
          <path d={line} fill="none" stroke="#0a0d0b" strokeWidth="2" />
          {hover !== null && <line x1={tip.x} x2={tip.x} y1="0" y2={H} stroke="#0a0d0b" strokeOpacity="0.25" />}
          {pts.map((p, i) =>
            p.dot || i === hover ? (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={4}
                fill={p.dot === 'accent' ? '#c47653' : p.dot === 'crit' ? '#fcfaec' : '#0a0d0b'}
                stroke={p.dot === 'crit' ? '#ba1a1a' : '#fcfaec'}
                strokeWidth="1.5"
              />
            ) : null,
          )}
          <g transform={`translate(${tipX},${Math.max(6, Math.min(tip.y - 28, 48))})`}>
            <rect width={tipW} height="16" fill="#0a0d0b" />
            <text x={tipW / 2} y="11" textAnchor="middle" className="font-mono" fontSize="8.5" letterSpacing="0.3" fill="#fcfaec">
              {tip.label}
            </text>
          </g>
        </svg>
      </div>
      <div className="mt-[16px] grid grid-cols-3 gap-[8px]">
        {[
          ['DROP START VELOCITY', '284 U/HR', 'text-[#0a0d0b]'],
          ['MEAN RETENTION RATE', '86.2%', 'text-[#4f644f]'],
          ['STOCKOUT TIME HORIZON', 'FRI 21:00 UTC', 'text-[#c47653]'],
        ].map(([l, v, t]) => (
          <div key={l} className="bg-[#f0eee1] p-[4px] min-w-0">
            <p className={`${mono8} text-[#444845] truncate`}>{l}</p>
            <p className={`font-display font-bold text-[14px] md:text-[18px] leading-[24px] tracking-[-0.025em] ${t}`}>{v}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* 1:4065 — regional hubs */
export function RegionalHubs({ onSync }: { onSync: () => void }) {
  const [synced, setSynced] = useState(false)
  return (
    <section aria-label="Regional hubs" className={`${card} flex flex-col`}>
      <div className="flex items-start justify-between">
        <h2 className={panelTitle}>REGIONAL HUBS</h2>
        <Ico name="globe" size={18} className="mt-[3px]" />
      </div>
      <p className={`${mono8} text-[#444845]`}>LIVE STOCK ALLOCATION BY DISTRIBUTION NODE</p>
      <ul className="mt-[16px] flex flex-col gap-[8px]">
        {HUBS.map((h) => {
          const pct = synced ? 68 : h.pct
          return (
            <li key={h.name} className="bg-[#f0eee1] p-[8px] flex flex-col gap-[4px]">
              <div className="flex items-start justify-between gap-[8px]">
                <span className="flex items-start gap-[6px] font-mono font-bold text-[11px] leading-[14px] tracking-[0.03em] text-[#0a0d0b]">
                  <span className={`mt-[3px] size-[8px] shrink-0 ${h.swatch}`} />
                  {h.name}
                </span>
                <span className="font-mono font-bold text-[11px] leading-[14px] text-[#0a0d0b] text-right w-[80px] shrink-0">{h.units.toLocaleString('en-US')} UNITS</span>
              </div>
              <div className="h-[8px] bg-[#dcdacd]">
                <div className={`h-full ${h.bar} transition-[width] duration-700`} style={{ width: `${pct}%` }} />
              </div>
              <div className={`${mono8} flex justify-between`}>
                <span className="text-[#444845]">ACTIVE ALLOCATION: {pct}%</span>
                <span className={synced ? 'text-[#4f644f]' : h.noteTone}>{synced ? 'BALANCED' : h.note}</span>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="mt-auto pt-[24px]">
        <div className="bg-[#f0eee1] p-[8px] flex items-center justify-between gap-[8px]">
          <div>
            <p className={`${mono8} font-bold text-[#0a0d0b]`}>CROSS-NODE REBALANCING</p>
            <p className="font-mono text-[9px] leading-[11px] text-[#444845]">{synced ? 'All corridors within ±2% of target.' : 'APAC Corridor Depleting 2.1x faster'}</p>
          </div>
          <button
            type="button"
            disabled={synced}
            onClick={() => {
              setSynced(true)
              onSync()
            }}
            className={`${mono8} font-bold h-[36px] px-[12px] leading-[11px] text-center ${synced ? 'bg-[#d2e9ce] text-[#0d1f0f]' : 'bg-[#0a0d0b] text-[#fcfaec] hover:bg-[#202321]'}`}
          >
            {synced ? 'SYNCED ✓' : <>SYNC<br />BALANCES</>}
          </button>
        </div>
      </div>
    </section>
  )
}

/* 1:4597 — quick batch re-allocation */
const NODES = ['PORTLAND', 'TOKYO LAB', 'BERLIN LAB']
export function QuickBatch({ target, setTarget, onShift }: { target: string; setTarget: (id: string) => void; onShift: (msg: string) => void }) {
  const [from, setFrom] = useState('PORTLAND')
  const [to, setTo] = useState('TOKYO LAB')
  const [units, setUnits] = useState(50)
  const [err, setErr] = useState<string | null>(null)
  const sp = SPECIMENS.find((s) => s.id === target) ?? SPECIMENS[0]
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (from === to) return setErr('ORIGIN AND DESTINATION NODES MUST DIFFER.')
    if (!units || units < 1 || units > 500) return setErr('PAYLOAD MUST BE BETWEEN 1 AND 500 UNITS.')
    setErr(null)
    onShift(`Shifted ${units} units of ${sp.sku} from ${from.replace(' LAB', '')} to ${to.replace(' LAB', '')}.`)
  }
  const sel = `${mono9} font-bold h-[22px] bg-[#fcfaec] text-[#0a0d0b] outline-none focus:ring-1 focus:ring-[#0a0d0b] appearance-none px-[4px]`
  return (
    <section aria-label="Quick batch re-allocation" className={`${card} flex flex-col`}>
      <div className="flex items-start justify-between gap-[8px]">
        <h2 className={`${panelTitle} flex items-center gap-[8px]`}>
          <Ico name="route" size={18} /> QUICK BATCH RE-ALLOCATION
        </h2>
        <span className={`${mono8} font-bold h-[16px] px-[8px] flex items-center bg-[#0a0d0b] text-[#fcfaec] shrink-0`}>COMMAND DOCKED</span>
      </div>
      <p className={`${mono8} mt-[4px] text-[#444845]`}>INSTANT CORRIDOR BALANCING ACROSS SYNCHRONIZED FULFILLMENT NODES</p>
      <form onSubmit={submit} className="mt-[16px] grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-[8px] items-end">
        <label className="flex flex-col gap-[4px]">
          <span className={`${mono8} text-[#444845]`}>SPECIMEN TARGET</span>
          <select value={target} onChange={(e) => setTarget(e.target.value)} className={sel}>
            {SPECIMENS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name.replace('C-03 ', 'C-03 ')}
                {s.id === 'c03-hd-01' ? ' (L)' : ''}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-[4px]">
          <span className={`${mono8} text-[#444845]`}>ROUTE MATRIX</span>
          <div className="flex items-center bg-[#fcfaec] h-[22px]">
            <select aria-label="Origin node" value={from} onChange={(e) => setFrom(e.target.value)} className={`${sel} flex-1 min-w-0`}>
              {NODES.map((n) => <option key={n}>{n}</option>)}
            </select>
            <Ico name="arrow" size={12} className="mx-[2px] text-[#444845]" />
            <select aria-label="Destination node" value={to} onChange={(e) => setTo(e.target.value)} className={`${sel} flex-1 min-w-0 text-right`}>
              {NODES.map((n) => <option key={n}>{n}</option>)}
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-[4px]">
          <span className={`${mono8} text-[#444845]`}>BATCH PAYLOAD</span>
          <div className="flex gap-[4px]">
            <label className={`${mono8} font-bold h-[30px] bg-[#fcfaec] flex flex-col justify-center px-[6px] w-[48px]`}>
              <input
                type="number"
                min={1}
                max={500}
                value={units}
                onChange={(e) => setUnits(Number(e.target.value))}
                aria-label="Units to shift"
                className="w-full bg-transparent outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              />
              UNITS
            </label>
            <button type="submit" className={`${mono10} font-bold h-[30px] px-[16px] bg-[#0a0d0b] text-[#fcfaec] hover:bg-[#202321] whitespace-nowrap`}>
              SHIFT UNITS
            </button>
          </div>
        </div>
      </form>
      <p className={`${mono8} mt-[8px] min-h-[20px] px-[4px] flex items-center justify-between gap-[8px] ${err ? 'bg-[#ffdad6] text-[#93000a]' : 'bg-[#f0eee1] text-[#4f644f]'}`}>
        <span className="flex items-center gap-[4px]">
          <Ico name={err ? 'alert' : 'check'} size={12} /> {err ?? `CARRIER AIR-TRANSIT CLEARED: FX-801 ROUTE`}
        </span>
        {!err && <span className="text-[#747875]">EST. ARRIVAL: T+14H</span>}
      </p>
    </section>
  )
}

/* 1:4640 — live audit log */
export function AuditTrail({ entries, expanded, onToggle }: { entries: AuditEntry[]; expanded: boolean; onToggle: () => void }) {
  const shown = expanded ? entries : entries.slice(0, 3)
  return (
    <section aria-label="Operational audit trail" className={`${card} flex flex-col`}>
      <div className="flex items-center justify-between gap-[8px]">
        <h2 className={`${panelTitle} flex items-center gap-[8px]`}>
          <Ico name="history" size={18} /> OPERATIONAL AUDIT TRAIL
        </h2>
        <span className={`${mono8} flex items-center gap-[4px] text-[#444845] shrink-0`}>
          <span className="size-[6px] rounded-full bg-[#4f644f] animate-pulse" /> STREAM ACTIVE
        </span>
      </div>
      <ol aria-live="polite" className="mt-[16px] flex flex-col gap-[4px]">
        {shown.map((a, i) => (
          <li key={`${a.time}-${i}`} className="bg-[#f0eee1] px-[4px] py-[4px]">
            <div className={`${mono8} flex justify-between`}>
              <span className="font-bold text-[#0a0d0b]">{a.who}</span>
              <span className="text-[#747875]">{a.time}</span>
            </div>
            <p className="font-mono text-[9px] leading-[11px] text-[#444845]">
              {a.body.map((b, j) => (
                <span key={j} className={b.mark === 'bold' ? 'font-bold text-[#0a0d0b]' : b.mark === 'crit' ? 'text-[#ba1a1a]' : ''}>
                  {b.text}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>
      <button type="button" onClick={onToggle} className={`${mono8} font-bold mt-[12px] self-end flex items-center gap-[4px] text-[#0a0d0b] hover:underline`}>
        {expanded ? 'COLLAPSE VAULT LOGS' : 'VIEW FULL VAULT LOGS'} <Ico name="arrow" size={12} />
      </button>
    </section>
  )
}
