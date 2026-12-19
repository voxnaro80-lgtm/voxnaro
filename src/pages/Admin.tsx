import { useEffect, useMemo, useRef, useState } from 'react'
import { CoordinateBar, Sidebar, TopHeader } from './admin/Chrome'
import { AUDIT_SEED, SPECIMENS, type AuditEntry, type Specimen } from './admin/data'
import { InventoryTable } from './admin/InventoryTable'
import { AuditTrail, DepletionChart, KpiCards, QuickBatch, RegionalHubs } from './admin/Panels'
import { Ico, mono9, mono10, nowUtc } from './admin/ui'

// Figma screen 1:3829 — Admin Inventory & Stock Velocity Console.
export default function Admin() {
  const [navOpen, setNavOpen] = useState(false)
  const [rows, setRows] = useState<Specimen[]>(SPECIMENS)
  const [audit, setAudit] = useState<AuditEntry[]>(AUDIT_SEED)
  const [auditOpen, setAuditOpen] = useState(false)
  const [target, setTarget] = useState(SPECIMENS[0].id)
  const [toast, setToast] = useState<string | null>(null)
  const [syncAgo, setSyncAgo] = useState(34)
  const dockRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = 'VOXNARO — Admin Inventory & Stock Velocity Console'
    const t = window.setInterval(() => setSyncAgo((s) => (s >= 59 ? 0 : s + 1)), 1000)
    return () => window.clearInterval(t)
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3600)
    return () => window.clearTimeout(t)
  }, [toast])

  const log = (text: string, who = 'OP: #VX-9082') => setAudit((a) => [{ who, time: nowUtc(), body: [{ text }] }, ...a])

  const critical = useMemo(
    () =>
      rows
        .filter((r) => r.status.tone === 'crit' || r.status.tone === 'critSolid')
        .sort((a, b) => b.onHand - a.onHand)
        .map((r) => ({ name: r.id === 'c03-hd-01' ? 'C-03 Kinetic Hoodie (Asphalt)' : r.id === 'c03-crg-20' ? 'Ballistic Cargo (Concrete)' : r.name, left: r.onHand })),
    [rows],
  )

  const restock = (id: string) => {
    setRows((rs) =>
      rs.map((r) => {
        if (r.id !== id) return r
        const onHand = Math.min(r.capacity, r.onHand + 50)
        const ratio = onHand / r.capacity
        const status: Specimen['status'] = ratio < 0.15 ? r.status : ratio < 0.3 ? { label: 'MODERATE', tone: 'neutral' } : { label: 'HEALTHY', tone: 'ok' }
        return { ...r, onHand, status }
      }),
    )
    const r = rows.find((x) => x.id === id)!
    log(`Restocked ${r.sku} +50 units into Portland vault.`)
    setToast(`${r.sku} RESTOCKED +50 UNITS.`)
  }

  const exportCsv = () => {
    const head = ['SKU', 'NAME', 'COLOUR', 'CATEGORY', 'ON_HAND', 'CAPACITY', 'BURN_RATE', 'HELD', 'STATUS']
    const lines = rows.map((r) => [r.sku, r.name, r.colour, r.category, r.onHand, r.capacity, r.burn.rate, r.held, r.status.label].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
    const blob = new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'voxnara-drop03-manifest.csv'
    a.click()
    URL.revokeObjectURL(a.href)
    log('Exported Drop 03 inventory manifest (CSV).')
  }

  return (
    <div className="min-h-screen bg-[#fcfaec] text-[#0a0d0b]">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} onNav={(l) => { setNavOpen(false); setToast(`${l} — MODULE OFFLINE IN THIS DESIGN PREVIEW.`) }} />
      <div className="lg:pl-[288px] min-w-0">
        <TopHeader onMenu={() => setNavOpen(true)} onAction={setToast} />
        <CoordinateBar />

        <main className="px-[16px] md:px-[32px] pb-[64px]">
          {/* 1:3846 executive header */}
          <div className="pt-[24px] pb-[16px] flex flex-col xl:flex-row xl:items-end xl:justify-between gap-[20px]">
            <div className="max-w-[460px]">
              <p className={`${mono10} md:text-[11px] text-[#444845]`}>
                ARCHIVE DIRECTIVE 03 / SYSTEM MATRIX / <b className="text-[#0a0d0b]">LIVE TELEMETRY</b>
              </p>
              <h1 className="mt-[4px] font-display font-bold text-[26px] leading-[32px] md:text-[32px] md:leading-[40px] tracking-[-0.025em] uppercase">
                INVENTORY MATRIX // STOCK VELOCITY
              </h1>
              <p className="mt-[8px] font-sans text-[13px] md:text-[14px] leading-[20px] text-[#444845]">
                Drop 03: Urban Current Allocations, Regional Warehouse Depletion, and Real-Time Replenishment Triggers.
              </p>
            </div>
            <div className="flex flex-col items-start xl:items-end gap-[8px] xl:w-[437px]">
              <div className="flex flex-wrap gap-[4px]">
                <button type="button" onClick={exportCsv} className={`${mono10} md:text-[11px] h-[36px] px-[16px] flex items-center gap-[8px] bg-[#f0eee1] hover:bg-[#ebe8db]`}>
                  <Ico name="download" size={16} /> EXPORT MANIFEST (CSV)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    log('Triggered restock batch for all SKUs under 15% buffer.', 'SYSTEM AUTOMATION')
                    setToast(`RESTOCK BATCH QUEUED FOR ${critical.length} CRITICAL SPECIMENS.`)
                  }}
                  className={`${mono10} md:text-[11px] h-[36px] px-[16px] flex items-center gap-[8px] bg-[#f0eee1] hover:bg-[#ebe8db]`}
                >
                  <Ico name="bolt" size={16} /> TRIGGER RESTOCK BATCH
                </button>
              </div>
              <button
                type="button"
                onClick={() => setToast('SPECIMEN REGISTRATION FORM IS NOT PART OF THIS DESIGN PREVIEW.')}
                className={`${mono10} md:text-[11px] font-bold h-[38px] px-[24px] flex items-center gap-[8px] bg-[#0a0d0b] text-[#fcfaec] hover:bg-[#202321] xl:self-start`}
              >
                <Ico name="plus" size={16} /> + REGISTER NEW SPECIMEN
              </button>
            </div>
          </div>

          {/* 1:3881 telemetry badges */}
          <div className={`${mono9} flex flex-wrap gap-[4px] pb-[24px] text-[#0a0d0b]`}>
            <span className="h-[20px] px-[8px] flex items-center gap-[6px] bg-[#ebe8db]">
              <span className="size-[6px] rounded-full bg-[#4f644f]" /> <b>LIVE ARCHIVE SYNC:</b> ACTIVE ({syncAgo}S AGO)
            </span>
            <span className="h-[22px] px-[8px] flex items-center gap-[6px] bg-[#ebe8db]">
              <Ico name="hub" size={12} /> <b>GLOBAL NODES:</b> 3 SYNCHRONIZED
            </span>
            <span className="h-[22px] px-[8px] flex items-center gap-[6px] bg-[#ebe8db]">
              <Ico name="sku" size={12} /> <b>TOTAL SKU COUNT:</b> 48 ARCHETYPES
            </span>
            <span className="h-[22px] px-[8px] flex items-center gap-[6px] bg-[#411400] text-[#ffb596] font-bold">
              <Ico name="flame" size={12} /> DEPLETION SURGE: URBAN CURRENT VELOCITY ACTIVE
            </span>
          </div>

          <div className="flex flex-col gap-[24px]">
            <KpiCards critical={critical} />
            <div className="grid grid-cols-1 lg:grid-cols-[613fr_299fr] gap-[16px]">
              <DepletionChart />
              <RegionalHubs onSync={() => log('Rebalanced cross-node allocation — APAC corridor reinforced from Berlin.', 'SYSTEM AUTOMATION')} />
            </div>
            <InventoryTable
              rows={rows}
              onRestock={restock}
              onTransfer={(id) => {
                setTarget(id)
                dockRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }}
              onBulk={(l, ids) => {
                log(`${l === 'REALLOCATE HUB' ? 'Queued hub re-allocation' : 'Opened price/tier adjustment'} for ${ids.length} specimen${ids.length > 1 ? 's' : ''}.`)
                setToast(`${l}: ${ids.length} SPECIMEN${ids.length > 1 ? 'S' : ''} QUEUED.`)
              }}
              onMore={(s) => setToast(`${s.sku} — ${s.onHand}/${s.capacity} ON HAND · ${s.held} HELD · ${s.burn.rate}`)}
            />
            <div ref={dockRef} className="grid grid-cols-1 lg:grid-cols-[535fr_377fr] gap-[16px]">
              <QuickBatch
                target={target}
                setTarget={setTarget}
                onShift={(msg) => {
                  log(msg)
                  setToast('BATCH DISPATCHED — SEE AUDIT TRAIL.')
                }}
              />
              <AuditTrail entries={audit} expanded={auditOpen} onToggle={() => setAuditOpen((v) => !v)} />
            </div>
          </div>
        </main>
      </div>

      {toast && (
        <div role="status" className={`${mono9} font-bold fixed z-[60] bottom-[16px] left-1/2 -translate-x-1/2 lg:left-[calc(50%+144px)] max-w-[calc(100vw-32px)] px-[16px] py-[10px] bg-[#0a0d0b] text-[#fcfaec] shadow-[3px_3px_0_0_#c47653] flex items-center gap-[12px]`}>
          {toast}
          <button type="button" aria-label="Dismiss" onClick={() => setToast(null)} className="text-[14px] leading-none">×</button>
        </div>
      )}
    </div>
  )
}
