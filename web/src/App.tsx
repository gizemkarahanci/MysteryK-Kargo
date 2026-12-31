import { useEffect, useState } from 'react'
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Detay from './sayfalar/Detay'
import Kargolar from './sayfalar/Kargolar'
import Ozet from './sayfalar/Ozet'
import Takip from './sayfalar/Takip'
import Yeni from './sayfalar/Yeni'
import { DEMO, demoSifirla } from './veri'

const MENU = [
  { to: '/', ad: 'Özet', simge: '📊' }, { to: '/kargolar', ad: 'Kargolar', simge: '📦' },
  { to: '/yeni', ad: 'Yeni kargo', simge: '➕' }, { to: '/takip', ad: 'Kargom nerede?', simge: '🔎' },
]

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
        <Link to="/" className="marka"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={40} height={40} /><span>Mystery<b>K</b>argo</span></Link>
        <nav aria-label="Ana menü">{MENU.map((m) => <NavLink key={m.to} to={m.to} end={m.to === '/'}><span aria-hidden>{m.simge}</span><span>{m.ad}</span></NavLink>)}</nav>
        <button className="tema" onClick={temaDegistir} aria-label={tema === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}>{tema === 'dark' ? '☀️' : '🌙'}</button>
      </header>
      <main>
        {DEMO && <p className="demo">🧪 Deneme sürümü: bütün kayıtlar uydurmadır, eklediklerin yalnızca bu tarayıcıda kalır. <button onClick={async () => { await demoSifirla(); location.reload() }}>Baştan başlat</button></p>}
        <Routes>
          <Route path="/" element={<Ozet />} /><Route path="/kargolar" element={<Kargolar />} /><Route path="/kargolar/:takipNo" element={<Detay />} />
          <Route path="/yeni" element={<Yeni />} /><Route path="/takip/:takipNo?" element={<Takip />} /><Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() { return <HashRouter><Kabuk /></HashRouter> }
