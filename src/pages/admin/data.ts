// Admin Inventory & Stock Velocity Console — data from Figma 1:3829 (export: Input/VOXNARO — Admin ….png)

export type Tone = 'crit' | 'critSolid' | 'ok' | 'neutral' | 'warn'
export type Burn = 'flame' | 'arrow' | 'bolt' | 'cycle' | 'clock' | 'trend'

export interface SizeCell {
  label: string
  tone?: 'crit' | 'empty'
}

export interface Specimen {
  id: string
  name: string
  sku: string
  colour: string
  category: string
  image: string
  fabric: [string, ...string[]]
  sizes: SizeCell[]
  onHand: number
  capacity: number
  burn: { icon: Burn; rate: string; label: string; hot?: boolean }
  held: number
  status: { label: string; tone: Tone }
  fabricKey: 'FLEECE' | 'COTTON' | 'CORDURA' | 'MERINO' | 'MEMBRANE' | 'NYLON'
  ready: boolean
  vault: boolean
}

export const SPECIMENS: Specimen[] = [
  {
    id: 'c03-hd-01', name: 'C-03 KINETIC HOODIE', sku: 'C03-HD-01', colour: 'ASPHALT BLACK', category: 'HOODIES & SWEATS',
    image: '/assets/img/19f737332885.jpg', fabric: ['480 GSM LOOPBACK FLEECE', 'FLUOROCARBON DWR SHIELD', 'TIGHT-KNIT GAUGE 24'],
    sizes: [{ label: 'S:02' }, { label: 'M:04' }, { label: 'L:01', tone: 'crit' }, { label: 'XL:07' }],
    onHand: 14, capacity: 500, burn: { icon: 'flame', rate: '18 U/HR', label: 'HIGH VELOCITY', hot: true }, held: 8,
    status: { label: 'CRITICAL (14 LEFT)', tone: 'crit' }, fabricKey: 'FLEECE', ready: true, vault: false,
  },
  {
    id: 'c03-tee-04', name: 'RIVER CONTOUR RELAXED TEE', sku: 'C03-TEE-04', colour: 'STONE SAND', category: 'HEAVYWEIGHT TEES',
    image: '/assets/img/a703b964802c.jpg', fabric: ['310 GSM COMBED ORGANIC COTTON', 'RAW EDGE OVERLOCK HEM', 'PRE-SHRUNK COMPACT'],
    sizes: [{ label: 'S:24' }, { label: 'M:48' }, { label: 'L:52' }, { label: 'XL:18' }],
    onHand: 142, capacity: 350, burn: { icon: 'arrow', rate: '6.4 U/HR', label: 'STEADY RUN' }, held: 12,
    status: { label: 'HEALTHY', tone: 'ok' }, fabricKey: 'COTTON', ready: true, vault: false,
  },
  {
    id: 'c03-crg-20', name: 'BALLISTIC CARGO PANT', sku: 'C03-CRG-20', colour: 'CONCRETE GREY', category: 'TACTICAL BOTTOMS',
    image: '/assets/img/e22d1f0efd0c.jpg', fabric: ['CORDURA® RIPSTOP 500D', 'FIDLOCK® V-BUCKLE MOUNT', 'WATER RESISTANT 10K'],
    sizes: [{ label: '30:01', tone: 'crit' }, { label: '32:02', tone: 'crit' }, { label: '34:03', tone: 'crit' }, { label: '36:00', tone: 'empty' }],
    onHand: 6, capacity: 250, burn: { icon: 'bolt', rate: '14.8 U/HR', label: 'EXHAUSTION IMMINENT', hot: true }, held: 4,
    status: { label: 'CRITICAL (6 UNITS)', tone: 'critSolid' }, fabricKey: 'CORDURA', ready: false, vault: false,
  },
  {
    id: 'c03-mkn-08', name: 'CHAOS THERMAL MOCKNECK', sku: 'C03-MKN-08', colour: 'DEEP MOSS', category: 'BASE LAYERS',
    image: '/assets/img/f97693bd7c4d.jpg', fabric: ['MERINO BLEND WAFFLE TECH', 'TACTICAL THUMBHOLE EXTENSIONS', 'MICROBIAL BARRIER 2.0'],
    sizes: [{ label: 'S:18' }, { label: 'M:26' }, { label: 'L:32' }, { label: 'XL:12' }],
    onHand: 88, capacity: 180, burn: { icon: 'cycle', rate: '4.1 U/HR', label: 'BALANCED' }, held: 2,
    status: { label: 'OPTIMAL', tone: 'ok' }, fabricKey: 'MERINO', ready: true, vault: false,
  },
  {
    id: 'c03-shl-01', name: 'HYDRO-TECH STORM SHELL', sku: 'C03-SHL-01', colour: 'RIVER SLATE', category: 'OUTERWEAR / 3L MEMBRANE',
    image: '/assets/img/6c3e42127963.jpg', fabric: ['3-PLY PTX MEMBRANE 20K/20K', 'YKK AQUAGUARD® REVERSE ZIPS', 'TAPED SEAMS 13MM'],
    sizes: [{ label: 'S:04' }, { label: 'M:08' }, { label: 'L:09' }, { label: 'XL:03', tone: 'crit' }],
    onHand: 24, capacity: 120, burn: { icon: 'clock', rate: '3.2 U/HR', label: 'WATCHLIST' }, held: 6,
    status: { label: 'MODERATE', tone: 'neutral' }, fabricKey: 'MEMBRANE', ready: true, vault: true,
  },
  {
    id: 'c03-bag-02', name: 'VOX MODULAR CHEST BAG', sku: 'C03-BAG-02', colour: 'CORDURA 1000D', category: 'BALLISTIC ACCESSORIES',
    image: '/assets/img/e20b841f7f37.jpg', fabric: ['CORDURA® 1000D MIL-SPEC', 'AUSTRIALPIN COBRA® HARDWARE', 'LASER CUT MOLLE GRID'],
    sizes: [{ label: 'OS (ONE SIZE): 19' }],
    onHand: 19, capacity: 200, burn: { icon: 'flame', rate: '11.5 U/HR', label: 'REORDER IN FLIGHT', hot: true }, held: 5,
    status: { label: 'REORDER TRIGGERED', tone: 'warn' }, fabricKey: 'CORDURA', ready: false, vault: true,
  },
  {
    id: 'c03-trk-09', name: 'FLUVIA TRACK PANT', sku: 'C03-TRK-09', colour: 'DEEP MOSS', category: 'TACTICAL BOTTOMS',
    image: '/assets/img/bbcc662fa563.jpg', fabric: ['DOUBLE-WEAVE STRETCH NYLON', 'DYNAMIC TOPOGRAPHY KNEE CURVE', 'ELASTOMER RECOVERY 98%'],
    sizes: [{ label: 'S:14' }, { label: 'M:36' }, { label: 'L:30' }, { label: 'XL:15' }],
    onHand: 95, capacity: 220, burn: { icon: 'trend', rate: '7.8 U/HR', label: 'HEALTHY DISPATCH' }, held: 7,
    status: { label: 'HEALTHY', tone: 'ok' }, fabricKey: 'NYLON', ready: true, vault: false,
  },
]

export const CATEGORY_OPTS = ['ALL GARMENTS', ...Array.from(new Set(SPECIMENS.map((s) => s.category)))]
export const FABRIC_OPTS = ['ALL TECH', 'FLEECE', 'COTTON', 'CORDURA', 'MERINO', 'MEMBRANE', 'NYLON']
export const SIZE_OPTS = ['ALL MATRICES', 'ALPHA (S–XL)', 'WAIST (30–36)', 'ONE SIZE']

export const NAV = [
  { id: 'overview', label: 'OVERVIEW / ANALYTICS', icon: 'trend' },
  { id: 'inventory', label: 'INVENTORY & STOCK VELOCITY', icon: 'box' },
  { id: 'catalog', label: 'GARMENT CATALOG & DROPS', icon: 'shirt' },
  { id: 'dispatch', label: 'DISPATCH & ORDERS', icon: 'truck' },
  { id: 'drops', label: 'DROPS & ALLOCATIONS', icon: 'layers' },
  { id: 'labs', label: 'SUPPLY CHAIN & LABS', icon: 'flask' },
  { id: 'vip', label: 'CUSTOMERS & VIP VAULT KEYS', icon: 'key' },
  { id: 'settings', label: 'SYSTEM SETTINGS & HARDWARE APIS', icon: 'chip' },
] as const

export const HUBS = [
  { name: 'PORTLAND HUB (NA VAULT)', units: 1840, pct: 68, bar: 'bg-[#0a0d0b]', swatch: 'bg-[#4f644f]', note: 'OPTIMAL LOAD', noteTone: 'text-[#444845]' },
  { name: 'TOKYO SHINJUKU (APAC)', units: 1420, pct: 82, bar: 'bg-[#c47653]', swatch: 'bg-[#c47653]', note: 'HIGH VELOCITY', noteTone: 'text-[#c47653]' },
  { name: 'BERLIN KREUZBERG (EMEA)', units: 1560, pct: 54, bar: 'bg-[#4f644f]', swatch: 'bg-[#747875]', note: 'RESERVE SURPLUS', noteTone: 'text-[#444845]' },
]

// Depletion curves in chart space (581 × 256). The hourly set follows the design exactly.
export interface CurvePoint { x: number; y: number; label: string; dot?: 'ink' | 'accent' | 'crit' }
const fmt = (n: number) => n.toLocaleString('en-US')
const derive = (pts: [number, number][], unit: string, span: number): CurvePoint[] =>
  pts.map(([x, y]) => {
    const pct = Math.max(0, Math.min(99.9, ((y - 33) / 144) * 85))
    return { x, y, label: `${unit}${Math.round(((x - 16) / 549) * span)}: ${fmt(Math.round(4820 * (pct / 100)))} UNITS SOLD (-${pct.toFixed(1)}%)` }
  })

export const CURVES: Record<'hourly' | 'daily' | 'regional', CurvePoint[]> = {
  hourly: [
    { x: 16, y: 33, label: 'T+0H: 0 UNITS SOLD (0.0%)' },
    { x: 80, y: 46, label: 'T+6H: 880 UNITS SOLD (-18.3%)' },
    { x: 140, y: 76, label: 'T+18H: 2,420 UNITS SOLD (-49.7%)', dot: 'ink' },
    { x: 205, y: 106, label: 'T+24H: 2,960 UNITS SOLD (-61.4%)' },
    { x: 263, y: 112, label: 'T+30H: 3,180 UNITS SOLD (-66.0%)', dot: 'ink' },
    { x: 322, y: 120, label: 'T+34H: 3,310 UNITS SOLD (-68.7%)' },
    { x: 387, y: 153, label: 'T+38H: 3,650 UNITS SOLD (-75.7%)', dot: 'accent' },
    { x: 452, y: 178, label: 'T+42H: 3,980 UNITS SOLD (-82.6%)' },
    { x: 511, y: 183, label: 'T+45H: 4,120 UNITS SOLD (-85.5%)', dot: 'crit' },
    { x: 565, y: 202, label: 'T+48H: 4,300 UNITS SOLD (-89.2%)' },
  ],
  daily: derive([[16, 33], [94, 58], [172, 70], [250, 96], [328, 104], [406, 131], [484, 150], [565, 168]], 'DAY ', 7).map((p, i) =>
    i === 2 ? { ...p, dot: 'ink' } : i === 4 ? { ...p, dot: 'ink' } : i === 6 ? { ...p, dot: 'accent' } : p,
  ),
  regional: derive([[16, 33], [110, 52], [204, 88], [298, 92], [392, 126], [486, 166], [565, 190]], 'NODE T+', 48).map((p, i) =>
    i === 2 ? { ...p, dot: 'ink' } : i === 4 ? { ...p, dot: 'accent' } : i === 5 ? { ...p, dot: 'crit' } : p,
  ),
}

export interface AuditEntry { who: string; time: string; body: { text: string; mark?: 'bold' | 'crit' }[] }
export const AUDIT_SEED: AuditEntry[] = [
  { who: 'OP: #VX-9082', time: '14:22:08 UTC', body: [{ text: 'Adjusted ' }, { text: 'C03-HD-01', mark: 'bold' }, { text: ' reserve +20 units for VIP Vault holdout.' }] },
  { who: 'SYSTEM AUTOMATION', time: '13:58:41 UTC', body: [{ text: 'Triggered reorder notice for ' }, { text: 'C03-CRG-20', mark: 'crit' }, { text: ' (Capacity below 15%).' }] },
  { who: 'OP: #VX-4410', time: '13:12:19 UTC', body: [{ text: 'Dispatched air-freight batch to Tokyo Shinjuku Lab (400 units).' }] },
]
