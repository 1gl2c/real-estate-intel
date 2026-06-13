import { useState } from 'react'
import { Calculator } from 'lucide-react'
import { fmt } from '../utils/format'

export default function ROICalculator({ property }) {
  const [mode, setMode] = useState('flip') // 'flip' | 'rental'
  const [inputs, setInputs] = useState({
    purchasePrice: property.price,
    rehabCost: Math.round((property.rehabEstLow + property.rehabEstHigh) / 2) || 0,
    closingCostPct: 3,
    holdingMonths: 6,
    arv: property.arv,
    // Rental
    monthlyRent: property.monthlyRent || 2200,
    vacancyPct: 5,
    expensePct: 35,
    downPct: 25,
    interestRate: 7.5,
    loanTermYears: 30,
  })

  const set = (k, v) => setInputs(i => ({ ...i, [k]: Number(v) || 0 }))

  // Flip calc
  const closingCost = Math.round(inputs.purchasePrice * (inputs.closingCostPct / 100))
  const holdingCost = Math.round((inputs.purchasePrice * 0.005) * inputs.holdingMonths)
  const totalIn = inputs.purchasePrice + inputs.rehabCost + closingCost + holdingCost
  const saleClosing = Math.round(inputs.arv * 0.06)
  const grossProfit = inputs.arv - totalIn - saleClosing
  const roi = totalIn > 0 ? Math.round((grossProfit / totalIn) * 100) : 0
  const annualizedRoi = inputs.holdingMonths > 0 ? Math.round(roi * (12 / inputs.holdingMonths)) : 0

  // Rental calc
  const downPayment = Math.round(inputs.purchasePrice * (inputs.downPct / 100))
  const loanAmount = inputs.purchasePrice - downPayment
  const monthlyRate = inputs.interestRate / 100 / 12
  const n = inputs.loanTermYears * 12
  const mortgage = loanAmount > 0 && monthlyRate > 0
    ? Math.round(loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1))
    : 0
  const effectiveRent = Math.round(inputs.monthlyRent * (1 - inputs.vacancyPct / 100))
  const expenses = Math.round(effectiveRent * (inputs.expensePct / 100))
  const noi = effectiveRent - expenses
  const cashflow = noi - mortgage
  const capRate = inputs.purchasePrice > 0 ? ((noi * 12) / inputs.purchasePrice * 100).toFixed(1) : 0
  const cashOnCash = downPayment > 0 ? ((cashflow * 12) / downPayment * 100).toFixed(1) : 0

  return (
    <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1e2d45' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calculator size={14} className="text-blue-400" />
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">ROI Calculator</h3>
        </div>
        <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid #1e2d45' }}>
          {['flip', 'rental'].map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="px-3 py-1 text-xs font-bold capitalize transition-all"
              style={{ background: mode === m ? '#3b82f6' : '#1a2235', color: mode === m ? '#fff' : '#64748b' }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {mode === 'flip' ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <CalcInput label="Purchase Price" value={inputs.purchasePrice} prefix="$" onChange={v => set('purchasePrice', v)} />
            <CalcInput label="Rehab Cost" value={inputs.rehabCost} prefix="$" onChange={v => set('rehabCost', v)} />
            <CalcInput label="ARV" value={inputs.arv} prefix="$" onChange={v => set('arv', v)} />
            <CalcInput label="Hold Months" value={inputs.holdingMonths} onChange={v => set('holdingMonths', v)} />
          </div>
          <div className="rounded-lg p-3 space-y-1.5" style={{ background: '#1a2235' }}>
            <Row label="Total All-In Cost" value={fmt.compact(totalIn)} />
            <Row label="Sale Price (ARV)" value={fmt.compact(inputs.arv)} />
            <Row label="Gross Profit" value={fmt.compact(grossProfit)} color={grossProfit > 0 ? '#10b981' : '#ef4444'} />
            <div style={{ borderTop: '1px solid #1e2d45', marginTop: 6, paddingTop: 6 }} />
            <Row label="ROI" value={roi + '%'} color={roi > 15 ? '#10b981' : roi > 0 ? '#f59e0b' : '#ef4444'} large />
            <Row label="Annualized ROI" value={annualizedRoi + '%'} color="#3b82f6" />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <CalcInput label="Purchase Price" value={inputs.purchasePrice} prefix="$" onChange={v => set('purchasePrice', v)} />
            <CalcInput label="Monthly Rent" value={inputs.monthlyRent} prefix="$" onChange={v => set('monthlyRent', v)} />
            <CalcInput label="Down Payment %" value={inputs.downPct} suffix="%" onChange={v => set('downPct', v)} />
            <CalcInput label="Interest Rate %" value={inputs.interestRate} suffix="%" onChange={v => set('interestRate', v)} />
          </div>
          <div className="rounded-lg p-3 space-y-1.5" style={{ background: '#1a2235' }}>
            <Row label="Mortgage P&I" value={fmt.currency(mortgage) + '/mo'} />
            <Row label="NOI (after expenses)" value={fmt.currency(noi) + '/mo'} />
            <Row label="Monthly Cash Flow" value={fmt.currency(cashflow) + '/mo'} color={cashflow > 0 ? '#10b981' : '#ef4444'} large />
            <div style={{ borderTop: '1px solid #1e2d45', marginTop: 6, paddingTop: 6 }} />
            <Row label="Cap Rate" value={capRate + '%'} color="#3b82f6" />
            <Row label="Cash-on-Cash Return" value={cashOnCash + '%'} color={Number(cashOnCash) > 8 ? '#10b981' : '#f59e0b'} />
          </div>
        </div>
      )}
    </div>
  )
}

function CalcInput({ label, value, prefix, suffix, onChange }) {
  return (
    <div>
      <label className="text-[10px] text-slate-500 block mb-1">{label}</label>
      <div className="relative flex items-center">
        {prefix && <span className="absolute left-2 text-slate-500 text-xs">{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full text-xs py-1.5 rounded outline-none text-white"
          style={{ background: '#111827', border: '1px solid #1e2d45', paddingLeft: prefix ? '1.5rem' : '0.5rem', paddingRight: suffix ? '1.5rem' : '0.5rem' }}
        />
        {suffix && <span className="absolute right-2 text-slate-500 text-xs">{suffix}</span>}
      </div>
    </div>
  )
}

function Row({ label, value, color, large }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-400 text-xs">{label}</span>
      <span className={`font-bold ${large ? 'text-base' : 'text-sm'}`} style={{ color: color || '#e2e8f0' }}>{value}</span>
    </div>
  )
}
