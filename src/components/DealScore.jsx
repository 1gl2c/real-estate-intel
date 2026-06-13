import { getScoreLabel } from '../data/mockProperties'

export default function DealScore({ score, size = 'md' }) {
  const { label, color, bg } = getScoreLabel(score)
  const sizes = {
    sm: { ring: 36, font: 11, badge: 'text-[9px] px-1.5 py-0.5' },
    md: { ring: 52, font: 16, badge: 'text-[10px] px-2 py-0.5' },
    lg: { ring: 72, font: 22, badge: 'text-xs px-2.5 py-1' },
  }
  const s = sizes[size]
  const r = s.ring / 2 - 4
  const circ = 2 * Math.PI * r
  const progress = (score / 100) * circ

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: s.ring, height: s.ring }}>
        <svg width={s.ring} height={s.ring} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={s.ring / 2} cy={s.ring / 2} r={r} fill="none" stroke="#1e2d45" strokeWidth="3" />
          <circle
            cx={s.ring / 2} cy={s.ring / 2} r={r}
            fill="none" stroke={color} strokeWidth="3"
            strokeDasharray={`${progress} ${circ}`}
            strokeLinecap="round"
          />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center font-bold"
          style={{ fontSize: s.font, color }}
        >
          {score}
        </span>
      </div>
      <span
        className={`${s.badge} rounded-full font-bold tracking-wider`}
        style={{ color, background: bg }}
      >
        {label}
      </span>
    </div>
  )
}
