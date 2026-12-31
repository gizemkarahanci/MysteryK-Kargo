import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Simge } from './Simge'

export function BarkodOkut({ yol }: { yol: string }) {
  const [acik, setAcik] = useState(false)
  const git = useNavigate()
  return (
    <>
      <button type="button" className="btn ikincil" onClick={() => setAcik(true)}><Simge ad="barkod" /> Barkod okut</button>
      {acik && <Okuyucu kapat={() => setAcik(false)} okundu={(no) => { setAcik(false); git(`${yol}/${no}`) }} />}
    </>
  )
}

function hataYaz(e: unknown) {
  const ad = (e as Error)?.name
  if (ad === 'NotAllowedError') return 'Kamera izni verilmedi. Tarayıcının adres çubuğundan kameraya izin verip tekrar dene.'
  if (ad === 'NotFoundError' || ad === 'OverconstrainedError') return 'Bu cihazda kamera bulunamadı. Takip numarasını elle yazabilirsin.'
  if (ad === 'NotReadableError') return 'Kamera başka bir uygulamada açık olabilir. Onu kapatıp tekrar dene.'
  return 'Kamera açılamadı. Takip numarasını elle yazabilirsin.'
}

function Okuyucu({ kapat, okundu }: { kapat: () => void; okundu: (no: string) => void }) {
  const pencere = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [mesaj, setMesaj] = useState('Barkodu çerçevenin içine getir.')
  const okunduRef = useRef(okundu)
  okunduRef.current = okundu

  useEffect(() => {
    pencere.current?.showModal()
    let bitti = false
    let durdur = () => {}
    void (async () => {
      try {
        if (!navigator.mediaDevices) return setMesaj('Kamera yalnızca güvenli (https) adreslerde açılır.')
        // Okuma kitaplığı büyük olduğu için yalnızca bu pencere açılınca indirilir.
        const { BrowserMultiFormatOneDReader } = await import('@zxing/browser')
        if (bitti) return
        const kontrol = await new BrowserMultiFormatOneDReader(undefined, { delayBetweenScanAttempts: 150 }).decodeFromConstraints(
          { video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } }, video.current!,
          (sonuc) => {
            if (bitti || !sonuc) return
            const no = sonuc.getText().trim().toUpperCase()
            if (/^MK\d{8}$/.test(no)) { bitti = true; durdur(); okunduRef.current(no) } else setMesaj('Bu barkod bir MysteryK Kargo etiketi değil.')
          })
        durdur = () => kontrol.stop()
        if (bitti) durdur() // kamera açılırken pencere kapatıldı ya da barkod hemen okundu
      } catch (e) { if (!bitti) setMesaj(hataYaz(e)) }
    })()
    return () => { bitti = true; durdur() }
  }, [])

  return (
    <dialog ref={pencere} className="okuyucu" onClose={kapat} aria-label="Barkod okut">
      <div className="okuyucu-bas"><h2>Barkod okut</h2><button type="button" onClick={kapat} aria-label="Kapat"><Simge ad="kapat" /></button></div>
      <div className="okuyucu-goruntu"><video ref={video} muted playsInline /></div>
      <p role="status">{mesaj}</p>
    </dialog>
  )
}
