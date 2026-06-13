import { geocode } from './_lib.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  if (req.method === 'OPTIONS') return res.status(200).end()

  const { q } = req.query
  try {
    const result = await geocode(q)
    res.json(result)
  } catch {
    res.json(null)
  }
}
