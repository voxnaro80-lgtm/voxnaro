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

// VOXNARO delivers within the United Kingdom only (ISO 3166-1 alpha-2).
export const SHIP_TO_COUNTRIES = ['GB'] as const
export type ShipToCountry = (typeof SHIP_TO_COUNTRIES)[number]

const LIMITS: Record<keyof ShippingAddress, number> = {
  name: 100, phone: 30, line1: 120, line2: 120, city: 80, county: 80, postcode: 12, country: 2,
}
const OPTIONAL: (keyof ShippingAddress)[] = ['line2', 'county']
// Royal Mail postcode format: outward code (area letters that are actually used + district) and inward code.
const UK_POSTCODE = /^(?:GIR ?0AA|(?:[A-PR-UWYZ]\d\d?|[A-PR-UWYZ][A-HK-Y]\d\d?|[A-PR-UWYZ]\d[A-HJKPSTUW]|[A-PR-UWYZ][A-HK-Y]\d[ABEHMNPRVWXY]) ?\d[ABD-HJLNP-UW-Z]{2})$/i
// UK phone: 0… or +44… followed by 9–10 digits (spaces, dashes and brackets allowed).
const UK_PHONE = /^(?:\+44|0044|0)\d{9,10}$/
const phoneDigits = (v: string) => v.replace(/[\s()-]/g, '').replace(/^\+44\(?0\)?/, '+44')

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
  if (!errors.country && !(SHIP_TO_COUNTRIES as readonly string[]).includes(a.country)) errors.country = 'We only deliver within the United Kingdom.'
  if (!errors.postcode && !UK_POSTCODE.test(a.postcode)) errors.postcode = 'Enter a valid UK postcode, e.g. TW5 9QA.'
  if (!errors.phone && !UK_PHONE.test(phoneDigits(a.phone))) errors.phone = 'Enter a valid UK phone number, e.g. 07123 456789.'
  for (const key of ['name', 'line1', 'city'] as const) {
    if (!errors[key] && !/[A-Za-z]/.test(a[key])) errors[key] = `Enter a real ${LABELS[key]}.`
  }
  return errors
}

const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '')

/** Normalises untrusted input into an address (it may still be invalid: check addressErrors). */
export function normaliseAddress(raw: unknown): ShippingAddress {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const country = clean(o.country).toUpperCase() || 'GB'
  const postcode = clean(o.postcode).toUpperCase()
  return {
    name: clean(o.name),
    phone: clean(o.phone),
    line1: clean(o.line1),
    line2: clean(o.line2),
    city: clean(o.city),
    county: clean(o.county),
    // UK postcodes are stored in the standard "SW1A 1AA" form.
    postcode: UK_POSTCODE.test(postcode) ? postcode.replace(/\s+/g, '').replace(/(\d[A-Z]{2})$/, ' $1') : postcode,
    country,
  }
}
