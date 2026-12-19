// Catalog shown on the Shop page (Figma 1:1793, items 01–09).
export type Category = 'HOODIES' | 'CARGOS' | 'TEES' | 'OUTERWEAR' | 'BAGS'
export type Pigment = 'ASPH' | 'STONE' | 'MOSS' | 'SLATE' | 'RUST'
export type Status = 'READY' | 'LIMITED' | 'MTO'

export type ShopItem = {
  id: string
  sku: string
  name: string
  trait: string
  price: number
  note: string
  noteTone?: 'alert'
  overlay: string
  image: string
  badges: { label: string; tone: 'dark' | 'light' | 'moss' | 'alert' | 'peach'; dot?: boolean }[]
  category: Category
  pigment: Pigment
  status: Status
}

export const CATALOG: ShopItem[] = [
  {
    id: 'c-03-kinetic-hoodie', sku: 'C03-HD-01', name: 'C-03 KINETIC HOODIE', trait: 'HEAVY FLEECE', price: 165,
    note: 'READY TO DISPATCH', overlay: '480 GSM // ASPHALT BLACK', image: '/assets/img/50325edd8590.jpg',
    badges: [{ label: 'NEW DROP', tone: 'dark' }, { label: 'BESTSELLER', tone: 'light' }],
    category: 'HOODIES', pigment: 'ASPH', status: 'READY',
  },
  {
    id: 'river-contour-relaxed-tee', sku: 'C03-TEE-04', name: 'RIVER CONTOUR RELAXED TEE', trait: 'STONE SAND', price: 75,
    note: 'ECO-COTTON', overlay: 'STONE SAND // FLUVIAL PRINT', image: '/assets/img/b2bc980bb053.jpg',
    badges: [{ label: 'ORGANIC 280 GSM', tone: 'moss' }],
    category: 'TEES', pigment: 'STONE', status: 'READY',
  },
  {
    id: 'chaos-thermal-mockneck', sku: 'C03-MKN-08', name: 'CHAOS THERMAL MOCKNECK', trait: 'WAFFLE KNIT', price: 140,
    note: 'LIMITED ALLOCATION', noteTone: 'alert', overlay: 'DEEP MOSS // 420 GSM THERMAL', image: '/assets/img/33f5b73d8c71.jpg',
    badges: [{ label: 'LOW STOCK: 4 LEFT', tone: 'alert', dot: true }],
    category: 'TEES', pigment: 'MOSS', status: 'LIMITED',
  },
  {
    id: 'ballistic-cargo-pant', sku: 'C03-CG-12', name: 'BALLISTIC CARGO PANT', trait: 'FIDLOCK HARDWARE', price: 195,
    note: 'HYDROPHOBIC', overlay: 'CONCRETE GREY // CORDURA HYBRID', image: '/assets/img/7e0d1e14ff63.jpg',
    badges: [{ label: '20,000MM MEMBRANE', tone: 'light' }],
    category: 'CARGOS', pigment: 'STONE', status: 'READY',
  },
  {
    id: 'hydro-tech-storm-shell', sku: 'C03-SHL-01', name: 'HYDRO-TECH STORM SHELL', trait: 'TAPED SEAMS', price: 285,
    note: 'SUB-ZERO PROOF', overlay: 'RIVER SLATE // 3-LAYER LAMINATE', image: '/assets/img/8d4735bafa97.jpg',
    badges: [{ label: 'OUTERWEAR FLAGSHIP', tone: 'dark' }],
    category: 'OUTERWEAR', pigment: 'SLATE', status: 'READY',
  },
  {
    id: 'vox-modular-chest-bag', sku: 'C03-BAG-02', name: 'VOX MODULAR CHEST BAG', trait: 'FIDLOCK HARDWARE', price: 85,
    note: 'MODULAR CLIPS', overlay: 'ASPHALT BLACK // MODULAR RIG', image: '/assets/img/23a75f1821c0.jpg',
    badges: [{ label: 'CORDURA 1000D', tone: 'light' }],
    category: 'BAGS', pigment: 'ASPH', status: 'READY',
  },
  {
    id: 'archive-oversized-crewneck', sku: 'C03-CRW-03', name: 'ARCHIVE OVERSIZED CREWNECK', trait: 'DISTRESSED FINISH', price: 130,
    note: 'BOXY FIT', overlay: 'WASHED RUST // 460 GSM', image: '/assets/img/66ea0b98ddc4.jpg',
    badges: [{ label: 'ARCHIVE WASH', tone: 'dark' }],
    category: 'TEES', pigment: 'RUST', status: 'LIMITED',
  },
  {
    id: 'fluvia-track-pant', sku: 'C03-TRK-09', name: 'FLUVIA TRACK PANT', trait: 'CONTRAST PIPING', price: 160,
    note: 'METRO DENSITY', overlay: 'DEEP MOSS // RIPSTOP NYLON', image: '/assets/img/b9ccff269bea.jpg',
    badges: [{ label: 'ARTICULATED KNEE', tone: 'light' }],
    category: 'CARGOS', pigment: 'MOSS', status: 'READY',
  },
  {
    id: 'heavyweight-tee-soundwave', sku: 'C03-TEE-11', name: "HEAVYWEIGHT TEE 'SOUNDWAVE'", trait: 'HIGH DENSITY SCREEN', price: 80,
    note: 'LIMITED RUN', overlay: 'OFF-WHITE // 320 GSM COMBED', image: '/assets/img/4a816096b15f.jpg',
    badges: [{ label: 'SOUND ARCHIVE', tone: 'peach' }],
    category: 'TEES', pigment: 'STONE', status: 'MTO',
  },
]

// Sidebar module 01 — labels and counts as designed.
export const CATEGORIES: { key: Category | 'ALL'; label: string; count: string }[] = [
  { key: 'ALL', label: 'ALL APPAREL', count: '48' },
  { key: 'HOODIES', label: 'MODULAR HOODIES', count: '14' },
  { key: 'CARGOS', label: 'TECHNICAL CARGOS', count: '12' },
  { key: 'TEES', label: 'HEAVYWEIGHT TEES', count: '10' },
  { key: 'OUTERWEAR', label: 'OUTERWEAR SHELLS', count: '08' },
  { key: 'BAGS', label: 'BAGS & HARNESSES', count: '04' },
]

export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const

export const PIGMENTS: { key: Pigment; hex: string }[] = [
  { key: 'ASPH', hex: '#202321' },
  { key: 'STONE', hex: '#dcdacd' },
  { key: 'MOSS', hex: '#5e7a5e' },
  { key: 'SLATE', hex: '#4f7b99' },
  { key: 'RUST', hex: '#b5643f' },
]

export const SPECS = ['480 GSM THERMAL KNIT', 'HYDRO-REPELLENT (20,000MM)', 'BALLISTIC CORDURA 1000D', 'RAW EDGE RIBBING']

export const STATUSES: { key: Status; label: string }[] = [
  { key: 'READY', label: 'READY TO SHIP (38)' },
  { key: 'LIMITED', label: 'LIMITED ARCHIVE DROP (7)' },
  { key: 'MTO', label: 'MADE TO ORDER (3)' },
]
