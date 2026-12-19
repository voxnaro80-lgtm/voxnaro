import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../lib/routes'
import {
  CATALOG,
  CATEGORIES,
  PIGMENTS,
  SIZES,
  SPECS,
  STATUSES,
  type Category,
  type Pigment,
  type ShopItem,
  type Status,
} from './shop/catalog'
import { IconArrowRight, IconChevronDown, IconClose, IconGrid, IconTune, IconViewAgenda } from './home/mobile/icons'

// Shop & Catalog — Figma 1:1569 (export: Input/Main2.png)
const imgHeart = '/assets/62ba24381c5f2fd4.svg'
const mono9 = 'font-mono text-[9px] leading-[12px] tracking-[0.72px] uppercase'

const SORTS = {
  featured: 'FEATURED VELOCITY',
  priceAsc: 'PRICE: LOW → HIGH',
  priceDesc: 'PRICE: HIGH → LOW',
  name: 'ALPHABETICAL (A–Z)',
} as const
type SortKey = keyof typeof SORTS

type Criteria = {
  pigment: Pigment | null
  size: string | null
  min: number
  max: number
  specs: string[]
  status: Status | null
}
const DESIGN_DRAFT: Criteria = {
  pigment: 'ASPH',
  size: 'M',
  min: 50,
  max: 450,
  specs: [SPECS[0], SPECS[1]],
  status: 'READY',
}
const NO_CRITERIA: Criteria = { pigment: null, size: null, min: 0, max: 10000, specs: [], status: null }

const matches = (i: ShopItem, cat: Category | 'ALL', c: Criteria) =>
  (cat === 'ALL' || i.category === cat) &&
  i.price >= c.min &&
  i.price <= c.max &&
  (!c.pigment || i.pigment === c.pigment) &&
  (!c.status || i.status === c.status)

type Chip = { key: string; label: string }
const DESIGN_CHIPS: Chip[] = [
  { key: 'status', label: 'STATUS: IN STOCK' },
  { key: 'cat', label: 'CAT: HOODIES' },
  { key: 'spec', label: 'SPEC: WATER REPELLENT' },
]

export default function Shop() {
  const [category, setCategory] = useState<Category | 'ALL'>('ALL')
  const [draft, setDraft] = useState<Criteria>(DESIGN_DRAFT)
  const [applied, setApplied] = useState<Criteria>(NO_CRITERIA)
  const [touched, setTouched] = useState(false)
  const [chips, setChips] = useState<Chip[]>(DESIGN_CHIPS)
  const [sort, setSort] = useState<SortKey>('featured')
  const [dense, setDense] = useState(false)
  const [page, setPage] = useState(1)
  const [liked, setLiked] = useState<Record<string, boolean>>({})
  const [filtersOpen, setFiltersOpen] = useState(false)

  const edit = (patch: Partial<Criteria>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setTouched(true)
  }

  const items = useMemo(() => {
    const list = CATALOG.filter((i) => matches(i, category, applied))
    if (sort === 'priceAsc') list.sort((a, b) => a.price - b.price)
    if (sort === 'priceDesc') list.sort((a, b) => b.price - a.price)
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [category, applied, sort])

  const draftCount = CATALOG.filter((i) => matches(i, category, draft)).length

  const apply = () => {
    setApplied(draft)
    const next: Chip[] = []
    if (draft.status) next.push({ key: 'status', label: `STATUS: ${STATUSES.find((s) => s.key === draft.status)!.label.replace(/ \(\d+\)/, '')}` })
    if (draft.pigment) next.push({ key: 'pigment', label: `PIGMENT: ${draft.pigment}` })
    if (draft.size) next.push({ key: 'size', label: `SIZE: ${draft.size}` })
    if (draft.min > 0 || draft.max < 10000) next.push({ key: 'price', label: `PRICE: $${draft.min}–$${draft.max}` })
    draft.specs.forEach((s) => next.push({ key: `spec:${s}`, label: `SPEC: ${s}` }))
    setChips(next)
    setPage(1)
    setFiltersOpen(false)
    document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const removeChip = (c: Chip) => {
    setChips((cs) => cs.filter((x) => x.key !== c.key))
    const reset: Partial<Criteria> = {}
    if (c.key === 'status') reset.status = null
    if (c.key === 'pigment') reset.pigment = null
    if (c.key === 'size') reset.size = null
    if (c.key === 'price') Object.assign(reset, { min: 0, max: 10000 })
    if (c.key.startsWith('spec:')) reset.specs = applied.specs.filter((s) => `spec:${s}` !== c.key)
    if (c.key === 'cat') setCategory('ALL')
    setApplied((a) => ({ ...a, ...reset }))
    setDraft((d) => ({ ...d, ...reset }))
  }

  const clearAll = () => {
    setChips([])
    setCategory('ALL')
    setApplied(NO_CRITERIA)
    setDraft(NO_CRITERIA)
    setTouched(true)
  }

  const sidebar = (
    <Sidebar
      category={category}
      setCategory={(c) => {
        setCategory(c)
        setPage(1)
      }}
      draft={draft}
      edit={edit}
      apply={apply}
      applyCount={touched ? draftCount : 48}
    />
  )

  return (
    <div className="bg-[#fcfaec]">
      {/* 1:1572 sub-header banner & breadcrumbs */}
      <div className="bg-[#f6f4e6] h-[28px]">
        <div className="max-w-[1280px] mx-auto h-full px-[16px] lg:px-[32px] flex items-center justify-between gap-[16px]">
          <nav aria-label="Breadcrumb" className={`${mono9} flex items-center gap-[4px] text-[#747875] whitespace-nowrap`}>
            <Link to={ROUTES.home} className="hover:text-[#0a0d0b]">HOME</Link>
            <span>/</span>
            <span>CATALOG</span>
            <span>/</span>
            <span className="font-bold text-[#0a0d0b]">CONCEPT 03: URBAN CURRENT</span>
          </nav>
          <div className={`${mono9} hidden md:flex items-center gap-[16px] text-[#444845] whitespace-nowrap`}>
            <span className="flex items-center gap-[4px]">
              <span className="size-[6px] rounded-full bg-[#4f644f] animate-pulse" />
              REAL-TIME INVENTORY SYNC
            </span>
            <span className="text-[#c4c7c3]">|</span>
            <span>LAT: 45.5152° N, LON: 122.6784° W</span>
          </div>
        </div>
      </div>

      {/* 1:1593 editorial catalog header */}
      <header className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] pt-[28px] lg:pt-[40px] pb-[20px] lg:pb-[24px] flex flex-col lg:flex-row lg:items-end lg:justify-between gap-[12px]">
        <div className="flex flex-col gap-[4px]">
          <div className="flex items-center gap-[8px]">
            <span className={`${mono9} font-bold bg-[#0a0d0b] text-[#fcfaec] h-[16px] px-[4px] flex items-center`}>SERIES 03</span>
            <span className={`${mono9} text-[#444845]`}>ARCHITECTURAL TECTONIC APPAREL</span>
          </div>
          <h1 className="font-display font-bold text-[34px] leading-[38px] lg:text-[48px] lg:leading-[52px] tracking-[-0.025em] text-[#0a0d0b] uppercase">
            SHOP ALL ARCHETYPES
          </h1>
        </div>
        <p className="flex items-baseline gap-[8px] whitespace-nowrap">
          <span className="font-mono font-bold text-[11px] lg:text-[12px] leading-[22px] tracking-[1.2px] text-[#0a0d0b] uppercase">
            [{items.length === CATALOG.length ? 48 : items.length} PIECES AVAILABLE]
          </span>
          <span className="font-sans text-[12px] lg:text-[13px] leading-[22px] text-[#444845] uppercase">EST. DISPATCH 24H</span>
        </p>
      </header>

      {/* 1:1606 control & filter toolbar */}
      <div className="border-b border-[#ebe8db]">
        <div className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] py-[8px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[8px]">
          <div className="flex items-center gap-[4px] overflow-x-auto [scrollbar-width:none] -mx-[16px] px-[16px] lg:mx-0 lg:px-0">
            <span className={`${mono9} text-[#444845] whitespace-nowrap pr-[4px]`}>ACTIVE FILTERS:</span>
            {chips.length === 0 && <span className={`${mono9} text-[#747875] whitespace-nowrap`}>NONE</span>}
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => removeChip(c)}
                aria-label={`Remove filter ${c.label}`}
                className={`${mono9} font-medium h-[21px] px-[8px] flex items-center gap-[4px] bg-[#ebe8db] text-[#0a0d0b] whitespace-nowrap hover:bg-[#dcdacd]`}
              >
                {c.label}
                <IconClose size={13} />
              </button>
            ))}
            {chips.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className={`${mono9} font-bold pl-[4px] text-[#a0401d] underline underline-offset-2 whitespace-nowrap hover:text-[#411400]`}
              >
                CLEAR ALL
              </button>
            )}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-[16px]">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className={`lg:hidden ${mono9} font-bold h-[28px] px-[10px] flex items-center gap-[6px] bg-[#0a0d0b] text-[#fcfaec]`}
            >
              <IconTune size={14} /> FILTERS
            </button>
            <label className="flex items-center gap-[4px]">
              <span className={`${mono9} text-[#444845]`}>SORT:</span>
              <span className="relative w-[160px] lg:w-[189px] h-[24px] bg-[#f6f4e6] flex items-center pl-[8px]">
                <span className={`${mono9} font-bold text-[#0a0d0b] truncate pr-[24px]`}>{SORTS[sort]}</span>
                <IconChevronDown size={16} className="absolute right-[4px] text-[#444845] pointer-events-none" />
                <select
                  aria-label="Sort products"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                >
                  {Object.entries(SORTS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </span>
            </label>
            <div className="hidden lg:flex items-center gap-[4px] pl-[12px]">
              <span className={`${mono9} text-[#444845] pr-[4px]`}>GRID:</span>
              <button
                type="button"
                aria-label="3 column grid"
                aria-pressed={!dense}
                onClick={() => setDense(false)}
                className={`size-[28px] flex items-center justify-center ${!dense ? 'bg-[#0a0d0b] text-[#fcfaec]' : 'bg-[#f0eee1] text-[#444845] hover:bg-[#ebe8db]'}`}
              >
                <IconGrid size={16} />
              </button>
              <button
                type="button"
                aria-label="4 column grid"
                aria-pressed={dense}
                onClick={() => setDense(true)}
                className={`size-[28px] flex items-center justify-center ${dense ? 'bg-[#0a0d0b] text-[#fcfaec]' : 'bg-[#f0eee1] text-[#444845] hover:bg-[#ebe8db]'}`}
              >
                <IconViewAgenda size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 1:1648 sidebar + products */}
      <section className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] pt-[16px] lg:pt-[40px] pb-[48px] lg:pb-[40px] flex gap-[40px] items-start">
        <aside className="hidden lg:block w-[274px] shrink-0 sticky top-[128px]">{sidebar}</aside>

        <div id="catalog-grid" className="flex-1 min-w-0 scroll-mt-[128px]">
          {items.length > 0 ? (
            <div className={`grid grid-cols-2 gap-[8px] md:gap-[16px] ${dense ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
              {items.map((p) => (
                <ProductCard
                  key={p.id}
                  p={p}
                  dense={dense}
                  liked={!!liked[p.id]}
                  onLike={() => setLiked((l) => ({ ...l, [p.id]: !l[p.id] }))}
                />
              ))}
            </div>
          ) : (
            <div className="bg-[#f6f4e6] py-[64px] flex flex-col items-center gap-[12px] text-center px-[16px]">
              <p className={`${mono9} text-[#444845]`}>NO ARCHETYPES MATCH THESE CRITERIA</p>
              <button type="button" onClick={clearAll} className={`${mono9} font-bold underline underline-offset-4 text-[#0a0d0b]`}>
                RESET ALL FILTERS
              </button>
            </div>
          )}

          {/* 1:2015 pagination */}
          <div className="mt-[40px] pt-[40px] lg:pt-[40px] flex flex-col md:flex-row md:items-center md:justify-between gap-[16px]">
            <p className={`${mono9} text-[#444845]`}>
              SHOWING <b className="text-[#0a0d0b]">{(page - 1) * 9 + 1}–{(page - 1) * 9 + items.length}</b> OF{' '}
              <b className="text-[#0a0d0b]">48</b> ARCHIVE PIECES
            </p>
            <nav aria-label="Pagination" className="flex items-center gap-[4px]">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={page === n ? 'page' : undefined}
                  onClick={() => {
                    setPage(n)
                    document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className={`w-[46px] h-[30px] font-mono text-[11px] leading-[14px] tracking-[0.5px] ${
                    page === n ? 'bg-[#0a0d0b] text-[#fcfaec]' : 'bg-[#f0eee1] text-[#0a0d0b] hover:bg-[#ebe8db]'
                  }`}
                >
                  {String(n).padStart(2, '0')}
                </button>
              ))}
              <span className="px-[6px] font-mono text-[11px] text-[#747875]">...</span>
              <button
                type="button"
                onClick={() => {
                  setPage((n) => Math.min(4, n + 1))
                  document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="h-[32px] px-[16px] bg-[#ebe8db] flex items-center gap-[6px] font-mono font-bold text-[11px] leading-[14px] tracking-[0.5px] text-[#0a0d0b] hover:bg-[#dcdacd]"
              >
                NEXT <IconArrowRight size={14} />
              </button>
            </nav>
          </div>
        </div>
      </section>

      <Lookbook />

      {/* mobile filter sheet */}
      {filtersOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" aria-label="Close filters" className="absolute inset-0 bg-[#0a0d0b]/50" onClick={() => setFiltersOpen(false)} />
          <div className="relative max-h-[88vh] overflow-y-auto bg-[#f6f4e6]">
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setFiltersOpen(false)}
              className="absolute right-[12px] top-[16px] size-[32px] flex items-center justify-center text-[#0a0d0b] z-10"
            >
              <IconClose size={18} />
            </button>
            {sidebar}
          </div>
        </div>
      )}
    </div>
  )
}

function Sidebar({
  category,
  setCategory,
  draft,
  edit,
  apply,
  applyCount,
}: {
  category: Category | 'ALL'
  setCategory: (c: Category | 'ALL') => void
  draft: Criteria
  edit: (p: Partial<Criteria>) => void
  apply: () => void
  applyCount: number
}) {
  const label = `${mono9} text-[#444845]`
  return (
    <div className="bg-[#f6f4e6] p-[24px] flex flex-col gap-[24px]">
      <div className="h-[26px] flex items-start justify-between">
        <p className="flex items-center gap-[4px] font-mono font-bold text-[11px] leading-[18px] tracking-[0.55px] text-[#0a0d0b] uppercase">
          <IconTune size={18} /> FILTERS
        </p>
        <span className={`${mono9} text-[#444845] pt-[3px] pr-[40px] lg:pr-0`}>48 MATCHES</span>
      </div>

      {/* 01 category */}
      <div className="flex flex-col gap-[8px]">
        <p className={label}>01 // ARCHETYPE CATEGORY</p>
        <ul className="flex flex-col gap-[4px]">
          {CATEGORIES.map((c) => (
            <li key={c.key}>
              <button
                type="button"
                aria-pressed={category === c.key}
                onClick={() => setCategory(c.key)}
                className={`w-full h-[22px] px-[4px] flex items-center justify-between font-mono text-[11px] leading-[14px] tracking-[0.66px] uppercase text-[#0a0d0b] ${
                  category === c.key ? 'bg-[#ebe8db] font-bold' : 'font-medium hover:bg-[#ebe8db]/60'
                }`}
              >
                {c.label}
                <span className={`${mono9} text-[#747875] font-normal`}>{c.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* 02 sizes */}
      <div className="flex flex-col gap-[8px]">
        <div className="flex items-center justify-between">
          <p className={label}>02 // SIZING MATRIX</p>
          <Link to={ROUTES.hoodie} className={`${mono9} text-[#444845] underline underline-offset-2 hover:text-[#0a0d0b]`}>SPEC CHART</Link>
        </div>
        <div className="flex gap-[4px]">
          {SIZES.map((s) => {
            const disabled = s === 'XXL'
            const on = draft.size === s
            return (
              <button
                key={s}
                type="button"
                disabled={disabled}
                aria-pressed={on}
                onClick={() => edit({ size: on ? null : s })}
                className={`flex-1 h-[30px] font-mono font-bold text-[11px] leading-[14px] ${
                  on ? 'bg-[#0a0d0b] text-[#fcfaec]' : disabled ? 'bg-[#fcfaec]/50 text-[#c4c7c3] cursor-not-allowed' : 'bg-[#fcfaec] text-[#0a0d0b] hover:bg-white'
                }`}
              >
                {s}
              </button>
            )
          })}
        </div>
      </div>

      {/* 03 pigments */}
      <div className="flex flex-col gap-[8px]">
        <p className={label}>03 // PIGMENT SPECTRUM</p>
        <div className="flex gap-[8px] items-start">
          {PIGMENTS.map((pg) => {
            const on = draft.pigment === pg.key
            return (
              <button
                key={pg.key}
                type="button"
                aria-pressed={on}
                aria-label={`Pigment ${pg.key}`}
                onClick={() => edit({ pigment: on ? null : pg.key })}
                className={`flex flex-col items-center gap-[2px] p-[2px] border-2 ${on ? 'border-[#0a0d0b]' : 'border-transparent'}`}
              >
                <span className="block size-[18px]" style={{ background: pg.hex }} />
                <span className={`font-mono text-[7px] leading-[10px] ${on ? 'text-[#0a0d0b] font-bold' : 'text-[#444845]'}`}>{pg.key}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 04 price range */}
      <div className="flex flex-col gap-[8px]">
        <p className={label}>04 // PRICE RANGE ($USD)</p>
        <div className="flex flex-col gap-[10px] pt-[14px]">
          <div className="relative h-[4px] bg-[#ebe8db]">
            <span
              className="absolute top-0 h-full bg-[#0a0d0b]/20"
              style={{ left: `${Math.min(100, (draft.min / 500) * 100)}%`, right: `${100 - Math.min(100, (draft.max / 500) * 100)}%` }}
            />
          </div>
          <div className="flex items-center gap-[8px]">
            <PriceInput label="Minimum price" value={draft.min} onChange={(v) => edit({ min: v })} />
            <span className="font-mono text-[11px] text-[#c4c7c3]">–</span>
            <PriceInput label="Maximum price" value={draft.max} onChange={(v) => edit({ max: v })} />
          </div>
        </div>
      </div>

      {/* 05 specs */}
      <div className="flex flex-col gap-[8px]">
        <p className={label}>05 // TECHNICAL SPECS</p>
        <div className="flex flex-col gap-[6px]">
          {SPECS.map((s) => {
            const on = draft.specs.includes(s)
            return (
              <label key={s} className="flex items-center gap-[4px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => edit({ specs: on ? draft.specs.filter((x) => x !== s) : [...draft.specs, s] })}
                  className="appearance-none size-[14px] border border-[#0a0d0b] bg-[#fcfaec] checked:bg-[#0a0d0b] cursor-pointer"
                />
                <span className={`${mono9} text-[#0a0d0b]`}>{s}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* 06 availability */}
      <div className="flex flex-col gap-[8px]">
        <p className={label}>06 // LOGISTICS ARCHIVE</p>
        <div className="flex flex-col gap-[6px]">
          {STATUSES.map((s) => (
            <label key={s.key} className="flex items-center gap-[4px] cursor-pointer">
              <input
                type="radio"
                name="logistics"
                checked={draft.status === s.key}
                onChange={() => edit({ status: s.key })}
                className="appearance-none size-[14px] rounded-full border border-[#0a0d0b] bg-[#fcfaec] checked:bg-[#0a0d0b] checked:shadow-[inset_0_0_0_2px_#fcfaec] cursor-pointer"
              />
              <span className={`${mono9} text-[#0a0d0b]`}>{s.label}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={apply}
        className={`${mono9} font-bold h-[28px] bg-[#0a0d0b] text-[#fcfaec] hover:bg-[#202321] active:scale-[0.99] transition`}
      >
        APPLY CRITERIA [{applyCount}]
      </button>
    </div>
  )
}

function PriceInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex-1 h-[24px] bg-[#fcfaec] flex items-center justify-center font-mono text-[9px] text-[#0a0d0b]">
      <span aria-hidden>$</span>
      <input
        aria-label={label}
        inputMode="numeric"
        value={value >= 10000 ? '' : `${value}.00`}
        placeholder="ANY"
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/[^\d]/g, '').replace(/00$/, ''), 10)
          onChange(Number.isFinite(n) ? n : label.startsWith('Max') ? 10000 : 0)
        }}
        className="w-[56px] bg-transparent text-center outline-none"
      />
    </label>
  )
}

function ProductCard({ p, dense, liked, onLike }: { p: ShopItem; dense: boolean; liked: boolean; onLike: () => void }) {
  const tone = {
    dark: 'bg-[#0a0d0b] text-[#fcfaec]',
    light: 'bg-[#fcfaec] text-[#0a0d0b] shadow-[0_1px_2px_rgba(0,0,0,0.05)]',
    moss: 'bg-[#4f644f] text-[#fcfaec]',
    alert: 'bg-[#ba1a1a] text-[#fcfaec]',
    peach: 'bg-[#ffb596] text-[#0a0d0b]',
  }
  return (
    <article className="group flex flex-col bg-[#f6f4e6]">
      <div className="relative aspect-[290/387] overflow-hidden bg-[#ebe8db]">
        <Link to={ROUTES.hoodie} aria-label={p.name}>
          <img alt={p.name} src={p.image} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        </Link>
        <div className="absolute left-[4px] top-[4px] flex flex-col items-start gap-[4px] pointer-events-none">
          {p.badges.map((b) => (
            <span key={b.label} className={`${mono9} font-bold h-[16px] px-[4px] flex items-center gap-[4px] ${tone[b.tone]}`}>
              {b.dot && <span className="size-[5px] rounded-full bg-current" />}
              {b.label}
            </span>
          ))}
        </div>
        <button
          type="button"
          aria-label={liked ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
          aria-pressed={liked}
          onClick={onLike}
          className={`absolute right-[4px] top-[4px] size-[32px] flex items-center justify-center transition-colors ${liked ? 'bg-[#ffb596]' : 'bg-[#fcfaec] hover:bg-white'}`}
        >
          <img alt="" src={imgHeart} className="block size-[18px]" />
        </button>
        <span className={`${mono9} hidden sm:flex absolute left-[4px] bottom-[4px] h-[18px] px-[4px] items-center bg-[#0a0d0b]/75 text-[#fcfaec] pointer-events-none`}>
          {p.overlay}
        </span>
      </div>
      <div className="flex-1 flex flex-col p-[10px] md:p-[16px]">
        <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-x-[8px] ${mono9} text-[#444845]`}>
          <span className="truncate">SKU: {p.sku}</span>
          <span className={`truncate ${dense ? 'lg:hidden' : ''}`}>{p.trait}</span>
        </div>
        <h3 className={`mt-[2px] font-display font-bold text-[14px] leading-[18px] md:text-[18px] md:leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase ${dense ? 'lg:text-[15px] lg:leading-[20px]' : ''}`}>
          <Link to={ROUTES.hoodie} className="hover:underline underline-offset-4">{p.name}</Link>
        </h3>
        <div className="mt-auto pt-[4px] flex flex-wrap items-center justify-between gap-x-[8px]">
          <span className="font-mono font-bold text-[12px] md:text-[13px] leading-[20px] tracking-[0.3px] text-[#0a0d0b]">${p.price.toFixed(2)}</span>
          <span className={`${mono9} ${p.noteTone === 'alert' ? 'text-[#ba1a1a] font-bold' : 'text-[#444845]'}`}>{p.note}</span>
        </div>
      </div>
    </article>
  )
}

function Lookbook() {
  return (
    <section className="bg-[#f6f4e6]">
      <div className="max-w-[1280px] mx-auto px-[16px] lg:px-[32px] py-[48px] lg:pt-[64px] lg:pb-[64px] flex flex-col lg:flex-row lg:items-center gap-[32px] lg:gap-[40px]">
        <div className="lg:w-[483px] shrink-0 flex flex-col">
          <p className={`${mono9} flex items-center gap-[4px] text-[#444845]`}>
            <span className="size-[8px] bg-[#ffb596]" /> LOOKBOOK DIRECT // 45°30'55"N 122°40'42"W
          </p>
          <h2 className="mt-[15px] font-display font-bold text-[28px] leading-[32px] lg:text-[32px] lg:leading-[38.5px] tracking-[-0.025em] text-[#0a0d0b] uppercase">
            BORN FROM CHAOS. BUILT FOR MOVEMENT.
          </h2>
          <p className="mt-[15px] font-sans text-[14px] leading-[23px] text-[#444845]">
            Every garment in Concept 03 is manufactured under tectonic parameters: heavy gauge combed Peruvian cottons,
            20,000mm hydrostatic waterproof shells, and ballistic Cordura reinforcements designed to withstand asphalt
            wear and metropolitan flux.
          </p>
          <div className="mt-[20px] flex flex-wrap gap-[16px]">
            <Link
              to={ROUTES.about}
              className={`${mono9} font-bold h-[28px] px-[24px] flex items-center bg-[#0a0d0b] text-[#fcfaec] hover:bg-[#202321]`}
            >
              READ THE MANIFESTO
            </Link>
            <Link
              to={ROUTES.home}
              className={`${mono9} font-bold h-[28px] px-[24px] flex items-center bg-[#fcfaec] text-[#0a0d0b] hover:bg-white`}
            >
              VIEW CAMPAIGN 03
            </Link>
          </div>
        </div>
        <div className="flex-1 grid grid-cols-2 gap-[8px] lg:gap-[17px] items-start">
          <img
            alt="Campaign 03 — waterfront at dusk, city skyline"
            src="/assets/img/2365de1991c7.jpg"
            loading="lazy"
            className="w-full aspect-[338/423] object-cover shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] lg:mt-[24px]"
          />
          <img
            alt="Detail — moulded zipper pull on heavy knit"
            src="/assets/img/dc3735e5bffb.jpg"
            loading="lazy"
            className="w-full aspect-[338/423] object-cover shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)]"
          />
        </div>
      </div>
    </section>
  )
}
