import { X, Heart, MapPin, Calendar, TrendingDown, Home, Building, DollarSign, BarChart2, ExternalLink, Share2 } from 'lucide-react'
import { fmt } from '../utils/format'
import { PROPERTY_TYPES, getScoreLabel } from '../data/mockProperties'
import DealScore from './DealScore'
import ROICalculator from './ROICalculator'
import useAppStore from '../store/useAppStore'

export default function PropertyDetail({ property, onClose }) {
  const { watchlist, toggleWatchlist } = useAppStore()
  const isWatched = watchlist.includes(property.id)
  const { color } = getScoreLabel(property.dealScore)
  const netAfterRehabLow = property.arv - property.price - (property.rehabEstHigh || 0)
  const netAfterRehabHigh = property.arv - property.price - (property.rehabEstLow || 0)

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#0a0e1a' }}>
      {/* Header */}
      <div className="flex items-start gap-3 p-4" style={{ borderBottom: '1px solid #1e2d45', background: '#111827' }}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: color + '20', color, border: `1px solid ${color}40` }}
            >
              {PROPERTY_TYPES[property.type]}
            </span>
            <span className="text-[10px] text-slate-500">{property.source}</span>
          </div>
          <h2 className="text-white font-bold text-base leading-tight">{property.address}</h2>
          <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
            <MapPin size={11} />
            {property.city}, {property.state} {property.zip} · {property.zoning}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleWatchlist(property.id)}
            className="p-2 rounded-lg"
            style={{ background: '#1a2235', border: '1px solid #1e2d45' }}
          >
            <Heart size={15} fill={isWatched ? '#ef4444' : 'none'} stroke={isWatched ? '#ef4444' : '#94a3b8'} />
          </button>
          <button onClick={onClose} className="p-2 rounded-lg" style={{ background: '#1a2235', border: '1px solid #1e2d45' }}>
            <X size={15} className="text-slate-400" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Hero image */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={property.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80'}
            alt={property.address}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 50%, #0a0e1a)' }} />
          <div className="absolute bottom-3 right-3">
            <DealScore score={property.dealScore} size="lg" />
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Price Intelligence */}
          <Section title="Price Intelligence" icon={DollarSign}>
            <div className="grid grid-cols-2 gap-3">
              <Metric label="List Price" value={fmt.currency(property.price)} highlight />
              <Metric label="ARV (After Repair)" value={fmt.currency(property.arv)} color="#10b981" />
              <Metric label="Equity Spread" value={`+${fmt.compact(property.equitySpread)} (${property.equitySpreadPct}%)`} color="#10b981" />
              <Metric label="Price / Sqft" value={fmt.currency(property.pricePerSqft)} />
              {property.rehabEstLow > 0 && (
                <Metric label="Est. Rehab Cost" value={`${fmt.compact(property.rehabEstLow)} – ${fmt.compact(property.rehabEstHigh)}`} color="#f59e0b" />
              )}
              {property.rehabEstLow > 0 && (
                <Metric
                  label="Net Profit Est."
                  value={`${fmt.compact(netAfterRehabLow)} – ${fmt.compact(netAfterRehabHigh)}`}
                  color={netAfterRehabLow > 0 ? '#10b981' : '#ef4444'}
                />
              )}
            </div>
          </Section>

          {/* Property Details */}
          <Section title="Property Details" icon={Home}>
            <div className="grid grid-cols-3 gap-2">
              {property.beds && <Metric label="Beds" value={property.beds} />}
              {property.baths && <Metric label="Baths" value={property.baths} />}
              {property.sqft && <Metric label="Size" value={fmt.sqft(property.sqft)} />}
              {property.lotSqft && <Metric label="Lot" value={property.lotSqft > 50000 ? fmt.acres(property.lotSqft) : fmt.sqft(property.lotSqft)} />}
              {property.yearBuilt && <Metric label="Year Built" value={property.yearBuilt} />}
              <Metric label="Days on Market" value={fmt.dom(property.dom)} />
              {property.units && <Metric label="Units" value={property.units} />}
              {property.capRate && <Metric label="Cap Rate" value={fmt.pct(property.capRate)} color="#10b981" />}
              {property.monthlyRent && <Metric label="Gross Rent/Mo" value={fmt.currency(property.monthlyRent)} color="#10b981" />}
            </div>
          </Section>

          {/* Price History */}
          {property.priceDrops?.length > 0 && (
            <Section title="Price History" icon={TrendingDown}>
              <div className="space-y-2">
                {property.priceDrops.map((drop, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-slate-400 text-xs">{drop.date}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 line-through text-xs">{fmt.compact(drop.from)}</span>
                      <TrendingDown size={12} className="text-red-400" />
                      <span className="text-red-400 font-semibold text-sm">{fmt.compact(drop.to)}</span>
                      <span className="text-red-400 text-xs">(-{Math.round((drop.from - drop.to) / drop.from * 100)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Comps */}
          {property.comps?.length > 0 && (
            <Section title="Comparable Sales" icon={BarChart2}>
              <div className="space-y-2">
                {property.comps.map((c, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5 px-2 rounded-lg" style={{ background: '#1a2235' }}>
                    <div>
                      <div className="text-white text-xs font-medium">{c.address}</div>
                      <div className="text-slate-500 text-[10px]">{c.date} · {c.sqft ? c.sqft.toLocaleString() + ' sqft' : 'Land'}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-400 font-bold text-sm">{fmt.compact(c.price)}</div>
                      {c.sqft && <div className="text-slate-500 text-[10px]">{fmt.currency(Math.round(c.price / c.sqft))}/sqft</div>}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Neighborhood */}
          {property.neighborhood && (
            <Section title="Neighborhood Scores" icon={Building}>
              <div className="grid grid-cols-3 gap-3">
                {property.neighborhood.walkScore != null && (
                  <ScoreBar label="Walk Score" value={property.neighborhood.walkScore} />
                )}
                {property.neighborhood.schools != null && (
                  <ScoreBar label="Schools" value={property.neighborhood.schools * 10} rawLabel={property.neighborhood.schools + '/10'} />
                )}
                {property.neighborhood.crimeIndex != null && (
                  <ScoreBar label="Safety" value={100 - property.neighborhood.crimeIndex} color={property.neighborhood.crimeIndex > 50 ? '#ef4444' : '#10b981'} />
                )}
              </div>
            </Section>
          )}

          {/* Description */}
          <Section title="Notes & Analysis" icon={ExternalLink}>
            <p className="text-slate-300 text-sm leading-relaxed">{property.description}</p>
          </Section>

          {/* ROI Calculator */}
          <ROICalculator property={property} />
        </div>
      </div>
    </div>
  )
}

function Section({ title, icon: Icon, children }) {
  return (
    <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1e2d45' }}>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={14} className="text-blue-400" />
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">{title}</h3>
      </div>
      {children}
    </div>
  )
}

function Metric({ label, value, highlight, color }) {
  return (
    <div className="rounded-lg p-2.5" style={{ background: '#1a2235' }}>
      <div className="text-[10px] text-slate-500 mb-0.5">{label}</div>
      <div className="font-bold text-sm" style={{ color: color || (highlight ? '#fff' : '#cbd5e1') }}>{value}</div>
    </div>
  )
}

function ScoreBar({ label, value, rawLabel, color = '#3b82f6' }) {
  return (
    <div>
      <div className="text-[10px] text-slate-500 mb-1">{label}</div>
      <div className="text-white font-bold text-sm mb-1">{rawLabel || value}</div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1e2d45' }}>
        <div className="h-full rounded-full" style={{ width: value + '%', background: color }} />
      </div>
    </div>
  )
}
