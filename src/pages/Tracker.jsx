import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { VEHICLES, MODES, ALTS, calcTransport, calcElectric } from '../lib'

const APPLIANCES = {
  Fan: ['Ceiling fan (75W)', 75],
  Lights: ['LED lights (20W)', 20],
  AC: ['Air conditioner (1500W)', 1500],
  Cooler: ['Air cooler (200W)', 200],
  Geyser: ['Water geyser (2000W)', 2000],
  Computer: ['Computer / laptop (150W)', 150],
  TV: ['Television (100W)', 100],
  Iron: ['Electric iron (1000W)', 1000],
  Fridge: ['Refrigerator eco/defrost (150W)', 150],
  Other: ['Other appliance (100W)', 100],
}

const OTHER = {
  plastic: 'Avoided single-use plastic bottle or bag',
  food: 'Prevented food waste / finished leftovers',
  veg_meal: 'Chose a plant-based / vegetarian meal',
  water: 'Saved water (short shower / bucket bath)',
  air_dry: 'Air-dried clothes instead of electric dryer',
  paper: 'Used digital notes / avoided printing',
  reuse: 'Reused, repaired, or recycled an item',
}

const Select = ({ label, value, set, options }) => (
  <label className="block text-sm">
    {label}
    <select className="field" value={value} onChange={(e) => set(e.target.value)}>
      {options.map(([v, l]) => (
        <option key={v} value={v}>{l}</option>
      ))}
    </select>
  </label>
)

export default function Tracker({ acts, add, remove }) {
  const [tab, setTab] = useState('transport')
  const [mode, setMode] = useState('walk')
  const [alt, setAlt] = useState('scooter')
  const [km, setKm] = useState('')
  const [people, setPeople] = useState(1)
  const [app, setApp] = useState('Fan')
  const [mins, setMins] = useState('')
  const [other, setOther] = useState('plastic')
  const [msg, setMsg] = useState('')

  const watts = APPLIANCES[app][1]
  const kwh = Number(mins) > 0 ? String((watts / 1000) * (Number(mins) / 60)) : ''

  const r = (() => {
    if (tab === 'transport') return calcTransport(mode, alt, km, people)
    if (tab === 'electricity') {
      if (!mins || Number(mins) <= 0) return { error: 'Enter time in minutes greater than 0.' }
      const res = calcElectric(kwh)
      return res.error
        ? res
        : { ...res, formula: `${watts}W × ${mins} min = ${Number(kwh).toFixed(4)} kWh · ${res.formula}` }
    }
    return { kg: 0, formula: 'Recorded without a CO₂e figure: no defensible factor is applied.' }
  })()

  function save() {
    if (r.error) return
    const extra = tab === 'transport'
      ? {
          title: `${VEHICLES[mode][0]} instead of ${VEHICLES[alt][0].toLowerCase()}, ${km} km`,
          km: ['walk', 'cycle', 'bus', 'metro', 'e_rickshaw'].includes(mode) ? Number(km) : 0,
        }
      : tab === 'electricity'
        ? {
            title: `${app} off for ${mins} min (${Number(kwh).toFixed(3)} kWh saved)`,
            kwh: Number(kwh),
          }
        : { title: OTHER[other] }

    add({ type: tab === 'other' ? other : tab, kg: r.kg, formula: r.formula, ...extra })
    setKm('')
    setMins('')
    setMsg('Saved.')
  }

  return (
    <div className="grid lg:grid-cols-2 gap-4 items-start">
      <div className="card space-y-3">
        <h1 className="text-2xl">Carbon tracker</h1>
        <div className="flex gap-2">
          {['transport', 'electricity', 'other'].map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setMsg('') }}
              className={`rounded-full px-3 py-1.5 capitalize cursor-pointer ${tab === t ? 'bg-lime' : 'bg-paper'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'transport' && (
          <>
            <Select label="How you travelled" value={mode} set={setMode} options={MODES.map((k) => [k, VEHICLES[k][0]])} />
            <Select label="Vehicle you replaced" value={alt} set={setAlt} options={ALTS.map((k) => [k, VEHICLES[k][0]])} />
            <label className="block text-sm">
              Distance (km)
              <input
                type="number"
                min="0"
                step="0.1"
                className="field"
                value={km}
                onChange={(e) => { setKm(e.target.value); setMsg('') }}
              />
            </label>
            {alt === 'car' && (
              <label className="block text-sm">
                People who would have shared the car
                <input
                  type="number"
                  min="1"
                  max="8"
                  className="field"
                  value={people}
                  onChange={(e) => setPeople(e.target.value)}
                />
              </label>
            )}
          </>
        )}

        {tab === 'electricity' && (
          <>
            <Select
              label="Appliance"
              value={app}
              set={setApp}
              options={Object.entries(APPLIANCES).map(([k, [label]]) => [k, label])}
            />
            <label className="block text-sm">
              Time switched off (minutes)
              <input
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 10"
                className="field"
                value={mins}
                onChange={(e) => { setMins(e.target.value); setMsg('') }}
              />
            </label>
          </>
        )}

        {tab === 'other' && (
          <Select label="Action" value={other} set={setOther} options={Object.entries(OTHER)} />
        )}

        <p role="status" className="rounded-xl bg-paper p-3 text-sm">
          {msg || r.error || `Estimate: ${r.formula}`}
        </p>
        <button className="btn" disabled={!!r.error} onClick={save}>
          Save activity
        </button>
      </div>

      <div className="card">
        <h2 className="text-xl">Activity history</h2>
        {!acts.length && <p className="mt-3 opacity-60">Your saved activities will appear here.</p>}
        {acts.map((a) => (
          <div key={a.id} className="flex justify-between gap-3 border-b border-forest/10 py-3">
            <div>
              <p className="font-semibold">{a.title}</p>
              <p className="text-xs opacity-60">
                {new Date(a.date).toLocaleDateString()} · {a.formula || 'No CO₂e figure'}
              </p>
            </div>
            <button aria-label={`Delete ${a.title}`} className="cursor-pointer" onClick={() => remove(a.id)}>
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}