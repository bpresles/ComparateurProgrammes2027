import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques/categories'
import type { ResultatMonCandidat } from '../model/monCandidat'
import type { ScenarioExecution } from '../model/types'

/**
 * Export anonyme local (texte copié ou PNG via Canvas navigateur).
 * Garantie stricte de confidentialité : ne contient AUCUNE donnée personnelle ni fiscale
 * (ni revenu, ni âge, ni nombre d'enfants, ni situation familiale, ni patrimoine).
 */

const LABELS_SCENARIO: Readonly<Record<ScenarioExecution, string>> = {
  median: 'Scénario médian',
  rupture: 'Rupture / Révision des traités',
  '100': 'Programme à 100 %',
}

function libelleDomaine(id: string): string {
  return CATEGORIES_PROGRAMMES.find((c) => c.id === id)?.label ?? id
}

function formaterScore(score: number): string {
  return score.toFixed(1).replace('.', ',')
}

/** Formate un résumé texte anonyme prêt à être copié ou partagé. */
export function formaterResumeAnonyme(resultat: ResultatMonCandidat): string {
  const top3 = resultat.classement.slice(0, 3)
  const lignesPodium = top3.map((ligne) => {
    const suffixePartiel = ligne.perimetrePartiel ? ' [périmètre partiel]' : ''
    return `${ligne.rang}. ${ligne.nom} — ${formaterScore(ligne.scoreGlobal)} / 100${suffixePartiel}`
  })

  const lignesPriorites = resultat.priorites
    .slice(0, 5)
    .map((id, index) => `#${index + 1} ${libelleDomaine(id)}`)

  return [
    'Qui veut être mon président ? — Comparateur Présidentielle 2027',
    `Hypothèse : ${LABELS_SCENARIO[resultat.scenario]} · Horizon ${resultat.horizon}`,
    '',
    'Podium :',
    ...lignesPodium,
    '',
    `Top 5 priorités : ${lignesPriorites.join(' · ')}`,
    '',
    'Simulation 100 % locale et anonyme — aucune donnée personnelle partagée.',
  ].join('\n')
}

/**
 * Génère une carte PNG 100 % en local via l'API Canvas du navigateur.
 * Retourne `null` hors environnement navigateur (SSR / Bun test).
 */
export async function genererPngCartePartage(
  resultat: ResultatMonCandidat,
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null

  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 630
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  // Fond sobre et lisible
  ctx.fillStyle = '#0f172a'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = '#1e293b'
  ctx.fillRect(48, 48, 1104, 534)

  ctx.fillStyle = '#f8fafc'
  ctx.font = 'bold 38px system-ui, -apple-system, sans-serif'
  ctx.fillText('Qui veut être mon président ? — Présidentielle 2027', 88, 122)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '24px system-ui, -apple-system, sans-serif'
  ctx.fillText(
    `${LABELS_SCENARIO[resultat.scenario]} · Horizon ${resultat.horizon} · Export anonyme`,
    88,
    164,
  )

  // Podium Top 3
  const top3 = resultat.classement.slice(0, 3)
  top3.forEach((ligne, idx) => {
    const y = 240 + idx * 82
    ctx.fillStyle = idx === 0 ? '#334155' : '#0f172a'
    ctx.fillRect(88, y - 44, 1024, 66)

    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif'
    ctx.fillText(`#${ligne.rang}`, 112, y)

    ctx.fillStyle = '#f8fafc'
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif'
    const suffixe = ligne.perimetrePartiel ? ' (périmètre partiel)' : ''
    ctx.fillText(`${ligne.nom}${suffixe}`, 176, y)

    ctx.fillStyle = '#e2e8f0'
    ctx.font = 'bold 28px ui-monospace, SFMono-Regular, monospace'
    ctx.textAlign = 'right'
    ctx.fillText(`${formaterScore(ligne.scoreGlobal)} / 100`, 1084, y)
    ctx.textAlign = 'left'
  })

  // Top 5 priorités classées sur deux lignes distinctes pour éviter toute compression horizontale
  const itemsPriorites = resultat.priorites.slice(0, 5).map((id, idx) => {
    const labelCourt = CATEGORIES_PROGRAMMES.find((c) => c.id === id)?.labelCourt ?? id
    return `#${idx + 1} ${labelCourt}`
  })
  const ligne1 = `Top 5 priorités : ${itemsPriorites.slice(0, 3).join('  ·  ')}`
  const ligne2 = itemsPriorites.slice(3).join('  ·  ')
  ctx.fillStyle = '#cbd5e1'
  ctx.font = '21px system-ui, -apple-system, sans-serif'
  ctx.fillText(ligne1, 88, 498, 1024)
  if (ligne2) {
    ctx.fillText(ligne2, 88, 524, 1024)
  }

  ctx.fillStyle = '#64748b'
  ctx.font = '18px system-ui, -apple-system, sans-serif'
  ctx.fillText(
    'Aucune donnée personnelle, fiscale ou patrimoniale n’est incluse dans cette image.',
    88,
    552,
    1024,
  )

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png')
  })
}
