import { useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'

const BRANDS = [
  'Logitech', 'Razer', 'Corsair', 'HyperX', 'SteelSeries',
  'ASUS ROG', 'MSI', 'Sony', 'Jabra', 'Sennheiser',
  'Blue', 'Elgato', 'Anker', 'Belkin', 'Redragon', 'Cooler Master',
]

export default function ProductFilter({ categories = [], filters, onChange, onReset }) {
  const [open, setOpen] = useState(false)
  const [local, setLocal] = useState(filters)
  const [syncedFilters, setSyncedFilters] = useState(filters)

  // Sync local state when parent filters change (e.g. after reset)
  // Uses inline derivation instead of useEffect to avoid double-render
  if (syncedFilters !== filters) {
    setSyncedFilters(filters)
    setLocal(filters)
  }

  const set = (key, val) => setLocal((prev) => ({ ...prev, [key]: val }))

  const apply = () => {
    onChange(local)
    setOpen(false)
  }

  const reset = () => {
    onReset()
    setOpen(false)
  }

  const filterContent = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <p className="text-sm font-semibold text-gray-900 mb-2">Category</p>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="category" checked={!local.category_id} onChange={() => set('category_id', '')} className="text-indigo-600" />
            <span className="text-sm text-gray-700">All Categories</span>
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="category"
                checked={String(local.category_id) === String(cat.id)}
                onChange={() => set('category_id', cat.id)}
                className="text-indigo-600"
              />
              <span className="text-sm text-gray-700">{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <p className="text-sm font-semibold text-gray-900 mb-2">Brand</p>
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="brand" checked={!local.brand} onChange={() => set('brand', '')} className="text-indigo-600" />
            <span className="text-sm text-gray-700">All Brands</span>
          </label>
          {BRANDS.map((b) => (
            <label key={b} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="brand"
                checked={local.brand === b}
                onChange={() => set('brand', b)}
                className="text-indigo-600"
              />
              <span className="text-sm text-gray-700">{b}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <p className="text-sm font-semibold text-gray-900 mb-2">Price Range (IDR)</p>
        <div className="flex gap-2 items-center">
          <Input
            placeholder="Min"
            type="number"
            value={local.min_price || ''}
            onChange={(e) => set('min_price', e.target.value)}
            className="flex-1"
          />
          <span className="text-gray-400">–</span>
          <Input
            placeholder="Max"
            type="number"
            value={local.max_price || ''}
            onChange={(e) => set('max_price', e.target.value)}
            className="flex-1"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <Button variant="primary" className="flex-1" onClick={apply}>Apply</Button>
        <Button variant="outline" onClick={reset}>Reset</Button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:block w-56 shrink-0">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="font-semibold text-gray-900 mb-4">Filters</p>
          {filterContent}
        </div>
      </aside>

      {/* Mobile: floating filter button */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-30">
        <Button onClick={() => setOpen(true)} size="md" className="shadow-lg">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 010 2H4a1 1 0 01-1-1zm3 6a1 1 0 011-1h10a1 1 0 010 2H7a1 1 0 01-1-1zm3 6a1 1 0 011-1h4a1 1 0 010 2h-4a1 1 0 01-1-1z" />
          </svg>
          Filters
        </Button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative bg-white rounded-t-2xl p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <p className="font-semibold text-gray-900">Filters</p>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}
    </>
  )
}
