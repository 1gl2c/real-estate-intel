import { BarChart2, TrendingUp, Home, DollarSign, Download } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { properties } from '../data/mockProperties'
import { PROPERTY_TYPES, getScoreLabel } from '../data/mockProperties'
import { fmt } from '../utils/format'
import useAppStore from '../store/useAppStore'

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#ec4899']

export default function Dashboard() {
  const { watchlist, savedSearches, deleteSavedSearch, saveSearch } = useAppStore()

  // Aggregate stats
  const totalValue = properties.reduce((s, p) => s + p.price, 0)
  const avgDealScore = Math.round(properties.reduce((s, p) => s + p.dealScore, 0) / properties.length)
  const hotDeals = properties.filter(p => p.dealScore >= 80).length
  const foreclosures = properties.filter(p => p.type === 'FORECLOSURE' || p.type === 'PRE_FORECLOSURE').length

  // Type breakdown for pie chart
  const typeData = Object.entries(PROPERTY_TYPES).map(([key, label]) => ({
    name: label,
    value: properties.filter(p => p.type === key).length,
  })).filter(d => d.value > 0)

  // Deal score distribution
  const scoreData = [
    { range: '80-99', count: properties.filter(p => p.dealScore >= 80).length, color: '#ef4444' },
    { range: '65-79', count: properties.filter(p => p.dealScore >= 65 && p.dealScore < 80).length, color: '#f59e0b' },
    { range: '50-64', count: properties.filter(p => p.dealScore >= 50 && p.dealScore < 65).length, color: '#10b981' },
    { range: '<50', count: properties.filter(p => p.dealScore < 50).length, color: '#64748b' },
  ]

  // Top deals
  const topDeals = [...properties].sort((a, b) => b.dealScore - a.dealScore).slice(0, 5)

  const handleExport = () => {
    const rows = properties.map(p => ({
      Address: p.address, City: p.city, State: p.state, Zip: p.zip,
      Type: PROPERTY_TYPES[p.type], Price: p.price, ARV: p.arv,
      Spread: p.equitySpread, SpreadPct: p.equitySpreadPct,
      DealScore: p.dealScore, DOM: p.dom, Source: p.source,
    }))
    const csv = [Object.keys(rows[0]).join(','), ...rows.map(r => Object.values(r).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `rei-leads-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-xl">Investor Dashboard</h1>
            <p className="text-slate-500 text-sm mt-0.5">{properties.length} active listings tracked</p>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
            style={{ background: '#10b98120', border: '1px solid #10b981', color: '#10b981' }}
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPI label="Total Inventory Value" value={fmt.compact(totalValue)} icon={DollarSign} color="#3b82f6" />
          <KPI label="Hot Deals (Score 80+)" value={hotDeals} icon={TrendingUp} color="#ef4444" />
          <KPI label="Avg Deal Score" value={avgDealScore} icon={BarChart2} color="#f59e0b" />
          <KPI label="Distressed Props" value={foreclosures} icon={Home} color="#8b5cf6" />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Score distribution */}
          <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1e2d45' }}>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Deal Score Distribution</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={scoreData} barSize={40}>
                <XAxis dataKey="range" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: '#1a2235', border: '1px solid #1e2d45', borderRadius: 8 }}
                  labelStyle={{ color: '#e2e8f0' }}
                  cursor={{ fill: '#ffffff08' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {scoreData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Type breakdown */}
          <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1e2d45' }}>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">By Property Type</h3>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie data={typeData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                    {typeData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-1.5">
                {typeData.map((d, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                    <span className="text-xs text-slate-400 truncate flex-1">{d.name}</span>
                    <span className="text-xs font-bold text-slate-300">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Top deals table */}
        <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1e2d45' }}>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Top 5 Deals by Score</h3>
          <div className="space-y-2">
            {topDeals.map((p, i) => {
              const { color, label } = getScoreLabel(p.dealScore)
              return (
                <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-lg" style={{ background: '#1a2235' }}>
                  <span className="text-slate-600 font-bold text-sm w-4">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium truncate">{p.address}, {p.city}</div>
                    <div className="text-slate-500 text-xs">{PROPERTY_TYPES[p.type]} · {fmt.dom(p.dom)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold text-sm">{fmt.compact(p.price)}</div>
                    <div className="text-green-400 text-xs">+{fmt.compact(p.equitySpread)}</div>
                  </div>
                  <div
                    className="text-xs font-bold px-2 py-1 rounded-full"
                    style={{ color, background: color + '20', border: `1px solid ${color}40` }}
                  >
                    {p.dealScore} · {label}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Saved Searches */}
        <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1e2d45' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Saved Searches</h3>
            <button
              onClick={() => {
                const name = prompt('Search name?')
                if (name) saveSearch(name)
              }}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              + Save current
            </button>
          </div>
          {savedSearches.length === 0 ? (
            <p className="text-slate-600 text-sm">No saved searches yet. Use the search bar and save a filter combination.</p>
          ) : (
            <div className="space-y-2">
              {savedSearches.map(s => (
                <div key={s.id} className="flex items-center justify-between p-2.5 rounded-lg" style={{ background: '#1a2235' }}>
                  <div>
                    <div className="text-white text-sm font-medium">{s.name}</div>
                    <div className="text-slate-500 text-xs">{s.query || 'No query'} · {Object.values(s.filters).flat().filter(Boolean).length} filters</div>
                  </div>
                  <button onClick={() => deleteSavedSearch(s.id)} className="text-slate-600 hover:text-red-400 text-xs">Remove</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function KPI({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1e2d45' }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-slate-500">{label}</span>
        <div className="p-1.5 rounded-lg" style={{ background: color + '20' }}>
          <Icon size={14} style={{ color }} />
        </div>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  )
}
