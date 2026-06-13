// Shared helpers for Vercel API routes

export const KEY = process.env.RAPIDAPI_KEY
export const REALTOR_HOST = 'realtor16.p.rapidapi.com'

export const rapidHeaders = {
  'x-rapidapi-key': KEY,
  'x-rapidapi-host': REALTOR_HOST,
  'Content-Type': 'application/json',
}

export async function geocode(location) {
  const r = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)}&format=json&limit=1&countrycodes=us`,
    { headers: { 'User-Agent': 'REI-Intel/1.0' }, signal: AbortSignal.timeout(5000) }
  )
  const data = await r.json()
  return data[0] || null
}

export function normalizeRealtor(p, forceForeclosure = false) {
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

  const listDate = p.list_date ? new Date(p.list_date) : null
  const dom = listDate ? Math.floor((Date.now() - listDate.getTime()) / 86400000) : 0

  const propType = desc.type || ''
  const isForeclosure = forceForeclosure || (Array.isArray(flags.is_foreclosure) ? flags.is_foreclosure[0] : flags.is_foreclosure)
  const isPriceReduced = Array.isArray(flags.is_price_reduced) ? flags.is_price_reduced[0] : flags.is_price_reduced

  let type = 'RESIDENTIAL'
  if (isForeclosure) type = 'FORECLOSURE'
  else if (propType.includes('multi') || propType.includes('apartment')) type = 'MULTI_FAMILY'
  else if (propType.includes('land') || propType.includes('lot')) type = 'LAND'
  else if (propType.includes('commercial') || propType.includes('office')) type = 'COMMERCIAL'

  const distress = isForeclosure ? 'HIGH'
    : dom > 90 ? 'HIGH'
    : dom > 45 || isPriceReduced ? 'MEDIUM'
    : dom > 20 ? 'LOW'
    : 'NONE'

  const arvMult = isForeclosure ? 1.40 : dom > 90 ? 1.28 : dom > 45 ? 1.18 : 1.08
  const arv = Math.round(price * arvMult)
  const rehabMult = isForeclosure ? [0.15, 0.30] : dom > 90 ? [0.08, 0.18] : [0.03, 0.10]
  const priceDrops = isPriceReduced ? [{ date: p.list_date?.slice(0, 10) || '', from: Math.round(price * 1.05), to: price }] : []

  const photo = p.primary_photo?.href || null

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
    images: photo ? [photo] : [],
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
