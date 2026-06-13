import { useState, useCallback } from 'react'
import useAppStore from '../store/useAppStore'
import SearchBar from '../components/SearchBar'
import PropertyCard from '../components/PropertyCard'
import PropertyDetail from '../components/PropertyDetail'
import MapView from '../components/MapView'

export default function Discover() {
  const { view, getFilteredProperties, selectedPropertyId, setSelectedProperty, setMapView } = useAppStore()
  const properties = getFilteredProperties()
  const selected = properties.find(p => p.id === selectedPropertyId) || null

  const handlePropertyClick = useCallback((p) => {
    setSelectedProperty(p.id)
    setMapView([p.lat, p.lng], 13)
  }, [])

  const showMap = view === 'map' || view === 'split'
  const showList = view === 'list' || view === 'split'

  return (
    <div className="flex flex-col" style={{ height: '100vh', overflow: 'hidden' }}>
      <SearchBar resultCount={properties.length} />

      <div className="flex flex-1 overflow-hidden">
        {/* List panel */}
        {showList && (
          <div
            className="flex flex-col overflow-hidden"
            style={{ width: view === 'split' ? 380 : '100%', flexShrink: 0, borderRight: '1px solid #1e2d45' }}
          >
            {selected ? (
              <PropertyDetail property={selected} onClose={() => setSelectedProperty(null)} />
            ) : (
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {properties.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                    <p className="text-sm">No properties match your filters</p>
                    <button
                      onClick={() => useAppStore.getState().resetFilters()}
                      className="mt-2 text-blue-400 text-xs hover:text-blue-300"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  properties.map(p => (
                    <PropertyCard
                      key={p.id}
                      property={p}
                      onClick={handlePropertyClick}
                    />
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Map panel */}
        {showMap && (
          <div className="flex-1 relative overflow-hidden">
            <MapView properties={properties} onPropertyClick={handlePropertyClick} />

            {/* Map overlay: mini property card when selected on map-only view */}
            {view === 'map' && selected && (
              <div
                className="absolute bottom-4 left-4 right-4 max-w-sm"
                style={{ zIndex: 1000 }}
              >
                <PropertyCard property={selected} onClick={() => {}} compact={false} />
                <button
                  onClick={() => setSelectedProperty(null)}
                  className="absolute top-2 right-2 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
