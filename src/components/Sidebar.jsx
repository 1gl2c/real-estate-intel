import { Home, Heart, Search, BarChart2, Map } from 'lucide-react'
import { useState } from 'react'
import useAppStore from '../store/useAppStore'

const NAV = [
  { id: 'search', icon: Map, label: 'Discover' },
  { id: 'watchlist', icon: Heart, label: 'Watchlist' },
  { id: 'dashboard', icon: BarChart2, label: 'Dashboard' },
]

export default function Sidebar({ activePage, setActivePage }) {
  const { watchlist } = useAppStore()

  return (
    <div
      className="flex flex-col items-center py-4 gap-2"
      style={{ width: 60, background: '#111827', borderRight: '1px solid #1e2d45', flexShrink: 0 }}
    >
      {/* Logo */}
      <div className="mb-4">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: '#fff' }}
        >
          RE
        </div>
      </div>

      {NAV.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => setActivePage(id)}
          title={label}
          className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all"
          style={{
            background: activePage === id ? '#3b82f620' : 'transparent',
            border: `1px solid ${activePage === id ? '#3b82f6' : 'transparent'}`,
            color: activePage === id ? '#3b82f6' : '#64748b',
          }}
        >
          <Icon size={18} />
          {id === 'watchlist' && watchlist.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {watchlist.length}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
