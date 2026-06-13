import express from 'express'
import cors from 'cors'
import fetch from 'node-fetch'

const app = express()
app.use(cors())
app.use(express.json())

const KEY = process.env.RAPIDAPI_KEY
const REALTOR_HOST = 'realtor16.p.rapidapi.com'

const rapidHeaders = {
  'x-rapidapi-key': KEY,
  'x-rapidapi-host': REALTOR_HOST,
  'Content-Type': 'application/json',
}

// ─── Geocode via Nominatim (free, no key) ────────────────────────────────────
app.get('/api/geocode', async (req, res) => {
  const { q } = req.query
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=us`,
      { headers: { 'User-Agent': 'REI-Intel/1.0' }, signal: AbortSignal.timeout(5000) }
    )
    const data = await r.json()
    res.json(data[0] || null)
  } catch { res.json(null) }
})

// ─── Realtor16: search for-sale by lat/lng ────────────────────────────────────
app.get('/api/search', async (req, res) => {
  const { location, lat, lng, radius = 25, limit = 42, minPrice, maxPrice, beds } = req.query

  try {
    let latitude = parseFloat(lat)
    let longitude = parseFloat(lng)

    // Geocode if coordinates not supplied
    if (!latitude || !longitude) {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location || 'Atlanta, GA')}&format=json&limit=1&countrycodes=us`,
        { headers: { 'User-Agent': 'REI-Intel/1.0' }, signal: AbortSignal.timeout(5000) }
      )
      const geoData = await geoRes.json()
      if (!geoData[0]) return res.json({ properties: [], error: 'Location not found' })
      latitude = parseFloat(geoData[0].lat)
      longitude = parseFloat(geoData[0].lon)
    }

    // Build Realtor16 for-sale URL
    const params = new URLSearchParams({
      latitude, longitude, radius, limit,
      sort: 'list_date_desc',
    })
    if (minPrice) params.set('price_min', minPrice)
    if (maxPrice) params.set('price_max', maxPrice)
    if (beds) params.set('beds_min', beds)

    const url = `https://${REALTOR_HOST}/search/forsale/coordinates?${params}`
    const r = await fetch(url, { headers: rapidHeaders, signal: AbortSignal.timeout(10000) })
    const data = await r.json()

    const raw = data?.properties || []
    const properties = raw.map(normalizeRealtor)

    console.log(`[search] "${location}" (${latitude.toFixed(3)},${longitude.toFixed(3)}) → ${properties.length} props`)
    res.json({ properties, lat: latitude, lng: longitude, total: data.total || properties.length })
  } catch (err) {
    console.error('[search] error:', err.message)
    res.json({ properties: [], error: err.message })
  }
})

// ─── Realtor16: foreclosures ─────────────────────────────────────────────────
app.get('/api/foreclosures', async (req, res) => {
  const { lat, lng, radius = 30, limit = 20 } = req.query
  try {
    const params = new URLSearchParams({ latitude: lat, longitude: lng, radius, limit })
    const r = await fetch(
      `https://${REALTOR_HOST}/search/forsale/coordinates?${params}&is_foreclosure=true`,
      { headers: rapidHeaders, signal: AbortSignal.timeout(10000) }
    )
    const data = await r.json()
    const properties = (data?.properties || []).map(p => normalizeRealtor(p, true))
    res.json({ properties })
  } catch (err) {
    res.json({ properties: [], error: err.message })
  }
})

// ─── Realtor16: property detail ───────────────────────────────────────────────
app.get('/api/property/:id', async (req, res) => {
  const { id } = req.params
  try {
    const r = await fetch(
      `https://${REALTOR_HOST}/properties/detail?listing_id=${id}`,
      { headers: rapidHeaders, signal: AbortSignal.timeout(10000) }
    )
    const data = await r.json()
    res.json(data)
  } catch (err) {
    res.json({ error: err.message })
  }
})

// ─── Normalize Realtor16 property → app schema ─────────────────────────────
function normalizeRealtor(p, forceForeclosure = false) {
  const desc = p.description || {}
  const loc = p.location || {}
  const addr = loc.address || {}
  const coord = addr.coordinate || {}
  const flags = p.flags || {}

  const price = p.list_price || 0
  const sqft = desc.sqft || null
  const beds = desc.beds || null
  const baths = desc.baths_consolidated ? parseFloat(desc.baths_consolidated) : (desc.baths_full || null)
  const lat = coord.lat || 0
  const lng = coord.lon || 0
  const yearBuilt = desc.year_built || null
  const lotSqft = desc.lot_sqft || null

  // Days on market from list_date
  const listDate = p.list_date ? new Date(p.list_date) : null
  const dom = listDate ? Math.floor((Date.now() - listDate.getTime()) / 86400000) : 0

  // Detect type
  const propType = desc.type || ''
  const isForeclosure = forceForeclosure || (Array.isArray(flags.is_foreclosure) ? flags.is_foreclosure[0] : flags.is_foreclosure)
  const isPriceReduced = Array.isArray(flags.is_price_reduced) ? flags.is_price_reduced[0] : flags.is_price_reduced

  let type = 'RESIDENTIAL'
  if (isForeclosure) type = 'FORECLOSURE'
  else if (propType.includes('multi') || propType.includes('apartment')) type = 'MULTI_FAMILY'
  else if (propType.includes('land') || propType.includes('lot')) type = 'LAND'
  else if (propType.includes('commercial') || propType.includes('office')) type = 'COMMERCIAL'

  // Distress signals
  const distress = isForeclosure ? 'HIGH'
    : dom > 90 ? 'HIGH'
    : dom > 45 || isPriceReduced ? 'MEDIUM'
    : dom > 20 ? 'LOW'
    : 'NONE'

  // ARV estimate
  const arvMult = isForeclosure ? 1.40 : dom > 90 ? 1.28 : dom > 45 ? 1.18 : 1.08
  const arv = Math.round(price * arvMult)

  // Rehab estimate
  const rehabMult = isForeclosure ? [0.15, 0.30] : dom > 90 ? [0.08, 0.18] : [0.03, 0.10]

  // Price drops
  const priceDrops = isPriceReduced ? [{ date: p.list_date?.slice(0, 10) || '', from: Math.round(price * 1.05), to: price }] : []

  const photo = p.primary_photo?.href || null
  const photos = photo ? [photo] : []

  return {
    id: `rl-${p.listing_id || addr.line?.replace(/\s+/g, '-') || Math.random().toString(36).slice(2)}`,
    address: addr.line || 'Unknown',
    city: addr.city || '',
    state: addr.state_code || '',
    zip: addr.postal_code || '',
    lat, lng,
    price,
    listPrice: price,
    arv,
    sqft, beds, baths, lotSqft, yearBuilt,
    type, distress, dom, priceDrops,
    rehabEstLow: Math.round(price * rehabMult[0]),
    rehabEstHigh: Math.round(price * rehabMult[1]),
    status: 'Active',
    source: 'Realtor.com',
    description: desc.text || `${propType || 'Property'} listed on Realtor.com.`,
    images: photos,
    comps: [],
    neighborhood: { walkScore: null, schools: null, crimeIndex: null },
    zoning: '',
    equitySpread: arv - price,
    equitySpreadPct: Math.round(((arv - price) / arv) * 100),
    pricePerSqft: sqft ? Math.round(price / sqft) : null,
    arvPerSqft: sqft ? Math.round(arv / sqft) : null,
    dealScore: computeDealScore({ price, arv, dom, priceDrops, distress, rehabEstHigh: Math.round(price * rehabMult[1]) }),
  }
}

function computeDealScore(p) {
  let score = 50
  const spread = p.arv - p.price
  score += Math.min(30, (spread / (p.arv || 1)) * 100)
  score += Math.min(15, ((p.dom || 0) / 200) * 15)
  score += Math.min(15, (p.priceDrops?.length || 0) * 5)
  const bonus = { NONE: 0, LOW: 5, MEDIUM: 10, HIGH: 18 }
  score += bonus[p.distress] || 0
  if (p.rehabEstHigh > 0 && (spread - p.rehabEstHigh) < 0) score -= 15
  return Math.round(Math.max(0, Math.min(99, score)))
}

app.listen(3001, () => console.log('REI proxy → http://localhost:3001'))
