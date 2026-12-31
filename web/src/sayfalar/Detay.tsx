import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Barkod } from '../Barkod'
import { Simge } from '../Simge'
import { Adimlar, DurumRozeti, GecikenRozeti, Gecmis, Hata, useVeri, Yukleniyor } from '../parcalar'
import { gunYaz, zamanYaz } from '../tarih'
import { DURUM_ADI, sonrakiDurum, type Kargo } from '../tipler'
import { veri } from '../veri'

export default function Detay() {
  const { takipNo = '' } = useParams()
  const { veri: d, hata, yenile } = useVeri(() => veri.detay(takipNo), takipNo)
  const ilerledi = useRef(false)
  if (hata) return <><Geri /><Hata mesaj={hata} yenile={yenile} /></>
  if (!d) return <Yukleniyor />
  const k = d.kargo
  return (
    <>
      <YazdirilanEtiket k={k} />
      <Geri />
      <div className="kart etiket">
        <div className="etiket-ust"><span className="guzergah">{k.cikisSehri} <Simge ad="ok" /> {k.varisSehri}</span><Barkod metin={k.takipNo} /></div>
        <div className="baslik"><h1>{k.takipNo}</h1><span className="rozetler">{k.geciken && <GecikenRozeti />}<DurumRozeti durum={k.durum} /></span></div>
        <Adimlar durum={k.durum} />
      </div>
      <div className="ikili">
        <div className="kart">
          <h2>Bilgiler</h2>
          <dl className="bilgiler">
            <dt>Gönderen</dt><dd>{k.gonderen}</dd><dt>Alıcı</dt><dd>{k.alici}</dd>
            <dt>Ağırlık</dt><dd>{k.agirlikKg.toLocaleString('tr-TR')} kg</dd><dt>Oluşturulma</dt><dd>{zamanYaz(k.olusturmaUtc)}</dd>
            <dt>Tahmini teslim</dt><dd>{gunYaz(k.tahminiTeslim)}</dd>{k.teslimUtc && <><dt>Teslim</dt><dd>{zamanYaz(k.teslimUtc)}</dd></>}
          </dl>
          <div className="dugmeler"><button className="btn" onClick={() => print()}><Simge ad="yazici" /> Etiketi yazdır</button><Link className="btn ikincil" to={`/takip/${k.takipNo}`}>Müşterinin gördüğü sayfa</Link></div>
        </div>
        <div className="kart"><h2>Hareketler</h2>{k.durum !== 'TeslimEdildi' && <Ilerlet key={k.durum} kargo={k} beklet={ilerledi.current} bitti={() => { ilerledi.current = true; yenile() }} />}<Gecmis hareketler={d.hareketler} /></div>
      </div>
    </>
  )
}

/** Ekranda gizlidir; yazdırınca 100 x 150 mm etiket olarak yalnızca bu çıkar. */
const YazdirilanEtiket = ({ k }: { k: Kargo }) => (
  <section className="yazdir" aria-hidden>
    <header><b>MysteryK Kargo</b><span>{gunYaz(k.tahminiTeslim, { day: 'numeric', month: 'long', year: 'numeric' })}</span></header>
    <div className="y-yol"><span>{k.cikisSehri}</span><strong>{k.varisSehri}</strong></div>
    <div><small>Alıcı</small><strong>{k.alici}</strong></div>
    <div><small>Gönderen</small>{k.gonderen}</div>
    <div><small>Ağırlık</small>{k.agirlikKg.toLocaleString('tr-TR')} kg</div>
    <footer><Barkod metin={k.takipNo} /><b>{k.takipNo}</b></footer>
  </section>
)

const Geri = () => <Link className="geri" to="/kargolar">← Kargolar</Link>

/** beklet: çift tıklama kargoyu iki adım ilerletmesin diye yeni adımın düğmesi yarım saniye kapalı kalır. */
function Ilerlet({ kargo, beklet, bitti }: { kargo: Kargo; beklet: boolean; bitti: () => void }) {
  const yeni = sonrakiDurum(kargo.durum)!
  const [konum, setKonum] = useState({ Hazirlaniyor: '', Yolda: `${kargo.cikisSehri} Aktarma Merkezi`, Dagitimda: `${kargo.varisSehri} Dağıtım Şubesi`, TeslimEdildi: kargo.varisSehri }[yeni])
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(beklet)
  useEffect(() => {
    if (!beklet) return
    const z = setTimeout(() => setBekle(false), 500)
    return () => clearTimeout(z)
    // Yalnızca form açılırken bir kez çalışır.
  }, [])
  const gonder = async (e: FormEvent) => {
    e.preventDefault()
    setBekle(true); setHata('')
    try { await veri.ilerlet(kargo.takipNo, yeni, konum.trim()); bitti() } catch (h) { setHata((h as Error).message); setBekle(false) }
  }
  return (
    <form className="ilerlet" onSubmit={gonder}>
      <label>Konum<input required maxLength={100} pattern=".*\S.*" title="Konum boş olamaz" value={konum} onChange={(e) => setKonum(e.target.value)} /></label>
      <button className="btn" disabled={bekle}><Simge ad={yeni} /> {DURUM_ADI[yeni]} yap</button>
      {hata && <p className="hata" role="alert">{hata}</p>}
    </form>
  )
}
