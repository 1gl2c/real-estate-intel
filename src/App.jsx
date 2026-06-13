import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Discover from './pages/Discover'
import Watchlist from './pages/Watchlist'
import Dashboard from './pages/Dashboard'

const PAGES = {
  search: Discover,
  watchlist: Watchlist,
  dashboard: Dashboard,
}

export default function App() {
  const [activePage, setActivePage] = useState('search')
  const Page = PAGES[activePage]

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#0a0e1a' }}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Page />
      </div>
    </div>
  )
}
