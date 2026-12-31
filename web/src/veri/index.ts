import type { VeriKaynagi } from '../tipler'
import { api } from './api'

export const DEMO = import.meta.env.VITE_DEMO === '1'
// Örnek kayıtlar yalnızca deneme sürümünde indirilir.
const demoModulu = DEMO ? import('./demo') : null

export const veri: VeriKaynagi = demoModulu
  ? {
      ozet: async () => (await demoModulu).demo.ozet(),
      rapor: async () => (await demoModulu).demo.rapor(),
      listele: async (f) => (await demoModulu).demo.listele(f),
      detay: async (n) => (await demoModulu).demo.detay(n),
      ekle: async (k) => (await demoModulu).demo.ekle(k),
      ilerlet: async (n, d, k) => (await demoModulu).demo.ilerlet(n, d, k),
      takip: async (n) => (await demoModulu).demo.takip(n),
    }
  : api
export const demoSifirla = async () => (await demoModulu)?.demoSifirla()
