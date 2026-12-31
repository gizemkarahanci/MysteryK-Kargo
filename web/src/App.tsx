import { useEffect, useRef, useState } from 'react'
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

const Sayfalar = () => MENU.map((m) => <NavLink key={m.to} to={m.to} end={m.to === '/'}><Simge ad={m.simge} /><span>{m.ad}</span></NavLink>)

function Kabuk() {
  const menu = useRef<HTMLDialogElement>(null) // telefonda soldan açılan menü
  const [tema, temaDegistir] = useTema()
  const { pathname } = useLocation()
  useEffect(() => { scrollTo(0, 0); menu.current?.close() }, [pathname])
  return (
    <div className="kabuk">
      <header className="ust">
        <button className="menu-ac" onClick={() => menu.current?.showModal()} aria-label="Menüyü aç" aria-haspopup="dialog"><Simge ad="liste" /></button>
        <Link to="/" className="marka"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={36} height={36} /><span className="marka-ad"><span>Mystery<b>K</b></span> <small>Kargo</small></span></Link>
        <nav aria-label="Ana menü"><Sayfalar /></nav>
        <button className="tema" onClick={temaDegistir} aria-label={tema === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}><Simge ad={tema === 'dark' ? 'gunes' : 'ay'} /><span>{tema === 'dark' ? 'Açık tema' : 'Koyu tema'}</span></button>
      </header>
      {/* Bağlantıya da karartılan boşluğa da dokununca kapanır. */}
      <dialog ref={menu} className="sol-menu" aria-label="Menü" onClick={(e) => { const h = e.target as HTMLElement; if (h === e.currentTarget || h.closest('a')) menu.current?.close() }}>
        <div className="sol-menu-ic">
          <div className="sol-menu-ust"><span className="marka"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={36} height={36} /><span className="marka-ad"><span>Mystery<b>K</b></span> <small>Kargo</small></span></span><button className="menu-ac" onClick={() => menu.current?.close()} aria-label="Menüyü kapat"><Simge ad="kapat" /></button></div>
          <nav aria-label="Sayfalar"><Sayfalar /></nav>
        </div>
      </dialog>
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
