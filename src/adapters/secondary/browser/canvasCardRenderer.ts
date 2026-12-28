/** Adaptateur secondaire Canvas 1200×675 pour le rendu local de la carte de partage anonyme. */
import type { ClientCardImageRendererPort } from '../../../application/ports/sharing'
import type { ShareCardContent, ShareCardPodium } from '../../../domain/sharing/shareCard'

const FONT_SANS = "'Plus Jakarta Sans Variable', system-ui, -apple-system, sans-serif"
const FONT_MONO = "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, monospace"

function drawRoundedRect(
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

function drawPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fond: string,
  bordure: string | null,
): void {
  drawRoundedRect(ctx, x, y, w, h, h / 2)
  ctx.fillStyle = fond
  ctx.fill()
  if (bordure) {
    ctx.strokeStyle = bordure
    ctx.lineWidth = 1
    ctx.stroke()
  }
}

function truncateText(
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
  readonly cardY: number
  readonly pedestalY: number
  readonly baseY: number
  readonly isFirst: boolean
  readonly badgeLabel: string
  readonly badgeBg: string
  readonly badgeText: string
  readonly badgeBorder: string
  readonly pedestalColorTop: string
  readonly pedestalColorBottom: string
  readonly pedestalTrim: string
  readonly numeralColor: string
  readonly numeralSize: number
  readonly nameSize: number
  readonly scoreSize: number
}

function drawPodiumStep(
  ctx: CanvasRenderingContext2D,
  candidat: ShareCardPodium,
  cfg: ConfigMarchePodium,
): void {
  const carteH = cfg.pedestalY - cfg.cardY
  const socleH = cfg.baseY - cfg.pedestalY
  const cx = cfg.x + cfg.w / 2

  // Ombre douce sous la colonne complète
  ctx.save()
  ctx.shadowColor = cfg.isFirst ? 'rgba(56, 189, 248, 0.25)' : 'rgba(2, 6, 23, 0.45)'
  ctx.shadowBlur = cfg.isFirst ? 28 : 16
  ctx.shadowOffsetY = cfg.isFirst ? 8 : 6
  drawRoundedRect(ctx, cfg.x, cfg.cardY, cfg.w, cfg.baseY - cfg.cardY, 18, 12)
  ctx.fillStyle = '#0f172a'
  ctx.fill()
  ctx.restore()

  // Fond de la carte candidat (coins supérieurs arrondis)
  drawRoundedRect(ctx, cfg.x, cfg.cardY, cfg.w, carteH, 18, 0)
  const gradCarte = ctx.createLinearGradient(0, cfg.cardY, 0, cfg.pedestalY)
  if (cfg.isFirst) {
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
  drawRoundedRect(ctx, cfg.x, cfg.cardY, cfg.w, carteH, 18, 0)
  ctx.clip()
  ctx.fillStyle = candidat.accentColor
  ctx.fillRect(cfg.x, cfg.cardY, cfg.w, cfg.isFirst ? 7 : 5)
  ctx.restore()

  // Bordure de la carte
  drawRoundedRect(ctx, cfg.x, cfg.cardY, cfg.w, carteH, 18, 0)
  ctx.strokeStyle = cfg.isFirst ? 'rgba(56, 189, 248, 0.65)' : 'rgba(148, 163, 184, 0.25)'
  ctx.lineWidth = cfg.isFirst ? 2 : 1.2
  ctx.stroke()

  // Badge de place
  const badgeH = cfg.isFirst ? 26 : 24
  const badgeY = cfg.cardY + (cfg.isFirst ? 20 : 18)
  ctx.font = `bold ${cfg.isFirst ? 12 : 11}px ${FONT_SANS}`
  const badgeW = Math.min(cfg.w - 32, ctx.measureText(cfg.badgeLabel).width + 28)
  drawPill(ctx, cx - badgeW / 2, badgeY, badgeW, badgeH, cfg.badgeBg, cfg.badgeBorder)
  ctx.fillStyle = cfg.badgeText
  ctx.textAlign = 'center'
  ctx.fillText(cfg.badgeLabel, cx, badgeY + (cfg.isFirst ? 17 : 16))

  // Nom du candidat + pastille couleur
  const maxNomW = cfg.w - 52
  ctx.font = `bold ${cfg.nameSize}px ${FONT_SANS}`
  const nomAffiche = truncateText(ctx, candidat.name, maxNomW)
  const largeurNom = ctx.measureText(nomAffiche).width
  const rayonPastille = cfg.isFirst ? 6.5 : 5.5
  const ecartPastille = 10
  const largeurBlocNom = rayonPastille * 2 + ecartPastille + largeurNom
  const yNom = badgeY + badgeH + (cfg.isFirst ? 36 : 32)
  const xDebutNom = cx - largeurBlocNom / 2

  ctx.beginPath()
  ctx.arc(xDebutNom + rayonPastille, yNom - cfg.nameSize * 0.3, rayonPastille, 0, Math.PI * 2)
  ctx.fillStyle = candidat.accentColor
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  ctx.fillStyle = '#f8fafc'
  ctx.textAlign = 'left'
  ctx.fillText(nomAffiche, xDebutNom + rayonPastille * 2 + ecartPastille, yNom)

  // Parti politique
  ctx.font = `500 ${cfg.isFirst ? 14 : 13}px ${FONT_SANS}`
  ctx.fillStyle = '#94a3b8'
  ctx.textAlign = 'center'
  ctx.fillText(truncateText(ctx, candidat.party, cfg.w - 32), cx, yNom + (cfg.isFirst ? 24 : 22))

  // Score global mis en valeur
  const yScore = yNom + (cfg.isFirst ? 76 : 68)
  ctx.font = `bold ${cfg.scoreSize}px ${FONT_MONO}`
  const wScore = ctx.measureText(candidat.scoreValue).width
  const wPct = ctx.measureText(' %').width
  const xScore = cx - (wScore + wPct) / 2

  ctx.textAlign = 'left'
  ctx.fillStyle = cfg.isFirst ? '#38bdf8' : '#f1f5f9'
  ctx.fillText(candidat.scoreValue, xScore, yScore)
  ctx.fillText(' %', xScore + wScore, yScore)

  // Badge optionnel périmètre partiel
  if (candidat.partialScope) {
    const labelPartiel = 'Périmètre partiel'
    ctx.font = `bold 11px ${FONT_SANS}`
    const wPartiel = ctx.measureText(labelPartiel).width + 20
    const yPartiel = cfg.pedestalY - 29
    drawPill(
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
  drawRoundedRect(ctx, cfg.x, cfg.pedestalY, cfg.w, socleH, 0, 12)
  const gradSocle = ctx.createLinearGradient(0, cfg.pedestalY, 0, cfg.baseY)
  gradSocle.addColorStop(0, cfg.pedestalColorTop)
  gradSocle.addColorStop(1, cfg.pedestalColorBottom)
  ctx.fillStyle = gradSocle
  ctx.fill()

  // Liseré supérieur lumineux du socle
  ctx.fillStyle = cfg.pedestalTrim
  ctx.fillRect(cfg.x, cfg.pedestalY, cfg.w, cfg.isFirst ? 4 : 3)

  // Chiffre de rang centré dans le socle
  ctx.font = `800 ${cfg.numeralSize}px ${FONT_SANS}`
  ctx.fillStyle = cfg.numeralColor
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(candidat.rank), cx, cfg.pedestalY + socleH / 2 + 2)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
}

/**
 * Génère une carte PNG 16:9 (1200 × 675) avec podium olympique 3 marches,
 * 100 % en local via l'API Canvas du navigateur.
 * Retourne `null` hors environnement navigateur (SSR / Bun test).
 */
async function drawCardPng(contenu: ShareCardContent): Promise<Blob | null> {
  if (typeof document === 'undefined') return null

  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 675
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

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
  drawRoundedRect(ctx, 36, 32, 1128, 611, 24)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.74)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // 2. En-tête éditorial
  const labelEyebrow = 'PRÉSIDENTIELLE 2027  ·  MON PODIUM'
  ctx.font = `bold 12px ${FONT_SANS}`
  const wEyebrow = ctx.measureText(labelEyebrow).width + 28
  drawPill(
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
  const wScenario = ctx.measureText(contenu.scenarioBadge).width + 28
  drawPill(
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
  ctx.fillText(contenu.scenarioBadge, 1114, 72)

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
      cardY: 214,
      pedestalY: 392,
      baseY: yBase,
      isFirst: false,
      badgeLabel: '2E PLACE',
      badgeBg: 'rgba(203, 213, 225, 0.14)',
      badgeText: '#e2e8f0',
      badgeBorder: 'rgba(203, 213, 225, 0.38)',
      pedestalColorTop: '#475569',
      pedestalColorBottom: '#1e293b',
      pedestalTrim: '#cbd5e1',
      numeralColor: '#e2e8f0',
      numeralSize: 48,
      nameSize: 22,
      scoreSize: 34,
    },
    {
      index: 0,
      x: 416,
      w: 368,
      cardY: 162,
      pedestalY: 360,
      baseY: yBase,
      isFirst: true,
      badgeLabel: '★  N° 1 DE VOTRE PROFIL',
      badgeBg: 'rgba(250, 204, 21, 0.18)',
      badgeText: '#fde047',
      badgeBorder: 'rgba(250, 204, 21, 0.55)',
      pedestalColorTop: '#2563eb',
      pedestalColorBottom: '#0284c7',
      pedestalTrim: '#7dd3fc',
      numeralColor: '#ffffff',
      numeralSize: 64,
      nameSize: 26,
      scoreSize: 46,
    },
    {
      index: 2,
      x: 808,
      w: 320,
      cardY: 238,
      pedestalY: 416,
      baseY: yBase,
      isFirst: false,
      badgeLabel: '3E PLACE',
      badgeBg: 'rgba(245, 158, 11, 0.16)',
      badgeText: '#fcd34d',
      badgeBorder: 'rgba(245, 158, 11, 0.45)',
      pedestalColorTop: '#57534e',
      pedestalColorBottom: '#1c1917',
      pedestalTrim: '#f59e0b',
      numeralColor: '#fcd34d',
      numeralSize: 38,
      nameSize: 22,
      scoreSize: 34,
    },
  ]

  for (const cfg of configsMarches) {
    const candidat = contenu.podium[cfg.index]
    if (candidat) drawPodiumStep(ctx, candidat, cfg)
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
    return contenu.top5Priorities.map((p) => {
      const wRang = ctx.measureText(`#${p.rank} `).width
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
  contenu.top5Priorities.forEach((p, idx) => {
    const w = Math.floor(largeursPilules[idx]! * echellePilule)
    drawPill(
      ctx,
      curX,
      yPilule,
      w,
      hPilule,
      'rgba(30, 41, 59, 0.9)',
      idx === 0 ? 'rgba(56, 189, 248, 0.5)' : 'rgba(148, 163, 184, 0.28)',
    )
    ctx.font = `700 ${taillePolicePrio}px ${FONT_MONO}`
    const prefixe = `#${p.rank} `
    const wPrefixe = ctx.measureText(prefixe).width
    ctx.fillStyle = '#38bdf8'
    ctx.fillText(prefixe, curX + 12, yPilule + 22)

    ctx.font = `600 ${taillePolicePrio}px ${FONT_SANS}`
    ctx.fillStyle = '#f1f5f9'
    const labelAffiche = truncateText(ctx, p.label, Math.max(24, w - wPrefixe - 22))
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
  ctx.fillText(contenu.privacyNotice, 90, 592, 1038)

  ctx.font = `700 15px ${FONT_SANS}`
  ctx.fillStyle = '#e2e8f0'
  ctx.fillText('Faites le test gratuitement →', 72, 623)

  ctx.textAlign = 'right'
  ctx.font = `700 16px ${FONT_MONO}`
  ctx.fillStyle = '#38bdf8'
  ctx.fillText(contenu.siteUrl, 1128, 623, 760)
  ctx.textAlign = 'left'

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png')
  })
}


export function createCanvasCardRenderer(): ClientCardImageRendererPort {
  return {
    generatePng: (contenu) => drawCardPng(contenu),
  }
}
