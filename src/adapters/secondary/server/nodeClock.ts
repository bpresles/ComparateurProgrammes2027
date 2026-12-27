/** Adaptateur secondaire Node/Bun pour l’horloge et les pauses asynchrones (CLI uniquement). */
import type { ClockPort } from '../../../application/ports/system'

export function createNodeClock(): ClockPort {
  return {
    nowIso: () => new Date().toISOString(),
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  }
}
