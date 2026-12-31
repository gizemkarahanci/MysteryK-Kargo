import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SEHIRLER } from '../sehirler'
import { bugun, gunEkle } from '../tarih'
import { veri } from '../veri'

export default function Yeni() {
  const git = useNavigate()
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(false)
  const gonder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const al = (ad: string) => String(f.get(ad)).trim()
    setBekle(true); setHata('')
    try {
      const d = await veri.ekle({ gonderen: al('gonderen'), alici: al('alici'), cikisSehri: al('cikis'), varisSehri: al('varis'), agirlikKg: Number(al('kg')), tahminiTeslim: al('tarih') })
      git(`/kargolar/${d.kargo.takipNo}`, { replace: true })
    } catch (h) { setHata((h as Error).message); setBekle(false) }
  }
  const sehir = (ad: string, etiket: string) => (
    <label>{etiket}<select name={ad} required defaultValue=""><option value="" disabled>Seç</option>{SEHIRLER.map((s) => <option key={s}>{s}</option>)}</select></label>
  )
  return (
    <>
      <Link className="geri" to="/kargolar">← Kargolar</Link>
      <h1>Yeni kargo</h1>
      <form className="kart form" onSubmit={gonder}>
        <label>Gönderen<input name="gonderen" required maxLength={100} pattern=".*\S.*" title="Boş olamaz" autoFocus /></label>
        <label>Alıcı<input name="alici" required maxLength={100} pattern=".*\S.*" title="Boş olamaz" /></label>
        {sehir('cikis', 'Çıkış şehri')}{sehir('varis', 'Varış şehri')}
        <label>Ağırlık (kg)<input name="kg" type="number" required min={0.1} max={1000} step={0.1} inputMode="decimal" /></label>
        <label>Tahmini teslim<input name="tarih" type="date" required min={bugun()} defaultValue={gunEkle(bugun(), 3)} /></label>
        {hata && <p className="hata" role="alert">{hata}</p>}
        <button className="btn" disabled={bekle}>Kargoyu oluştur</button>
      </form>
    </>
  )
}
