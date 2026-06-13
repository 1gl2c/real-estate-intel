import { geocode, normalizeRealtor, rapidHeaders, REALTOR_HOST } from './_lib.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  if (req.method === 'OPTIONS') return res.status(200).end()

  const { location, lat, lng, radius = 25, limit = 42, minPrice, maxPrice, beds } = req.query

  try {
    let latitude = parseFloat(lat)
    let longitude = parseFloat(lng)

    if (!latitude || !longitude) {
      const geo = await geocode(location || 'Atlanta, GA')
      if (!geo) return res.json({ properties: [], error: 'Location not found' })
      latitude = parseFloat(geo.lat)
      longitude = parseFloat(geo.lon)
    }

    const params = new URLSearchParams({ latitude, longitude, radius, limit, sort: 'list_date_desc' })
    if (minPrice) params.set('price_min', minPrice)
    if (maxPrice) params.set('price_max', maxPrice)
    if (beds) params.set('beds_min', beds)

    const url = `https://${REALTOR_HOST}/search/forsale/coordinates?${params}`
    const r = await fetch(url, { headers: rapidHeaders, signal: AbortSignal.timeout(10000) })
    const data = await r.json()

    const properties = (data?.properties || []).map(normalizeRealtor)
    console.log(`[search] "${location}" → ${properties.length} props`)
    res.json({ properties, lat: latitude, lng: longitude, total: data.total || properties.length })
  } catch (err) {
    console.error('[search] error:', err.message)
    res.json({ properties: [], error: err.message })
  }
}
