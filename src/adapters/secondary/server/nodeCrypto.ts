/** Adaptateur secondaire Node/Bun pour le hachage SHA-256 (CLI uniquement). */
import { createHash } from 'node:crypto'
import type { CryptoHashPort } from '../../../application/ports/system'

export function createNodeCrypto(): CryptoHashPort {
  return {
    sha256: (contenu) => createHash('sha256').update(contenu).digest('hex'),
  }
}
