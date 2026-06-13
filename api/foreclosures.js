import { normalizeRealtor, rapidHeaders, REALTOR_HOST } from './_lib.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  if (req.method === 'OPTIONS') return res.status(200).end()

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
}
