// Sunucusuz deneme sürümü: API ile aynı kurallar, kayıtlar yalnızca bu tarayıcıda durur.
import ornek from '../../../ornek-veri/kargolar.json'
import { bugun, gunEkle, gunu } from '../tarih'
import { sonrakiDurum, type Durum, type Hareket, type Kargo, type Rota, type VeriKaynagi } from '../tipler'

type Kayit = Omit<Kargo, 'geciken'> & { hareketler: Hareket[] }
const ANAHTAR = 'mysterykargo-demo-3'
const SAYFA = 10

function ornekVeri(): Kayit[] {
  const simdi = Date.now()
  return ornek.map((o) => {
    const hareketler = o.hareketler.map((h) => ({
      durum: h.durum as Durum, konum: h.konum, zamanUtc: new Date(simdi - h.saatOnce * 3_600_000).toISOString(),
    }))
    const son = hareketler[hareketler.length - 1]
    return {
      takipNo: o.takipNo, gonderen: o.gonderen, alici: o.alici, cikisSehri: o.cikisSehri, varisSehri: o.varisSehri, agirlikKg: o.agirlikKg,
      durum: son.durum, olusturmaUtc: hareketler[0].zamanUtc, tahminiTeslim: gunEkle(bugun(), o.tahminiGun),
      teslimUtc: son.durum === 'TeslimEdildi' ? son.zamanUtc : null, hareketler,
    }
  })
}

let kayitlar: Kayit[] = oku()
// Başka sekmede yapılan değişiklik buraya da alınır, yoksa sekmeler birbirinin kaydını ezer.
window.addEventListener('storage', (e) => { if (e.key === ANAHTAR && e.newValue) kayitlar = oku() })

function oku(): Kayit[] {
  try {
    const s = JSON.parse(localStorage.getItem(ANAHTAR) ?? 'null')
    // Örnek veri eskiyince her kargo gecikmiş görünür; üç günden eskiyse baştan kurulur.
    if (s && Date.now() - s.zaman < 3 * 86_400_000) return s.kayitlar
  } catch { /* bozuk ya da kapalı depolama: örnek veriyle devam */ }
  const yeni = ornekVeri()
  yaz(yeni, Date.now())
  return yeni
}
function yaz(k: Kayit[], zaman?: number) {
  try {
    const eski = zaman ?? JSON.parse(localStorage.getItem(ANAHTAR) ?? '{}').zaman ?? Date.now()
    localStorage.setItem(ANAHTAR, JSON.stringify({ zaman: eski, kayitlar: k }))
  } catch { /* depolama kapalıysa kayıtlar sayfa açıkken bellekte durur */ }
}
export function demoSifirla() {
  kayitlar = ornekVeri()
  yaz(kayitlar, Date.now())
}

const gecikenMi = (k: Kayit) => k.durum !== 'TeslimEdildi' && k.tahminiTeslim < bugun()
const satir = ({ hareketler: _, ...k }: Kayit): Kargo => ({ ...k, geciken: gecikenMi({ ...k, hareketler: _ }) })
const kucuk = (s: string) => s.toLocaleLowerCase('tr-TR')
const detayi = (k: Kayit) => ({ kargo: satir(k), hareketler: [...k.hareketler].reverse() })
function bul(no: string) {
  const k = kayitlar.find((x) => x.takipNo === no.trim().toUpperCase())
  if (!k) throw new Error('Bu takip numarasıyla kargo bulunamadı.')
  return k
}

export const demo: VeriKaynagi = {
  async ozet() {
    const say = (d: Durum) => kayitlar.filter((k) => k.durum === d).length
    const sehirler = new Map<string, number>()
    for (const k of kayitlar) sehirler.set(k.varisSehri, (sehirler.get(k.varisSehri) ?? 0) + 1)
    const rotalar = new Map<string, Rota>()
    for (const k of kayitlar.filter((x) => x.durum !== 'TeslimEdildi')) {
      const ad = `${k.cikisSehri}|${k.varisSehri}`
      const r = rotalar.get(ad) ?? { cikis: k.cikisSehri, varis: k.varisSehri, adet: 0, geciken: 0 }
      rotalar.set(ad, { ...r, adet: r.adet + 1, geciken: r.geciken + (gecikenMi(k) ? 1 : 0) })
    }
    return {
      rotalar: [...rotalar.values()],
      toplam: kayitlar.length, hazirlaniyor: say('Hazirlaniyor'), yolda: say('Yolda'), dagitimda: say('Dagitimda'), teslimEdildi: say('TeslimEdildi'),
      geciken: kayitlar.filter(gecikenMi).length,
      sonYediGun: Array.from({ length: 7 }, (_, i) => gunEkle(bugun(), i - 6)).map((gun) => ({
        gun, olusan: kayitlar.filter((k) => gunu(k.olusturmaUtc) === gun).length, teslim: kayitlar.filter((k) => k.teslimUtc && gunu(k.teslimUtc) === gun).length,
      })),
      sehirler: [...sehirler].map(([sehir, adet]) => ({ sehir, adet })).sort((a, b) => b.adet - a.adet || a.sehir.localeCompare(b.sehir, 'tr')).slice(0, 5),
    }
  },
  async rapor() {
    const gruplar = new Map<string, Kayit[]>()
    for (const k of kayitlar) gruplar.set(`${k.cikisSehri}|${k.varisSehri}`, [...(gruplar.get(`${k.cikisSehri}|${k.varisSehri}`) ?? []), k])
    const sure = (k: Kayit) => (Date.parse(k.teslimUtc!) - Date.parse(k.olusturmaUtc)) / 86_400_000
    const ortalama = (l: Kayit[]) => (l.length ? l.reduce((t, k) => t + sure(k), 0) / l.length : null)
    const gecikti = (k: Kayit) => k.tahminiTeslim < (k.teslimUtc ? gunu(k.teslimUtc) : bugun())
    const guzergahlar = [...gruplar.values()].map((l) => {
      const teslim = l.filter((k) => k.teslimUtc)
      return { cikis: l[0].cikisSehri, varis: l[0].varisSehri, adet: l.length, teslim: teslim.length, ortalamaGun: ortalama(teslim), geciken: l.filter(gecikti).length }
    }).sort((a, b) => b.geciken / b.adet - a.geciken / a.adet || b.adet - a.adet || a.cikis.localeCompare(b.cikis, 'tr') || a.varis.localeCompare(b.varis, 'tr'))
    return { adet: kayitlar.length, geciken: kayitlar.filter(gecikti).length, ortalamaGun: ortalama(kayitlar.filter((k) => k.teslimUtc)), guzergahlar }
  },
  async listele(f) {
    const ara = kucuk((f.ara ?? '').trim())
    const uyan = kayitlar
      .filter((k) => (!ara || [k.takipNo, k.gonderen, k.alici].some((x) => kucuk(x).includes(ara)))
        && (!f.durum || k.durum === f.durum) && (!f.cikis || k.cikisSehri === f.cikis) && (!f.sehir || k.varisSehri === f.sehir) && (!f.bekleyen || k.durum !== 'TeslimEdildi') && (!f.geciken || gecikenMi(k)))
      .sort((a, b) => b.olusturmaUtc.localeCompare(a.olusturmaUtc))
    const sayfa = Math.min(Math.max(1, f.sayfa ?? 1), Math.max(1, Math.ceil(uyan.length / SAYFA)))
    return { kayitlar: uyan.slice((sayfa - 1) * SAYFA, sayfa * SAYFA).map(satir), toplam: uyan.length, sayfa, sayfaBoyutu: SAYFA }
  },
  async detay(no) { return detayi(bul(no)) },
  async ekle(y) {
    if (y.tahminiTeslim < bugun()) throw new Error('Tahmini teslim tarihi geçmişte olamaz.')
    let takipNo: string
    do takipNo = `MK${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`
    while (kayitlar.some((k) => k.takipNo === takipNo))
    const zamanUtc = new Date().toISOString()
    const k: Kayit = { ...y, takipNo, durum: 'Hazirlaniyor', olusturmaUtc: zamanUtc, teslimUtc: null, hareketler: [{ durum: 'Hazirlaniyor', konum: y.cikisSehri, zamanUtc }] }
    kayitlar = [k, ...kayitlar]
    yaz(kayitlar)
    return detayi(k)
  },
  async ilerlet(no, yeniDurum, konum) {
    const eski = bul(no)
    if (sonrakiDurum(eski.durum) !== yeniDurum) throw new Error('Kargonun durumu bu adıma geçmeye uygun değil. Sayfayı yenileyip tekrar dene.')
    const zamanUtc = new Date().toISOString()
    const k: Kayit = { ...eski, durum: yeniDurum, teslimUtc: yeniDurum === 'TeslimEdildi' ? zamanUtc : null, hareketler: [...eski.hareketler, { durum: yeniDurum, konum, zamanUtc }] }
    kayitlar = kayitlar.map((x) => (x === eski ? k : x))
    yaz(kayitlar)
    return detayi(k)
  },
  async takip(no) {
    const k = bul(no)
    const { takipNo, cikisSehri, varisSehri, durum, tahminiTeslim } = k
    return { takipNo, cikisSehri, varisSehri, durum, tahminiTeslim, geciken: gecikenMi(k), hareketler: [...k.hareketler].reverse() }
  },
}
