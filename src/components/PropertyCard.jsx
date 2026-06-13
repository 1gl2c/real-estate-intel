import { Heart, MapPin, TrendingDown, Clock, Home, ArrowRight } from 'lucide-react'
import { fmt } from '../utils/format'
import { PROPERTY_TYPES } from '../data/mockProperties'
import DealScore from './DealScore'
import useAppStore from '../store/useAppStore'

const TYPE_COLORS = {
  FORECLOSURE: '#ef4444',
  PRE_FORECLOSURE: '#f59e0b',
  OFF_MARKET: '#8b5cf6',
  LAND: '#84cc16',
  LAND_WITH_PLANS: '#22c55e',
  MULTI_FAMILY: '#3b82f6',
  COMMERCIAL: '#06b6d4',
  RESIDENTIAL: '#64748b',
}

export default function PropertyCard({ property, onClick, compact = false }) {
  const { watchlist, toggleWatchlist } = useAppStore()
  const isWatched = watchlist.includes(property.id)
  const typeColor = TYPE_COLORS[property.type] || '#64748b'
  const hasPriceDrops = property.priceDrops?.length > 0

  return (
    <div
      onClick={() => onClick?.(property)}
      className="group relative cursor-pointer rounded-xl overflow-hidden transition-all duration-200 hover:translate-y-[-2px]"
      style={{ background: '#111827', border: '1px solid #1e2d45', marginBottom: 12 }}
    >
      {/* Image */}
      {!compact && (
        <div className="relative h-40 overflow-hidden">
          <img
            src={property.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80'}
            alt={property.address}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 40%, rgba(17,24,39,0.9))' }} />

          {/* Type badge */}
          <div
            className="absolute top-2 left-2 text-[10px] font-bold px-2 py-1 rounded-full"
            style={{ background: typeColor + '25', color: typeColor, border: `1px solid ${typeColor}50` }}
          >
            {PROPERTY_TYPES[property.type]}
          </div>

          {/* Watchlist */}
          <button
            onClick={(e) => { e.stopPropagation(); toggleWatchlist(property.id) }}
            className="absolute top-2 right-2 p-1.5 rounded-full transition-all"
            style={{ background: 'rgba(10,14,26,0.8)' }}
          >
            <Heart size={14} fill={isWatched ? '#ef4444' : 'none'} stroke={isWatched ? '#ef4444' : '#94a3b8'} />
          </button>

          {/* Price drops badge */}
          {hasPriceDrops && (
            <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full"
              style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}>
              <TrendingDown size={10} />
              {property.priceDrops.length}x Price Drop
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="font-bold text-white text-sm truncate">{property.address}</div>
            <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
              <MapPin size={10} />
              {property.city}, {property.state} {property.zip}
            </div>
          </div>
          <DealScore score={property.dealScore} size="sm" />
        </div>

        {/* Price row */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-xl font-bold text-white">{fmt.compact(property.price)}</span>
          {property.listPrice > property.price && (
            <span className="text-xs line-through text-slate-500">{fmt.compact(property.listPrice)}</span>
          )}
          <span className="ml-auto text-xs font-bold" style={{ color: '#10b981' }}>
            ARV {fmt.compact(property.arv)}
          </span>
        </div>

        {/* Equity spread */}
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-xs text-slate-400">
            Spread: <span className="text-green-400 font-semibold">{fmt.compact(property.equitySpread)} ({property.equitySpreadPct}%)</span>
          </span>
          {property.pricePerSqft && (
            <span className="text-xs text-slate-500">{fmt.currency(property.pricePerSqft)}/sqft</span>
          )}
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-3 mt-2 pt-2" style={{ borderTop: '1px solid #1e2d45' }}>
          {property.beds && <span className="text-xs text-slate-400">{property.beds}bd / {property.baths}ba</span>}
          {property.sqft && <span className="text-xs text-slate-400">{property.sqft?.toLocaleString()} sqft</span>}
          {property.units && <span className="text-xs text-slate-400">{property.units} units</span>}
          <div className="ml-auto flex items-center gap-1 text-xs text-slate-500">
            <Clock size={10} />
            {fmt.dom(property.dom)}
          </div>
        </div>
      </div>
    </div>
  )
}
