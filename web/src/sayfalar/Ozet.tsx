import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Hata, useVeri, Yukleniyor } from '../parcalar'
import { gunYaz } from '../tarih'
import type { Ozet as OzetTipi } from '../tipler'
import { veri } from '../veri'

export default function Ozet() {
  const { veri: o, hata, yenile } = useVeri(() => veri.ozet(), 'ozet')
  if (hata) return <Hata mesaj={hata} yenile={yenile} />
  if (!o) return <Yukleniyor />
  const kutular = [
    { ad: 'Hazırlanıyor', sayi: o.hazirlaniyor, simge: '📦', git: '?durum=Hazirlaniyor' },
    { ad: 'Yolda', sayi: o.yolda, simge: '🚚', git: '?durum=Yolda' },
    { ad: 'Dağıtımda', sayi: o.dagitimda, simge: '🛵', git: '?durum=Dagitimda' },
    { ad: 'Teslim edildi', sayi: o.teslimEdildi, simge: '✅', git: '?durum=TeslimEdildi' },
    { ad: 'Geciken', sayi: o.geciken, simge: '⏰', git: '?geciken=1' },
  ]
  const enCok = Math.max(1, ...o.sehirler.map((s) => s.adet))
  return (
    <>
      <section className="kahraman">
        <div>
          <p className="ust-yazi">Kargo takip paneli</p>
          <h1>{o.geciken ? `${o.geciken} kargo gecikti` : 'Bütün kargolar zamanında'}</h1>
          <p>Toplam {o.toplam} kargonun {o.toplam - o.teslimEdildi} tanesi henüz teslim edilmedi.</p>
          <Link className="btn acik" to={o.geciken ? '/kargolar?geciken=1' : '/kargolar'}>{o.geciken ? 'Gecikenleri gör' : 'Kargoları gör'}</Link>
        </div>
        <span className="kahraman-simge" aria-hidden>📦</span>
      </section>
      <section className="kutular" aria-label="Duruma göre kargo sayıları">
        {kutular.map((k) => (
          <Link key={k.ad} to={`/kargolar${k.git}`} className="kart kutu"><span className="kutu-simge" aria-hidden>{k.simge}</span><span><strong>{k.sayi}</strong>{k.ad}</span></Link>
        ))}
      </section>
      <section className="ikili">
        <Grafik gunler={o.sonYediGun} />
        <div className="kart">
          <h2>En çok kargo giden şehirler</h2>
          <ul className="sehirler">
            {o.sehirler.map((s) => (
              <li key={s.sehir}><Link to={`/kargolar?sehir=${encodeURIComponent(s.sehir)}`}>{s.sehir}</Link><span className="cubuk"><span style={{ width: `${(s.adet / enCok) * 100}%` }} /></span><strong>{s.adet}</strong></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

function Grafik({ gunler }: { gunler: OzetTipi['sonYediGun'] }) {
  const [secili, setSecili] = useState<number | null>(null)
  const enCok = Math.max(1, ...gunler.flatMap((g) => [g.olusan, g.teslim]))
  const adim = Math.max(1, Math.ceil(enCok / 4))
  const tavan = Math.ceil(enCok / adim) * adim
  const cizgiler = Array.from({ length: tavan / adim + 1 }, (_, i) => i * adim)
  const kisa = (g: string) => gunYaz(g, { weekday: 'short' })
  return (
    <div className="kart">
      <div className="grafik-bas">
        <h2>Son 7 gün</h2>
        <ul className="lejant"><li><i className="s1" />Oluşturulan</li><li><i className="s2" />Teslim edilen</li></ul>
      </div>
      <div className="grafik" onMouseLeave={() => setSecili(null)}>
        {cizgiler.map((c) => <div key={c} className="izgara" style={{ bottom: `${(c / tavan) * 100}%` }}><span>{c}</span></div>)}
        <div className="sutunlar">
          {gunler.map((g, i) => (
            <button key={g.gun} type="button" className="gun" onMouseEnter={() => setSecili(i)} onFocus={() => setSecili(i)} onBlur={() => setSecili(null)} onClick={() => setSecili(i)}
              aria-label={`${gunYaz(g.gun)}: ${g.olusan} oluşturulan, ${g.teslim} teslim edilen`}>
              <span className="s1" style={{ height: `${(g.olusan / tavan) * 100}%` }} /><span className="s2" style={{ height: `${(g.teslim / tavan) * 100}%` }} />
              {secili === i && <span className={`ipucu ${i > 4 ? 'sola' : ''}`} aria-hidden><b>{gunYaz(g.gun)}</b><span><i className="s1" /><strong>{g.olusan}</strong> oluşturulan</span><span><i className="s2" /><strong>{g.teslim}</strong> teslim edilen</span></span>}
            </button>
          ))}
        </div>
      </div>
      <div className="gun-adlari" aria-hidden>{gunler.map((g) => <span key={g.gun}>{kisa(g.gun)}</span>)}</div>
      <details><summary>Tablo olarak göster</summary>
        <table className="mini"><thead><tr><th>Gün</th><th>Oluşturulan</th><th>Teslim edilen</th></tr></thead>
          <tbody>{gunler.map((g) => <tr key={g.gun}><td>{gunYaz(g.gun)}</td><td>{g.olusan}</td><td>{g.teslim}</td></tr>)}</tbody></table>
      </details>
    </div>
  )
}
