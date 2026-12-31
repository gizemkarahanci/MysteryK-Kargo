import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DurumRozeti, GecikenRozeti, Hata, useVeri, Yukleniyor } from '../parcalar'
import { SEHIRLER } from '../sehirler'
import { gunYaz } from '../tarih'
import { Simge } from '../Simge'
import { DURUM_ADI, DURUMLAR, type Durum } from '../tipler'
import { veri } from '../veri'

export default function Kargolar() {
  // Filtreler adreste durur: geri tuşu çalışır, liste linkle paylaşılabilir.
  const [p, setP] = useSearchParams()
  const [ara, setAra] = useState(p.get('ara') ?? '')
  const durum = DURUMLAR.find((d) => d === p.get('durum')) ?? ''
  const { veri: s, hata, yenile } = useVeri(() => veri.listele({
    ara: p.get('ara') ?? '', durum, sehir: p.get('sehir') ?? '', geciken: p.get('geciken') === '1', sayfa: Number(p.get('sayfa')) || 1,
  }), p.toString())

  // Gecikmeli arama, beklerken değişen öbür filtreleri ezmesin diye hep güncel adresi okur.
  const guncel = useRef(p)
  guncel.current = p
  const bekleyen = useRef<number | undefined>(undefined)
  const degistir = (ad: string, deger: string) => {
    const y = new URLSearchParams(guncel.current)
    if (deger) y.set(ad, deger); else y.delete(ad)
    if (ad !== 'sayfa') y.delete('sayfa')
    setP(y, { replace: ad === 'ara' })
  }
  const aramaIptal = () => { clearTimeout(bekleyen.current); bekleyen.current = undefined }
  const aramaYaz = (metin: string) => {
    setAra(metin)
    aramaIptal()
    bekleyen.current = window.setTimeout(() => { bekleyen.current = undefined; degistir('ara', metin) }, 300)
  }
  // Geri tuşu veya menü adresi değiştirince arama kutusu da ona uyar.
  useEffect(() => { if (bekleyen.current === undefined) setAra(p.get('ara') ?? '') }, [p])
  useEffect(() => aramaIptal, [])

  const sayfaSayisi = s ? Math.max(1, Math.ceil(s.toplam / s.sayfaBoyutu)) : 1
  return (
    <>
      <div className="baslik"><div><h1>Kargolar</h1><p className="soluk" aria-live="polite">{s ? `${s.toplam} kargo` : ' '}</p></div><Link className="btn" to="/yeni"><Simge ad="arti" /> Yeni kargo</Link></div>
      <div className="kart filtreler">
        <input type="search" placeholder="Takip no, gönderen veya alıcı ara" aria-label="Kargo ara" value={ara} onChange={(e) => aramaYaz(e.target.value)} />
        <select aria-label="Durum" value={durum} onChange={(e) => degistir('durum', e.target.value as Durum)}>
          <option value="">Bütün durumlar</option>{DURUMLAR.map((d) => <option key={d} value={d}>{DURUM_ADI[d]}</option>)}
        </select>
        <select aria-label="Varış şehri" value={p.get('sehir') ?? ''} onChange={(e) => degistir('sehir', e.target.value)}>
          <option value="">Bütün şehirler</option>{SEHIRLER.map((x) => <option key={x}>{x}</option>)}
        </select>
        <label className="onay"><input type="checkbox" checked={p.get('geciken') === '1'} onChange={(e) => degistir('geciken', e.target.checked ? '1' : '')} /> Sadece gecikenler</label>
        {p.size > 0 && <button className="btn ikincil" onClick={() => { aramaIptal(); setAra(''); setP({}) }}>Temizle</button>}
      </div>
      {hata ? <Hata mesaj={hata} yenile={yenile} /> : !s ? <Yukleniyor /> : s.toplam === 0 ? <div className="kart bos"><p>Bu filtrelere uyan kargo yok.</p></div> : (
        <>
          <div className="kart liste-kart">
          <div className="liste-bas" aria-hidden><span>Takip no</span><span>Alıcı</span><span>Güzergâh</span><span>Tahmini teslim</span><span>Durum</span></div>
          <ul className="liste">
            {s.kayitlar.map((k) => (
              <li key={k.takipNo}><Link className={`satir ${k.geciken ? 'gec' : ''}`} to={`/kargolar/${k.takipNo}`}>
                <span className="satir-no"><strong>{k.takipNo}</strong><small>{k.gonderen}</small></span>
                <span className="satir-alici">{k.alici}</span>
                <span className="satir-yol">{k.cikisSehri} <Simge ad="ok" /> {k.varisSehri}</span>
                <span className="satir-tarih">{gunYaz(k.tahminiTeslim)}</span>
                <span className="rozetler">{k.geciken && <GecikenRozeti />}<DurumRozeti durum={k.durum} /></span>
              </Link></li>
            ))}
          </ul>
          </div>
          {sayfaSayisi > 1 && (
            <nav className="sayfalama" aria-label="Sayfalar">
              <button className="btn ikincil" disabled={s.sayfa <= 1} onClick={() => degistir('sayfa', String(s.sayfa - 1))}>← Önceki</button>
              <span>{s.sayfa} / {sayfaSayisi}</span>
              <button className="btn ikincil" disabled={s.sayfa >= sayfaSayisi} onClick={() => degistir('sayfa', String(s.sayfa + 1))}>Sonraki →</button>
            </nav>
          )}
        </>
      )}
    </>
  )
}
