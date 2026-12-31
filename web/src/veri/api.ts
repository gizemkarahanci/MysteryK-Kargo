import type { VeriKaynagi } from '../tipler'

async function istek<T>(yol: string, govde?: unknown): Promise<T> {
  let yanit: Response
  try {
    yanit = await fetch(`/api${yol}`, govde === undefined ? undefined : {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(govde),
    })
  } catch {
    throw new Error('Sunucuya ulaşılamadı.')
  }
  if (yanit.ok) return yanit.json()
  const hata = await yanit.json().catch(() => null)
  const alanlar = hata?.errors ? Object.values<string[]>(hata.errors).flat().join(' ') : ''
  throw new Error(alanlar || hata?.detail || 'Beklenmeyen bir hata oldu.')
}

export const api: VeriKaynagi = {
  ozet: () => istek('/ozet'),
  rapor: () => istek('/rapor'),
  listele: (f) => {
    const p = new URLSearchParams()
    for (const [k, v] of Object.entries(f)) if (v) p.set(k, String(v))
    return istek(`/kargolar?${p}`)
  },
  detay: (no) => istek(`/kargolar/${encodeURIComponent(no)}`),
  ekle: (k) => istek('/kargolar', k),
  ilerlet: (no, yeniDurum, konum) => istek(`/kargolar/${encodeURIComponent(no)}/durum`, { yeniDurum, konum }),
  takip: (no) => istek(`/takip/${encodeURIComponent(no)}`),
}
