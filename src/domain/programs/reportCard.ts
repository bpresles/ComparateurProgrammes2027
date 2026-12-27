/** Construction pure des bulletins d’appréciation et mentions par candidat. */
import type { FullComparison } from '../macroeconomics/comparator'
import type { ProgramsContext } from '../shared/dataContracts'
import { formatNumber } from '../shared/formatting'
import type { CandidateId } from '../shared/types'
import { createDomainRankingModule } from './domainRanking'
import { degreeGradeLabel, type DegreeGrade, type GradeLevel } from './scoringGrade'
import type {
  ProgramCategoryId,
  CategoryEvaluation,
  EvaluationMode,
  SubstanceDimensionSubScore,
} from './types'

export interface ReportCardPoint {
  title: string
  detail?: string
}

export interface DomainReportCard {
  id: ProgramCategoryId
  label: string
  scoreOutOf100: number
  scoreOutOf20: number
  notice: DegreeGrade
  positives: readonly ReportCardPoint[]
  negative: readonly ReportCardPoint[]
  reportCard: string
}

export interface CandidateReportCard {
  candidateId: CandidateId
  name: string
  party: string
  colorVar: string
  mode: EvaluationMode
  rank: number
  scoreOutOf100: number
  scoreOutOf20: number
  notice: DegreeGrade
  reportCard: string
  domains: readonly DomainReportCard[]
}

export function createReportCardModule(ctx: ProgramsContext) {
  const {
    candidates: CANDIDATES,
    categories: PROGRAM_CATEGORIES,
    categoriesById: PROGRAM_CATEGORIES_BY_ID,
  } = ctx
  const { computeGlobalDomainRanking: computeGlobalDomainRanking } = createDomainRankingModule(ctx)







  const MAX_POINTS = 6
  /** Au-dessus de ce ratio score/max, un sous-critère compte comme favorable ; en dessous de SEUIL_BAS, défavorable. */
  const SEUIL_HAUT = 0.6
  const SEUIL_BAS = 0.4

  /** Phrase d'ouverture du correcteur selon la mention. */
  const OUVERTURE: Record<GradeLevel, string> = {
    felicitations: 'Programme remarquable, qui mérite les félicitations du jury.',
    'tres-bien': 'Très beau programme, solide et cohérent.',
    bien: 'Bon programme, sérieux dans l’ensemble.',
    'assez-bien': 'Programme honnête, mais encore inégal.',
    passable: 'Programme juste passable : le minimum est atteint, sans plus.',
    insuffisant: 'Programme insuffisant : trop de lacunes pour valider le niveau attendu.',
    'tres-insuffisant': 'Programme très insuffisant : le sujet n’est quasiment pas traité.',
  }

  const OUVERTURE_CHIFFRES_SIMULES =
    'Programme très insuffisant : le résultat simulé est très loin du niveau attendu.'

  const CONSEIL: Record<GradeLevel, string> = {
    felicitations: 'Peu de marges de progression, à condition de tenir ces engagements dans la durée.',
    'tres-bien': 'Il manque peu de choses pour atteindre l’excellence.',
    bien: 'Quelques précisions supplémentaires permettraient de viser plus haut.',
    'assez-bien': 'Davantage de rigueur et de précision sont attendues pour progresser.',
    passable: 'Un travail de fond est nécessaire pour convaincre.',
    insuffisant: 'Il faut reprendre l’ensemble du raisonnement avant de prétendre à la moyenne.',
    'tres-insuffisant': 'Il faut tout reprendre depuis le début.',
  }

  function list(items: readonly string[]): string {
    if (items.length <= 1) return items[0] ?? ''
    return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`
  }

  function lowercase(texte: string): string {
    return texte.charAt(0).toLowerCase() + texte.slice(1)
  }

  /**
   * Extrait les éléments qui ont fait monter ou descendre la note d'un domaine, selon le mode actif :
   * - « fond » : mesures à impact documenté (positif / négatif) et sous-critères macro, inaction pénalisée ;
   * - « forme » : précision, chiffrage et faisabilité (F1/F2/F3) et axes non documentés.
   */
  function extractPoints(
    ev: CategoryEvaluation,
    mode: EvaluationMode,
  ): { positives: ReportCardPoint[]; negative: ReportCardPoint[] } {
    type Entree = { p: ReportCardPoint; weight: number; isMeasured?: boolean; alwaysShown?: boolean }
    const positifs: Entree[] = []
    const negatifs: Entree[] = []

    if (mode === 'fond') {
      for (const dim of ev.substanceEvaluation.dimensions) {
        for (const imp of dim.appliedImpacts) {
          if (imp.weightedContribution === 0) continue
          const point = {
            title: imp.label ?? imp.measureTitle,
            detail: `${imp.justification}${
              imp.weightedContribution < 0 && imp.mitigatedBy ? ` Atténué par : ${imp.mitigatedBy}.` : ''
            } (${dim.label})`,
          }
          const cible = imp.weightedContribution > 0 ? positifs : negatifs
          cible.push({
            p: point,
            weight: Math.abs(imp.weightedContribution),
            isMeasured: true,
          })
        }
        // Dimension mixte (ni entièrement simulée, ni entièrement fondée sur les mesures) : la ligne simulée
        // figure toujours au bulletin, à côté des mesures, du côté où la place sa note.
        const mixte = !dim.isMacro && dim.macroDetail !== undefined
        for (const m of dim.macroDetail ?? []) {
          if (mixte) {
            const cible = m.score >= m.max / 2 ? positifs : negatifs
            cible.push({
              p: {
                title: m.label,
                detail: `${formatNumber(m.score, 1)}/${m.max} points. ${m.detail} (${dim.label})`,
              },
              weight: Math.max(m.score, m.max - m.score),
              alwaysShown: true,
            })
            continue
          }
          const ratio = m.max > 0 ? m.score / m.max : 0.5
          if (ratio >= SEUIL_HAUT)
            positifs.push({ p: { title: m.label }, weight: ratio * m.max })
          else if (ratio <= SEUIL_BAS)
            negatifs.push({ p: { title: m.label }, weight: (1 - ratio) * m.max })
        }
        if (dim.inactionPenaltyApplied) {
          negatifs.push({
            p: {
              title: `Statu quo assumé sur « ${dim.label} »`,
              detail: 'Une pénalité d’inaction (−10 %) s’applique face à un problème structurel non traité par choix programmatique.',
            },
            weight: 0.5,
          })
        }
      }
    } else {
      for (const pilier of ev.formalEvaluation.pillars) {
        const ratio = pilier.score / pilier.max
        const point = { title: pilier.title, detail: pilier.description }
        if (ratio >= SEUIL_HAUT) positifs.push({ p: point, weight: ratio })
        else if (ratio <= SEUIL_BAS) negatifs.push({ p: point, weight: 1 - ratio })
      }
      const nbAxes = PROGRAM_CATEGORIES_BY_ID[ev.categoryId].axes.length
      const manquants = nbAxes - ev.ratios.documentedAxes
      if (manquants > 0) {
        negatifs.push({
          p: {
            title: `${manquants} axe${manquants > 1 ? 's' : ''} sur ${nbAxes} non documenté${manquants > 1 ? 's' : ''}`,
            detail: 'Aucune proposition retrouvée dans les sources publiques.',
          },
          weight: manquants / nbAxes,
        })
      }
    }

    const trier = (l: Entree[]) => {
      const tries = [...l].sort((a, b) => b.weight - a.weight)
      // Préserver les mesures concrètes dans le bulletin : au plus quatre places leur sont réservées,
      // le solde allant aux signaux macro/inaction. Les nouveaux détails distributionnels ne doivent
      // pas évincer silencieusement une mesure comme l'exit tax.
      const mesures = tries.filter((x) => x.isMeasured).slice(0, 4)
      const autres = tries
        .filter((x) => !x.isMeasured)
        .sort((a, b) => Number(b.alwaysShown ?? false) - Number(a.alwaysShown ?? false))
        .slice(0, MAX_POINTS - mesures.length)
      return [...mesures, ...autres]
        .sort((a, b) => b.weight - a.weight)
        .slice(0, MAX_POINTS)
        .map((x) => x.p)
    }
    return { positives: trier(positifs), negative: trier(negatifs) }
  }

  /**
   * Vrai si la note vient des chiffres simulés : hors dimensions calculées sur la trajectoire (en tout
   * ou partie), les mesures évaluées ne sont pas elles-mêmes « très insuffisantes ».
   */
  function isLoweredBySimulatedNumbers(dimensions: readonly SubstanceDimensionSubScore[]): boolean {
    const mesures = dimensions.filter((d) => d.macroDetail === undefined)
    if (mesures.length === dimensions.length) return false
    const max = mesures.reduce((a, d) => a + d.max, 0)
    if (max === 0) return true
    const note = (mesures.reduce((a, d) => a + d.score, 0) / max) * 100
    return degreeGradeLabel(note).level !== 'tres-insuffisant'
  }

  function domainOpening(mention: DegreeGrade, simulee: boolean): string {
    return mention.level === 'tres-insuffisant' && simulee
      ? OUVERTURE_CHIFFRES_SIMULES
      : OUVERTURE[mention.level]
  }

  function domainAssessment(
    ouverture: string,
    mention: DegreeGrade,
    positifs: readonly ReportCardPoint[],
    negatifs: readonly ReportCardPoint[],
  ): string {
    const parties = [ouverture]
    if (positifs.length > 0) {
      parties.push(`Point fort : ${lowercase(positifs[0].title).replace(/\.$/, '')}.`)
    }
    if (negatifs.length > 0) {
      parties.push(`À corriger : ${lowercase(negatifs[0].title).replace(/\.$/, '')}.`)
    }
    parties.push(CONSEIL[mention.level])
    return parties.join(' ')
  }

  function overallAssessment(
    nom: string,
    rang: number,
    mention: DegreeGrade,
    meilleurs: readonly DomainReportCard[],
    faibles: readonly DomainReportCard[],
  ): string {
    const parties = [`${OUVERTURE[mention.level]} ${nom} termine ${rang === 1 ? '1er' : `${rang}e`} sur ${CANDIDATES.length}.`]
    if (meilleurs.length > 0) {
      parties.push(`Les meilleurs résultats se trouvent en ${list(meilleurs.map((d) => d.label))}.`)
    }
    if (faibles.length > 0) {
      parties.push(`Les points faibles se concentrent sur ${list(faibles.map((d) => d.label))}.`)
    }
    parties.push(CONSEIL[mention.level])
    return parties.join(' ')
  }

  /** Construit le bulletin de notes complet (note globale + domaines) d'un candidat. */
  function buildReportCard(
    comparaison: FullComparison,
    candidatId: CandidateId,
    mode: EvaluationMode = 'fond',
  ): CandidateReportCard {
    const classement = computeGlobalDomainRanking(comparaison, mode)
    const ligne = classement.rows.find((l) => l.id === candidatId)
    if (!ligne) throw new Error(`Candidat inconnu : ${candidatId}`)

    const domaines: DomainReportCard[] = PROGRAM_CATEGORIES.map((cat) => {
      const ev = ligne.byCategory[cat.id]
      const noteSur100 =
        mode === 'fond' ? ev.substanceEvaluation.exactSum : ev.formalEvaluation.exactSum
      const mention = degreeGradeLabel(noteSur100)
      const { positives: positifs, negative: negatifs } = extractPoints(ev, mode)
      const simulee = mode === 'fond' && isLoweredBySimulatedNumbers(ev.substanceEvaluation.dimensions)
      return {
        id: cat.id,
        label: cat.label,
        scoreOutOf100: noteSur100,
        scoreOutOf20: noteSur100 / 5,
        notice: mention,
        positives: positifs,
        negative: negatifs,
        reportCard: domainAssessment(domainOpening(mention, simulee), mention, positifs, negatifs),
      }
    })

    const mention = degreeGradeLabel(ligne.exactScore)
    const parNote = [...domaines].sort((a, b) => b.scoreOutOf100 - a.scoreOutOf100)
    const meilleurs = parNote.slice(0, 2).filter((d) => d.scoreOutOf100 >= 50)
    const faibles = parNote
      .slice(-2)
      .reverse()
      .filter((d) => d.scoreOutOf100 < 50 && !meilleurs.includes(d))

    return {
      candidateId: candidatId,
      name: ligne.name,
      party: ligne.party,
      colorVar: ligne.colorVar,
      mode,
      rank: ligne.rank,
      scoreOutOf100: ligne.exactScore,
      scoreOutOf20: ligne.exactScore / 5,
      notice: mention,
      reportCard: overallAssessment(ligne.name, ligne.rank, mention, meilleurs, faibles),
      domains: domaines,
    }
  }

  return {
    estBasseParChiffresSimules: isLoweredBySimulatedNumbers,
    buildReportCard: buildReportCard
  }
}
