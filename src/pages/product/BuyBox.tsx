const imgOr = "/assets/5c0bb7f79ea6800f.svg";
const imgRuler = "/assets/0f0ef12889f754bb.svg";
const imgMinus = "/assets/2862e2a2c1e83524.svg";
const imgPlus = "/assets/300241fa9c985634.svg";
const imgBag = "/assets/d0d5c60cdb7846d3.svg";
const imgHeart = "/assets/fba3e790a88b9085.svg";
const imgTruck = "/assets/bffec3d6c6774adf.svg";
const imgReturn = "/assets/88634b741ccb1bd0.svg";
const imgShield = "/assets/c4ab5203fa1f45e0.svg";
const imgWrench = "/assets/fc9a90e8138f0679.svg";

export const PRICE = 165

export type Colorway = { id: string; name: string; hex: string }
export const COLORWAYS: Colorway[] = [
  { id: 'asphalt', name: 'ASPHALT CONCRETE', hex: '#5a5c5e' },
  { id: 'stone', name: 'STONE SAND', hex: '#d4cfc4' },
  { id: 'moss', name: 'DEEP MOSS', hex: '#37453b' },
  { id: 'rust', name: 'WASHED RUST', hex: '#8a4a32' },
]

export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const
export type Size = (typeof SIZES)[number]
const SIZE_NAMES: Record<Size, string> = { S: 'SMALL', M: 'MEDIUM', L: 'LARGE', XL: 'X-LARGE', XXL: 'XX-LARGE' }
const STOCK: Record<Size, number> = { S: 9, M: 6, L: 3, XL: 4, XXL: 2 }

const BADGES = [
  { icon: imgTruck, title: 'FREE GLOBAL FREIGHT', body: 'On all orders over $150' },
  { icon: imgReturn, title: '30-DAY ARCHIVE RETURN', body: 'Complimentary return label' },
  { icon: imgShield, title: 'ENCRYPTED CHECKOUT', body: 'Level-1 PCI DSS Shield' },
  { icon: imgWrench, title: 'LIFETIME SEAM PLEDGE', body: 'Tectonic repair guarantee' },
]

const label = 'font-mono font-medium text-[#444845] text-[11px] tracking-[0.66px] uppercase leading-[14px]'
const tag = 'font-mono font-bold text-[9px] tracking-[0.72px] uppercase leading-[12px] whitespace-nowrap'

type Props = {
  color: Colorway
  onColor: (c: Colorway) => void
  size: Size | null
  onSize: (s: Size) => void
  qty: number
  onQty: (n: number) => void
  onAdd: () => void
  wished: boolean
  onWish: () => void
  sizeError: boolean
  added: boolean
}

export default function BuyBox({ color, onColor, size, onSize, qty, onQty, onAdd, wished, onWish, sizeError, added }: Props) {
  return (
    <div className="flex flex-col gap-[16px] w-full">
      {/* Concept tag & SKU */}
      <div className="border-[#e5e3d6] border-b flex flex-wrap gap-x-4 gap-y-1 items-center justify-between pb-[5px] w-full">
        <p className={`${tag} text-[#c47653] tracking-[0.45px]`}>CONCEPT 03 // HYDRO-DEFLECT // SS-24</p>
        <p className="font-mono font-medium text-[#747875] text-[9px] tracking-[0.72px] uppercase leading-[12px] whitespace-nowrap">SKU: VX-HK03-GRY</p>
      </div>

      {/* Name & short description */}
      <div className="flex flex-col gap-[4px] w-full">
        <h1 className="font-display font-bold text-[#0a0d0b] text-[36px] leading-[40px] tracking-[-0.9px] lg:text-[48px] lg:leading-[52px] lg:tracking-[-1.2px] uppercase">
          C-03 KINETIC HOODIE
        </h1>
        <p className="font-sans font-normal text-[#444845] text-[14px] leading-[21px] lg:max-w-[460px]">
          Articulated tectonic pullover engineered with 480 GSM heavy loopback terry and fluorocarbon-free water-deflect shielding for metropolitan downpours.
        </p>
      </div>

      {/* Price & installments */}
      <div className="bg-white drop-shadow-[0px_1px_1px_#0000000d] flex flex-col gap-[4px] p-[16px] w-full">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <p className="font-display font-bold text-[#0a0d0b] text-[32px] leading-[38px] tracking-[-0.64px] whitespace-nowrap">$165.00</p>
          <span className={`bg-[#d2e9ce] px-[4px] py-[2px] text-[#0d1f0f] mb-[1px] ${tag}`}>TAX INCL. // DUTIES PAID</span>
        </div>
        <div className="flex flex-wrap gap-[4px] items-center w-full">
          <p className="font-sans font-normal text-[#444845] text-[12px] leading-[18px] tracking-[0.12px]">
            Or 4 interest-free payments of <span className="font-semibold text-[#0a0d0b]">$41.25</span> with
          </p>
          <span className={`bg-[#f0eee1] px-[4px] text-[#0a0d0b] ${tag}`}>KLARNA</span>
          <img alt="or" src={imgOr} width={11.95} height={18} className="block h-[18px] w-[11.95px] shrink-0" />
          <span className={`bg-[#f0eee1] px-[4px] text-[#0a0d0b] ${tag}`}>AFTERPAY</span>
        </div>
      </div>

      {/* Colorway selector */}
      <div className="flex flex-col gap-[4px] w-full">
        <div className="flex items-center justify-between w-full">
          <p className={`${label} whitespace-nowrap`}>COLORWAY:</p>
          <p className="font-mono font-bold text-[#0a0d0b] text-[11px] tracking-[0.66px] uppercase leading-[14px] whitespace-nowrap">{color.name}</p>
        </div>
        <div className="flex gap-[8px] items-center pt-[4px] w-full" role="radiogroup" aria-label="Colorway">
          {COLORWAYS.map((c) => {
            const active = c.id === color.id
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={c.name}
                onClick={() => onColor(c)}
                className={`flex items-center justify-center p-[2px] shrink-0 size-[40px] lg:size-[36px] transition-opacity ${
                  active ? 'border-2 border-[#0a0d0b]' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <span className="block h-full w-full" style={{ backgroundColor: c.hex }} />
              </button>
            )
          })}
        </div>
      </div>

      {/* Size selector */}
      <div className="flex flex-col gap-[4px] pt-[4px] w-full">
        <div className="flex flex-wrap gap-y-1 items-center justify-between w-full">
          <p className={`${label} whitespace-nowrap`}>SELECT PROPORTION:</p>
          <a href="#dossier" className="flex gap-[2px] items-center">
            <img alt="" src={imgRuler} width={16} height={16} className="block size-[16px] shrink-0" />
            <span className="font-mono font-bold text-[#0a0d0b] text-[11px] text-center tracking-[0.66px] uppercase leading-[14px] underline decoration-[1px] whitespace-nowrap">
              SIZE SPECIFIER &amp; FIT METRICS
            </span>
          </a>
        </div>
        <div className="grid grid-cols-5 gap-[4px] w-full" role="radiogroup" aria-label="Size">
          {SIZES.map((s) => {
            const active = s === size
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSize(s)}
                className={`flex items-center justify-center py-[12px] min-h-[38px] font-mono font-bold text-[11px] text-center tracking-[0.66px] uppercase leading-[14px] transition-colors ${
                  active
                    ? 'bg-[#0a0d0b] text-white shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a]'
                    : 'bg-white text-[#0a0d0b] hover:bg-[#ebe8db]'
                } ${sizeError ? 'outline outline-1 outline-[#ba1a1a]' : ''}`}
              >
                {s}
              </button>
            )
          })}
        </div>
        {sizeError && (
          <p role="alert" className={`${tag} text-[#ba1a1a]`}>SELECT A PROPORTION BEFORE DISPATCH</p>
        )}
        <div className="bg-[#ffdad6] flex items-center justify-between gap-2 px-[8px] py-[6px] w-full">
          <div className="flex flex-wrap gap-x-[6px] gap-y-0 items-center">
            <span className="bg-[#ba1a1a] rounded-full shrink-0 size-[6px]" />
            <p className={`${tag} text-[#93000a]`}>LOW STOCK CRITICAL:</p>
            <p className="font-mono font-medium text-[#93000a] text-[9px] tracking-[0.72px] uppercase leading-[12px]">
              ONLY {STOCK[size ?? 'L']} REMAIN IN SIZE {SIZE_NAMES[size ?? 'L']}
            </p>
          </div>
          <p className={`${tag} text-[#93000a]`}>DROP 03</p>
        </div>
      </div>

      {/* Quantity & dispatch */}
      <div className="flex flex-col gap-[8px] pt-[4px] w-full">
        <div className="flex flex-col sm:flex-row gap-[8px] items-stretch w-full">
          <div className="bg-white drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-between sm:justify-start px-[4px] shrink-0">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onQty(Math.max(1, qty - 1))}
              className="flex h-[48px] w-[40px] items-center justify-center disabled:opacity-40"
              disabled={qty <= 1}
            >
              <img alt="" src={imgMinus} width={18} height={18} className="block size-[18px]" />
            </button>
            <span className="font-mono font-bold text-[#0a0d0b] text-[11px] text-center tracking-[0.66px] leading-[14px] w-[40px]" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => onQty(Math.min(10, qty + 1))}
              className="flex h-[48px] w-[40px] items-center justify-center"
            >
              <img alt="" src={imgPlus} width={18} height={18} className="block size-[18px]" />
            </button>
          </div>
          <button
            type="button"
            onClick={onAdd}
            className="bg-[#0a0d0b] flex flex-1 gap-[8px] items-center justify-center min-w-px px-[16px] py-[14px] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] hover:bg-[#1f2420] transition-colors"
          >
            <img alt="" src={imgBag} width={20} height={20} className="block size-[20px] shrink-0" />
            <span className="font-mono font-bold text-[13px] text-center text-white tracking-[0.65px] uppercase leading-[16px] whitespace-nowrap">
              {added ? 'ADDED TO DISPATCH BAG' : `ADD TO DISPATCH BAG — $${(PRICE * qty).toFixed(2)}`}
            </span>
          </button>
        </div>
        <button
          type="button"
          onClick={onWish}
          aria-pressed={wished}
          className={`flex gap-[4px] items-center justify-center px-[16px] py-[8px] min-h-[40px] lg:min-h-0 w-full transition-colors ${
            wished ? 'bg-[#d2e9ce]' : 'bg-[#f6f4e6] hover:bg-[#ebe8db]'
          }`}
        >
          <img alt="" src={imgHeart} width={18} height={18} className="block size-[18px] shrink-0" />
          <span className="font-mono font-semibold text-[#0a0d0b] text-[11px] text-center tracking-[0.55px] uppercase leading-[14px] whitespace-nowrap">
            {wished ? 'SAVED TO ARCHIVE WISHLIST' : 'ADD TO ARCHIVE WISHLIST'}
          </span>
        </button>
      </div>

      {/* Stock dispatch details */}
      <div className="bg-[#ebe8db] flex flex-wrap gap-x-[8px] gap-y-1 items-center p-[8px] w-full">
        <span className="bg-[#4f644f] rounded-full shrink-0 size-[8px]" />
        <p className={`${tag} text-[#0a0d0b]`}>READY TO EXPEDITE:</p>
        <p className="font-mono font-medium text-[#444845] text-[9px] tracking-[0.72px] uppercase leading-[12px]">
          SHIPS WITHIN 24H FROM PDX VAULT VIA DHL EXPRESS
        </p>
      </div>

      {/* Trust badges */}
      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-[4px] pt-[4px] w-full">
        {BADGES.map((b) => (
          <div key={b.title} className="bg-white flex gap-[4px] min-h-[46px] items-center p-[8px]">
            <img alt="" src={b.icon} width={20} height={20} className="block size-[20px] shrink-0" />
            <div className="flex flex-col min-w-0">
              <p className={`${tag} text-[#0a0d0b]`}>{b.title}</p>
              <p className="font-sans font-normal text-[#444845] text-[10px] tracking-[0.1px] leading-[18px]">{b.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
