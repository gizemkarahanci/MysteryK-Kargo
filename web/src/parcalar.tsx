import { useCallback, useEffect, useState } from 'react'
import { zamanYaz } from './tarih'
import { DURUM_BILGI, DURUMLAR, type Durum, type Hareket } from './tipler'

/** Veriyi yükler; bağımlılık değişince yeniler ve geç gelen eski yanıtı yok sayar. */
export function useVeri<T>(yukle: () => Promise<T>, bagimlilik: string) {
  const [d, setD] = useState<{ veri?: T; hata?: string }>({})
  const [tur, setTur] = useState(0)
  useEffect(() => {
    let gecerli = true
    yukle().then((veri) => gecerli && setD({ veri }), (e: Error) => gecerli && setD({ hata: e.message }))
    return () => { gecerli = false }
    // yukle her çizimde yeni bir işlevdir; ne zaman yenileneceğini bagimlilik belirler.
  }, [bagimlilik, tur])
  return { ...d, yenile: useCallback(() => setTur((t) => t + 1), []) }
}

export const Hata = ({ mesaj, yenile }: { mesaj: string; yenile?: () => void }) => (
  <div className="kart bos" role="alert"><p>⚠️ {mesaj}</p>{yenile && <button className="btn ikincil" onClick={yenile}>Tekrar dene</button>}</div>
)
export const Yukleniyor = () => <p className="bos soluk" role="status">Yükleniyor…</p>

export const DurumRozeti = ({ durum }: { durum: Durum }) => (
  <span className={`rozet d-${durum}`}><span aria-hidden>{DURUM_BILGI[durum].simge}</span> {DURUM_BILGI[durum].ad}</span>
)
export const GecikenRozeti = () => <span className="rozet geciken"><span aria-hidden>⏰</span> Gecikti</span>

export function Adimlar({ durum }: { durum: Durum }) {
  const simdiki = DURUMLAR.indexOf(durum)
  return (
    <ol className="adimlar">
      {DURUMLAR.map((d, i) => (
        <li key={d} className={i <= simdiki ? 'gecti' : ''} aria-current={i === simdiki ? 'step' : undefined}>
          <span className="adim-simge" aria-hidden>{DURUM_BILGI[d].simge}</span>{DURUM_BILGI[d].ad}
        </li>
      ))}
    </ol>
  )
}

export const Gecmis = ({ hareketler }: { hareketler: Hareket[] }) => (
  <ol className="gecmis">
    {hareketler.map((h) => (
      <li key={h.durum}><strong>{DURUM_BILGI[h.durum].ad}</strong><span>{h.konum}</span><time dateTime={h.zamanUtc}>{zamanYaz(h.zamanUtc)}</time></li>
    ))}
  </ol>
)
