/** Construction pure des bulletins d’appréciation et mentions par candidat. */
import type { FullComparison } from '../macroeconomics/comparator'
import type { ProgramsContext } from '../shared/dataContracts'
import { formatNumber } from '../shared/formatting'
import type { AmountDispute, CandidateId } from '../shared/types'
import { createDomainRankingModule } from './domainRanking'
import { degreeGradeLabel, type DegreeGrade, type GradeLevel } from './scoringGrade'
import type {
  ProgramCategoryId,
  CategoryEvaluation,
  EvaluationMode,
  SubstanceDimensionSubScore,
  ThematicMeasure,
} from './types'

export interface ReportCardPoint {
  title: string
  detail?: string
  /** Identifiant du sous-critère chiffré (ex. « eco-f-m1 »), qui porte une formulation rédigée dans le bulletin. */
  criterionId?: string
}

export interface DomainReportCard {
  id: ProgramCategoryId
  label: string
  scoreOutOf100: number
  scoreOutOf20: number
  notice: DegreeGrade
  positives: readonly ReportCardPoint[]
  negative: readonly ReportCardPoint[]
  /** Points saillants du domaine, repris dans l’appréciation générale sous forme de simple rappel. */
  highlights: readonly ReportCardPoint[]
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

// --- Barèmes de l’épreuve : formulations graduées selon la mention --------------------------------------

/** Appréciation d’ouverture d’un domaine, selon la note obtenue. */
const OUVERTURE: Record<GradeLevel, string> = {
  felicitations: 'Chapitre remarquable, salué par le jury : il mérite les félicitations.',
  'tres-bien':
    'Chapitre solide et bien maîtrisé : le candidat démontre une bonne compréhension du sujet et propose des réponses précises et cohérentes.',
  bien: 'Chapitre sérieux dans l’ensemble : le candidat a bien compris les problématiques posées et ses propositions sont globalement étayées.',
  'assez-bien':
    'Chapitre honnête : l’essentiel est traité correctement, mais l’ensemble reste inégal d’un point à l’autre.',
  passable:
    'Chapitre tout juste passable : le niveau minimum est atteint, sans plus ; les grandes questions sont abordées, mais des lacunes notables subsistent.',
  insuffisant:
    'Chapitre insuffisant : trop d’aspects du sujet demeurent lacunaires pour valider le niveau attendu.',
  'tres-insuffisant':
    'Chapitre très insuffisant : les problématiques du sujet n’y sont quasiment pas traitées.',
}

const OUVERTURE_CHIFFRES_SIMULES =
  'Chapitre très insuffisant : la trajectoire simulée à partir des mesures proposées conduit à des résultats très éloignés du niveau attendu.'

/** Consigne de fin de chapitre, lorsque le domaine est bien noté. */
const ATTENDUS_FORT: Record<GradeLevel, string> = {
  felicitations: 'Peu de choses à ajouter, sous réserve que ces engagements soient tenus dans la durée.',
  'tres-bien': 'Il manque peu de choses à ce chapitre pour atteindre l’excellence.',
  bien: 'Quelques précisions supplémentaires lui permettraient de viser plus haut.',
  'assez-bien':
    'Une rigueur et une précision accrues permettraient à ce chapitre de progresser nettement.',
  passable: 'Un travail d’approfondissement serait nécessaire pour convaincre pleinement.',
  insuffisant: 'Le raisonnement doit être repris sur ce point avant de prétendre à la moyenne.',
  'tres-insuffisant': 'Ce chapitre doit être entièrement repris.',
}

/** Consigne de fin de chapitre, lorsque le domaine est mal noté. */
const ATTENDUS_FAIBLE: Record<GradeLevel, string> = {
  felicitations: 'La vigilance reste de mise sur les quelques réserves formulées ci-dessous.',
  'tres-bien': 'Quelques réserves ponctuelles méritent toutefois d’être levées.',
  bien: 'Des réserves restent à lever sur les aspects signalés ci-dessous.',
  'assez-bien': 'Les faiblesses relevées demanderaient à être corrigées sans attendre.',
  passable: 'Ce chapitre appelle des corrections importantes.',
  insuffisant: 'Ce chapitre demande une reprise en profondeur.',
  'tres-insuffisant': 'Ce chapitre est à reprendre depuis le début.',
}

/**
 * Conclusion de l’appréciation générale : le marqueur `%c` est remplacé par « le candidat » ou
 * « la candidate » selon le registre, afin que l’accord reste juste pour tous les candidats.
 */
const ATTENDUS_GENERAL: Record<GradeLevel, string> = {
  felicitations:
    'Le jury adresse ses félicitations à %c ; il lui appartiendra désormais de tenir ces engagements dans la durée.',
  'tres-bien':
    'Le jury encourage vivement %c à poursuivre dans cette voie et espère voir ces quelques réserves levées d’ici la fin de la campagne.',
  bien: 'Le jury espère voir cette copie gagner en précision et en rigueur pour viser l’excellence.',
  'assez-bien':
    '%C devra fournir un effort supplémentaire de rigueur et de précision pour combler les lacunes relevées.',
  passable:
    'Le jury invite %c à un travail de fond afin de rendre son programme plus abouti et mieux chiffré.',
  insuffisant: 'L’ensemble du raisonnement doit être repris avant de prétendre à la moyenne.',
  'tres-insuffisant': 'La copie doit être reprise intégralement, chapitre après chapitre.',
}

/** Verdict global, formulé une seule fois par mention (l’ouverture d’un domaine ne se répète pas mot pour mot). */
const VERDICT_GLOBAL: Record<GradeLevel, string> = {
  felicitations: 'remarquable, qui mérite les félicitations du jury.',
  'tres-bien': 'très solide : précise, cohérente et régulièrement étayée.',
  bien: 'bonne : sérieuse dans l’ensemble, quoique inégale selon les domaines.',
  'assez-bien': 'honnête, mais encore inégale d’un domaine à l’autre.',
  passable: 'juste passable : le minimum est atteint, sans plus.',
  insuffisant: 'insuffisante : trop de domaines demeurent lacunaires.',
  'tres-insuffisant': 'très insuffisante : le sujet n’y est quasiment pas traité.',
}

/**
 * Formulation rédigée des sous-critères chiffrés de la trajectoire simulée. Le bulletin ne cite jamais
 * le libellé du graphique (« Croissance réelle moy. 2027–2035 ») : il nomme l’objet économique en clair.
 * Clé : identifiant du sous-critère (`CriterionSubScore.id`), valeur : groupe nominal précédé de l’article
 * qui convient à la phrase (« la croissance sur la période 2027–2035 »).
 */
const CRITERES_MACRO: Readonly<Record<string, string>> = {
  'eco-f-m1': 'la croissance 2027–2035',
  'eco-f-m2': 'la capacité de production (PIB potentiel) en 2035',
  'eco-f-m3': 'le chômage 2027–2035',
  'eco-f-m4': 'le déficit public 2027–2035',
  'eco-f-m5': 'la dette publique en 2035',
  'eco-f-m6': 'les inégalités de niveau de vie (indice de Gini)',
  'eco-f-m7': 'le taux de pauvreté relative',
  'eco-f-pa': 'le pouvoir d’achat médian à l’horizon 2035',
  'fin-f-m1': 'le déficit public 2027–2035',
  'fin-f-m2': 'la dette publique en 2035',
  'emp-f-m1': 'le chômage 2027–2035',
  'emp-f-m2': 'la baisse du chômage entre 2026 et 2035',
  'ret-f-m1': 'la soutenabilité budgétaire du régime de retraite',
  'ret-f-m2': 'l’équilibre financier des régimes de retraite 2030–2040',
}

// --- Avertissements réglementaires -----------------------------------------------------------------------

/**
 * Verrous juridiques, nommés sans rejeter la réglementation en vigueur : celle-ci n’est pas figée et
 * peut évoluer, mais ces conditions doivent être réunies explicitement pour que la mesure s’applique.
 */
const LIBELLES_VECTEUR: Record<string, string> = {
  'revision-constitution': 'une révision de la Constitution',
  'accord-ue-ou-traite': 'un accord européen ou une révision des traités',
  'accord-social-ou-lo': 'une négociation avec les partenaires sociaux ou une loi organique',
}

// --- Helpers de composition -------------------------------------------------------------------------------

/** Énumération avec « et » final, sans virgule de trop. */
function list(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`
}

function lowercase(texte: string): string {
  return texte.charAt(0).toLowerCase() + texte.slice(1)
}

/**
 * Civilité de chaque candidat. Table explicite plutôt que déduite du prénom : une heuristique sur
 * la première lettre se tromperait (« Marine » → « M. »). Typée par `CandidateId`, elle devient
 * obligatoire dès qu’un candidat est ajouté au catalogue.
 */
const CIVILITE: Readonly<Record<CandidateId, 'M.' | 'Mme'>> = {
  glucksmann: 'M.',
  lepen: 'Mme',
  lisnard: 'M.',
  melenchon: 'M.',
  philippe: 'M.',
  polony: 'Mme',
  retailleau: 'M.',
}

/** Registre du correcteur pour un candidat : civilité, reprise pronominale et nom commun accordé. */
interface Voix {
  /** « M. Jean-Luc Mélenchon » : toujours le nom complet, jamais le prénom seul. */
  readonly candidat: string
  /** Pronom sujet de reprise : « il » ou « elle ». */
  readonly il: string
  /** Nom commun accordé : « le candidat » ou « la candidate ». */
  readonly nom: string
}

/** Registre du correcteur pour un candidat donné, accords compris. */
function voixDe(candidatId: CandidateId, nomComplet: string): Voix {
  const civilite = CIVILITE[candidatId]
  if (civilite === 'Mme') {
    return { candidat: `Mme ${nomComplet}`, il: 'elle', nom: 'la candidate' }
  }
  return { candidat: `M. ${nomComplet}`, il: 'il', nom: 'le candidat' }
}

/** Remplit les marqueurs `%c` / `%C` d’une formule par le nom commun accordé. */
function accorder(modele: string, voix: Voix): string {
  return modele
    .replace(/%c/g, voix.nom)
    .replace(/%C/g, voix.nom.charAt(0).toUpperCase() + voix.nom.slice(1))
}

/** Retire le nom entre parenthèses d’un titre de mesure pour le réutiliser tel quel. */
function nettoyageTitre(titre: string): string {
  return titre.replace(/\s*\([^)]*\)\s*$/, '').trim()
}

/**
 * Cite un titre entre guillemets sans jamais les doubler : un titre déjà guillemeté dans les données
 * (« 100 % Sécu ») est repris tel quel. Réservé aux noms de chiffrages rappelés dans la note globale.
 */
function citer(titre: string): string {
  const propre = nettoyageTitre(titre)
  return /^[«“"]/.test(propre) ? propre : `« ${propre} »`
}

/**
 * Cite un titre sans jamais le poser comme sujet entre guillemets : la proposition est désignée par
 * « la proposition sur … » (titre déjà déterminé : « sur l’ISF climatique, fin de la flat tax ») ou
 * « la proposition de … » (titre en verbe à l’infinitif ou en groupe nominal nu : « de relancer le
 * nucléaire », « d’instaurer des peines plancher »).
 */
function propositionEnPhrase(titre: string): string {
  const brute = nettoyageTitre(titre).replace(/\s+/g, ' ')
  const commenceParDeterminant =
    /^(?:l['’]|le |la |les |un |une |des |du |de la |de l['’]|ce |cet |cette |ces |son |sa |ses |mon |ma |mes |notre |nos |votre |vos |leur |leurs |tout |toute |tous |toutes |plusieurs |aucun|aucune |chaque |quelques )/i
  const phrase = brute.charAt(0).toLowerCase() + brute.slice(1)
  if (commenceParDeterminant) return `la proposition sur ${phrase}`
  const elision = /^[aeiouyàâäéèêëîïôöùûüh]/i.test(phrase) ? 'd’' : 'de '
  return `la proposition ${elision}${phrase}`
}

/**
 * Libellés de domaine qui appellent un article défini pluriel dans une phrase
 * (« sur les finances publiques », « en affaires étrangères et diplomatie »).
 */
const LABELS_PLURIELS = new Set(['Finances publiques', 'Affaires étrangères et diplomatie'])

/** Libellé de domaine prêt à être inséré dans une phrase, article compris s’il en faut un. */
function labelDansPhrase(label: string): string {
  const base = lowercase(label)
  return LABELS_PLURIELS.has(label) ? `les ${base}` : base
}

/** Extrait l’incise chiffrée d’un détail (« … 50 Md€ … ») pour l’ajouter au rappel factuel. */
function inciseChiffree(detail: string | undefined): string | null {
  const m = detail?.match(/(\d[\d.,]*(?:\s?Md€|\s?M€)|\d[\d.,]*\s?%)/)
  return m ? m[1]!.replace(/\s+/g, ' ').trim() : null
}

/** Supprime les phrases rigoureusement identiques qui se suivent dans une explication. */
function sansRepetition(texte: string): string {
  const phrases = texte.replace(/\s+/g, ' ').trim().split(/(?<=\.)\s+/)
  const gardees: string[] = []
  for (const phrase of phrases) {
    if (gardees.length > 0 && gardees[gardees.length - 1] === phrase) continue
    gardees.push(phrase)
  }
  return gardees.join(' ')
}

/**
 * Condense un détail factuel en une clause courte, lisible au fil du paragraphe. La coupe se fait
 * toujours sur une frontière de mot ou de ponctuation : jamais au milieu d’un mot.
 */
function resumeClause(detail: string | undefined, max = 130): string | undefined {
  if (!detail) return undefined
  const segments = sansRepetition(detail).split(/(?<=\.)\s+/)
  let texte = segments.shift() ?? ''
  while (texte.length < Math.min(max - 20, 45) && segments.length > 0) texte += ` ${segments.shift()}`
  if (texte.length <= max) return texte.replace(/[.;,]\s*$/, '')

  const coupe = texte.slice(0, max)
  const finDePhrase = Math.max(coupe.lastIndexOf('. '), coupe.lastIndexOf('; '))
  if (finDePhrase > max * 0.6) return `${coupe.slice(0, finDePhrase).replace(/[,;:]\s*$/, '')}…`
  const finDeClause = coupe.lastIndexOf(',')
  if (finDeClause > max * 0.6) return `${coupe.slice(0, finDeClause)}…`
  // À défaut, on recule jusqu’au dernier espace pour ne pas tronquer un mot.
  const finDeMot = coupe.lastIndexOf(' ')
  return `${coupe.slice(0, finDeMot > 0 ? finDeMot : max).replace(/[,;:—]\s*$/, '')}…`
}

/** Termine une explication par un point, sans en ajouter un second ni doubler les points de suspension. */
function avecPoint(texte: string): string {
  const propre = texte.trim()
  if (propre.endsWith('…')) return propre
  return /[.!?]$/.test(propre) ? propre : `${propre}.`
}

export function createReportCardModule(ctx: ProgramsContext) {
  const {
    candidates: CANDIDATES,
    categories: PROGRAM_CATEGORIES,
    categoriesById: PROGRAM_CATEGORIES_BY_ID,
  } = ctx
  const { computeGlobalDomainRanking } = createDomainRankingModule(ctx)

  const MAX_POINTS = 6
  /** Au-dessus de ce ratio score/max, un sous-critère compte comme favorable ; en dessous de SEUIL_BAS, défavorable. */
  const SEUIL_HAUT = 0.6
  const SEUIL_BAS = 0.4

  /** Plafond des montants contestés rappelés dans l’appréciation générale (lisibilité du bulletin). */
  const MAX_AUDITS_GENERAUX = 3
  /** Nombre minimal de mesures partageant un même verrou pour qu’il soit rappelé dans l’appréciation générale. */
  const SEUIL_VERROU_GENERAL = 8

  // --- Extraction des points forts / faibles d’un domaine -------------------------------------------------

  /**
   * Extrait les éléments qui ont fait monter ou descendre la note d’un domaine, selon le mode actif :
   * - « fond » : mesures à impact documenté (positif / négatif), sous-critères macro, inaction pénalisée ;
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
          cible.push({ p: point, weight: Math.abs(imp.weightedContribution), isMeasured: true })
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
                criterionId: m.id,
              },
              weight: Math.max(m.score, m.max - m.score),
              alwaysShown: true,
            })
            continue
          }
          const ratio = m.max > 0 ? m.score / m.max : 0.5
          if (ratio >= SEUIL_HAUT)
            positifs.push({ p: { title: m.label, criterionId: m.id }, weight: ratio * m.max })
          else if (ratio <= SEUIL_BAS)
            negatifs.push({ p: { title: m.label, criterionId: m.id }, weight: (1 - ratio) * m.max })
        }
        if (dim.inactionPenaltyApplied) {
          negatifs.push({
            p: {
              title: `Statu quo assumé sur « ${dim.label} »`,
              detail:
                'Une pénalité d’inaction (−10 %) s’applique face à un problème structurel non traité par choix programmatique.',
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

  /** Vrai si la note vient des chiffres simulés : hors dimensions calculées sur la trajectoire (en tout ou partie), les mesures évaluées ne sont pas elles-mêmes « très insuffisantes ». */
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

  // --- Accès aux mesures documentées et aux audits --------------------------------------------------------

  function mesuresDuDomaine(
    categoryId: ProgramCategoryId,
    candidatId: CandidateId,
  ): readonly ThematicMeasure[] {
    return ctx.thematicPrograms[categoryId]?.measuresByCandidate[candidatId] ?? []
  }

  /** Audits de crédibilité des chiffrages du candidat, indexés par identifiant de mesure du modèle. */
  function auditsDuCandidat(candidatId: CandidateId): ReadonlyMap<string, AmountDispute> {
    const index = new Map<string, AmountDispute>()
    const candidat = CANDIDATES.find((c) => c.id === candidatId)
    for (const mesure of candidat?.measures ?? []) {
      if (mesure.dispute) index.set(mesure.id, mesure.dispute)
    }
    return index
  }

  // --- Avertissements du domaine : réglementation, capacités, audits ---------------------------------------

  /**
   * Relève les freins réglementaires et de mise en oeuvre d’un domaine. La réglementation existante n’est
   * pas rejetée — elle n’est pas figée et peut évoluer — mais les verrous (Constitution, traités européens,
   * négociation sociale) et les difficultés matérielles sont signalés franchement.
   */
  function alerteReglementaire(ev: CategoryEvaluation): string | null {
    const mesures = mesuresDuDomaine(ev.categoryId, ev.candidateId)
    if (mesures.length === 0) return null
    const verrous = new Map<string, number>()
    let contrainteMajeure = 0
    let tensionCapacite = 0
    for (const m of mesures) {
      const libelle = LIBELLES_VECTEUR[m.legalVector]
      if (libelle) verrous.set(libelle, (verrous.get(libelle) ?? 0) + 1)
      if (m.executionCapacity === 'contrainte-majeure') contrainteMajeure += 1
      else if (m.executionCapacity === 'tensions-capacite') tensionCapacite += 1
    }
    const phrases: string[] = []
    if (verrous.size > 0) {
      const plusForts = [...verrous.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([libelle, n]) =>
          n > 1 ? `${n} mesures supposent ${libelle}` : `une mesure suppose ${libelle}`,
        )
      phrases.push(
        `Sur le plan réglementaire, ${list(plusForts)}. Le droit en vigueur n’est pas figé et peut évoluer, mais ces conditions devront être réunies explicitement avant toute mise en oeuvre crédible.`,
      )
    }
    if (contrainteMajeure >= 3 || tensionCapacite >= Math.ceil(mesures.length * 0.6)) {
      const motif =
        contrainteMajeure >= 3
          ? 'des capacités administratives et industrielles limitées'
          : 'des tensions de montée en charge (recrutements, formations, chaînes industrielles)'
      phrases.push(
        `Plusieurs mesures se heurteront par ailleurs à ${motif}, difficulté que le jury invite à ne pas sous-estimer.`,
      )
    }
    return phrases.length > 0 ? phrases.join(' ') : null
  }

  /** Audits de crédibilité attachés aux mesures chiffrées du domaine (montants contestés, hors fourchette). */
  function auditsDuDomaine(
    categoryId: ProgramCategoryId,
    candidatId: CandidateId,
  ): readonly { titre: string; explication: string; verdict: string }[] {
    const audits = auditsDuCandidat(candidatId)
    if (audits.size === 0) return []
    const vues: { titre: string; explication: string; verdict: string }[] = []
    for (const m of mesuresDuDomaine(categoryId, candidatId)) {
      for (const id of m.modelMeasures ?? []) {
        const audit = audits.get(id)
        if (!audit) continue
        vues.push({
          titre: nettoyageTitre(m.title),
          explication: audit.explanation,
          verdict: audit.verdict,
        })
      }
    }
    return vues.sort(
      (a, b) => Number(b.verdict === 'hors-fourchette') - Number(a.verdict === 'hors-fourchette'),
    )
  }

  // --- Appréciation d’un domaine ---------------------------------------------------------------------------

  /**
   * Désignation d’un point dans une phrase : objet économique en clair pour un critère chiffré,
   * proposition mise en phrase (« la proposition sur … ») sinon — jamais un intitulé cité comme sujet.
   */
  function designation(point: ReportCardPoint): { quoi: string; estMacro: boolean } {
    const macro = point.criterionId ? CRITERES_MACRO[point.criterionId] : undefined
    if (macro) return { quoi: macro, estMacro: true }
    return { quoi: propositionEnPhrase(point.title), estMacro: false }
  }

  function domainAssessment(args: {
    ouverture: string
    voix: Voix
    mention: DegreeGrade
    positifs: readonly ReportCardPoint[]
    negatifs: readonly ReportCardPoint[]
    reglementaire: string | null
    audits: readonly { titre: string; explication: string; verdict: string }[]
  }): string {
    const { ouverture, voix, mention, positifs, negatifs, reglementaire, audits } = args
    const phrases = [ouverture]
    const nomMajuscule = voix.nom.charAt(0).toUpperCase() + voix.nom.slice(1)

    if (positifs.length > 0) {
      const premier = positifs[0]!
      const { quoi, estMacro } = designation(premier)
      const clause = resumeClause(premier.detail)
      if (estMacro) {
        // Critère chiffré de la trajectoire simulée : on nomme l’objet économique, sans citer le graphique.
        const badge = inciseChiffree(premier.detail)
        phrases.push(
          `On retient très favorablement les résultats obtenus sur ${quoi}${badge ? ` (${badge})` : ''}.`,
        )
      } else {
        const badge = inciseChiffree(premier.detail)
        const rappel = badge ? `${quoi} (${badge})` : quoi
        phrases.push(
          clause
            ? `On retient très favorablement ${rappel} : ${avecPoint(clause)}`
            : `On retient très favorablement ${rappel}.`,
        )
      }
      if (positifs.length > 1) {
        const autre = positifs[1]!
        const design = designation(autre)
        phrases.push(
          design.estMacro
            ? `Les résultats sont également solides sur ${design.quoi}.`
            : `${nomMajuscule} traite également correctement ${design.quoi}.`,
        )
      }
    }

    if (negatifs.length > 0) {
      const premier = negatifs[0]!
      const { quoi, estMacro } = designation(premier)
      const clause = resumeClause(premier.detail)
      if (estMacro) {
        phrases.push(`En revanche, la copie souffre de lacunes notables sur ${quoi}.`)
      } else {
        phrases.push(
          clause
            ? `En revanche, la copie souffre d’un déficit notable sur ${quoi} : ${avecPoint(clause)}`
            : `En revanche, la copie souffre d’un déficit notable sur ${quoi}.`,
        )
      }
      if (negatifs.length > 1) {
        const autre = negatifs[1]!
        const design = designation(autre)
        phrases.push(
          design.estMacro
            ? `Le décalage est également marqué sur ${design.quoi}.`
            : `Le correcteur relève de surcroît ${design.quoi}, qui aurait dû être traité avec davantage de précision.`,
        )
      }
    }

    if (audits.length > 0) {
      const grave = audits.find((a) => a.verdict === 'hors-fourchette') ?? audits[0]!
      const amorce =
        grave.verdict === 'hors-fourchette'
          ? 'L’audit de crédibilité juge enfin ce montant hors de la fourchette plausible'
          : 'L’audit de crédibilité discute enfin ce montant'
      phrases.push(`${amorce} : ${citer(grave.titre)} — ${avecPoint(grave.explication)}`)
    }

    if (reglementaire) phrases.push(reglementaire)

    const fort =
      mention.level === 'felicitations' ||
      mention.level === 'tres-bien' ||
      mention.level === 'bien' ||
      mention.level === 'assez-bien'
    phrases.push(fort ? ATTENDUS_FORT[mention.level] : ATTENDUS_FAIBLE[mention.level])
    return phrases.join(' ')
  }

  // --- Appréciation générale -------------------------------------------------------------------------------

  /** Verrous juridiques dominants du programme, rappelés une seule fois dans la note globale. */
  function alerteReglementaireGenerale(candidatId: CandidateId): string | null {
    const verrous = new Map<string, number>()
    let total = 0
    for (const cat of PROGRAM_CATEGORIES) {
      for (const m of mesuresDuDomaine(cat.id, candidatId)) {
        const libelle = LIBELLES_VECTEUR[m.legalVector]
        if (!libelle) continue
        verrous.set(libelle, (verrous.get(libelle) ?? 0) + 1)
        total += 1
      }
    }
    if (total === 0) return null
    const [plusFreinant, nombre] = [...verrous.entries()].sort((a, b) => b[1] - a[1])[0]!
    if (nombre < SEUIL_VERROU_GENERAL) return null
    return `Le jury attire l’attention sur un point de méthode : ${nombre} des mesures recensées supposent ${plusFreinant}. Ce cadre juridique n’est pas figé et peut évoluer, mais son évolution conditionne une part importante du programme : elle devra être conduite avec constance et ne peut être tenue pour acquise.`
  }

  /** Audits « hors fourchette » du candidat (chiffrages phares fragiles), plafonnés. */
  function auditsGravesGeneraux(candidatId: CandidateId): readonly { titre: string }[] {
    const audits = auditsDuCandidat(candidatId)
    if (audits.size === 0) return []
    const vues: { titre: string; grave: boolean }[] = []
    for (const cat of PROGRAM_CATEGORIES) {
      for (const m of mesuresDuDomaine(cat.id, candidatId)) {
        for (const id of m.modelMeasures ?? []) {
          const audit = audits.get(id)
          if (!audit) continue
          vues.push({ titre: nettoyageTitre(m.title), grave: audit.verdict === 'hors-fourchette' })
        }
      }
    }
    return vues.filter((v) => v.grave).slice(0, MAX_AUDITS_GENERAUX)
  }

  /**
   * Appréciation générale, composée de paragraphes séparés par une ligne vide : chaque changement de
   * contexte (verdict, points forts, points faibles, audit, méthode, attentes) forme son paragraphe.
   */
  function overallAssessment(args: {
    candidatId: CandidateId
    nom: string
    rang: number
    mention: DegreeGrade
    meilleurs: readonly DomainReportCard[]
    faibles: readonly DomainReportCard[]
    auditsGraves: readonly { titre: string }[]
    reglementaireGenerale: string | null
  }): string {
    const { candidatId, nom, rang, mention, meilleurs, faibles, auditsGraves, reglementaireGenerale } = args
    const voix = voixDe(candidatId, nom)
    const paragraphes = [
      `Après lecture attentive du programme sur l’ensemble des domaines, ${voix.candidat} termine ${
        rang === 1 ? '1er' : `${rang}e`
      } sur ${CANDIDATES.length}, avec une note globale ${VERDICT_GLOBAL[mention.level]}`,
    ]

    /**
     * Rappel d’un domaine et de son point saillant, sans répéter « notamment » à chaque élément de
     * l’énumération : « en écologie (« … ») et en logement (« … ») ».
     */
    const rappel = (d: DomainReportCard): string => {
      const point = d.highlights[0]
      if (!point) return labelDansPhrase(d.label)
      const macro = point.criterionId ? CRITERES_MACRO[point.criterionId] : undefined
      // Critère chiffré : on nomme l’objet économique en clair, jamais le libellé du graphique.
      return macro
        ? `${labelDansPhrase(d.label)} (${macro})`
        : `${labelDansPhrase(d.label)} (${citer(point.title)})`
    }

    if (meilleurs.length > 0) {
      paragraphes.push(
        `Les meilleures notes se trouvent en ${list(meilleurs.map(rappel))}, là où ${voix.il} maîtrise le mieux son sujet.`,
      )
    }
    if (faibles.length > 0) {
      paragraphes.push(
        `En revanche, la copie demeure nettement plus fragile sur ${list(
          faibles.map(rappel),
        )}, où le chiffrage et la complétude des réponses laissent à désirer.`,
      )
    }
    if (auditsGraves.length > 0) {
      const citations = auditsGraves.map((a) => citer(a.titre)).join(', ')
      paragraphes.push(
        `L’audit de crédibilité retient par ailleurs plusieurs chiffrages phares — ainsi ${citations} — comme sortant de la fourchette plausible : l’ambition affichée devra être confrontée aux moyens réellement disponibles.`,
      )
    }
    if (reglementaireGenerale) paragraphes.push(reglementaireGenerale)
    paragraphes.push(accorder(ATTENDUS_GENERAL[mention.level], voix))
    return paragraphes.join('\n\n')
  }

  /** Points saillants d’un domaine, repris en simple rappel dans l’appréciation générale. */
  function buildHighlights(
    positives: readonly ReportCardPoint[],
    negative: readonly ReportCardPoint[],
  ): ReportCardPoint[] {
    const res: ReportCardPoint[] = []
    if (positives.length > 0) res.push(positives[0]!)
    if (negative.length > 0) res.push(negative[0]!)
    return res
  }

  /** Construit le bulletin de notes complet (note globale + domaines) d’un candidat. */
  function buildReportCard(
    comparaison: FullComparison,
    candidatId: CandidateId,
    mode: EvaluationMode = 'fond',
  ): CandidateReportCard {
    const classement = computeGlobalDomainRanking(comparaison, mode)
    const ligne = classement.rows.find((l) => l.id === candidatId)
    if (!ligne) throw new Error(`Candidat inconnu : ${candidatId}`)

    const candidat = CANDIDATES.find((c) => c.id === candidatId)
    if (!candidat) throw new Error(`Candidat inconnu : ${candidatId}`)

    const domaines: DomainReportCard[] = PROGRAM_CATEGORIES.map((cat) => {
      const ev = ligne.byCategory[cat.id]
      const noteSur100 =
        mode === 'fond' ? ev.substanceEvaluation.exactSum : ev.formalEvaluation.exactSum
      const mention = degreeGradeLabel(noteSur100)
      const { positives, negative } = extractPoints(ev, mode)
      const simulee = mode === 'fond' && isLoweredBySimulatedNumbers(ev.substanceEvaluation.dimensions)
      return {
        id: cat.id,
        label: cat.label,
        scoreOutOf100: noteSur100,
        scoreOutOf20: noteSur100 / 5,
        notice: mention,
        positives: positives,
        negative: negative,
        highlights: buildHighlights(positives, negative),
        reportCard: domainAssessment({
          ouverture: domainOpening(mention, simulee),
          voix: voixDe(candidatId, candidat.name),
          mention,
          positifs: positives,
          negatifs: negative,
          reglementaire: alerteReglementaire(ev),
          audits: auditsDuDomaine(cat.id, candidatId),
        }),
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
      reportCard: overallAssessment({
        candidatId: candidatId,
        nom: ligne.name,
        rang: ligne.rank,
        mention,
        meilleurs,
        faibles,
        auditsGraves: auditsGravesGeneraux(candidatId),
        reglementaireGenerale: alerteReglementaireGenerale(candidatId),
      }),
      domains: domaines,
    }
  }

  return {
    estBasseParChiffresSimules: isLoweredBySimulatedNumbers,
    buildReportCard: buildReportCard,
  }
}
