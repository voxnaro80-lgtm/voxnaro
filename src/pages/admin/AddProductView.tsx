import { useRef, useState, type DragEvent, type FormEvent } from 'react'
import { preparePhoto } from './api'
import { ADMIN_SIZES, CATEGORIES, COLOURS, type AdminSize } from './stockroomData'

type Photo = Awaited<ReturnType<typeof preparePhoto>>

/** A new product with its photos resized and ready to upload. */
export type PreparedProduct = {
  name: string
  price: number
  stock: number
  category: string
  colour: string
  sizes: AdminSize[]
  description: string
  photos: Photo[]
}

type Props = {
  submitting: boolean
  /** Resolves true once the product is saved; the form is cleared only then. */
  onCreate: (input: PreparedProduct) => Promise<boolean>
}

export default function AddProductView({ submitting, onCreate }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [images, setImages] = useState<Photo[]>([])
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [category, setCategory] = useState<string>(CATEGORIES[0])
  const [colour, setColour] = useState<string>(COLOURS[0])
  const [preparing, setPreparing] = useState(false)
  const [sizes, setSizes] = useState<AdminSize[]>([...ADMIN_SIZES])
  const [description, setDescription] = useState('')
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const accepted = Array.from(fileList).filter((f) => f.type.startsWith('image/')).slice(0, 6 - images.length)
    if (accepted.length === 0) {
      setError('Choose image files (JPG, PNG, or WebP).')
      return
    }
    setError(null)
    try {
      setPreparing(true)
      const photos = await Promise.all(accepted.map(preparePhoto))
      setImages((prev) => [...prev, ...photos].slice(0, 6))
    } catch {
      setError('Could not read one of the selected photos. Try a JPG or PNG.')
    } finally {
      setPreparing(false)
    }
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    void handleFiles(e.dataTransfer.files)
  }

  const toggleSize = (size: AdminSize) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : ADMIN_SIZES.filter((s) => s === size || prev.includes(s)),
    )
  }

  const makePrimary = (index: number) => {
    setImages((prev) => {
      const next = [...prev]
      const [chosen] = next.splice(index, 1)
      return chosen ? [chosen, ...next] : prev
    })
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const parsedPrice = Number(price)
    const parsedStock = Math.max(0, Math.floor(Number(stock) || 0))
    if (!trimmedName) {
      setError('Enter a product name first.')
      return
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Enter a valid price in £.')
      return
    }
    if (sizes.length === 0) {
      setError('Select at least one size (XS–XXL).')
      return
    }
    if (images.length === 0) {
      setError('Add at least one photo.')
      return
    }
    setError(null)
    const saved = await onCreate({
      name: trimmedName,
      price: Math.round(parsedPrice * 100) / 100,
      stock: parsedStock,
      category,
      colour,
      sizes,
      description: description.trim(),
      photos: images,
    })
    if (!saved) return
    setImages([])
    setName('')
    setPrice('')
    setStock('')
    setCategory(CATEGORIES[0])
    setColour(COLOURS[0])
    setSizes([...ADMIN_SIZES])
    setDescription('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const previewName = name.trim() ? name.trim().toUpperCase() : 'PRODUCT NAME'
  const previewPrice = price.trim() && Number(price) > 0 ? `£${Number(price)}` : '£ —'
  const previewSizes = sizes.length > 0 ? sizes.join(' · ') : 'Select sizes'

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1 className="font-condensed text-[42px] sm:text-[52px] leading-none tracking-[0.01em] uppercase text-[#e6e2d6] mb-6">
        NEW PRODUCT
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
        {/* Left: 3 Step Form */}
        <div className="space-y-5">
          {/* Step 1: Add Photos */}
          <section className="bg-[#1c1c1b] border border-[#2d2d2b] rounded-[12px] p-5 sm:p-6">
            <h2 className="font-condensed text-[24px] leading-none uppercase tracking-[0.02em] text-[#e6e2d6] mb-4">
              <span className="text-[#dc5863] mr-1.5">1</span> ADD PHOTOS
            </h2>

            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`rounded-[10px] border border-dashed px-6 py-10 text-center transition-colors ${
                dragging ? 'border-[#e6e2d6] bg-[#262624]' : 'border-[#5a5850] bg-[#191918]'
              }`}
            >
              <p className="text-[14px] font-bold text-[#e6e2d6]">Tap to choose photos</p>
              <p className="mt-1 text-[12px] text-[#9f9c92]">The first photo is the one shoppers see.</p>
              <div className="mt-4 inline-flex items-center justify-center rounded-[6px] border border-[#4f4d46] bg-[#222220] px-3 py-1.5">
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  aria-label="Choose product photos"
                  onChange={(e) => void handleFiles(e.target.files)}
                  className="text-[12px] text-[#d6d2c4] file:mr-3 file:rounded-[4px] file:border file:border-[#706d64] file:bg-[#f1efe8] file:px-2.5 file:py-1 file:text-[12px] file:font-semibold file:text-[#141414] file:cursor-pointer cursor-pointer"
                />
              </div>
            </div>

            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {images.map(({ preview: src }, index) => (
                  <div key={src} className="relative group aspect-square rounded-[6px] overflow-hidden bg-white border border-[#3a3a37]">
                    <img src={src} alt={`Upload ${index + 1}`} className="size-full object-cover object-top" />
                    {index === 0 ? (
                      <span className="absolute bottom-1 left-1 rounded-[3px] bg-[#141414]/85 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase text-white">
                        Main
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makePrimary(index)}
                        className="absolute bottom-1 left-1 rounded-[3px] bg-[#141414]/85 px-1.5 py-0.5 text-[9px] font-mono uppercase text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Set main
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove photo ${index + 1}`}
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 size-5 rounded-full bg-[#b92632] text-white text-[12px] leading-none flex items-center justify-center hover:bg-[#991e28]"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Step 2: Name and Price */}
          <section className="bg-[#1c1c1b] border border-[#2d2d2b] rounded-[12px] p-5 sm:p-6 space-y-4">
            <h2 className="font-condensed text-[24px] leading-none uppercase tracking-[0.02em] text-[#e6e2d6]">
              <span className="text-[#dc5863] mr-1.5">2</span> NAME AND PRICE
            </h2>

            <div>
              <label htmlFor="np-name" className="block text-[12px] font-medium text-[#b5b2a8] mb-1.5">
                Product name
              </label>
              <input
                id="np-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chaos Zip Hoodie"
                className="w-full bg-[#171716] border border-[#3d3d39] rounded-[6px] px-3.5 py-2.5 text-[14px] text-[#e6e2d6] placeholder-[#6e6b62] focus:outline-none focus:border-[#e6e2d6]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="np-price" className="block text-[12px] font-medium text-[#b5b2a8] mb-1.5">
                  Price (£)
                </label>
                <input
                  id="np-price"
                  type="number"
                  min={0}
                  step="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-[#171716] border border-[#3d3d39] rounded-[6px] px-3.5 py-2.5 text-[14px] text-[#e6e2d6] focus:outline-none focus:border-[#e6e2d6]"
                />
              </div>
              <div>
                <label htmlFor="np-stock" className="block text-[12px] font-medium text-[#b5b2a8] mb-1.5">
                  How many in stock
                </label>
                <input
                  id="np-stock"
                  type="number"
                  min={0}
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full bg-[#171716] border border-[#3d3d39] rounded-[6px] px-3.5 py-2.5 text-[14px] text-[#e6e2d6] focus:outline-none focus:border-[#e6e2d6]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="np-category" className="block text-[12px] font-medium text-[#b5b2a8] mb-1.5">
                Category
              </label>
              <select
                id="np-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#171716] border border-[#3d3d39] rounded-[6px] px-3.5 py-2.5 text-[14px] text-[#e6e2d6] focus:outline-none focus:border-[#e6e2d6]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="np-colour" className="block text-[12px] font-medium text-[#b5b2a8] mb-1.5">
                Colour
              </label>
              <select
                id="np-colour"
                value={colour}
                onChange={(e) => setColour(e.target.value)}
                className="w-full bg-[#171716] border border-[#3d3d39] rounded-[6px] px-3.5 py-2.5 text-[14px] text-[#e6e2d6] focus:outline-none focus:border-[#e6e2d6]"
              >
                {COLOURS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Step 3: Sizes and Details */}
          <section className="bg-[#1c1c1b] border border-[#2d2d2b] rounded-[12px] p-5 sm:p-6 space-y-4">
            <h2 className="font-condensed text-[24px] leading-none uppercase tracking-[0.02em] text-[#e6e2d6]">
              <span className="text-[#dc5863] mr-1.5">3</span> SIZES AND DETAILS
            </h2>

            <div className="flex flex-wrap gap-2.5" role="group" aria-label="Available sizes">
              {ADMIN_SIZES.map((size) => {
                const selected = sizes.includes(size)
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleSize(size)}
                    className={`min-w-[52px] h-[44px] px-4 rounded-[8px] text-[13px] font-bold transition-colors ${
                      selected
                        ? 'bg-[#e6e2d6] text-[#141414]'
                        : 'bg-[#252524] text-[#9f9c92] border border-[#44423d] hover:text-[#e6e2d6]'
                    }`}
                  >
                    {size}
                  </button>
                )
              })}
            </div>

            <div>
              <label htmlFor="np-desc" className="block text-[12px] font-medium text-[#b5b2a8] mb-1.5">
                Description (optional)
              </label>
              <textarea
                id="np-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Fabric, fit and care"
                className="w-full bg-[#171716] border border-[#3d3d39] rounded-[6px] px-3.5 py-2.5 text-[14px] text-[#e6e2d6] placeholder-[#6e6b62] focus:outline-none focus:border-[#e6e2d6] resize-y"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-[6px] border border-[#dc5863]/60 bg-[#b92632]/20 px-3.5 py-2 text-[13px] text-[#ffb8be]">
                {error}
              </p>
            )}
          </section>
        </div>

        {/* Right: Sticky Shop Preview + Submit */}
        <aside className="lg:sticky lg:top-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#9f9c92] mb-3">
            SHOP PREVIEW
          </p>

          <div className="relative bg-[#e6e2d6] text-[#141414] p-3.5 pb-5 shadow-[0_14px_30px_rgba(0,0,0,0.45)] -rotate-[1.6deg] transition-transform hover:rotate-0">
            {/* Masking tape strip */}
            <div
              aria-hidden="true"
              className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-[78px] h-[18px] bg-[#c9c19f]/85 shadow-sm rotate-[1deg]"
            />

            <div className="aspect-[4/4.35] bg-[#cfcabe] overflow-hidden flex items-center justify-center">
              {images[0] ? (
                <img src={images[0].preview} alt={previewName} className="size-full object-cover object-top" />
              ) : (
                <span className="text-[13px] font-medium text-[#524f47]">Your photo</span>
              )}
            </div>

            <div className="pt-3.5">
              <p className="font-condensed text-[26px] leading-tight uppercase text-[#141414] break-words">
                {previewName}
              </p>
              <span className="mt-1.5 inline-block bg-[#141414] text-[#e6e2d6] px-2.5 py-0.5 text-[12px] font-bold tracking-wide">
                {previewPrice}
              </span>
              <p className="mt-2 font-mono text-[11px] font-medium tracking-[0.06em] text-[#3a3833]">
                {previewSizes}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || preparing}
            className="mt-6 w-full bg-[#b92632] hover:bg-[#9f1f2a] disabled:opacity-60 text-white font-condensed text-[24px] leading-none uppercase tracking-[0.03em] py-4 rounded-[8px] shadow-[0_6px_16px_rgba(185,38,50,0.35)] transition-colors"
          >
            {submitting ? 'SAVING…' : 'PUT IT ON THE RAIL'}
          </button>
        </aside>
      </div>
    </form>
  )
}
