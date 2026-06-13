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

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  const showList = view === 'list' || (view === 'split' && !isMobile) || (view === 'split' && isMobile)
  const showMap = view === 'map' || (view === 'split' && !isMobile)
  const listFullWidth = view === 'list' || (view === 'split' && isMobile)

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <SearchBar resultCount={properties.length} />

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>

        {/* List panel */}
        {showList && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              flexShrink: 0,
              borderRight: view === 'split' ? '1px solid #1e2d45' : 'none',
              // Mobile: full width. Desktop split: fixed 380px
              width: listFullWidth ? '100%' : 'clamp(300px, 35vw, 420px)',
            }}
          >
            {selected ? (
              <PropertyDetail property={selected} onClose={() => setSelectedProperty(null)} />
            ) : (
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
                {properties.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, color: '#64748b' }}>
                    <p style={{ fontSize: 14 }}>No properties match your filters</p>
                    <button
                      onClick={() => useAppStore.getState().resetFilters()}
                      style={{ marginTop: 8, color: '#3b82f6', fontSize: 12 }}
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  properties.map(p => (
                    <PropertyCard key={p.id} property={p} onClick={handlePropertyClick} />
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Map panel */}
        {showMap && (
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <MapView properties={properties} onPropertyClick={handlePropertyClick} />

            {view === 'map' && selected && (
              <div style={{ position: 'absolute', bottom: 16, left: 12, right: 12, zIndex: 1000 }}>
                <div style={{ position: 'relative' }}>
                  <PropertyCard property={selected} onClick={() => {}} />
                  <button
                    onClick={() => setSelectedProperty(null)}
                    style={{
                      position: 'absolute', top: 8, right: 8,
                      background: 'rgba(10,14,26,0.8)', color: '#94a3b8',
                      border: 'none', borderRadius: 6, padding: '2px 6px', cursor: 'pointer', fontSize: 12,
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
