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
    <svg className="harita" viewBox={`0 0 ${GENISLIK} ${YUKSEKLIK}`} role="img"
      aria-label={`Türkiye haritası: teslim bekleyen kargolar ${cizilen.length} güzergâhta, ${cizilen.filter((r) => r.geciken).length} güzergâhta gecikme var`}>
      {Object.entries(KONUM).filter(([s]) => !etkin.has(s)).map(([s, k]) => { const n = nokta(k); return <circle key={s} className="il" cx={n.x} cy={n.y} r={5} /> })}
      {cizilen.map((r) => {
        const a = nokta(KONUM[r.cikis]), b = nokta(KONUM[r.varis])
        // Gidiş ve dönüş yolları üst üste binmesin diye çizgi yönüne göre yana bükülür.
        const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.18, my = (a.y + b.y) / 2 - (b.x - a.x) * 0.18
        const d = `M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`
        return (
          <g key={`${r.cikis}-${r.varis}`} className={r.geciken ? 'rota gec' : 'rota'}>
            <title>{`${r.cikis} - ${r.varis}: ${r.adet} kargo${r.geciken ? `, ${r.geciken} geciken` : ''}`}</title>
            <path d={d} strokeWidth={1.6 + r.adet * 0.8} /><path className="akis" d={d} />
          </g>
        )
      })}
      {[...etkin].map((s) => {
        const n = nokta(KONUM[s])
        return <g key={s} className={oneCikan.includes(s) ? 'sehir' : 'sehir ikincil'}><circle cx={n.x} cy={n.y} r={6.5} /><text x={n.x} y={n.y - 13}>{s}</text></g>
      })}
    </svg>
  )
}
