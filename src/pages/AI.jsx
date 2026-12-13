import { useState } from 'react'
import { ask } from '../lib'
export function useAI(acts) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function run(mode, q, done) {
    if (busy) return
    setBusy(true); setError('')
    try { done(await ask(mode, acts, q)) } catch (e) { setError(e.message) }
    setBusy(false)
  }
  return { busy, error, run }
}
const List = ({ title, items }) => <><h3 className="mt-3">{title}</h3><ul className="list-disc pl-5">{items?.map((x, i) => <li key={i}>{x}</li>)}</ul></>
export default function AI({ acts }) {
  const { busy, error, run } = useAI(acts)
  const [chat, setChat] = useState([]), [q, setQ] = useState(''), [report, setReport] = useState(null)
  const send = (text) => text.trim() && run('chat', text.trim(), (d) => { setChat((c) => [...c, [text, d.reply]]); setQ('') })
  return (<div className="space-y-4 max-w-3xl">
    <div className="card space-y-3"><h1 className="text-2xl">GreenMind AI</h1><p className="text-sm opacity-70">Powered by Gemini. Your activity summary is sent to Google when you ask. Carbon figures are calculated by CARBONSTEP.</p>
      {chat.map(([u, a], i) => <div key={i} className="space-y-2"><p className="ml-auto w-fit rounded-xl bg-lime p-3">{u}</p><p className="w-fit rounded-xl bg-paper p-3 whitespace-pre-wrap">{a}</p></div>)}
      <div className="flex flex-wrap gap-2">{['How can I reduce my carbon footprint?', 'Analyze my recent activities', 'Give me a challenge for tomorrow'].map((x) => <button key={x} disabled={busy} className="rounded-full bg-paper px-3 py-1.5 text-sm cursor-pointer" onClick={() => send(x)}>{x}</button>)}</div>
      <div className="flex gap-2"><input className="field !mt-0" maxLength={500} placeholder="Ask GreenMind" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send(q)} /><button className="btn" disabled={busy || !q.trim()} onClick={() => send(q)}>Ask</button></div>
      {busy && <p role="status">GreenMind is thinking…</p>}{error && <p role="alert" className="text-red-700">{error}</p>}
    </div>
    <div className="card"><h2 className="text-xl">Impact analyst</h2>
      <button className="btn mt-3" disabled={busy || !acts.length} onClick={() => run('analyst', '', setReport)}>Analyse my week</button>
      {!acts.length && <p className="text-sm mt-2">Save an activity first.</p>}
      {report && <div className="mt-3"><p>{report.summary}</p><p className="mt-2"><b>Top activity:</b> {report.topActivity}</p><List title="Areas to improve" items={report.improve} /><List title="Recommendations" items={report.recommendations} /><List title="Seven-day plan" items={report.plan} /></div>}
    </div>
  </div>)
}
