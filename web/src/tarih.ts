// Gün hesapları sunucudaki gibi Türkiye saatine göre yapılır.
const TZ = 'Europe/Istanbul'
const gunBicimi = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })

export const gunu = (d: Date | string) => gunBicimi.format(new Date(d))
export const bugun = () => gunu(new Date())
export function gunEkle(gun: string, n: number) {
  const d = new Date(`${gun}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export const gunYaz = (gun: string, secenek: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) =>
  new Date(`${gun}T00:00:00Z`).toLocaleDateString('tr-TR', { timeZone: 'UTC', ...secenek })
export const zamanYaz = (utc: string) =>
  new Date(utc).toLocaleString('tr-TR', { timeZone: TZ, day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
