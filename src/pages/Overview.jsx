import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import Tree from '../Tree'
import { getStats, STAGES } from '../lib'
export default function Overview({ acts, go }) {
  const s = getStats(acts)
  const insight = !acts.length ? 'Log one walk, ride or power saving to plant your first leaves.'
    : !s.km ? 'No green trips yet. Try walking your next short journey.'
    : !s.kwh ? 'You have not logged electricity savings. Try switching off idle appliances today.'
    : 'You are saving on both travel and power. Keep the streak going.'
  return (<div className="space-y-4">
    <section className="rounded-3xl bg-forest text-white p-6 grid md:grid-cols-2 gap-4 items-center">
      <div>
        <p className="text-lime">Small actions. Measurable impact.</p>
        <h1 className="text-5xl mt-2">{s.total.toFixed(2)} kg</h1>
        <p>estimated CO₂e avoided</p>
        <h2 className="text-2xl mt-6">{STAGES[s.stage][1]}</h2>
        <div className="h-3 rounded-full bg-white/15 mt-2"><div className="h-3 rounded-full bg-lime transition-all duration-700" style={{ width: `${s.progress * 100}%` }} /></div>
        <p className="text-sm mt-2 opacity-80">{s.next ? `${(s.next - s.total).toFixed(2)} kg to ${STAGES[s.stage + 1][1]}` : 'Your tree is fully grown.'}</p>
        <button className="btn !bg-lime !text-forest mt-5" onClick={() => go('Tracker')}>Log an activity</button>
      </div>
      <div><Tree acts={acts} /><p className="text-center text-xs opacity-60">A virtual tree for motivation. No real trees are planted.</p></div>
    </section>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {[['Activities', acts.length], ['Green travel', `${s.km.toFixed(1)} km`], ['Electricity saved', `${s.kwh.toFixed(2)} kWh`], ['Streak days', s.streak]].map(([k, v]) =>
        <div key={k} className="card"><p className="text-sm opacity-70">{k}</p><p className="text-2xl font-display">{v}</p></div>)}
    </div>
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card lg:col-span-2"><h3 className="mb-3">Last 7 days (grams CO₂e)</h3>
        <ResponsiveContainer width="100%" height={200}><BarChart data={s.week}><XAxis dataKey="day" /><YAxis width={45} /><Tooltip /><Bar dataKey="grams" fill="#2f7d4a" radius={6} /></BarChart></ResponsiveContainer></div>
      <div className="card"><h3>Your next step</h3><p className="mt-2">{insight}</p>
        <h3 className="mt-5">Recent activity</h3>
        {acts.slice(0, 4).map((a) => <p key={a.id} className="text-sm mt-2">{a.title}: {(a.kg * 1000).toFixed(0)} g</p>)}
        {!acts.length && <p className="text-sm mt-2 opacity-60">Nothing saved yet.</p>}</div>
    </div>
  </div>)
}
