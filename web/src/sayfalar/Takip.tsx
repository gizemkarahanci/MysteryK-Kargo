import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Simge } from '../Simge'
import { Adimlar, GecikenRozeti, Gecmis, Hata, useVeri, Yukleniyor } from '../parcalar'
import { gunYaz } from '../tarih'
import { BarkodOkut } from '../BarkodOkut'
import { Barkod } from '../Barkod'
import { DURUM_ADI } from '../tipler'
import { veri } from '../veri'

export default function Takip() {
  const { takipNo } = useParams()
  const git = useNavigate()
  const [no, setNo] = useState(takipNo ?? '')
  useEffect(() => setNo(takipNo ?? ''), [takipNo])
  const gonder = (e: FormEvent) => { e.preventDefault(); git(`/takip/${encodeURIComponent(no.trim().toUpperCase())}`) }
  return (
    <div className="dar">
      <div className="orta"><h1>Kargom nerede?</h1><p className="soluk">Takip numaranı yaz, kargonun geçtiği yerleri gör.</p></div>
      <form className="takip-form" onSubmit={gonder}>
        <input aria-label="Takip numarası" placeholder="MK12345678" required maxLength={12} pattern="\s*[Mm][Kk][0-9]{8}\s*" title="MK ile başlayan 8 rakam" value={no} onChange={(e) => setNo(e.target.value)} />
        <button className="btn">Sorgula</button>
      </form>
      <BarkodOkut yol="/takip" />
      {takipNo && <Sonuc key={takipNo} takipNo={takipNo} />}
    </div>
  )
}

function Sonuc({ takipNo }: { takipNo: string }) {
  const { veri: t, hata } = useVeri(() => veri.takip(takipNo), takipNo)
  if (hata) return <Hata mesaj={hata} />
  if (!t) return <Yukleniyor />
  return (
    <div className="kart etiket">
      <div className="etiket-ust"><span className="guzergah">{t.cikisSehri} <Simge ad="ok" /> {t.varisSehri}</span><Barkod metin={t.takipNo} /></div>
      <div className="baslik"><div><h2>{DURUM_ADI[t.durum]}</h2><p className="soluk">{t.takipNo}</p></div>{t.geciken && <GecikenRozeti />}</div>
      <Adimlar durum={t.durum} />
      {t.durum !== 'TeslimEdildi' && <p>{t.geciken ? 'Planlanan teslim tarihi' : 'Tahmini teslim'}: <strong>{gunYaz(t.tahminiTeslim)}</strong></p>}
      <Gecmis hareketler={t.hareketler} />
    </div>
  )
}
