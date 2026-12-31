import { Link } from 'react-router-dom'
import { KONUM } from './sehirler'
import type { Rota } from './tipler'

const GENISLIK = 1000
const OLCEK = GENISLIK / ((45 - 25.4) * Math.cos((39 * Math.PI) / 180))
const nokta = ([enlem, boylam]: [number, number]) => ({ x: (boylam - 25.4) * Math.cos((39 * Math.PI) / 180) * OLCEK, y: (42.7 - enlem) * OLCEK })
const YUKSEKLIK = (42.7 - 35.8) * OLCEK

export function Harita({ rotalar, oneCikan }: { rotalar: Rota[]; oneCikan: string[] }) {
  const cizilen = rotalar.filter((r) => KONUM[r.cikis] && KONUM[r.varis] && r.cikis !== r.varis).sort((a, b) => a.geciken - b.geciken) // gecikenler üstte kalsın
  const etkin = new Set(cizilen.flatMap((r) => [r.cikis, r.varis]))
  return (
    <svg className="harita" viewBox={`0 0 ${GENISLIK} ${YUKSEKLIK}`} role="group"
      aria-label={`Türkiye haritası: teslim bekleyen kargolar ${cizilen.length} güzergâhta, ${cizilen.filter((r) => r.geciken).length} güzergâhta gecikme var`}>
      {Object.entries(KONUM).filter(([s]) => !etkin.has(s)).map(([s, k]) => { const n = nokta(k); return <circle key={s} className="il" cx={n.x} cy={n.y} r={5} /> })}
      {cizilen.map((r) => {
        const a = nokta(KONUM[r.cikis]), b = nokta(KONUM[r.varis])
        // Gidiş ve dönüş yolları üst üste binmesin diye çizgi yönüne göre yana bükülür.
        const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.18, my = (a.y + b.y) / 2 - (b.x - a.x) * 0.18
        const d = `M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`
        return (
          // Klavyeyle gezinmede yalnızca şehirler durak olur; güzergâhların listesi Rapor sayfasında da var.
          <Link key={`${r.cikis}-${r.varis}`} tabIndex={-1} to={`/kargolar?${new URLSearchParams({ cikis: r.cikis, sehir: r.varis, durum: 'bekleyen' })}`} className={r.geciken ? 'rota gec' : 'rota'}>
            <title>{`${r.cikis} - ${r.varis}: ${r.adet} kargo${r.geciken ? `, ${r.geciken} geciken` : ''}`}</title>
            <path d={d} strokeWidth={1.6 + r.adet * 0.8} /><path className="akis" d={d} /><path className="tikla" d={d} />
          </Link>
        )
      })}
      {[...etkin].map((s) => {
        const n = nokta(KONUM[s])
        // Sol üstünde çok yakın bir şehir varsa (İstanbul - Kocaeli) adlar üst üste binmesin diye ad sağa yazılır.
        const yanda = [...etkin].some((t) => { const m = nokta(KONUM[t]); return t !== s && n.x >= m.x && n.x - m.x < 75 && n.y >= m.y && n.y - m.y < 45 })
        const giden = cizilen.filter((r) => r.varis === s).reduce((t, r) => t + r.adet, 0)
        const cikan = cizilen.filter((r) => r.cikis === s).reduce((t, r) => t + r.adet, 0)
        const git = new URLSearchParams({ [giden ? 'sehir' : 'cikis']: s, durum: 'bekleyen' })
        const etiket = giden ? `${s}: bu şehre gelen ${giden} kargo` : `${s}: bu şehirden çıkan ${cikan} kargo`
        return <Link key={s} to={`/kargolar?${git}`} aria-label={etiket} className={oneCikan.includes(s) ? 'sehir' : 'sehir ikincil'}><title>{etiket}</title><circle className="tikla" cx={n.x} cy={n.y} r={20} /><circle cx={n.x} cy={n.y} r={6.5} /><text x={yanda ? n.x + 13 : n.x} y={yanda ? n.y + 7 : n.y - 13} className={yanda ? 'yanda' : undefined}>{s}</text></Link>
      })}
    </svg>
  )
}
