export const fmt = {
  currency: (n) => n == null ? '—' : '$' + n.toLocaleString(),
  compact: (n) => {
    if (n == null) return '—'
    if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(1) + 'M'
    if (n >= 1_000) return '$' + (n / 1_000).toFixed(0) + 'K'
    return '$' + n
  },
  sqft: (n) => n == null ? '—' : n.toLocaleString() + ' sqft',
  acres: (n) => n == null ? '—' : (n / 43560).toFixed(2) + ' ac',
  pct: (n) => n == null ? '—' : n + '%',
  dom: (n) => n === 0 ? 'Off-Market' : n + (n === 1 ? ' day' : ' days'),
}
