import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Home, Calculator, Sparkles, Trophy, Globe, Leaf } from 'lucide-react'
import Overview from './pages/Overview'
import Tracker from './pages/Tracker'
import AI from './pages/AI'
import Challenges from './pages/Challenges'
import Impact from './pages/Impact'
import './index.css'
const NAV = [['Overview', Home, Overview], ['Tracker', Calculator, Tracker], ['GreenMind', Sparkles, AI], ['Challenges', Trophy, Challenges], ['Impact', Globe, Impact]]
const load = () => { try { const d = JSON.parse(localStorage.getItem('carbonstep')); return Array.isArray(d) ? d : [] } catch { return [] } }
function App() {
  const [acts, setActs] = useState(load), [page, setPage] = useState('Overview')
  useEffect(() => { try { localStorage.setItem('carbonstep', JSON.stringify(acts)) } catch { alert('Could not save: browser storage is unavailable.') } }, [acts])
  const add = (a) => setActs((l) => [{ id: crypto.randomUUID(), date: new Date().toISOString(), ...a }, ...l])
  const remove = (id) => setActs((l) => l.filter((x) => x.id !== id))
  const Page = NAV.find((n) => n[0] === page)[2]
  return (<div className="md:flex min-h-screen">
    <nav className="fixed bottom-0 inset-x-0 z-10 flex justify-around bg-white border-t border-forest/10 p-2 md:sticky md:top-0 md:h-screen md:w-56 md:flex-col md:justify-start md:gap-1 md:p-4">
      <p className="hidden md:flex gap-2 items-center font-display text-xl mb-6"><Leaf className="text-leaf" />CARBONSTEP</p>
      {NAV.map(([n, Icon]) => <button key={n} onClick={() => setPage(n)} aria-current={page === n ? 'page' : undefined} className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 rounded-xl p-2 md:px-3 text-xs md:text-base cursor-pointer ${page === n ? 'bg-lime font-semibold' : 'hover:bg-paper'}`}><Icon size={20} />{n}</button>)}
    </nav>
    <main className="flex-1 min-w-0 p-4 md:p-8 pb-24 max-w-6xl mx-auto"><Page acts={acts} add={add} remove={remove} replace={setActs} go={setPage} /></main>
  </div>)
}
createRoot(document.getElementById('root')).render(<App />)
