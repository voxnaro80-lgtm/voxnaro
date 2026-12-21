// Delivery address the customer types on the bag page.
//
// Used by the storefront (form + client-side checks) and by /api/checkout (the real check),
// so both sides apply the same rules. Dependency-free, erasable TypeScript only.

export type ShippingAddress = {
  name: string
  phone: string
  line1: string
  line2: string
  city: string
  county: string
  postcode: string
  country: string
}

export const EMPTY_ADDRESS: ShippingAddress = {
  name: '', phone: '', line1: '', line2: '', city: '', county: '', postcode: '', country: 'GB',
}

// Countries a parcel can be shipped to (ISO 3166-1 alpha-2). The United Kingdom is the default.
export const SHIP_TO_COUNTRIES = [
  'GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'LU', 'ES', 'PT', 'IT', 'AT', 'CH', 'DK', 'SE', 'NO', 'FI',
  'PL', 'CZ', 'GR', 'US', 'CA', 'AU', 'NZ', 'AE',
] as const
export type ShipToCountry = (typeof SHIP_TO_COUNTRIES)[number]

const LIMITS: Record<keyof ShippingAddress, number> = {
  name: 100, phone: 30, line1: 120, line2: 120, city: 80, county: 80, postcode: 12, country: 2,
}
const OPTIONAL: (keyof ShippingAddress)[] = ['line2', 'county']
const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i
const PHONE = /^\+?[\d\s()-]{7,30}$/

export type AddressErrors = Partial<Record<keyof ShippingAddress, string>>

const LABELS: Record<keyof ShippingAddress, string> = {
  name: 'full name', phone: 'phone number', line1: 'address line 1', line2: 'address line 2',
  city: 'town or city', county: 'county', postcode: 'postcode', country: 'country',
}

/** Field-by-field problems with an address; an empty object means it is valid. */
export function addressErrors(a: ShippingAddress): AddressErrors {
  const errors: AddressErrors = {}
  for (const key of Object.keys(LIMITS) as (keyof ShippingAddress)[]) {
    const value = a[key]
    if (!value && !OPTIONAL.includes(key)) errors[key] = `Enter your ${LABELS[key]}.`
    else if (value.length > LIMITS[key]) errors[key] = `Your ${LABELS[key]} is too long.`
  }
  if (!errors.country && !(SHIP_TO_COUNTRIES as readonly string[]).includes(a.country)) errors.country = 'We do not deliver to this country yet.'
  if (!errors.postcode && a.country === 'GB' && !UK_POSTCODE.test(a.postcode)) errors.postcode = 'Enter a valid UK postcode.'
  if (!errors.phone && !PHONE.test(a.phone)) errors.phone = 'Enter a valid phone number.'
  return errors
}

const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '')

/** Normalises untrusted input into an address (it may still be invalid: check addressErrors). */
export function normaliseAddress(raw: unknown): ShippingAddress {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const country = clean(o.country).toUpperCase()
  const postcode = clean(o.postcode).toUpperCase()
  return {
    name: clean(o.name),
    phone: clean(o.phone),
    line1: clean(o.line1),
    line2: clean(o.line2),
    city: clean(o.city),
    county: clean(o.county),
    // UK postcodes are stored in the standard "SW1A 1AA" form.
    postcode: country === 'GB' && UK_POSTCODE.test(postcode) ? postcode.replace(/\s+/g, '').replace(/(\d[A-Z]{2})$/, ' $1') : postcode,
    country,
  }
}
