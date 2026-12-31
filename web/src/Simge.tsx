import type { Durum } from './tipler'

const YOL = {
  Hazirlaniyor: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9',
  Yolda: 'M2 6h12v10H2zM14 10h4l4 3.5V16h-8M6 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  Dagitimda: 'M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  TeslimEdildi: 'M4 12.5 9.5 18 20 6.5',
  geciken: 'M12 7v5.5l3.5 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18',
  ozet: 'M4 20V11M10 20V4M16 20v-7M21 20H3',
  liste: 'M4 6h16M4 12h16M4 18h16',
  rapor: 'M4 4v16h16M8 14l4-5 3 3 5-7',
  yazici: 'M7 8V3h10v5M7 17H3V8h18v9h-4M7 14h10v7H7z',
  barkod: 'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M8 8v8M12 8v8M16 8v8',
  kapat: 'M5 5l14 14M19 5 5 19',
  arti: 'M12 5v14M5 12h14',
  ara: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13M15.5 15.5 21 21',
  ok: 'M4 12h15M13.5 6.5 19 12l-5.5 5.5',
  gunes: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7',
  ay: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5',
} satisfies Record<Durum | string, string>

export const Simge = ({ ad }: { ad: keyof typeof YOL }) => (
  <svg className="simge" viewBox="0 0 24 24" aria-hidden><path d={YOL[ad]} /></svg>
)
