import { useState } from 'react'
import { getStats, VEHICLES, ALTS, GRID } from '../lib'
export default function Impact({ acts, replace }) {
  const s = getStats(acts)
  const [f, setF] = useState({ students: 100, km: 1, alt: 'scooter', mode: 'walk', freq: 5, weeks: 4 }), [note, setNote] = useState('')
  const valid = [['students', 100000], ['km', 200], ['freq', 50], ['weeks', 52]].every(([k, max]) => f[k] > 0 && f[k] <= max)
  const diff = VEHICLES[f.alt][1] - VEHICLES[f.mode][1]
  const kg = valid ? (f.students * f.km * diff * f.freq * f.weeks) / 1000 : 0
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const pick = (label, k, keys) => <label className="text-sm">{label}<select className="field" value={f[k]} onChange={set(k)}>{keys.map((v) => <option key={v} value={v}>{VEHICLES[v][0]}</option>)}</select></label>
  const num = (label, k) => <label className="text-sm">{label}<input type="number" min="0" className="field" value={f[k]} onChange={set(k)} /></label>
  function backup() {
    const u = URL.createObjectURL(new Blob([JSON.stringify(acts)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: u, download: 'carbonstep-backup.json' }).click(); URL.revokeObjectURL(u)
  }
  async function restore(e) {
    try {
      const d = JSON.parse(await e.target.files[0].text())
      if (!Array.isArray(d) || !d.every((x) => x.id && typeof x.title === 'string' && Number.isFinite(x.kg) && x.kg >= 0 && !isNaN(Date.parse(x.date)))) throw 0
      replace(d); setNote('Backup restored.')
    } catch { setNote('That file is not a valid CARBONSTEP backup.') }
    e.target.value = ''
  }
  return (<div className="space-y-4 max-w-3xl">
    <div className="card"><h1 className="text-2xl">Our impact</h1><p className="mt-2">You: {s.total.toFixed(2)} kg CO₂e avoided, {acts.length} activities, {s.km.toFixed(1)} km replaced, {s.kwh.toFixed(2)} kWh saved.</p><p className="text-sm opacity-60">Campus-wide tracking is future scope. No community data is collected.</p></div>
    <div className="card"><h2 className="text-xl">What-if campus simulator</h2>
      <div className="grid sm:grid-cols-2 gap-3 mt-3">{num('Students', 'students')}{num('Distance per trip (km)', 'km')}{pick('Vehicle replaced', 'alt', ALTS)}{pick('Sustainable option', 'mode', ['walk', 'cycle', 'bus'])}{num('Trips per week', 'freq')}{num('Weeks', 'weeks')}</div>
      <p className="mt-4 rounded-xl bg-lime p-4">{valid ? `Hypothetical projection: ${kg.toFixed(1)} kg CO₂e avoided (students × km × ${diff.toFixed(1)} g × trips × weeks).` : 'Enter positive, realistic values in every field.'}</p></div>
    <div className="card text-sm space-y-2"><h2 className="text-xl">Methodology and references</h2>
      <p>Avoided CO₂e = replaced vehicle emissions − chosen travel emissions.</p>
      <p>Scooter 74, motorcycle 66, car 162 g/km, and grid {GRID} kg/kWh are illustrative MVP assumptions, not verified measurements. Car figures are split by occupants.</p>
      <p>Bus 15.161 g per passenger-km (CO₂ only, city buses): <a className="underline" href="https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf" target="_blank" rel="noreferrer">India GHG Program road transport paper</a>.</p>
      <p>Walking and cycling count as zero direct emissions. Lifecycle emissions are not included.</p></div>
    <div className="card"><h2 className="text-xl">Settings and backup</h2><p className="text-sm my-2">Data stays in this browser only and does not sync between devices. Restoring replaces current data.</p>
      <button className="btn" onClick={backup}>Export JSON</button><label className="block mt-3 text-sm">Restore backup<input type="file" accept=".json" className="field" onChange={restore} /></label><p role="status">{note}</p></div>
  </div>)
}
