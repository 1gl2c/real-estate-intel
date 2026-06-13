import { Search, SlidersHorizontal, X, Map, List, Columns, Loader2, Wifi, WifiOff } from 'lucide-react'
import { useState } from 'react'
import useAppStore from '../store/useAppStore'
import { PROPERTY_TYPES } from '../data/mockProperties'

const SORT_OPTIONS = [
  { value: 'dealScore', label: 'Deal Score' },
  { value: 'price_asc', label: 'Price ↑' },
  { value: 'price_desc', label: 'Price ↓' },
  { value: 'dom', label: 'Days on Market' },
  { value: 'priceDropPct', label: 'Equity Spread' },
  { value: 'pricePerSqft', label: 'Price/Sqft' },
]

const VIEW_OPTIONS = [
  { value: 'split', icon: Columns, label: 'Split' },
  { value: 'map', icon: Map, label: 'Map' },
  { value: 'list', icon: List, label: 'List' },
]

export default function SearchBar({ resultCount }) {
  const {
    searchQuery, setSearchQuery, filters, setFilters, resetFilters,
    sortBy, setSortBy, view, setView,
    fetchLiveProperties, clearLiveData,
    isLoading, dataSource, lastSearchLocation, error,
  } = useAppStore()
  const [showFilters, setShowFilters] = useState(false)
  const [inputValue, setInputValue] = useState(searchQuery)

  const activeFilterCount = [
    filters.types.length > 0,
    filters.priceMin || filters.priceMax,
    filters.bedsMin,
    filters.sqftMin,
    filters.domMax,
    filters.distress.length > 0,
    filters.scoreMin > 0,
  ].filter(Boolean).length

  const handleSearch = () => {
    if (!inputValue.trim()) return
    setSearchQuery(inputValue)
    fetchLiveProperties(inputValue.trim())
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch()
  }

  const handleClear = () => {
    setInputValue('')
    setSearchQuery('')
    clearLiveData()
  }

  return (
    <div style={{ background: '#111827', borderBottom: '1px solid #1e2d45' }}>
      {/* Main bar */}
      <div className="flex items-center gap-2 px-4 py-3">
        {/* Search input */}
        <div className="flex-1 relative">
          {isLoading
            ? <Loader2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 animate-spin" />
            : <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          }
          <input
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a city, zip, or state and press Enter..."
            className="w-full pl-9 pr-24 py-2 text-sm rounded-lg outline-none text-white placeholder-slate-500"
            style={{ background: '#1a2235', border: '1px solid #1e2d45' }}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {inputValue && (
              <button onClick={handleClear}>
                <X size={13} className="text-slate-500 hover:text-white" />
              </button>
            )}
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="px-2.5 py-1 rounded text-xs font-bold transition-all"
              style={{ background: '#3b82f6', color: '#fff', opacity: isLoading ? 0.6 : 1 }}
            >
              Search
            </button>
          </div>
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          className="text-sm px-3 py-2 rounded-lg outline-none text-white cursor-pointer"
          style={{ background: '#1a2235', border: '1px solid #1e2d45' }}
        >
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        {/* Filters toggle */}
        <button
          onClick={() => setShowFilters(f => !f)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all"
          style={{
            background: showFilters || activeFilterCount > 0 ? '#3b82f620' : '#1a2235',
            border: `1px solid ${showFilters || activeFilterCount > 0 ? '#3b82f6' : '#1e2d45'}`,
            color: showFilters || activeFilterCount > 0 ? '#3b82f6' : '#94a3b8',
          }}
        >
          <SlidersHorizontal size={14} />
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-blue-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* View switcher */}
        <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid #1e2d45' }}>
          {VIEW_OPTIONS.map(({ value, icon: Icon, label }) => (
            <button
              key={value}
              onClick={() => setView(value)}
              title={label}
              className="px-2.5 py-2 transition-all"
              style={{
                background: view === value ? '#3b82f6' : '#1a2235',
                color: view === value ? '#fff' : '#64748b',
              }}
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
      </div>

      {/* Status row */}
      <div className="px-4 pb-2 flex items-center gap-3 text-xs">
        {/* Data source badge */}
        <div className="flex items-center gap-1.5">
          {dataSource === 'live'
            ? <><Wifi size={11} className="text-green-400" /><span className="text-green-400 font-semibold">Live: {lastSearchLocation}</span></>
            : <><WifiOff size={11} className="text-slate-500" /><span className="text-slate-500">Sample data — search a city for live listings</span></>
          }
        </div>

        <span className="text-slate-600">·</span>
        <span className="text-slate-300 font-semibold">{resultCount}</span>
        <span className="text-slate-500">properties</span>

        {(activeFilterCount > 0 || dataSource === 'live') && (
          <button onClick={resetFilters} className="text-blue-400 hover:text-blue-300 ml-auto">
            Reset all
          </button>
        )}

        {error && (
          <span className="text-amber-400 ml-auto">{error}</span>
        )}
      </div>

      {/* Filter panel */}
      {showFilters && (
        <FilterPanel filters={filters} setFilters={setFilters} />
      )}
    </div>
  )
}

function FilterPanel({ filters, setFilters }) {
  const toggle = (key, val) => {
    const arr = filters[key]
    setFilters({ [key]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] })
  }

  return (
    <div className="px-4 pb-4 grid grid-cols-2 md:grid-cols-4 gap-4" style={{ borderTop: '1px solid #1e2d45' }}>
      {/* Property Types */}
      <div>
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 mt-3">Property Type</label>
        <div className="flex flex-wrap gap-1">
          {Object.entries(PROPERTY_TYPES).map(([key, label]) => (
            <button
              key={key}
              onClick={() => toggle('types', key)}
              className="text-[10px] px-2 py-1 rounded-full transition-all font-medium"
              style={{
                background: filters.types.includes(key) ? '#3b82f620' : '#1a2235',
                border: `1px solid ${filters.types.includes(key) ? '#3b82f6' : '#1e2d45'}`,
                color: filters.types.includes(key) ? '#3b82f6' : '#64748b',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 mt-3">Price Range</label>
        <div className="flex gap-2">
          <input
            type="number" placeholder="Min" value={filters.priceMin}
            onChange={e => setFilters({ priceMin: e.target.value })}
            className="flex-1 text-xs px-2 py-1.5 rounded outline-none text-white w-full"
            style={{ background: '#1a2235', border: '1px solid #1e2d45' }}
          />
          <input
            type="number" placeholder="Max" value={filters.priceMax}
            onChange={e => setFilters({ priceMax: e.target.value })}
            className="flex-1 text-xs px-2 py-1.5 rounded outline-none text-white w-full"
            style={{ background: '#1a2235', border: '1px solid #1e2d45' }}
          />
        </div>
      </div>

      {/* Other filters */}
      <div>
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 mt-3">Beds / DOM</label>
        <div className="flex flex-col gap-1.5">
          <input
            type="number" placeholder="Min beds" value={filters.bedsMin}
            onChange={e => setFilters({ bedsMin: e.target.value })}
            className="text-xs px-2 py-1.5 rounded outline-none text-white"
            style={{ background: '#1a2235', border: '1px solid #1e2d45' }}
          />
          <input
            type="number" placeholder="Max days on market" value={filters.domMax}
            onChange={e => setFilters({ domMax: e.target.value })}
            className="text-xs px-2 py-1.5 rounded outline-none text-white"
            style={{ background: '#1a2235', border: '1px solid #1e2d45' }}
          />
        </div>
      </div>

      {/* Score & Distress */}
      <div>
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 mt-3">Min Deal Score: {filters.scoreMin}</label>
        <input
          type="range" min="0" max="90" step="5" value={filters.scoreMin}
          onChange={e => setFilters({ scoreMin: Number(e.target.value) })}
          className="w-full accent-blue-500"
        />
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 mt-3">Distress Level</label>
        <div className="flex gap-1 flex-wrap">
          {['NONE', 'LOW', 'MEDIUM', 'HIGH'].map(d => (
            <button
              key={d}
              onClick={() => toggle('distress', d)}
              className="text-[10px] px-2 py-1 rounded-full transition-all font-medium"
              style={{
                background: filters.distress.includes(d) ? '#ef444420' : '#1a2235',
                border: `1px solid ${filters.distress.includes(d) ? '#ef4444' : '#1e2d45'}`,
                color: filters.distress.includes(d) ? '#ef4444' : '#64748b',
              }}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
