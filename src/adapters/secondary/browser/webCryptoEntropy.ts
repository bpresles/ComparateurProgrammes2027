/** Adaptateur secondaire Web Crypto pour la génération de graines uint32 non nulles. */
import type { EntropyGeneratorPort } from '../../../application/ports/system'

function normalizeUint32(graine: number): number {
  const uint = graine >>> 0
  return uint === 0 ? 1 : uint
}

export function createWebCryptoEntropy(): EntropyGeneratorPort {
  return {
    generateUint32Seed: () => {
      if (typeof globalThis.crypto?.getRandomValues === 'function') {
        const buf = new Uint32Array(1)
        globalThis.crypto.getRandomValues(buf)
        return normalizeUint32(buf[0]!)
      }
      const mix = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0
      return normalizeUint32(mix)
    },
  }
}
