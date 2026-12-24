import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques/categories'
import type { ResultatMonCandidat } from '../model/monCandidat'
import type { ScenarioExecution } from '../model/types'
import { obtenirSiteUrl } from '../seo/config'
import { urlMonCandidat } from '../seo/routes'
import {
  construireUrlPodiumPartage,
  encoderTokenPodium,
} from './podiumPartageCodec'

/**
 * Export anonyme local (texte copié, partage social ou PNG via Canvas navigateur).
 * Garantie stricte de confidentialité : ne contient AUCUNE donnée personnelle ni fiscale
 * (ni revenu, ni âge, ni nombre d'enfants, ni situation familiale, ni patrimoine).
 */

export type PlateformePartageSocial = 'x' | 'bluesky' | 'instagram' | 'tiktok'

export interface PodiumCartePartage {
  readonly rang: number
  readonly nom: string
  readonly nomFamille: string
  readonly parti: string
  readonly scoreValeur: string
  readonly scoreTexte: string
  readonly couleurAccent: string
  readonly perimetrePartiel: boolean
}

export interface PrioriteCartePartage {
  readonly rang: number
  readonly label: string
}

export interface ContenuCartePartage {
  readonly titre: string
  readonly sousTitre: string
  readonly badgeScenario: string
  readonly podium: readonly PodiumCartePartage[]
  readonly prioritesTop5: readonly PrioriteCartePartage[]
  readonly lignePriorites1: string
  readonly lignePriorites2: string
  readonly mentionConfidentialite: string
  readonly noteUrlSite: string
  readonly urlSite: string
}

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

export function obtenirUrlSitePartage(): string {
  return `${obtenirSiteUrl()}${urlMonCandidat()}`
}

/**
 * Construit l'URL de partage Open Graph dynamique (`/p/<token>`) pour X et Bluesky.
 * Ne contient aucune donnée personnelle ni fiscale (uniquement le Top 3, scénario, horizon et Top 5 priorités).
 */
export function obtenirUrlPartagePodium(resultat: ResultatMonCandidat): string {
  const token = encoderTokenPodium({
    podium: resultat.classement.slice(0, 3).map((l) => ({
      id: l.candidatId,
      scoreGlobal: l.scoreGlobal,
    })),
    scenario: resultat.scenario,
    horizon: resultat.horizon,
    prioritesTop5: resultat.priorites.slice(0, 5),
  })
  return construireUrlPodiumPartage(obtenirSiteUrl(), token)
}

/** Construit le contenu structuré et strictement anonyme de la carte PNG de partage. */
export function construireContenuCartePartage(
  resultat: ResultatMonCandidat,
): ContenuCartePartage {
  const urlSite = obtenirUrlSitePartage()
  const badgeScenario = `${LABELS_SCENARIO[resultat.scenario]} · Horizon ${resultat.horizon}`

  const podium: PodiumCartePartage[] = resultat.classement.slice(0, 3).map((ligne) => {
    const scoreValeur = formaterScore(ligne.scoreGlobal)
    return {
      rang: ligne.rang,
      nom: ligne.nom,
      nomFamille: ligne.nomFamille,
      parti: ligne.parti,
      scoreValeur,
      scoreTexte: `${scoreValeur} / 100`,
      couleurAccent: ligne.couleurSombre,
      perimetrePartiel: ligne.perimetrePartiel,
    }
  })

  const prioritesTop5: PrioriteCartePartage[] = resultat.priorites.slice(0, 5).map((id, idx) => ({
    rang: idx + 1,
    label: CATEGORIES_PROGRAMMES.find((c) => c.id === id)?.labelCourt ?? id,
  }))
  const itemsPriorites = prioritesTop5.map((item) => `#${item.rang} ${item.label}`)

  return {
    titre: 'Qui veut être mon président ? — Présidentielle 2027',
    sousTitre: `${badgeScenario} · Export anonyme`,
    badgeScenario,
    podium,
    prioritesTop5,
    lignePriorites1: `Top 5 priorités : ${itemsPriorites.slice(0, 3).join('  ·  ')}`,
    lignePriorites2: itemsPriorites.slice(3).join('  ·  '),
    mentionConfidentialite:
      'Aucune donnée personnelle, fiscale ou patrimoniale n’est incluse dans cette image.',
    noteUrlSite: `Simulez votre résultat : ${urlSite}`,
    urlSite,
  }
}

const MEDAILLES = ['🥇', '🥈', '🥉'] as const

/**
 * Formate un résumé court, espacé, accrocheur et strictement anonyme
 * compatible avec les limites de X (280 car.) et Bluesky (300 graphèmes) une fois l'URL ajoutée.
 */
export function formaterTextePartageSocial(resultat: ResultatMonCandidat): string {
  const top3 = resultat.classement.slice(0, 3)
  const lignesPodium = top3.map((l, i) => `${MEDAILLES[i] ?? `#${l.rang}`} ${l.nom}`)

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

/** Construit l'URL de partage social pour la plateforme ciblée. */
export function construireUrlPartageSocial(
  plateforme: PlateformePartageSocial,
  resultat: ResultatMonCandidat,
): string {
  switch (plateforme) {
    case 'x': {
      const urlTest = obtenirUrlSitePartage()
      const urlPodium = obtenirUrlPartagePodium(resultat)
      const top3 = resultat.classement.slice(0, 3)
      const lignesPodium = top3.map((l, i) => `${MEDAILLES[i] ?? `#${l.rang}`} ${l.nom}`)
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
      const urlTest = obtenirUrlSitePartage()
      const urlPodium = obtenirUrlPartagePodium(resultat)
      const top3 = resultat.classement.slice(0, 3)
      const lignesPodium = top3.map((l, i) => `${MEDAILLES[i] ?? `#${l.rang}`} ${l.nom}`)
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

/** Formate un résumé texte anonyme prêt à être copié ou partagé. */
export function formaterResumeAnonyme(resultat: ResultatMonCandidat): string {
  const top3 = resultat.classement.slice(0, 3)
  const lignesPodium = top3.map((ligne, idx) => {
    const medaille = MEDAILLES[idx] ?? '•'
    const suffixePartiel = ligne.perimetrePartiel ? ' [périmètre partiel]' : ''
    return `${medaille} ${ligne.rang}. ${ligne.nom} — ${formaterScore(ligne.scoreGlobal)} / 100${suffixePartiel}`
  })

  const lignesPriorites = resultat.priorites
    .slice(0, 5)
    .map((id, index) => `#${index + 1} ${libelleDomaine(id)}`)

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
    `👉 Faites le test gratuitement : ${obtenirUrlSitePartage()}`,
  ].join('\n')
}

const FONT_SANS = "'Plus Jakarta Sans Variable', system-ui, -apple-system, sans-serif"
const FONT_MONO = "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, monospace"

function tracerRectArrondi(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rHaut: number,
  rBas = rHaut,
): void {
  const rt = Math.min(rHaut, w / 2, h / 2)
  const rb = Math.min(rBas, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rt, y)
  ctx.lineTo(x + w - rt, y)
  ctx.arcTo(x + w, y, x + w, y + rt, rt)
  ctx.lineTo(x + w, y + h - rb)
  ctx.arcTo(x + w, y + h, x + w - rb, y + h, rb)
  ctx.lineTo(x + rb, y + h)
  ctx.arcTo(x, y + h, x, y + h - rb, rb)
  ctx.lineTo(x, y + rt)
  ctx.arcTo(x, y, x + rt, y, rt)
  ctx.closePath()
}

function dessinerPilule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fond: string,
  bordure: string | null,
): void {
  tracerRectArrondi(ctx, x, y, w, h, h / 2)
  ctx.fillStyle = fond
  ctx.fill()
  if (bordure) {
    ctx.strokeStyle = bordure
    ctx.lineWidth = 1
    ctx.stroke()
  }
}

function tronquerTexte(
  ctx: CanvasRenderingContext2D,
  texte: string,
  maxWidth: number,
): string {
  if (ctx.measureText(texte).width <= maxWidth) return texte
  let coupe = texte
  while (coupe.length > 1 && ctx.measureText(`${coupe}…`).width > maxWidth) {
    coupe = coupe.slice(0, -1)
  }
  return `${coupe.trimEnd()}…`
}

interface ConfigMarchePodium {
  readonly index: number
  readonly x: number
  readonly w: number
  readonly carteY: number
  readonly socleY: number
  readonly yBase: number
  readonly estPremier: boolean
  readonly labelBadge: string
  readonly badgeFond: string
  readonly badgeTexte: string
  readonly badgeBordure: string
  readonly socleCouleurHaut: string
  readonly socleCouleurBas: string
  readonly socleLiseret: string
  readonly chiffreCouleur: string
  readonly tailleChiffre: number
  readonly tailleNom: number
  readonly tailleScore: number
  readonly tailleSur100: number
}

function dessinerMarchePodium(
  ctx: CanvasRenderingContext2D,
  candidat: PodiumCartePartage,
  cfg: ConfigMarchePodium,
): void {
  const carteH = cfg.socleY - cfg.carteY
  const socleH = cfg.yBase - cfg.socleY
  const cx = cfg.x + cfg.w / 2

  // Ombre douce sous la colonne complète
  ctx.save()
  ctx.shadowColor = cfg.estPremier ? 'rgba(56, 189, 248, 0.25)' : 'rgba(2, 6, 23, 0.45)'
  ctx.shadowBlur = cfg.estPremier ? 28 : 16
  ctx.shadowOffsetY = cfg.estPremier ? 8 : 6
  tracerRectArrondi(ctx, cfg.x, cfg.carteY, cfg.w, cfg.yBase - cfg.carteY, 18, 12)
  ctx.fillStyle = '#0f172a'
  ctx.fill()
  ctx.restore()

  // Fond de la carte candidat (coins supérieurs arrondis)
  tracerRectArrondi(ctx, cfg.x, cfg.carteY, cfg.w, carteH, 18, 0)
  const gradCarte = ctx.createLinearGradient(0, cfg.carteY, 0, cfg.socleY)
  if (cfg.estPremier) {
    gradCarte.addColorStop(0, 'rgba(30, 58, 138, 0.58)')
    gradCarte.addColorStop(1, 'rgba(15, 23, 42, 0.96)')
  } else {
    gradCarte.addColorStop(0, 'rgba(30, 41, 59, 0.78)')
    gradCarte.addColorStop(1, 'rgba(15, 23, 42, 0.94)')
  }
  ctx.fillStyle = gradCarte
  ctx.fill()

  // Filet d'accent couleur candidat en haut de la carte (clippé aux coins arrondis)
  ctx.save()
  tracerRectArrondi(ctx, cfg.x, cfg.carteY, cfg.w, carteH, 18, 0)
  ctx.clip()
  ctx.fillStyle = candidat.couleurAccent
  ctx.fillRect(cfg.x, cfg.carteY, cfg.w, cfg.estPremier ? 7 : 5)
  ctx.restore()

  // Bordure de la carte
  tracerRectArrondi(ctx, cfg.x, cfg.carteY, cfg.w, carteH, 18, 0)
  ctx.strokeStyle = cfg.estPremier ? 'rgba(56, 189, 248, 0.65)' : 'rgba(148, 163, 184, 0.25)'
  ctx.lineWidth = cfg.estPremier ? 2 : 1.2
  ctx.stroke()

  // Badge de place
  const badgeH = cfg.estPremier ? 26 : 24
  const badgeY = cfg.carteY + (cfg.estPremier ? 20 : 18)
  ctx.font = `bold ${cfg.estPremier ? 12 : 11}px ${FONT_SANS}`
  const badgeW = Math.min(cfg.w - 32, ctx.measureText(cfg.labelBadge).width + 28)
  dessinerPilule(ctx, cx - badgeW / 2, badgeY, badgeW, badgeH, cfg.badgeFond, cfg.badgeBordure)
  ctx.fillStyle = cfg.badgeTexte
  ctx.textAlign = 'center'
  ctx.fillText(cfg.labelBadge, cx, badgeY + (cfg.estPremier ? 17 : 16))

  // Nom du candidat + pastille couleur
  const maxNomW = cfg.w - 52
  ctx.font = `bold ${cfg.tailleNom}px ${FONT_SANS}`
  const nomAffiche = tronquerTexte(ctx, candidat.nom, maxNomW)
  const largeurNom = ctx.measureText(nomAffiche).width
  const rayonPastille = cfg.estPremier ? 6.5 : 5.5
  const ecartPastille = 10
  const largeurBlocNom = rayonPastille * 2 + ecartPastille + largeurNom
  const yNom = badgeY + badgeH + (cfg.estPremier ? 36 : 32)
  const xDebutNom = cx - largeurBlocNom / 2

  ctx.beginPath()
  ctx.arc(xDebutNom + rayonPastille, yNom - cfg.tailleNom * 0.3, rayonPastille, 0, Math.PI * 2)
  ctx.fillStyle = candidat.couleurAccent
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  ctx.fillStyle = '#f8fafc'
  ctx.textAlign = 'left'
  ctx.fillText(nomAffiche, xDebutNom + rayonPastille * 2 + ecartPastille, yNom)

  // Parti politique
  ctx.font = `500 ${cfg.estPremier ? 14 : 13}px ${FONT_SANS}`
  ctx.fillStyle = '#94a3b8'
  ctx.textAlign = 'center'
  ctx.fillText(tronquerTexte(ctx, candidat.parti, cfg.w - 32), cx, yNom + (cfg.estPremier ? 24 : 22))

  // Score global mis en valeur
  const yScore = yNom + (cfg.estPremier ? 76 : 68)
  ctx.font = `bold ${cfg.tailleScore}px ${FONT_MONO}`
  const wScore = ctx.measureText(candidat.scoreValeur).width
  ctx.font = `600 ${cfg.tailleSur100}px ${FONT_MONO}`
  const wSur100 = ctx.measureText(' / 100').width
  const xScore = cx - (wScore + wSur100) / 2

  ctx.textAlign = 'left'
  ctx.font = `bold ${cfg.tailleScore}px ${FONT_MONO}`
  ctx.fillStyle = cfg.estPremier ? '#38bdf8' : '#f1f5f9'
  ctx.fillText(candidat.scoreValeur, xScore, yScore)
  ctx.font = `600 ${cfg.tailleSur100}px ${FONT_MONO}`
  ctx.fillStyle = '#94a3b8'
  ctx.fillText(' / 100', xScore + wScore, yScore)

  // Badge optionnel périmètre partiel
  if (candidat.perimetrePartiel) {
    const labelPartiel = 'Périmètre partiel'
    ctx.font = `bold 11px ${FONT_SANS}`
    const wPartiel = ctx.measureText(labelPartiel).width + 20
    const yPartiel = cfg.socleY - 29
    dessinerPilule(
      ctx,
      cx - wPartiel / 2,
      yPartiel,
      wPartiel,
      20,
      'rgba(245, 158, 11, 0.18)',
      'rgba(251, 191, 36, 0.5)',
    )
    ctx.fillStyle = '#fcd34d'
    ctx.textAlign = 'center'
    ctx.fillText(labelPartiel, cx, yPartiel + 14)
  }

  // Socle de la marche olympique
  tracerRectArrondi(ctx, cfg.x, cfg.socleY, cfg.w, socleH, 0, 12)
  const gradSocle = ctx.createLinearGradient(0, cfg.socleY, 0, cfg.yBase)
  gradSocle.addColorStop(0, cfg.socleCouleurHaut)
  gradSocle.addColorStop(1, cfg.socleCouleurBas)
  ctx.fillStyle = gradSocle
  ctx.fill()

  // Liseré supérieur lumineux du socle
  ctx.fillStyle = cfg.socleLiseret
  ctx.fillRect(cfg.x, cfg.socleY, cfg.w, cfg.estPremier ? 4 : 3)

  // Chiffre de rang centré dans le socle
  ctx.font = `800 ${cfg.tailleChiffre}px ${FONT_SANS}`
  ctx.fillStyle = cfg.chiffreCouleur
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(candidat.rang), cx, cfg.socleY + socleH / 2 + 2)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
}

/**
 * Génère une carte PNG 16:9 (1200 × 675) avec podium olympique 3 marches,
 * 100 % en local via l'API Canvas du navigateur.
 * Retourne `null` hors environnement navigateur (SSR / Bun test).
 */
export async function genererPngCartePartage(
  resultat: ResultatMonCandidat,
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null

  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 675
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const contenu = construireContenuCartePartage(resultat)

  // 1. Fond dégradé bleu nuit + halos radiaux + grille subtile
  const gradFond = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  gradFond.addColorStop(0, '#091326')
  gradFond.addColorStop(0.5, '#0f1f3d')
  gradFond.addColorStop(1, '#111827')
  ctx.fillStyle = gradFond
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const haloCentre = ctx.createRadialGradient(600, 260, 20, 600, 260, 420)
  haloCentre.addColorStop(0, 'rgba(56, 189, 248, 0.22)')
  haloCentre.addColorStop(0.55, 'rgba(37, 99, 235, 0.10)')
  haloCentre.addColorStop(1, 'rgba(15, 23, 42, 0)')
  ctx.fillStyle = haloCentre
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const haloDroit = ctx.createRadialGradient(1040, 560, 10, 1040, 560, 320)
  haloDroit.addColorStop(0, 'rgba(99, 102, 241, 0.16)')
  haloDroit.addColorStop(1, 'rgba(15, 23, 42, 0)')
  ctx.fillStyle = haloDroit
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)'
  for (let gx = 20; gx < canvas.width; gx += 28) {
    for (let gy = 20; gy < canvas.height; gy += 28) {
      ctx.fillRect(gx, gy, 1.5, 1.5)
    }
  }

  // Liseré tricolore fin en haut de l'image
  ctx.fillStyle = '#2563eb'
  ctx.fillRect(0, 0, 400, 5)
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(400, 0, 400, 5)
  ctx.fillStyle = '#ef4444'
  ctx.fillRect(800, 0, 400, 5)

  // Carte flottante principale
  tracerRectArrondi(ctx, 36, 32, 1128, 611, 24)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.74)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // 2. En-tête éditorial
  const labelEyebrow = 'PRÉSIDENTIELLE 2027  ·  MON PODIUM'
  ctx.font = `bold 12px ${FONT_SANS}`
  const wEyebrow = ctx.measureText(labelEyebrow).width + 28
  dessinerPilule(
    ctx,
    72,
    54,
    wEyebrow,
    28,
    'rgba(56, 189, 248, 0.14)',
    'rgba(56, 189, 248, 0.42)',
  )
  ctx.fillStyle = '#38bdf8'
  ctx.fillText(labelEyebrow, 86, 72)

  ctx.font = `600 12px ${FONT_SANS}`
  const wScenario = ctx.measureText(contenu.badgeScenario).width + 28
  dessinerPilule(
    ctx,
    1128 - wScenario,
    54,
    wScenario,
    28,
    'rgba(255, 255, 255, 0.08)',
    'rgba(148, 163, 184, 0.28)',
  )
  ctx.fillStyle = '#cbd5e1'
  ctx.textAlign = 'right'
  ctx.fillText(contenu.badgeScenario, 1114, 72)

  ctx.textAlign = 'left'
  ctx.font = `800 36px ${FONT_SANS}`
  ctx.fillStyle = '#ffffff'
  ctx.fillText('Qui veut être mon président ?', 72, 126)

  ctx.textAlign = 'right'
  ctx.font = `500 14px ${FONT_SANS}`
  ctx.fillStyle = '#94a3b8'
  ctx.fillText('Simulation 100 % anonyme', 1128, 122)
  ctx.textAlign = 'left'

  // 3. Podium olympique 3 marches : 2e (gauche) | 1er (centre) | 3e (droite)
  const yBase = 470
  const configsMarches: readonly ConfigMarchePodium[] = [
    {
      index: 1,
      x: 72,
      w: 320,
      carteY: 214,
      socleY: 392,
      yBase,
      estPremier: false,
      labelBadge: '2E PLACE',
      badgeFond: 'rgba(203, 213, 225, 0.14)',
      badgeTexte: '#e2e8f0',
      badgeBordure: 'rgba(203, 213, 225, 0.38)',
      socleCouleurHaut: '#475569',
      socleCouleurBas: '#1e293b',
      socleLiseret: '#cbd5e1',
      chiffreCouleur: '#e2e8f0',
      tailleChiffre: 48,
      tailleNom: 22,
      tailleScore: 34,
      tailleSur100: 15,
    },
    {
      index: 0,
      x: 416,
      w: 368,
      carteY: 162,
      socleY: 360,
      yBase,
      estPremier: true,
      labelBadge: '★  N° 1 DE VOTRE PROFIL',
      badgeFond: 'rgba(250, 204, 21, 0.18)',
      badgeTexte: '#fde047',
      badgeBordure: 'rgba(250, 204, 21, 0.55)',
      socleCouleurHaut: '#2563eb',
      socleCouleurBas: '#0284c7',
      socleLiseret: '#7dd3fc',
      chiffreCouleur: '#ffffff',
      tailleChiffre: 64,
      tailleNom: 26,
      tailleScore: 46,
      tailleSur100: 18,
    },
    {
      index: 2,
      x: 808,
      w: 320,
      carteY: 238,
      socleY: 416,
      yBase,
      estPremier: false,
      labelBadge: '3E PLACE',
      badgeFond: 'rgba(245, 158, 11, 0.16)',
      badgeTexte: '#fcd34d',
      badgeBordure: 'rgba(245, 158, 11, 0.45)',
      socleCouleurHaut: '#57534e',
      socleCouleurBas: '#1c1917',
      socleLiseret: '#f59e0b',
      chiffreCouleur: '#fcd34d',
      tailleChiffre: 38,
      tailleNom: 22,
      tailleScore: 34,
      tailleSur100: 15,
    },
  ]

  for (const cfg of configsMarches) {
    const candidat = contenu.podium[cfg.index]
    if (candidat) dessinerMarchePodium(ctx, candidat, cfg)
  }

  // Ligne de sol du podium
  const gradSol = ctx.createLinearGradient(64, yBase, 1136, yBase)
  gradSol.addColorStop(0, 'rgba(148, 163, 184, 0)')
  gradSol.addColorStop(0.15, 'rgba(148, 163, 184, 0.4)')
  gradSol.addColorStop(0.5, 'rgba(56, 189, 248, 0.65)')
  gradSol.addColorStop(0.85, 'rgba(148, 163, 184, 0.4)')
  gradSol.addColorStop(1, 'rgba(148, 163, 184, 0)')
  ctx.fillStyle = gradSol
  ctx.fillRect(64, yBase, 1072, 2)

  // 4. Bandeau Top 5 priorités en pilules sur une ligne
  ctx.font = `700 11px ${FONT_SANS}`
  ctx.fillStyle = '#94a3b8'
  ctx.fillText('MES 5 PRIORITÉS', 72, 500)

  const maxLargeurLigne = 1056
  const gapPilules = 10
  let taillePolicePrio = 14
  const mesurerLargeurs = (taille: number) => {
    ctx.font = `600 ${taille}px ${FONT_SANS}`
    return contenu.prioritesTop5.map((p) => {
      const wRang = ctx.measureText(`#${p.rang} `).width
      const wLabel = ctx.measureText(p.label).width
      return Math.ceil(wRang + wLabel + 28)
    })
  }
  let largeursPilules = mesurerLargeurs(taillePolicePrio)
  let totalLargeur =
    largeursPilules.reduce((s, w) => s + w, 0) +
    gapPilules * Math.max(0, largeursPilules.length - 1)
  if (totalLargeur > maxLargeurLigne) {
    taillePolicePrio = 12
    largeursPilules = mesurerLargeurs(taillePolicePrio)
    totalLargeur =
      largeursPilules.reduce((s, w) => s + w, 0) +
      gapPilules * Math.max(0, largeursPilules.length - 1)
  }
  const echellePilule = totalLargeur > maxLargeurLigne ? maxLargeurLigne / totalLargeur : 1
  let curX = 72
  const yPilule = 512
  const hPilule = 34
  contenu.prioritesTop5.forEach((p, idx) => {
    const w = Math.floor(largeursPilules[idx] * echellePilule)
    dessinerPilule(
      ctx,
      curX,
      yPilule,
      w,
      hPilule,
      'rgba(30, 41, 59, 0.9)',
      idx === 0 ? 'rgba(56, 189, 248, 0.5)' : 'rgba(148, 163, 184, 0.28)',
    )
    ctx.font = `700 ${taillePolicePrio}px ${FONT_MONO}`
    const prefixe = `#${p.rang} `
    const wPrefixe = ctx.measureText(prefixe).width
    ctx.fillStyle = '#38bdf8'
    ctx.fillText(prefixe, curX + 12, yPilule + 22)

    ctx.font = `600 ${taillePolicePrio}px ${FONT_SANS}`
    ctx.fillStyle = '#f1f5f9'
    const labelAffiche = tronquerTexte(ctx, p.label, Math.max(24, w - wPrefixe - 22))
    ctx.fillText(labelAffiche, curX + 12 + wPrefixe, yPilule + 22)
    curX += w + gapPilules
  })

  // 5. Pied de carte : confidentialité + appel à l'action + URL du site
  ctx.fillStyle = 'rgba(148, 163, 184, 0.2)'
  ctx.fillRect(72, 564, 1056, 1)

  ctx.beginPath()
  ctx.arc(78, 587, 4.5, 0, Math.PI * 2)
  ctx.fillStyle = '#4ade80'
  ctx.fill()
  ctx.font = `500 13px ${FONT_SANS}`
  ctx.fillStyle = '#94a3b8'
  ctx.fillText(contenu.mentionConfidentialite, 90, 592, 1038)

  ctx.font = `700 15px ${FONT_SANS}`
  ctx.fillStyle = '#e2e8f0'
  ctx.fillText('Faites le test gratuitement →', 72, 623)

  ctx.textAlign = 'right'
  ctx.font = `700 16px ${FONT_MONO}`
  ctx.fillStyle = '#38bdf8'
  ctx.fillText(contenu.urlSite, 1128, 623, 760)
  ctx.textAlign = 'left'

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png')
  })
}
