import { useId } from 'react'
import { SHIP_TO_COUNTRIES, type AddressErrors, type ShippingAddress } from '../../server/address'

const STORAGE_KEY = 'voxnaro.address'
const mono8 = 'font-mono text-[8px] leading-[12px] tracking-[0.64px] uppercase'
const countryName = (() => {
  try {
    const names = new Intl.DisplayNames(['en-GB'], { type: 'region' })
    return (code: string) => names.of(code) ?? code
  } catch {
    return (code: string) => code
  }
})()
const COUNTRIES = [...SHIP_TO_COUNTRIES].sort((a, b) => (a === 'GB' ? -1 : b === 'GB' ? 1 : countryName(a).localeCompare(countryName(b))))

/** The last address entered on this device, so returning customers don't type it again. */
export function loadSavedAddress(): ShippingAddress | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return saved && typeof saved === 'object' ? saved : null
  } catch {
    return null
  }
}
export const saveAddress = (a: ShippingAddress) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(a))
  } catch {
    // Storage full or blocked: the address still goes with this order.
  }
}

type Field = { key: keyof ShippingAddress; label: string; autoComplete: string; optional?: boolean; wide?: boolean; type?: string }
const FIELDS: Field[] = [
  { key: 'name', label: 'Full name', autoComplete: 'shipping name', wide: true },
  { key: 'line1', label: 'Address line 1', autoComplete: 'shipping address-line1', wide: true },
  { key: 'line2', label: 'Address line 2', autoComplete: 'shipping address-line2', optional: true, wide: true },
  { key: 'city', label: 'Town / city', autoComplete: 'shipping address-level2' },
  { key: 'county', label: 'County', autoComplete: 'shipping address-level1', optional: true },
  { key: 'postcode', label: 'Postcode', autoComplete: 'shipping postal-code' },
  { key: 'phone', label: 'Phone (for the courier)', autoComplete: 'tel', type: 'tel' },
]

export default function AddressForm({ value, onChange, errors }: {
  value: ShippingAddress
  onChange: (next: ShippingAddress) => void
  errors: AddressErrors
}) {
  const id = useId()
  const set = (key: keyof ShippingAddress) => (e: { target: { value: string } }) => onChange({ ...value, [key]: e.target.value })
  const input = (bad: boolean) =>
    `h-[44px] w-full bg-[#f6f4e6] px-[12px] font-sans text-[14px] text-[#0a0d0b] outline-none border ${
      bad ? 'border-[#ba1a1a]' : 'border-transparent focus:border-[#0a0d0b]'
    }`

  return (
    <fieldset id="delivery-address" className="bg-white p-[16px] lg:p-[24px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] scroll-mt-[140px]">
      <div className="flex items-center justify-between gap-[8px]">
        <legend className="contents">
          <span className="font-display font-bold text-[16px] lg:text-[18px] leading-[24px] tracking-[-0.025em] text-[#0a0d0b] uppercase">DELIVERY ADDRESS</span>
        </legend>
        <span className={`${mono8} text-[#444845]`}>* REQUIRED</span>
      </div>
      <div className="mt-[16px] grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
        <label className="flex flex-col gap-[4px] sm:col-span-2">
          <span className={`${mono8} font-bold text-[#0a0d0b]`}>Country *</span>
          <select
            value={value.country}
            onChange={set('country')}
            autoComplete="shipping country"
            className={input(!!errors.country)}
            aria-invalid={!!errors.country}
            aria-describedby={errors.country ? `${id}-country` : undefined}
          >
            {COUNTRIES.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}
          </select>
          {errors.country && <span id={`${id}-country`} className="text-xs text-[#ba1a1a]">{errors.country}</span>}
        </label>
        {FIELDS.map((f) => (
          <label key={f.key} className={`flex flex-col gap-[4px] ${f.wide ? 'sm:col-span-2' : ''}`}>
            <span className={`${mono8} font-bold text-[#0a0d0b]`}>
              {f.key === 'postcode' && value.country !== 'GB' ? 'Postal code' : f.label} {f.optional ? <span className="font-normal text-[#747875]">(optional)</span> : '*'}
            </span>
            <input
              type={f.type ?? 'text'}
              value={value[f.key]}
              onChange={set(f.key)}
              autoComplete={f.autoComplete}
              required={!f.optional}
              className={input(!!errors[f.key])}
              aria-invalid={!!errors[f.key]}
              aria-describedby={errors[f.key] ? `${id}-${f.key}` : undefined}
            />
            {errors[f.key] && <span id={`${id}-${f.key}`} className="text-xs text-[#ba1a1a]">{errors[f.key]}</span>}
          </label>
        ))}
      </div>
      <p className="mt-[12px] font-sans text-[12px] leading-[18px] text-[#444845]">
        We deliver your order to this address. You will pay on the next page with Stripe.
      </p>
    </fieldset>
  )
}
