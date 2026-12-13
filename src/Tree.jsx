import { getStats } from './lib'
const GREENS = ['#b9e35a', '#7cc456', '#4ea65a', '#8fd36a']
export default function Tree({ acts }) {
  const { total, stage } = getStats(acts)
  const g = Math.min(total / 6, 1)
  const h = stage ? 45 + g * 75 : 30, top = 200 - h, R = 18 + g * 58
  const n = stage ? Math.min(160, Math.round(10 + total * 24)) : 2
  return (
    <svg viewBox="0 0 200 220" className="w-full max-w-sm mx-auto" role="img" aria-label={`Virtual tree, stage ${stage + 1} of 4`}>
      <ellipse cx="100" cy="203" rx={40 + g * 45} ry="8" fill="#0b2a1d" />
      <g key={acts.length} className="tree">
        <path d={`M100 200 Q${96} ${200 - h / 2} 100 ${top}`} stroke={stage ? '#a9825a' : '#8fd36a'} strokeWidth={3 + g * 13} fill="none" strokeLinecap="round" />
        {stage > 0 && [-1, 1].map((s) => <path key={s} d={`M100 ${top + h * 0.4} Q${100 + s * R * 0.3} ${top + 15} ${100 + s * R * 0.7} ${top}`} stroke="#a9825a" strokeWidth={1.5 + g * 5} fill="none" strokeLinecap="round" />)}
        {stage === 0 ? [-1, 1].map((s) => <ellipse key={s} className="leaf" cx={100 + s * 13} cy={top - 2} rx="14" ry="7" fill="#b9e35a" transform={`rotate(${s * -25} ${100 + s * 13} ${top})`} />)
          : [...Array(n)].map((_, i) => {
            const r = R * Math.sqrt((i + 0.5) / n), t = i * 2.39996
            const x = 100 + r * Math.cos(t) * 1.15, y = top - 6 + r * Math.sin(t) * 0.8
            return <ellipse key={i} className="leaf" style={{ animationDelay: `${i * 6}ms` }} cx={x} cy={y} rx={6 + g * 3} ry={4 + g * 2} fill={GREENS[i % (stage + 1)]} />
          })}
      </g>
    </svg>
  )
}
