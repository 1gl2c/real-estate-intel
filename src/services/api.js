const PROXY = import.meta.env.DEV ? 'http://localhost:3001' : ''

// ─── Geocode ──────────────────────────────────────────────────────────────────
export async function geocodeLocation(query) {
  try {
    const r = await fetch(`${PROXY}/api/geocode?q=${encodeURIComponent(query)}`)
    const d = await r.json()
    if (!d) return null
    return { lat: parseFloat(d.lat), lng: parseFloat(d.lon) }
  } catch { return null }
}

// ─── Property search (live via Realtor.com API) ───────────────────────────────
export async function searchProperties({ location, priceMin, priceMax, beds } = {}) {
  try {
    const params = new URLSearchParams({ location, limit: 42 })
    if (priceMin) params.set('minPrice', priceMin)
    if (priceMax) params.set('maxPrice', priceMax)
    if (beds) params.set('beds', beds)

    const r = await fetch(`${PROXY}/api/search?${params}`, {
      signal: AbortSignal.timeout(15000),
    })
    const data = await r.json()
    return {
      properties: data.properties || [],
      lat: data.lat,
      lng: data.lng,
      total: data.total,
    }
  } catch (err) {
    console.warn('Live search error:', err.message)
    return { properties: [], error: err.message }
  }
}
