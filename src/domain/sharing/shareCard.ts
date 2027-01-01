/**
 * Logique pure de construction de contenu et de textes pour le partage anonyme d’un podium 2027.
 * Zéro dépendance DOM, Canvas, navigateur ou variable d’environnement.
 * Garantie stricte de confidentialité : aucune donnée personnelle ni fiscale.
 */
import type { MyCandidateResult } from '../myCandidate/orchestration'
import { myCandidateUrl } from '../navigation/routes'
import type { CategoryDefinition } from '../programs/types'
import type { ExecutionScenario } from '../shared/types'
import { buildSharedPodiumUrl, encodePodiumToken } from './podiumCodec'

export type SocialSharePlatform = 'x' | 'bluesky' | 'instagram' | 'tiktok'

export interface ShareCardPodium {
  readonly rank: number
  readonly name: string
  readonly lastName: string
  readonly party: string
  readonly scoreValue: string
  readonly scoreText: string
  readonly accentColor: string
  readonly partialScope: boolean
}

export interface ShareCardPriority {
  readonly rank: number
  readonly label: string
}

export interface ShareCardContent {
  readonly title: string
  readonly subtitle: string
  readonly scenarioBadge: string
  readonly podium: readonly ShareCardPodium[]
  readonly top5Priorities: readonly ShareCardPriority[]
  readonly priorityLine1: string
  readonly priorityLine2: string
  readonly privacyNotice: string
  readonly siteUrlNote: string
  readonly siteUrl: string
}

const LABELS_SCENARIO: Readonly<Record<ExecutionScenario, string>> = {
  median: 'À traités et droit constants',
  rupture: 'Chiffrage crédible (hors verrous juridiques)',
  '100': 'Chiffrage annoncé brut (100 %)',
}

const MEDAILLES = ['🥇', '🥈', '🥉'] as const

function formatScore(score: number): string {
  return score.toFixed(1).replace('.', ',')
}

export function getShareSiteUrl(siteUrl: string): string {
  return `${siteUrl.trim().replace(/\/+$/, '')}${myCandidateUrl()}`
}

export function getPodiumShareUrl(
  resultat: MyCandidateResult,
  siteUrl: string,
): string {
  const token = encodePodiumToken({
    podium: resultat.ranking.slice(0, 3).map((l) => ({
      id: l.candidateId,
      scoreGlobal: l.scoreGlobal,
    })),
    scenario: resultat.scenario,
    horizon: resultat.horizon,
    top5Priorities: resultat.priorities.slice(0, 5),
  })
  return buildSharedPodiumUrl(siteUrl, token)
}

export function buildShareCardContent(
  resultat: MyCandidateResult,
  categories: readonly Pick<CategoryDefinition, 'id' | 'shortLabel'>[],
  siteUrl: string,
): ShareCardContent {
  const urlSite = getShareSiteUrl(siteUrl)
  const badgeScenario = `${LABELS_SCENARIO[resultat.scenario]} · Horizon ${resultat.horizon}`

  const podium: ShareCardPodium[] = resultat.ranking.slice(0, 3).map((ligne) => {
    const scoreValeur = formatScore(ligne.scoreGlobal)
    return {
      rank: ligne.rank,
      name: ligne.name,
      lastName: ligne.lastName,
      party: ligne.party,
      scoreValue: scoreValeur,
      scoreText: `${scoreValeur} %`,
      accentColor: ligne.darkColor,
      partialScope: ligne.partialScope,
    }
  })

  const prioritesTop5: ShareCardPriority[] = resultat.priorities.slice(0, 5).map((id, idx) => ({
    rank: idx + 1,
    label: categories.find((c) => c.id === id)?.shortLabel ?? id,
  }))
  const itemsPriorites = prioritesTop5.map((item) => `#${item.rank} ${item.label}`)

  return {
    title: 'Qui veut être mon président ? — Présidentielle 2027',
    subtitle: `${badgeScenario} · Export anonyme`,
    scenarioBadge: badgeScenario,
    podium,
    top5Priorities: prioritesTop5,
    priorityLine1: `Top 5 priorités : ${itemsPriorites.slice(0, 3).join('  ·  ')}`,
    priorityLine2: itemsPriorites.slice(3).join('  ·  '),
    privacyNotice:
      'Aucune donnée personnelle, fiscale ou patrimoniale n’est incluse dans cette image.',
    siteUrlNote: `Simulez votre résultat : ${urlSite}`,
    siteUrl: urlSite,
  }
}

export function formatSocialShareText(resultat: MyCandidateResult): string {
  const top3 = resultat.ranking.slice(0, 3)
  const lignesPodium = top3.map((l, i) => `${MEDAILLES[i] ?? `#${l.rank}`} ${l.name}`)

  return [
    '🗳️ Qui veut être mon président ? 🇫🇷',
    '',
    '🏆 Mon podium :',
    '',
    ...lignesPodium,
    '',
    '#Presidentielle2027',
    '',
    'Vous aussi, découvrez vos candidats 👉',
  ].join('\n')
}

export function buildSocialShareUrl(
  plateforme: SocialSharePlatform,
  resultat: MyCandidateResult,
  siteUrl: string,
): string {
  switch (plateforme) {
    case 'x': {
      const urlTest = getShareSiteUrl(siteUrl)
      const urlPodium = getPodiumShareUrl(resultat, siteUrl)
      const top3 = resultat.ranking.slice(0, 3)
      const lignesPodium = top3.map((l, i) => `${MEDAILLES[i] ?? `#${l.rank}`} ${l.name}`)
      const contenuX = [
        '🗳️ Qui veut être mon président ? 🇫🇷',
        '',
        '🏆 Mon podium :',
        '',
        ...lignesPodium,
        '',
        `🖼️ ${urlPodium}`,
        '',
        '#Presidentielle2027',
        '',
        `Vous aussi, découvrez vos candidats 👉 ${urlTest}`,
      ].join('\n')
      return `https://x.com/intent/post?text=${encodeURIComponent(contenuX)}`
    }
    case 'bluesky': {
      const urlTest = getShareSiteUrl(siteUrl)
      const urlPodium = getPodiumShareUrl(resultat, siteUrl)
      const top3 = resultat.ranking.slice(0, 3)
      const lignesPodium = top3.map((l, i) => `${MEDAILLES[i] ?? `#${l.rank}`} ${l.name}`)
      const contenuBsky = [
        '🗳️ Qui veut être mon président ? 🇫🇷',
        '',
        '🏆 Mon podium :',
        ...lignesPodium,
        '',
        `🖼️ ${urlPodium}`,
        '',
        '#Presidentielle2027',
        `Vous aussi, faites le test 👉 ${urlTest}`,
      ].join('\n')
      return `https://bsky.app/intent/compose?text=${encodeURIComponent(contenuBsky)}`
    }
    case 'instagram':
      return 'https://www.instagram.com/'
    case 'tiktok':
      return 'https://www.tiktok.com/upload'
  }
}

export function formatAnonymousSummary(
  resultat: MyCandidateResult,
  categories: readonly Pick<CategoryDefinition, 'id' | 'label'>[],
  siteUrl: string,
): string {
  const top3 = resultat.ranking.slice(0, 3)
  const lignesPodium = top3.map((ligne, idx) => {
    const medaille = MEDAILLES[idx] ?? '•'
    const suffixePartiel = ligne.partialScope ? ' [périmètre partiel]' : ''
    return `${medaille} ${ligne.rank}. ${ligne.name} — ${formatScore(ligne.scoreGlobal)} %${suffixePartiel}`
  })

  const lignesPriorites = resultat.priorities.slice(0, 5).map((id, index) => {
    const label = categories.find((c) => c.id === id)?.label ?? id
    return `#${index + 1} ${label}`
  })

  return [
    '🗳️ Qui veut être mon président ? — Comparateur Présidentielle 2027',
    `📊 Hypothèse : ${LABELS_SCENARIO[resultat.scenario]} · Horizon ${resultat.horizon}`,
    '',
    '🏆 Podium :',
    ...lignesPodium,
    '',
    `🎯 Top 5 priorités : ${lignesPriorites.join(' · ')}`,
    '',
    '🔒 Simulation 100 % locale et anonyme — aucune donnée personnelle partagée.',
    `👉 Faites le test gratuitement : ${getShareSiteUrl(siteUrl)}`,
  ].join('\n')
}
