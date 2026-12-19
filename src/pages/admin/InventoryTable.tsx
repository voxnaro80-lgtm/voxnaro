import { useMemo, useState } from 'react'
import { CATEGORY_OPTS, FABRIC_OPTS, SIZE_OPTS, type Specimen, type Tone } from './data'
import { Ico, mono8, mono9, mono10 } from './ui'

type Chip = 'all' | 'low' | 'ready' | 'vault'

const statusCls: Record<Tone, string> = {
  crit: 'bg-[#ffdad6] text-[#93000a]',
  critSolid: 'bg-[#ba1a1a] text-[#fcfaec]',
  ok: 'bg-[#d2e9ce] text-[#0d1f0f]',
  neutral: 'bg-[#ebe8db] text-[#444845]',
  warn: 'bg-[#ffdbcd] text-[#c47653]',
}
const statusIcon: Partial<Record<Tone, string>> = { critSolid: 'clock', warn: 'archive' }

const sizeKind = (s: Specimen) => (s.sizes.length === 1 ? 'ONE SIZE' : /^\d/.test(s.sizes[0].label) ? 'WAIST (30–36)' : 'ALPHA (S–XL)')
const isLow = (s: Specimen) => s.onHand / s.capacity < 0.15

export function InventoryTable({
  rows,
  onRestock,
  onTransfer,
  onBulk,
  onMore,
}: {
  rows: Specimen[]
  onRestock: (id: string) => void
  onTransfer: (id: string) => void
  onBulk: (label: string, ids: string[]) => void
  onMore: (s: Specimen) => void
}) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState(CATEGORY_OPTS[0])
  const [fab, setFab] = useState(FABRIC_OPTS[0])
  const [size, setSize] = useState(SIZE_OPTS[0])
  const [chip, setChip] = useState<Chip>('all')
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)

  const visible = useMemo(() => {
    const t = q.trim().toLowerCase()
    return rows.filter(
      (r) =>
        (!t || [r.name, r.sku, r.colour, r.category, ...r.fabric].join(' ').toLowerCase().includes(t)) &&
        (cat === CATEGORY_OPTS[0] || r.category === cat) &&
        (fab === FABRIC_OPTS[0] || r.fabricKey === fab) &&
        (size === SIZE_OPTS[0] || sizeKind(r) === size) &&
        (chip === 'all' || (chip === 'low' && isLow(r)) || (chip === 'ready' && r.ready) || (chip === 'vault' && r.vault)),
    )
  }, [rows, q, cat, fab, size, chip])

  const allOn = visible.length > 0 && visible.every((r) => sel.has(r.id))
  const toggleAll = () => setSel(allOn ? new Set() : new Set(visible.map((r) => r.id)))
  const toggle = (id: string) =>
    setSel((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  const reset = () => {
    setQ('')
    setCat(CATEGORY_OPTS[0])
    setFab(FABRIC_OPTS[0])
    setSize(SIZE_OPTS[0])
    setChip('all')
    setSel(new Set())
  }
  const buffer = rows.reduce((n, r) => n + r.onHand, 0) + 3454 // remaining archetypes on pages 2–3

  const dd = `${mono9} h-[30px] pl-[8px] pr-[24px] bg-[#fcfaec] text-[#0a0d0b] appearance-none outline-none focus:ring-1 focus:ring-[#0a0d0b] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2210%22 height=%226%22><path d=%22M1 1l4 4 4-4%22 fill=%22none%22 stroke=%22%23444845%22 stroke-width=%221.5%22/></svg>')] bg-no-repeat bg-[right_8px_center]`

  return (
    <section aria-label="Central inventory management" className="bg-[#f6f4e6]">
      {/* 1:4124 filter bar */}
      <div className="p-[16px] flex flex-col gap-[12px]">
        <div className="flex flex-wrap gap-[8px]">
          <label className="flex-1 min-w-[220px] lg:max-w-[330px] h-[30px] flex items-center gap-[8px] px-[12px] bg-[#fcfaec] text-[#747875] focus-within:ring-1 focus-within:ring-[#0a0d0b]">
            <Ico name="search" size={16} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="FILTER BY SKU, GARMENT SPECIMEN, FABRIC…"
              aria-label="Filter inventory"
              className={`${mono10} flex-1 min-w-0 bg-transparent text-[#0a0d0b] placeholder:text-[#747875] outline-none`}
            />
          </label>
          <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className={`${dd} flex-1 min-w-[150px] lg:max-w-[172px]`}>
            {CATEGORY_OPTS.map((o) => <option key={o} value={o}>CATEGORY: {o}</option>)}
          </select>
          <select aria-label="Fabric" value={fab} onChange={(e) => setFab(e.target.value)} className={`${dd} flex-1 min-w-[140px] lg:max-w-[148px]`}>
            {FABRIC_OPTS.map((o) => <option key={o} value={o}>FABRIC: {o}</option>)}
          </select>
          <select aria-label="Size matrix" value={size} onChange={(e) => setSize(e.target.value)} className={`${dd} flex-1 min-w-[140px] lg:max-w-[148px]`}>
            {SIZE_OPTS.map((o) => <option key={o} value={o}>SIZE: {o}</option>)}
          </select>
          <button type="button" onClick={reset} className={`${mono9} h-[30px] px-[8px] flex items-center gap-[6px] bg-[#fcfaec] text-[#0a0d0b] hover:bg-white`}>
            <Ico name="tune" size={14} /> RESET
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-[4px]">
          {([
            ['all', 'ALL ARCHETYPES (48)'],
            ['low', 'LOW STOCK CRITICAL (6)'],
            ['ready', 'READY TO DISPATCH (38)'],
            ['vault', 'PRE-ORDER / VIP VAULT (4)'],
          ] as [Chip, string][]).map(([k, l]) => (
            <button
              key={k}
              type="button"
              aria-pressed={chip === k}
              onClick={() => setChip(k)}
              className={`${mono9} h-[20px] px-[8px] flex items-center gap-[4px] ${
                chip === k ? 'bg-[#0a0d0b] text-[#fcfaec] font-bold' : k === 'low' ? 'text-[#ba1a1a] font-bold hover:bg-[#ffdad6]' : 'bg-[#f0eee1] text-[#444845] hover:text-[#0a0d0b]'
              }`}
            >
              {k === 'low' && <span className="size-[6px] bg-[#ba1a1a]" />}
              {l}
            </button>
          ))}
          <span className="flex items-center gap-[4px] ml-auto">
            <span className={`${mono9} text-[#444845] px-[2px]`}>BULK{sel.size ? ` (${sel.size})` : ''}:</span>
            {['REALLOCATE HUB', 'ADJUST PRICE/TIER'].map((b) => (
              <button
                key={b}
                type="button"
                disabled={!sel.size}
                onClick={() => onBulk(b, [...sel])}
                title={sel.size ? undefined : 'Select specimens first'}
                className={`${mono9} font-bold h-[20px] px-[8px] bg-[#f0eee1] text-[#0a0d0b] enabled:hover:bg-[#0a0d0b] enabled:hover:text-[#fcfaec] disabled:opacity-60`}
              >
                {b}
              </button>
            ))}
          </span>
        </div>
      </div>

      {/* 1:4165 data table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse">
          <thead>
            <tr className={`${mono8} md:text-[9px] bg-[#ebe8db] text-[#444845] text-left`}>
              <th className="w-[40px] pl-[8px] py-[8px]">
                <input type="checkbox" aria-label="Select all visible" checked={allOn} onChange={toggleAll} className="size-[14px] accent-[#0a0d0b]" />
              </th>
              <th className="font-medium w-[168px]">SPECIMEN &amp; SKU</th>
              <th className="font-medium w-[89px]">FABRIC &amp;<br />CONSTRUCTION</th>
              <th className="font-medium">SIZE MATRIX</th>
              <th className="font-medium w-[112px]">ON-HAND /<br />CAPACITY</th>
              <th className="font-medium w-[81px]">BURN RATE</th>
              <th className="font-medium w-[51px]">LOCKED</th>
              <th className="font-medium w-[100px]">STATUS</th>
              <th className="font-medium w-[88px] pr-[8px] text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={9} className={`${mono10} py-[48px] text-center text-[#444845]`}>
                  NO SPECIMENS MATCH THESE CRITERIA —{' '}
                  <button type="button" onClick={reset} className="font-bold underline text-[#0a0d0b]">RESET FILTERS</button>
                </td>
              </tr>
            )}
            {visible.map((r) => {
              const low = isLow(r)
              const pct = Math.min(100, (r.onHand / r.capacity) * 100)
              const barTone = low ? 'bg-[#ba1a1a]' : r.status.tone === 'warn' ? 'bg-[#c47653]' : r.onHand / r.capacity < 0.3 ? 'bg-[#747875]' : 'bg-[#4f644f]'
              return (
                <tr key={r.id} className={`align-middle ${sel.has(r.id) ? 'bg-[#f0eee1]' : 'hover:bg-[#f0eee1]/60'}`}>
                  <td className="pl-[8px]">
                    <input type="checkbox" aria-label={`Select ${r.name}`} checked={sel.has(r.id)} onChange={() => toggle(r.id)} className="size-[14px] accent-[#0a0d0b]" />
                  </td>
                  <td className="py-[12px]">
                    <div className="flex items-center gap-[8px]">
                      <span className="w-[48px] h-[56px] shrink-0 bg-[#ebe8db] overflow-hidden">
                        <img src={r.image} alt="" loading="lazy" className="size-full object-cover" />
                      </span>
                      <span className="flex flex-col min-w-0">
                        <span className="font-display font-bold text-[18px] leading-[23px] tracking-[-0.025em] text-[#0a0d0b] uppercase w-[100px]">{r.name}</span>
                        <span className={`${mono8} text-[#0a0d0b] mt-[2px]`}>SKU: {r.sku} // {r.colour}</span>
                        <span className={`${mono8} text-[#747875]`}>{r.category}</span>
                      </span>
                    </div>
                  </td>
                  <td className={`${mono8} pr-[8px]`}>
                    <span className="block font-bold text-[#0a0d0b]">{r.fabric[0]}</span>
                    {r.fabric.slice(1).map((f) => (
                      <span key={f} className="block text-[#444845]">{f}</span>
                    ))}
                  </td>
                  <td>
                    <span className="flex flex-wrap gap-[4px] pr-[8px]">
                      {r.sizes.map((s) => (
                        <span
                          key={s.label}
                          className={`${mono8} h-[16px] px-[6px] flex items-center ${
                            s.tone === 'crit' ? 'bg-[#ffdad6] text-[#ba1a1a] font-bold' : s.tone === 'empty' ? 'bg-[#ebe8db] text-[#747875]' : 'bg-[#f0eee1] text-[#0a0d0b]'
                          }`}
                        >
                          {s.label}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className="pr-[16px]">
                    <p className="font-mono text-[10px] leading-[14px]">
                      <b className={low ? 'text-[#ba1a1a]' : r.status.tone === 'warn' ? 'text-[#c47653]' : 'text-[#0a0d0b]'}>{String(r.onHand).padStart(2, '0')}</b>
                      <span className="text-[#444845]"> / {r.capacity}</span>
                    </p>
                    <div className="mt-[4px] h-[4px] bg-[#ebe8db]">
                      <div className={`h-full ${barTone} transition-[width] duration-500`} style={{ width: `${Math.max(2, pct)}%` }} />
                    </div>
                  </td>
                  <td>
                    <span className={`${mono8} flex items-start gap-[2px] ${r.burn.hot ? 'text-[#c47653]' : 'text-[#0a0d0b] font-bold'}`}>
                      <Ico name={r.burn.icon} size={12} className="mt-[1px]" />
                      <span className="w-[32px]">{r.burn.rate}</span>
                    </span>
                    <span className={`${mono8} font-bold mt-[2px] inline-block px-[2px] ${r.burn.hot ? 'bg-[#ffdad6] text-[#410002]' : 'bg-[#f0eee1] text-[#444845] font-normal'}`}>{r.burn.label}</span>
                  </td>
                  <td className={`${mono9} text-[#747875]`}>
                    {String(r.held).padStart(2, '0')}
                    <br />
                    HELD
                  </td>
                  <td>
                    <span className={`${mono8} font-bold inline-flex items-center gap-[4px] px-[6px] py-[2px] ${statusCls[r.status.tone]}`}>
                      {statusIcon[r.status.tone] ? <Ico name={statusIcon[r.status.tone]!} size={12} /> : <span className="size-[5px] rounded-full bg-current" />}
                      {r.status.label}
                    </span>
                  </td>
                  <td className="pr-[8px]">
                    <span className="flex justify-end gap-[4px] text-[#0a0d0b]">
                      <button type="button" onClick={() => onRestock(r.id)} title="Restock +50 units" aria-label={`Restock ${r.name}`} className="size-[26px] flex items-center justify-center hover:bg-[#ebe8db]">
                        <Ico name="addBox" size={16} />
                      </button>
                      <button type="button" onClick={() => onTransfer(r.id)} title="Re-allocate between hubs" aria-label={`Re-allocate ${r.name}`} className="size-[26px] flex items-center justify-center hover:bg-[#ebe8db]">
                        <Ico name="swap" size={16} />
                      </button>
                      <button type="button" onClick={() => onMore(r)} title="More actions" aria-label={`More actions for ${r.name}`} className="size-[26px] flex items-center justify-center hover:bg-[#ebe8db]">
                        <Ico name="more" size={16} />
                      </button>
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* 1:4577 pagination */}
      <div className={`${mono9} min-h-[52px] px-[16px] py-[10px] bg-[#f0eee1] flex flex-wrap items-center justify-between gap-[8px] text-[#444845]`}>
        <span>
          SHOWING 1–{visible.length} OF 48 ARCHETYPES &nbsp;|&nbsp; TOTAL BUFFER OCCUPANCY: {buffer.toLocaleString('en-US')} UNITS RECORDED
        </span>
        <span className="flex gap-[4px]">
          <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="h-[20px] px-[8px] bg-[#f6f4e6] font-bold text-[#0a0d0b] disabled:opacity-60">PREV</button>
          {[1, 2, 3].map((n) => (
            <button key={n} type="button" aria-current={page === n ? 'page' : undefined} onClick={() => setPage(n)} className={`h-[20px] min-w-[22px] px-[6px] font-bold ${page === n ? 'bg-[#0a0d0b] text-[#fcfaec]' : 'bg-[#f6f4e6] text-[#0a0d0b]'}`}>
              {n}
            </button>
          ))}
          <button type="button" disabled={page === 3} onClick={() => setPage((p) => p + 1)} className="h-[20px] px-[8px] bg-[#f6f4e6] font-bold text-[#0a0d0b] disabled:opacity-60">NEXT</button>
        </span>
      </div>
    </section>
  )
}
