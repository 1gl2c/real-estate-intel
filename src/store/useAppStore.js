import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { properties as mockProperties, getScoreLabel } from '../data/mockProperties'
import { searchProperties, geocodeLocation } from '../services/api'

const useAppStore = create(
  persist(
    (set, get) => ({
      // ─── Live data ─────────────────────────────────────────────────
      liveProperties: [],
      isLoading: false,
      dataSource: 'mock', // 'mock' | 'live'
      lastSearchLocation: '',
      error: null,

      fetchLiveProperties: async (location) => {
        if (!location || location.trim().length < 3) return
        const { filters } = get()
        set({ isLoading: true, error: null, lastSearchLocation: location })
        try {
          const result = await searchProperties({
            location,
            priceMin: filters.priceMin || undefined,
            priceMax: filters.priceMax || undefined,
            beds: filters.bedsMin || undefined,
          })
          const props = result.properties || []
          if (props.length > 0) {
            set({ liveProperties: props, dataSource: 'live', isLoading: false })
            // Use coordinates from server response (already geocoded)
            if (result.lat && result.lng) {
              get().setMapView([result.lat, result.lng], 11)
            }
          } else {
            set({ isLoading: false, dataSource: 'mock', error: result.error || 'No results — showing sample data.' })
          }
        } catch (err) {
          set({ isLoading: false, dataSource: 'mock', error: 'Live data unavailable — showing sample data.' })
        }
      },

      clearLiveData: () => set({ liveProperties: [], dataSource: 'mock', lastSearchLocation: '', error: null }),

      // ─── Search ────────────────────────────────────────────────────
      searchQuery: '',
      filters: {
        types: [],
        priceMin: '',
        priceMax: '',
        bedsMin: '',
        sqftMin: '',
        domMax: '',
        distress: [],
        scoreMin: 0,
      },
      sortBy: 'dealScore',
      setSearchQuery: (q) => set({ searchQuery: q }),
      setFilters: (f) => set((s) => ({ filters: { ...s.filters, ...f } })),
      setSortBy: (s) => set({ sortBy: s }),
      resetFilters: () => set({
        filters: { types: [], priceMin: '', priceMax: '', bedsMin: '', sqftMin: '', domMax: '', distress: [], scoreMin: 0 },
        searchQuery: '',
        liveProperties: [],
        dataSource: 'mock',
        lastSearchLocation: '',
        error: null,
      }),

      // ─── View ──────────────────────────────────────────────────────
      view: typeof window !== 'undefined' && window.innerWidth >= 768 ? 'split' : 'list',
      setView: (v) => set({ view: v }),
      selectedPropertyId: null,
      setSelectedProperty: (id) => set({ selectedPropertyId: id }),
      mapCenter: [39.5, -98.35],
      mapZoom: 4,
      setMapView: (center, zoom) => set({ mapCenter: center, mapZoom: zoom }),

      // ─── Watchlist ─────────────────────────────────────────────────
      watchlist: [],
      toggleWatchlist: (id) => set((s) => ({
        watchlist: s.watchlist.includes(id)
          ? s.watchlist.filter(x => x !== id)
          : [...s.watchlist, id],
      })),

      // ─── Saved Searches ────────────────────────────────────────────
      savedSearches: [],
      saveSearch: (name) => {
        const { searchQuery, filters } = get()
        set((s) => ({
          savedSearches: [...s.savedSearches, { id: Date.now(), name, query: searchQuery, filters }],
        }))
      },
      deleteSavedSearch: (id) => set((s) => ({
        savedSearches: s.savedSearches.filter(x => x.id !== id),
      })),

      // ─── Derived: filtered + sorted properties ─────────────────────
      getFilteredProperties: () => {
        const { searchQuery, filters, sortBy, liveProperties, dataSource } = get()

        // Use live data if available, else mock
        let results = dataSource === 'live' ? [...liveProperties] : [...mockProperties]

        // Text filter only applies to mock data (live data is already location-filtered)
        if (dataSource === 'mock' && searchQuery) {
          const q = searchQuery.toLowerCase()
          results = results.filter(p =>
            p.address.toLowerCase().includes(q) ||
            p.city.toLowerCase().includes(q) ||
            p.state.toLowerCase().includes(q) ||
            p.zip.includes(q)
          )
        }

        if (filters.types.length > 0) {
          results = results.filter(p => filters.types.includes(p.type))
        }

        if (filters.priceMin) results = results.filter(p => p.price >= Number(filters.priceMin))
        if (filters.priceMax) results = results.filter(p => p.price <= Number(filters.priceMax))
        if (filters.bedsMin) results = results.filter(p => p.beds != null && p.beds >= Number(filters.bedsMin))
        if (filters.sqftMin) results = results.filter(p => p.sqft != null && p.sqft >= Number(filters.sqftMin))
        if (filters.domMax) results = results.filter(p => p.dom <= Number(filters.domMax))
        if (filters.scoreMin > 0) results = results.filter(p => p.dealScore >= filters.scoreMin)
        if (filters.distress.length > 0) {
          results = results.filter(p => filters.distress.includes(p.distress))
        }

        results.sort((a, b) => {
          switch (sortBy) {
            case 'dealScore': return b.dealScore - a.dealScore
            case 'price_asc': return a.price - b.price
            case 'price_desc': return b.price - a.price
            case 'dom': return b.dom - a.dom
            case 'priceDropPct': return b.equitySpreadPct - a.equitySpreadPct
            case 'pricePerSqft': return (a.pricePerSqft || 9999) - (b.pricePerSqft || 9999)
            default: return 0
          }
        })

        return results
      },
    }),
    {
      name: 'rei-store',
      partialize: (s) => ({ watchlist: s.watchlist, savedSearches: s.savedSearches }),
    }
  )
)

export default useAppStore
