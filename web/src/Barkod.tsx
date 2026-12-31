// Code 39: her karakter 5 çizgi ve 4 boşluktan oluşur, w = kalın. Takip numarasında geçen karakterler yeterli.
const KOD: Record<string, string> = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn',
  '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', K: 'wnnnnnnww', M: 'wnwnnnnwn', '*': 'nwnnwnwnn',
}

export function Barkod({ metin }: { metin: string }) {
  let x = 10
  const cizgiler: { x: number; en: number }[] = []
  for (const harf of `*${metin}*`) {
    const kod = KOD[harf]
    if (!kod) return null
    ;[...kod].forEach((k, i) => {
      const en = k === 'w' ? 3 : 1
      if (i % 2 === 0) cizgiler.push({ x, en })
      x += en
    })
    x += 1
  }
  return (
    <svg className="barkod" viewBox={`0 0 ${x + 9} 40`} preserveAspectRatio="none" shapeRendering="crispEdges" role="img" aria-label={`${metin} barkodu`}>
      <rect width="100%" height="40" fill="#fff" />
      {cizgiler.map((c) => <rect key={c.x} x={c.x} y={4} width={c.en} height={32} fill="#0f2027" />)}
    </svg>
  )
}
