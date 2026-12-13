import { useState } from 'react'
import { useAI } from './AI'
import { getStats } from '../lib'
const DAILY = ['Walk one short trip', 'Switch off idle appliances for an evening', 'Carry a reusable bottle', 'Finish your plate with no food waste', 'Take public transport once', 'Reuse one item instead of buying new', 'Refuse a single-use bag']
export default function Challenges({ acts, add }) {
  const { busy, error, run } = useAI(acts), [c, setC] = useState(null)
  const s = getStats(acts)
  const done = (t) => acts.some((a) => a.title === `Challenge: ${t}` && new Date(a.date).toDateString() === new Date().toDateString())
  const complete = (t) => <button className="btn mt-3" disabled={done(t)} onClick={() => add({ type: 'challenge', kg: 0, title: `Challenge: ${t}` })}>{done(t) ? 'Completed today' : 'Mark done'}</button>
  const today = DAILY[new Date().getDay()]
  const badges = [['First step', acts.length >= 1], ['Growing tree', s.total >= 1], ['5 green km', s.km >= 5], ['1 kWh saver', s.kwh >= 1], ['3-day habit', s.streak >= 3], ['Thriving', s.total >= 6]]
  return (<div className="space-y-4 max-w-3xl">
    <div className="card"><h1 className="text-2xl">Green challenges</h1><p className="mt-1">{s.points} green points · {s.streak} streak days (one missed day is forgiven)</p></div>
    <div className="card"><h2 className="text-xl">Today’s challenge</h2><p>{today}</p>{complete(today)}</div>
    <div className="card"><h2 className="text-xl">Personalised by Gemini</h2>
      <button className="btn mt-3" disabled={busy} onClick={() => run('challenge', '', setC)}>{busy ? 'Creating…' : 'Create my challenge'}</button>
      {error && <p role="alert" className="text-red-700 mt-2">{error}</p>}
      {c && <div className="mt-4"><h3 className="text-lg">{c.title}</h3><p>{c.description}</p><p className="text-sm my-2">{c.difficulty} · {c.time}</p><ol className="list-decimal pl-5">{c.instructions?.map((x, i) => <li key={i}>{x}</li>)}</ol><p className="mt-2">{c.benefit}</p>{complete(c.title)}</div>}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{badges.map(([n, on]) => <div key={n} className={`card ${on ? '!bg-lime' : 'opacity-50'}`}><h3>{n}</h3><p className="text-sm">{on ? 'Earned' : 'Locked'}</p></div>)}</div>
  </div>)
}
