import { useEffect, useState } from 'react'
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Detay from './sayfalar/Detay'
import Kargolar from './sayfalar/Kargolar'
import Ozet from './sayfalar/Ozet'
import Rapor from './sayfalar/Rapor'
import Takip from './sayfalar/Takip'
import Yeni from './sayfalar/Yeni'
import { Simge } from './Simge'
import { DEMO, demoSifirla } from './veri'

const MENU = [
  { to: '/', ad: 'Özet', simge: 'ozet' }, { to: '/kargolar', ad: 'Kargolar', simge: 'liste' },
  { to: '/rapor', ad: 'Rapor', simge: 'rapor' }, { to: '/yeni', ad: 'Yeni kargo', simge: 'arti' }, { to: '/takip', ad: 'Kargom nerede?', simge: 'ara' },
] as const

function useTema() {
  const [tema, setTema] = useState(() => {
    try { const t = localStorage.getItem('mysterykargo-tema'); if (t === 'light' || t === 'dark') return t } catch { /* depolama kapalı */ }
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  useEffect(() => {
    document.documentElement.dataset.theme = tema
    try { localStorage.setItem('mysterykargo-tema', tema) } catch { /* depolama kapalı */ }
  }, [tema])
  return [tema, () => setTema(tema === 'dark' ? 'light' : 'dark')] as const
}

function Kabuk() {
  const [tema, temaDegistir] = useTema()
  const { pathname } = useLocation()
  useEffect(() => { scrollTo(0, 0) }, [pathname])
  return (
    <div className="kabuk">
      <header className="ust">
        <Link to="/" className="marka"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={36} height={36} /><span>Mystery<b>Kargo</b></span></Link>
        <nav aria-label="Ana menü">{MENU.map((m) => <NavLink key={m.to} to={m.to} end={m.to === '/'}><Simge ad={m.simge} /><span>{m.ad}</span></NavLink>)}</nav>
        <button className="tema" onClick={temaDegistir} aria-label={tema === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}><Simge ad={tema === 'dark' ? 'gunes' : 'ay'} /><span>{tema === 'dark' ? 'Açık tema' : 'Koyu tema'}</span></button>
      </header>
      <main>
        {DEMO && <p className="demo">Deneme sürümü: bütün kayıtlar uydurmadır, eklediklerin yalnızca bu tarayıcıda kalır. <button onClick={async () => { await demoSifirla(); location.reload() }}>Baştan başlat</button></p>}
        <Routes>
          <Route path="/" element={<Ozet />} /><Route path="/kargolar" element={<Kargolar />} /><Route path="/kargolar/:takipNo" element={<Detay />} />
          <Route path="/rapor" element={<Rapor />} /><Route path="/yeni" element={<Yeni />} /><Route path="/takip/:takipNo?" element={<Takip />} /><Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() { return <HashRouter><Kabuk /></HashRouter> }
