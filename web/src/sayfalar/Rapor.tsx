import { Link } from 'react-router-dom'
import { Hata, useVeri, Yukleniyor } from '../parcalar'
import { Simge } from '../Simge'
import { veri } from '../veri'

const gun = (g: number | null) => (g === null ? 'Henüz teslim yok' : `${g.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} gün`)

export default function Rapor() {
  const { veri: r, hata, yenile } = useVeri(() => veri.rapor(), 'rapor')
  if (hata) return <Hata mesaj={hata} yenile={yenile} />
  if (!r) return <Yukleniyor />
  if (!r.adet) return <div className="kart bos"><p>Rapor için henüz kargo yok.</p></div>
  return (
    <>
      <div><h1>Rapor</h1><p className="soluk">{r.adet} kargonun güzergâhlara göre teslim süresi ve gecikmesi</p></div>
      <dl className="rapor-ozet">
        <div><dt>Ortalama teslim</dt><dd>{gun(r.ortalamaGun)}</dd></div>
        <div><dt>Zamanında</dt><dd>%{Math.round((1 - r.geciken / r.adet) * 100)}</dd></div>
        <div><dt>Geciken</dt><dd>{r.geciken} kargo</dd></div>
      </dl>
      <div className="kart rapor-kart">
        <table className="rapor">
          <thead><tr><th>Güzergâh</th><th className="sayi">Kargo</th><th className="sayi">Ortalama teslim</th><th>Gecikme oranı</th></tr></thead>
          <tbody>
            {r.guzergahlar.map((g) => {
              const oran = Math.round((g.geciken / g.adet) * 100)
              return (
                <tr key={`${g.cikis}-${g.varis}`}>
                  <th scope="row"><Link to={`/kargolar?${new URLSearchParams({ cikis: g.cikis, sehir: g.varis })}`}>{g.cikis} <Simge ad="ok" /> {g.varis}</Link></th>
                  <td className="sayi">{g.adet}</td><td className="sayi">{gun(g.ortalamaGun)}</td>
                  <td><span className="oran"><span className="oran-yol"><span style={{ width: `${oran}%` }} /></span><b>%{oran}</b><small>{g.geciken} / {g.adet}</small></span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="soluk">Teslim edilmiş ama geç kalmış kargolar da gecikmeye dahildir. Bu yüzden sayı, Özet sayfasındaki teslim bekleyen gecikenlerden fazladır.</p>
    </>
  )
}
