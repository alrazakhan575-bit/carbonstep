export const VEHICLES = {
  walk: ['Walking', 0],
  cycle: ['Cycling', 0],
  bus: ['Public bus', 15.161],
  metro: ['Metro / local rail', 12],
  e_rickshaw: ['E-rickshaw', 22],
  auto: ['Auto-rickshaw', 68],
  scooter: ['Petrol scooter', 74],
  motorcycle: ['Motorcycle', 66],
  cab: ['Taxi / cab', 145],
  car: ['Petrol car', 162],
}

export const MODES = ['walk', 'cycle', 'bus', 'metro', 'e_rickshaw', 'scooter', 'motorcycle']
export const ALTS = ['scooter', 'motorcycle', 'auto', 'cab', 'car']

export const APPLIANCES = {
  Fan: ['Ceiling fan', 75],
  Lights: ['LED lights', 20],
  AC: ['Air conditioner', 1500],
  Cooler: ['Air cooler', 200],
  Geyser: ['Water geyser', 2000],
  Computer: ['Computer / laptop', 150],
  TV: ['Television', 100],
  Iron: ['Electric iron', 1000],
  Fridge: ['Refrigerator', 150],
  Other: ['Other appliance', 100],
}

export const GRID = 0.675
export const STAGES = [[0, 'Seedling'], [1, 'Growing'], [3, 'Flourishing'], [6, 'Thriving']]

export function calcTransport(mode, alt, km, people = 1) {
  km = Number(km); people = Number(people)
  if (!(km > 0 && km <= 200)) return { error: 'Enter a distance above 0 and up to 200 km.' }
  if (!Number.isInteger(people) || people < 1 || people > 8) return { error: 'People must be a whole number from 1 to 8.' }
  const a = +(VEHICLES[alt][1] / (alt === 'car' ? people : 1)).toFixed(3), m = VEHICLES[mode][1]
  if (a <= m) return { error: 'This choice avoids no emissions compared with that vehicle.' }
  const grams = km * (a - m)
  return { kg: grams / 1000, formula: `${km} km × (${a} − ${m}) g/km = ${grams.toFixed(1)} g CO₂e` }
}

export function calcElectric(kwh) {
  kwh = Number(kwh)
  if (!(kwh > 0 && kwh <= 100)) return { error: 'Enter energy above 0 and up to 100 kWh.' }
  return { kg: kwh * GRID, formula: `${kwh} kWh × ${GRID} kg/kWh = ${(kwh * GRID).toFixed(3)} kg CO₂e` }
}

export function calcElectricFromMinutes(appKey, mins) {
  mins = Number(mins)
  if (!(mins > 0 && mins <= 1440)) return { error: 'Enter time above 0 and up to 1440 minutes.' }
  const [, watts] = APPLIANCES[appKey] || APPLIANCES.Other
  const kwh = (watts / 1000) * (mins / 60)
  const kg = kwh * GRID
  return {
    kg,
    kwh,
    formula: `${watts} W × ${mins} min = ${kwh.toFixed(4)} kWh × ${GRID} kg/kWh = ${kg.toFixed(3)} kg CO₂e`,
  }
}

const day = (d) => new Date(d).toLocaleDateString('en-CA')

export function getStats(a) {
  const sum = (list, k) => list.reduce((s, x) => s + (x[k] || 0), 0)
  const total = sum(a, 'kg')
  const stage = STAGES.findLastIndex(([t]) => total >= t - 1e-9)
  const next = STAGES[stage + 1]?.[0]
  const week = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i)
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), grams: Math.round(sum(a.filter((x) => day(x.date) === day(d)), 'kg') * 1000) }
  })
  // streak counts active days; one missed day in a row is forgiven
  const days = new Set(a.map((x) => day(x.date)))
  let streak = 0, miss = 0
  for (const d = new Date(); miss < 2; d.setDate(d.getDate() - 1)) days.has(day(d)) ? (streak++, (miss = 0)) : miss++
  const byType = {}
  a.forEach((x) => (byType[x.type] = +((byType[x.type] || 0) + x.kg).toFixed(3)))
  return {
    total,
    km: sum(a, 'km'),
    kwh: sum(a, 'kwh'),
    stage,
    next,
    week,
    streak,
    byType,
    progress: next ? (total - STAGES[stage][0]) / (next - STAGES[stage][0]) : 1,
    points: a.length * 10 + a.filter((x) => x.type === 'challenge').length * 15,
  }
}

export async function ask(mode, acts, message = '') {
  const s = getStats(acts)
  const summary = {
    totalKg: +s.total.toFixed(3),
    count: acts.length,
    km: s.km,
    kwh: s.kwh,
    kgByType: s.byType,
    last7DaysGrams: s.week,
    recent: acts.slice(0, 15).map(({ date, title, kg }) => ({ date: date.slice(0, 10), title, kg: +kg.toFixed(3) })),
  }
  const r = await fetch('/api/coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, message, summary }),
  }).catch(() => null)
  const data = await r?.json().catch(() => null)
  if (!r?.ok |n| !data) throw new Error(data?.error || 'GreenMind is unavailable. It needs the Vercel backend with GEMINI_API_KEY set.')
  return data
}