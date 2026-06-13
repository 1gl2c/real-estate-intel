import { useState } from 'react'
import { Map, Heart, BarChart2 } from 'lucide-react'
import Discover from './pages/Discover'
import Watchlist from './pages/Watchlist'
import Dashboard from './pages/Dashboard'
import useAppStore from './store/useAppStore'

const NAV = [
  { id: 'search', icon: Map, label: 'Discover' },
  { id: 'watchlist', icon: Heart, label: 'Watchlist' },
  { id: 'dashboard', icon: BarChart2, label: 'Dashboard' },
]

const PAGES = { search: Discover, watchlist: Watchlist, dashboard: Dashboard }

export default function App() {
  const [activePage, setActivePage] = useState('search')
  const { watchlist } = useAppStore()
  const Page = PAGES[activePage]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: '#0a0e1a', overflow: 'hidden' }}>
      {/* Top logo bar — mobile only */}
      <div
        className="flex items-center px-4 py-2 md:hidden"
        style={{ background: '#111827', borderBottom: '1px solid #1e2d45', flexShrink: 0 }}
      >
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm mr-2"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: '#fff' }}
        >
          RE
        </div>
        <span className="text-white font-bold text-sm">RealEdge Intel</span>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <div
          className="hidden md:flex flex-col items-center py-4 gap-2"
          style={{ width: 60, background: '#111827', borderRight: '1px solid #1e2d45', flexShrink: 0 }}
        >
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

        {/* Page content */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Page />
        </div>
      </div>

      {/* Bottom nav — mobile only */}
      <div
        className="flex md:hidden"
        style={{ background: '#111827', borderTop: '1px solid #1e2d45', flexShrink: 0 }}
      >
        {NAV.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActivePage(id)}
            className="flex-1 flex flex-col items-center justify-center py-3 gap-1 relative transition-all"
            style={{ color: activePage === id ? '#3b82f6' : '#64748b' }}
          >
            <Icon size={20} />
            <span className="text-[10px] font-semibold">{label}</span>
            {id === 'watchlist' && watchlist.length > 0 && (
              <span className="absolute top-2 right-1/4 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {watchlist.length}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
