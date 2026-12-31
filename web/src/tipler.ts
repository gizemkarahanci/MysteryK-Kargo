export const DURUMLAR = ['Hazirlaniyor', 'Yolda', 'Dagitimda', 'TeslimEdildi'] as const
export type Durum = (typeof DURUMLAR)[number]

export const DURUM_BILGI: Record<Durum, { ad: string; simge: string }> = {
  Hazirlaniyor: { ad: 'Hazırlanıyor', simge: '📦' },
  Yolda: { ad: 'Yolda', simge: '🚚' },
  Dagitimda: { ad: 'Dağıtımda', simge: '🛵' },
  TeslimEdildi: { ad: 'Teslim edildi', simge: '✅' },
}

export const sonrakiDurum = (d: Durum): Durum | undefined => DURUMLAR[DURUMLAR.indexOf(d) + 1]

export interface Kargo {
  takipNo: string; gonderen: string; alici: string; cikisSehri: string; varisSehri: string
  agirlikKg: number; durum: Durum; olusturmaUtc: string; tahminiTeslim: string; teslimUtc: string | null; geciken: boolean
}
export interface Hareket { durum: Durum; konum: string; zamanUtc: string }
export interface KargoDetayi { kargo: Kargo; hareketler: Hareket[] }
export interface KargoSayfasi { kayitlar: Kargo[]; toplam: number; sayfa: number; sayfaBoyutu: number }
export interface TakipSonucu {
  takipNo: string; cikisSehri: string; varisSehri: string; durum: Durum; tahminiTeslim: string; geciken: boolean; hareketler: Hareket[]
}
export interface Ozet {
  toplam: number; hazirlaniyor: number; yolda: number; dagitimda: number; teslimEdildi: number; geciken: number
  sonYediGun: { gun: string; olusan: number; teslim: number }[]
  sehirler: { sehir: string; adet: number }[]
}
export interface YeniKargo {
  gonderen: string; alici: string; cikisSehri: string; varisSehri: string; agirlikKg: number; tahminiTeslim: string
}
export interface Filtre { ara?: string; durum?: Durum | ''; sehir?: string; geciken?: boolean; sayfa?: number }

export interface VeriKaynagi {
  ozet(): Promise<Ozet>
  listele(f: Filtre): Promise<KargoSayfasi>
  detay(takipNo: string): Promise<KargoDetayi>
  ekle(k: YeniKargo): Promise<KargoDetayi>
  ilerlet(takipNo: string, yeniDurum: Durum, konum: string): Promise<KargoDetayi>
  takip(takipNo: string): Promise<TakipSonucu>
}
