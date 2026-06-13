import { Heart } from 'lucide-react'
import useAppStore from '../store/useAppStore'
import { properties } from '../data/mockProperties'
import PropertyCard from '../components/PropertyCard'
import PropertyDetail from '../components/PropertyDetail'
import { useState } from 'react'

export default function Watchlist() {
  const { watchlist } = useAppStore()
  const [selected, setSelected] = useState(null)
  const watched = properties.filter(p => watchlist.includes(p.id))

  if (selected) {
    return (
      <div className="h-full" style={{ overflow: 'hidden' }}>
        <PropertyDetail property={selected} onClose={() => setSelected(null)} />
      </div>
    )
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Heart size={20} className="text-red-400" fill="#ef4444" />
          <h1 className="text-white font-bold text-xl">Watchlist</h1>
          <span className="text-slate-500 text-sm">({watched.length} saved)</span>
        </div>

        {watched.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500">
            <Heart size={48} className="mb-4 opacity-20" />
            <p className="text-lg font-medium text-slate-400">No saved properties yet</p>
            <p className="text-sm mt-1">Click the heart icon on any property to save it here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {watched.map(p => (
              <PropertyCard key={p.id} property={p} onClick={setSelected} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
