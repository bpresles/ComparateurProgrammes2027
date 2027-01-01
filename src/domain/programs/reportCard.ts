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

// --- Registre éditorial : voix, accords et formulations de domaines ---------------------------------------

/**
 * Civilité de chaque candidat. Table explicite plutôt que déduite du prénom : typée par
 * `CandidateId`, elle impose un choix explicite dès qu’un candidat rejoint le catalogue.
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

/** Registre du correcteur pour un candidat : civilité, reprise pronominale, nom commun et ordinal. */
interface Voix {
  /** « M. Jean-Luc Mélenchon » : toujours le nom complet. */
  readonly candidat: string
  /** Pronom sujet de reprise : « il » ou « elle ». */
  readonly il: string
  /** Nom commun accordé : « le candidat » ou « la candidate ». */
  readonly nom: string
  /** Premier rang accordé : « 1er » ou « 1re ». */
  readonly premier: string
}

function voixDe(candidatId: CandidateId, nomComplet: string): Voix {
  if (CIVILITE[candidatId] === 'Mme') {
    return { candidat: `Mme ${nomComplet}`, il: 'elle', nom: 'la candidate', premier: '1re' }
  }
  return { candidat: `M. ${nomComplet}`, il: 'il', nom: 'le candidat', premier: '1er' }
}

/** Remplit `%c` (nom commun), `%C` (majuscule) et `%p` (pronom sujet) selon la voix du candidat. */
function accorder(modele: string, voix: Voix): string {
  return modele
    .replace(/%c/g, voix.nom)
    .replace(/%C/g, voix.nom.charAt(0).toUpperCase() + voix.nom.slice(1))
    .replace(/%p/g, voix.il)
}

/** Formulation grammaticalement juste de chaque domaine dans une phrase. */
const PHRASING_DOMAINE: Readonly<Record<ProgramCategoryId, string>> = {
  economie: 'l’économie',
  emploi: 'l’emploi',
  ecologie: 'l’écologie',
  education: 'l’éducation',
  sante: 'la santé',
  retraite: 'les retraites',
  democratie: 'la démocratie',
  finances_publiques: 'les finances publiques',
  culture: 'la culture',
  defense: 'la défense',
  securite: 'la sécurité',
  justice: 'la justice',
  immigration: 'l’immigration',
  famille: 'la famille',
  societe: 'la société',
  logement: 'le logement',
  territoires: 'les territoires',
  affaires_etrangeres: 'les affaires étrangères et la diplomatie',
}

// --- Barèmes de l’épreuve : formulations graduées et variées selon la mention -----------------------------

const OUVERTURE_CHIFFRES_SIMULES =
  'Chapitre très insuffisant : la trajectoire simulée à partir des mesures proposées conduit à des résultats très éloignés du niveau attendu.'

const OUVERTURE_FOND: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: [
    'Chapitre remarquable, salué par le jury : %c maîtrise son sujet et mérite les félicitations.',
    'Très grande maîtrise dans ce chapitre : les choix retenus sont solides, cohérents et solidement étayés.',
    'Chapitre d’une qualité rare : les effets documentés vont largement dans le sens attendu.',
  ],
  'tres-bien': [
    'Chapitre solide et bien maîtrisé : %c propose des réponses précises et globalement très cohérentes.',
    'Très bon chapitre sur le fond : les orientations retenues reposent sur des effets bien documentés.',
    'Chapitre de très bonne tenue : la plupart des leviers mobilisés produisent des effets convaincants.',
  ],
  bien: [
    'Chapitre sérieux dans l’ensemble : les propositions retenues sont globalement étayées et cohérentes.',
    'Bon niveau d’ensemble : les effets attendus sont majoritairement favorables, malgré quelques réserves ponctuelles.',
    'Chapitre convaincant sur l’essentiel : la direction proposée s’appuie sur des constats empiriques solides.',
  ],
  'assez-bien': [
    'Chapitre honnête : l’essentiel tient debout, mais les effets documentés restent contrastés d’un point à l’autre.',
    'Ensemble convenable, quoique inégal : des pistes intéressantes côtoient des choix plus discutables.',
    'Chapitre d’un niveau satisfaisant dans l’ensemble : la copie comporte de vrais atouts, tempérés par plusieurs réserves.',
  ],
  passable: [
    'Chapitre juste passable : les effets favorables et les réserves s’équilibrent à peine.',
    'Résultat tout juste à la moyenne : quelques mesures pertinentes ne suffisent pas à dégager une dynamique nette.',
    'Chapitre encore fragile : le minimum est atteint, sans que les choix retenus emportent pleinement la conviction.',
  ],
  insuffisant: [
    'Chapitre insuffisant : les effets défavorables ou les risques documentés l’emportent nettement.',
    'Niveau insuffisant sur le fond : trop de choix retenus produisent des effets contestés ou contre-productifs.',
    'Chapitre en retrait : l’évaluation fait apparaître des fragilités marquées qui empêchent d’atteindre la moyenne.',
  ],
  'tres-insuffisant': [
    'Chapitre très insuffisant : les effets attendus sont très éloignés du niveau requis.',
    'Résultat très insuffisant : la copie accumule des réserves lourdes sans contrepoids suffisant.',
    'Chapitre très en deçà des attentes : l’évaluation ne permet pas de valider les choix présentés.',
  ],
}

const OUVERTURE_FOND_SANS_NEGATIF: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: OUVERTURE_FOND.felicitations,
  'tres-bien': OUVERTURE_FOND['tres-bien'],
  bien: [
    'Chapitre sérieux dans l’ensemble : les propositions retenues sont globalement étayées et cohérentes.',
    'Chapitre convaincant sur l’essentiel : la direction proposée s’appuie sur des constats empiriques solides.',
  ],
  'assez-bien': [
    'Chapitre convenable sur le fond : les éléments documentés s’inscrivent dans une direction favorable, avec une portée encore mesurée.',
    'Ensemble satisfaisant : les propositions retenues apportent des éléments positifs sans effet défavorable établi.',
  ],
  passable: [
    'Chapitre tout juste à la moyenne sur le fond : les mesures documentées apportent des éléments positifs, mais d’ampleur limitée.',
    'Niveau modeste mais cohérent sur le fond : aucune mesure défavorable n’est relevée, la portée reste toutefois mesurée.',
  ],
  insuffisant: [
    'Chapitre encore insuffisant sur le fond : l’ampleur des mesures documentées reste trop limitée pour atteindre la moyenne.',
  ],
  'tres-insuffisant': [
    'Chapitre très insuffisant sur le fond : les éléments favorables relevés restent trop limités au regard des attentes.',
  ],
}

const OUVERTURE_FOND_SANS_POSITIF: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: [
    'Chapitre bien orienté dans l’ensemble, sans mesure saillante isolée.',
  ],
  'tres-bien': [
    'Chapitre bien orienté dans l’ensemble, malgré l’absence d’effet positif marqué isolé.',
  ],
  bien: [
    'Chapitre correct dans l’ensemble, même si les éléments saillants restent surtout négatifs.',
  ],
  'assez-bien': [
    'Chapitre contrasté sur le fond : aucune mesure favorable marquante ne compense les limites relevées.',
  ],
  passable: [
    'Chapitre fragile sur le fond : aucune mesure favorable marquante ne vient contrebalancer les réserves relevées.',
  ],
  insuffisant: OUVERTURE_FOND.insuffisant,
  'tres-insuffisant': OUVERTURE_FOND['tres-insuffisant'],
}

const CONCLUSION_FOND: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: [
    'Peu de marges d’amélioration, sous réserve de tenir ces engagements dans la durée.',
    'Une copie de référence, à condition d’en assurer la constance dans l’exécution.',
  ],
  'tres-bien': [
    'Il manque peu de choses à ce chapitre pour atteindre l’excellence.',
    'La direction est convaincante ; lever ces quelques réserves consoliderait encore le bilan.',
  ],
  bien: [
    'Des ajustements ciblés permettraient de viser plus haut.',
    'Quelques arbitrages supplémentaires renforceraient encore la solidité de ce chapitre.',
  ],
  'assez-bien': [
    'Corriger les points faibles relevés permettrait une progression sensible.',
    'Un rééquilibrage des mesures les plus fragiles est attendu pour convaincre pleinement.',
  ],
  passable: [
    'Un approfondissement sérieux s’impose pour consolider ce chapitre.',
    'Des choix plus nets et mieux étayés seraient nécessaires pour dépasser ce seuil.',
  ],
  insuffisant: [
    'Une révision substantielle de ces orientations paraît indispensable.',
    'Il convient de revoir en profondeur l’équilibre de ce chapitre avant de prétendre à la moyenne.',
  ],
  'tres-insuffisant': [
    'Ce chapitre appelle une refonte complète.',
    'L’ensemble des choix présentés dans ce domaine doit être repris à la base.',
  ],
}

const CONCLUSION_FOND_SANS_NEGATIF: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: CONCLUSION_FOND.felicitations,
  'tres-bien': [
    'Il manque peu de choses à ce chapitre pour atteindre l’excellence.',
    'La direction est convaincante ; des leviers complémentaires permettraient de viser encore plus haut.',
  ],
  bien: CONCLUSION_FOND.bien,
  'assez-bien': [
    'Des mesures complémentaires d’ampleur permettraient une progression sensible.',
    'Renforcer la portée des leviers engagés permettrait de viser plus haut.',
  ],
  passable: CONCLUSION_FOND.passable,
  insuffisant: [
    'Un renforcement substantiel des leviers proposés paraît nécessaire pour atteindre la moyenne.',
  ],
  'tres-insuffisant': [
    'Des propositions nouvelles et nettement plus ambitieuses sont nécessaires dans ce domaine.',
  ],
}

const CONCLUSION_FOND_SANS_POSITIF: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: CONCLUSION_FOND.felicitations,
  'tres-bien': CONCLUSION_FOND['tres-bien'],
  bien: CONCLUSION_FOND.bien,
  'assez-bien': [
    'L’introduction de leviers plus constructifs permettrait une progression sensible.',
    'Un rééquilibrage des mesures les plus fragiles est attendu pour convaincre pleinement.',
  ],
  passable: CONCLUSION_FOND.passable,
  insuffisant: CONCLUSION_FOND.insuffisant,
  'tres-insuffisant': CONCLUSION_FOND['tres-insuffisant'],
}

const OUVERTURE_FORME: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: [
    'Présentation exemplaire : les axes sont documentés, chiffrés de façon crédible et adossés à des leviers réalistes.',
    'Qualité formelle et crédibilité remarquables : la rigueur de rédaction et de chiffrage mérite les félicitations.',
  ],
  'tres-bien': [
    'Chapitre très bien documenté : le niveau de précision, de crédibilité et de faisabilité répond aux exigences.',
    'Solide qualité formelle et crédibilité : %c appuie son propos sur des mesures précises et largement chiffrées.',
  ],
  bien: [
    'Présentation sérieuse dans l’ensemble : la plupart des mesures sont précisées et chiffrées de façon exploitable.',
    'Bonne tenue formelle et budgétaire : la copie est structurée, même si certains chiffrages restent à affiner.',
  ],
  'assez-bien': [
    'Qualité formelle et crédibilité honnêtes, mais inégales entre couverture des sujets, rigueur du chiffrage et faisabilité.',
    'Présentation convenable dans les grandes lignes, avec encore des manques de précision ou de crédibilité budgétaire.',
  ],
  passable: [
    'Présentation tout juste passable : plusieurs axes restent trop vagues, insuffisamment chiffrés ou fragiles en faisabilité.',
    'Qualité formelle et crédibilité au minimum attendu : l’effort de documentation demeure inachevé.',
  ],
  insuffisant: [
    'Présentation insuffisante : les lacunes de documentation, les écarts d’audit ou les verrous juridiques nuisent à la crédibilité du chapitre.',
    'Qualité formelle et crédibilité insuffisantes : trop d’orientations restent dépourvues de calendrier, de chiffrage fiable ou de moyen d’action.',
  ],
  'tres-insuffisant': [
    'Présentation très insuffisante : ce chapitre n’est quasiment pas documenté ni chiffré de manière crédible.',
    'Qualité formelle et crédibilité très faibles : la quasi-totalité des attentes de précision, de chiffrage et de faisabilité fait défaut.',
  ],
}

const OUVERTURE_FORME_SANS_NEGATIF: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: OUVERTURE_FORME.felicitations,
  'tres-bien': OUVERTURE_FORME['tres-bien'],
  bien: [
    'Présentation sérieuse dans l’ensemble : les axes documentés sont précis, chiffrés et adossés à des leviers réalistes.',
    'Bonne tenue formelle et budgétaire : la copie est structurée et solidement étayée.',
  ],
  'assez-bien': [
    'Qualité formelle et crédibilité satisfaisantes sur les axes présentés.',
  ],
  passable: [
    'Qualité formelle et crédibilité conformes aux attentes sur les points présentés.',
  ],
  insuffisant: OUVERTURE_FORME.insuffisant,
  'tres-insuffisant': OUVERTURE_FORME['tres-insuffisant'],
}

const OUVERTURE_FORME_SANS_POSITIF: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: [
    'Présentation à préciser sur le plan de la complétude, du chiffrage et de la faisabilité.',
  ],
  'tres-bien': [
    'Présentation à compléter sur le plan formel et budgétaire.',
  ],
  bien: [
    'Présentation encore inégale sur le plan de la précision, du chiffrage et de la faisabilité.',
  ],
  'assez-bien': [
    'Qualité formelle et crédibilité encore insuffisantes sur la précision, le chiffrage et la faisabilité.',
  ],
  passable: OUVERTURE_FORME.passable,
  insuffisant: OUVERTURE_FORME.insuffisant,
  'tres-insuffisant': OUVERTURE_FORME['tres-insuffisant'],
}

const CONCLUSION_FORME: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: [
    'Rien d’essentiel ne manque sur le plan méthodologique.',
    'Le niveau d’exigence formelle et budgétaire est pleinement tenu.',
  ],
  'tres-bien': [
    'Quelques ajustements ciblés suffiraient à parfaire l’ensemble.',
    'L’architecture formelle et budgétaire est solide ; seuls des détails restent à préciser.',
  ],
  bien: [
    'Affiner les chiffrages contestés ou les points encore fragiles permettrait d’atteindre le niveau supérieur.',
    'La base documentaire est sérieuse ; elle gagnerait à être entièrement consolidée.',
  ],
  'assez-bien': [
    'Un effort ciblé sur le chiffrage crédible et la précision des modalités s’impose.',
    'Consolider les points encore fragiles renforcerait nettement la portée du chapitre.',
  ],
  passable: [
    'Les mesures annoncées doivent être chiffrées et détaillées plus rigoureusement.',
    'Un travail de mise en forme budgétaire et juridique reste nécessaire.',
  ],
  insuffisant: [
    'Le chapitre doit être documenté et chiffré beaucoup plus sérieusement.',
    'Sans calendrier ni chiffrage crédible, ces propositions demeurent difficilement évaluables.',
  ],
  'tres-insuffisant': [
    'Toute la documentation de ce chapitre reste à produire.',
    'La copie doit être entièrement reprise sur le plan de la précision, du chiffrage et de la faisabilité.',
  ],
}

const CONCLUSION_FORME_SANS_NEGATIF: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: CONCLUSION_FORME.felicitations,
  'tres-bien': [
    'L’architecture formelle et budgétaire est solide et pleinement cohérente.',
  ],
  bien: [
    'La base documentaire et budgétaire est sérieuse et cohérente.',
  ],
  'assez-bien': [
    'L’ensemble gagne en portée en poursuivant le même effort de documentation.',
  ],
  passable: [
    'Poursuivre l’effort de documentation permettrait d’élever le niveau d’ensemble.',
  ],
  insuffisant: CONCLUSION_FORME.insuffisant,
  'tres-insuffisant': CONCLUSION_FORME['tres-insuffisant'],
}

const CONCLUSION_FORME_SANS_POSITIF: Readonly<Record<GradeLevel, readonly string[]>> = {
  felicitations: CONCLUSION_FORME.felicitations,
  'tres-bien': CONCLUSION_FORME['tres-bien'],
  bien: [
    'Un effort de précision, de chiffrage et de faisabilité reste nécessaire pour convaincre.',
  ],
  'assez-bien': [
    'Un effort ciblé sur la documentation, le chiffrage crédible et la faisabilité s’impose.',
  ],
  passable: CONCLUSION_FORME.passable,
  insuffisant: CONCLUSION_FORME.insuffisant,
  'tres-insuffisant': CONCLUSION_FORME['tres-insuffisant'],
}

const VERDICT_GLOBAL_FOND: Readonly<Record<GradeLevel, string>> = {
  felicitations: 'remarquable sur le fond, qui mérite les félicitations du jury.',
  'tres-bien': 'très solide sur le fond : cohérente, étayée et convaincante.',
  bien: 'bonne sur le fond : sérieuse dans l’ensemble, malgré des résultats inégaux selon les domaines.',
  'assez-bien': 'honnête sur le fond, mais contrastée d’un domaine à l’autre.',
  passable: 'juste passable sur le fond : les atouts compensent à peine les fragilités relevées.',
  insuffisant:
    'insuffisante sur le fond : plusieurs fragilités macroéconomiques ou réserves documentées tirent la moyenne vers le bas.',
  'tres-insuffisant':
    'très insuffisante sur le fond : les effets documentés et simulés sont très éloignés du niveau attendu.',
}

const VERDICT_GLOBAL_FORME: Readonly<Record<GradeLevel, string>> = {
  felicitations:
    'remarquable en qualité formelle et crédibilité, alliant précision, rigueur du chiffrage et réalisme juridique.',
  'tres-bien':
    'très solide en qualité formelle et crédibilité : précise, chiffrée de façon crédible et réalisable.',
  bien: 'bonne en qualité formelle et crédibilité : sérieuse dans l’ensemble, quoique inégalement documentée ou chiffrée selon les thèmes.',
  'assez-bien':
    'honnête en qualité formelle et crédibilité, mais inégale entre couverture des axes, rigueur du chiffrage et faisabilité.',
  passable:
    'juste passable en qualité formelle et crédibilité : le niveau minimum de précision et de crédibilité est atteint, sans plus.',
  insuffisant:
    'insuffisante en qualité formelle et crédibilité : trop d’axes restent sommaires, non chiffrés, contestés par l’audit ou juridiquement fragiles.',
  'tres-insuffisant':
    'très insuffisante en qualité formelle et crédibilité : la documentation, la crédibilité du chiffrage et la faisabilité font largement défaut.',
}

const ATTENDUS_GENERAL_FOND: Readonly<Record<GradeLevel, string>> = {
  felicitations:
    'Le jury adresse ses félicitations à %c ; il lui appartiendra désormais de tenir ces engagements dans la durée.',
  'tres-bien':
    'Le jury encourage %c à maintenir ce niveau d’exigence et à lever les quelques réserves signalées d’ici l’échéance.',
  bien: 'Des arbitrages ciblés sur les chapitres les moins bien notés permettraient à %c de viser plus haut.',
  'assez-bien':
    '%C gagnerait à corriger les fragilités macroéconomiques ou sectorielles relevées pour consolider l’ensemble du projet.',
  passable:
    'Le jury invite %c à retravailler les chapitres pénalisés afin de dégager une trajectoire plus cohérente et mieux étayée.',
  insuffisant:
    'Des révisions substantielles sur les principaux points de fragilité s’imposent avant de prétendre à la moyenne.',
  'tres-insuffisant':
    'L’ensemble des orientations évaluées appelle une reprise de fond, chapitre après chapitre.',
}

const ATTENDUS_GENERAL_FORME: Readonly<Record<GradeLevel, string>> = {
  felicitations:
    'Le jury salue la rigueur formelle et la crédibilité budgétaire de %c ; cette discipline de présentation devrait rester un standard tout au long de la campagne.',
  'tres-bien':
    'Le jury encourage %c à compléter les quelques chiffrages encore manquants pour atteindre un niveau d’exigence exemplaire.',
  bien: 'Compléter et sécuriser le chiffrage des domaines encore partiellement documentés permettrait à %c de franchir un palier.',
  'assez-bien':
    '%C devra fournir un effort supplémentaire de précision, de crédibilité budgétaire et de sécurisation juridique pour combler les lacunes relevées.',
  passable:
    'Le jury invite %c à un travail d’approfondissement sur la qualité formelle et la crédibilité afin de rendre le programme plus précis, mieux chiffré et plus opérationnel.',
  insuffisant:
    'Un effort important de documentation, de fiabilisation du chiffrage budgétaire et de cadrage juridique est requis avant d’atteindre la moyenne.',
  'tres-insuffisant':
    'La copie doit être entièrement documentée et chiffrée de façon crédible pour devenir réellement évaluable.',
}

/** Rappel synthétique des sous-critères macroéconomiques dans l’appréciation générale. */
const CRITERES_MACRO_COURT: Readonly<Record<string, string>> = {
  'eco-f-m1': 'la croissance 2027–2035',
  'eco-f-m2': 'le PIB potentiel en 2035',
  'eco-f-m3': 'le chômage 2027–2035',
  'eco-f-m4': 'le déficit public 2027–2035',
  'eco-f-m5': 'la dette publique en 2035',
  'eco-f-m6': 'les inégalités (indice de Gini)',
  'eco-f-m7': 'la pauvreté relative',
  'eco-f-pa': 'le pouvoir d’achat médian en 2035',
  'fin-f-m1': 'le déficit public 2027–2035',
  'fin-f-m2': 'la dette publique en 2035',
  'emp-f-m1': 'le chômage 2027–2035',
  'emp-f-m2': 'l’évolution du chômage 2026–2035',
  'ret-f-m1': 'leur soutenabilité budgétaire',
  'ret-f-m2': 'leur équilibre financier à l’horizon 2030–2040',
}

// --- Avertissements juridiques ----------------------------------------------------------------------------

const LIBELLES_VECTEUR: Readonly<Record<string, string>> = {
  'revision-constitution': 'une révision de la Constitution',
  'accord-ue-ou-traite': 'un accord européen ou une révision des traités',
  'accord-social-ou-lo': 'une négociation avec les partenaires sociaux ou une loi organique',
}

// --- Helpers typographiques et syntaxiques ----------------------------------------------------------------

/** Énumération française avec « et » final, sans virgule surnuméraire. */
function list(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`
}

/** Normalise la typographie française sans altérer le sens ni les identifiants de plages (ex. 2019-2022). */
function normaliserTypographie(texte: string): string {
  return texte
    .replace(/'/g, '’')
    .replace(/\bOeuvre/g, 'Œuvre')
    .replace(/\boeuvre/g, 'œuvre')
    .replace(/(?<=[\s(])-(?=\d)/g, '−')
    .replace(/[\u00A0 ]+/g, ' ')
    .trim()
}

/** Termine une phrase par un point si nécessaire, sans doubler la ponctuation finale. */
function avecPoint(texte: string): string {
  const propre = texte.trim()
  if (!propre) return ''
  if (propre.endsWith('…')) return propre
  return /[.!?]$/.test(propre) ? propre : `${propre}.`
}

/**
 * Cite un titre de mesure entre guillemets français sans jamais doubler les guillemets ni
 * tronquer d’éventuelles parenthèses utiles (montants, horizons).
 */
function citerTitre(titre: string): string {
  const propre = normaliserTypographie(titre)
  // Si le titre entier forme déjà une unique citation « … », on la conserve telle quelle.
  const estUniqueCitation =
    propre.startsWith('«') && propre.endsWith('»') && propre.indexOf('»') === propre.length - 1
  if (estUniqueCitation) return propre

  const interne = propre
    .replace(/«\s*/g, '“')
    .replace(/\s*»/g, '”')
  // Wrap in `« ${interne} »`.
  return `« ${interne} »`
}

/** Cite un intitulé de dimension en remplaçant toute esperluette par « et ». */
function citerVolet(label: string): string {
  return citerTitre(label.replace(/\s+&\s+/g, ' et '))
}

const NOMS_PROPRES_INITIAUX = new Set([
  'Insee',
  'Inserm',
  'France',
  'Europe',
  'Espagne',
  'Allemagne',
  'Danemark',
  'Bordeaux',
  'Paris',
  'Strasbourg',
  'Cour',
  'État',
  'Sénat',
  'Parlement',
  'Constitution',
  'Sécurité',
  'Parcoursup',
  'MaPrimeRénov’',
  'Visale',
  'Airbnb',
  'Kleven',
  'Piketty',
  'Schmieder',
  'Bozio',
  'Fack',
  'Cagé',
  'Lijphart',
  'Keller',
  'Barr',
  'Cahuc',
  'Jarvis',
  'Douenne',
  'Pisani-Ferry',
  'Collinson',
  'Kholodilin',
  'Martin',
  'Dabla-Norris',
  'Haavelmo',
  'Pollak',
  'Or',
  'Juhász',
  'Benhamou',
  'Evin-Stefanini',
  'Autorité',
  'Outre-mer',
  'Union',
  'Européenne',
  'Convention',
  'République',
  'Conseil',
  'EnR',
  'Enr',
  'Pisa',
  'Paje',
  'Crois',
])

/**
 * Décapitalise l’initiale uniquement lorsqu’il ne s’agit ni d’un sigle ni d’un nom propre.
 * Si le mot commence par un article élidé (`L’`, `D’`), seul l’article est mis en minuscule.
 */
function peutDecapitaliser(texte: string): boolean {
  const propre = texte.trim()
  if (!propre) return false
  if (/^[«“"\d−+-]/.test(propre)) return false
  if (/^[LD]’/.test(propre)) return true
  const premierMot = propre.split(/[\s,;:()]/)[0] ?? ''
  if (!premierMot) return false
  if (NOMS_PROPRES_INITIAUX.has(premierMot)) return false
  // Sigle : au moins 2 majuscules dans le premier mot (ex. SMIC, AAH, IR/CSG, PPE3, RE2020).
  const nbMajuscules = (premierMot.match(/[A-ZÀ-ÖØ-Þ]/g) ?? []).length
  if (nbMajuscules >= 2) return false
  return true
}

function decapitaliserSurement(texte: string): string {
  if (!peutDecapitaliser(texte)) return texte
  return texte.charAt(0).toLowerCase() + texte.slice(1)
}

/**
 * Découpe une explication en phrases sans jamais couper sur une abréviation (`et al.`, `M.`,
 * `Mme.`, `p.`, `cf.`, `art.`, `n°`) ni sur une décimale (`49.3`).
 */
function decouperPhrases(texte: string): string[] {
  const marqueur = '\u0000'
  const protege = texte
    .replace(/\b(et\s+al|cf|art|p|pp|M|Mme|MM|Dr|Pr|st|St)\./g, `$1${marqueur}`)
    .replace(/(\d)\.(\d)/g, `$1${marqueur}$2`)
  return protege
    .split(/(?<=[.!?])\s+/)
    .map((p) => p.replaceAll(marqueur, '.').trim())
    .filter(Boolean)
}

/** Supprime les phrases rigoureusement identiques qui se suivent dans une explication. */
function sansRepetitionSure(texte: string): string {
  const phrases = decouperPhrases(normaliserTypographie(texte))
  const gardees: string[] = []
  for (const phrase of phrases) {
    if (gardees.length > 0 && gardees[gardees.length - 1] === phrase) continue
    gardees.push(phrase)
  }
  return gardees.join(' ')
}

/** Verbes conjugués à la 3e personne employés sans sujet explicite en tête de justification. */
const VERBES_SANS_SUJET = new Set([
  'adosse',
  'agit',
  'ajoute',
  'allège',
  'améliore',
  'ancre',
  'apporte',
  'augmente',
  'cible',
  'comble',
  'comporte',
  'conforte',
  'corrige',
  'crée',
  'dégrade',
  'diminue',
  'donne',
  'élargit',
  'encadre',
  'entraîne',
  'étend',
  'expose',
  'favorise',
  'freine',
  'garantit',
  'génère',
  'impose',
  'introduit',
  'laisse',
  'limite',
  'maintient',
  'met',
  'modère',
  'offre',
  'oriente',
  'ouvre',
  'permet',
  'pèse',
  'plafonne',
  'préserve',
  'prive',
  'protège',
  'ralentit',
  'réaffecte',
  'recentre',
  'réduit',
  'régule',
  'rejoint',
  'remplace',
  'renchérit',
  'renforce',
  'répare',
  'répond',
  'retire',
  'risque',
  'sécurise',
  'simplifie',
  'soutient',
  'stimule',
  'suit',
  'supprime',
  'transfère',
  'vise',
])

/** Débuts de syntagmes nominaux sans verbe conjugué principal, à raccorder par `:` ou `—`. */
const DEBUTS_NOMINAUX = [
  /^transfert social(?=$|[\s,;:.)’])/i,
  /^investissements? structurants?(?=$|[\s,;:.)’])/i,
  /^allègement d’impôts(?=$|[\s,;:.)’])/i,
  /^priorité aux savoirs(?=$|[\s,;:.)’])/i,
  /^recentrage disciplinaire(?=$|[\s,;:.)’])/i,
  /^soutien au socle(?=$|[\s,;:.)’])/i,
  /^réponse directe(?=$|[\s,;:.)’])/i,
  /^report modal(?=$|[\s,;:.)’])/i,
  /^consolidation des moyens(?=$|[\s,;:.)’])/i,
  /^encadrement combiné(?=$|[\s,;:.)’])/i,
  /^orientation ciblant(?=$|[\s,;:.)’])/i,
  /^principe de régulation(?=$|[\s,;:.)’])/i,
  /^levier opérationnel(?=$|[\s,;:.)’])/i,
  /^relance nucléaire(?=$|[\s,;:.)’])/i,
  /^trajectoire conforme(?=$|[\s,;:.)’])/i,
  /^coût d’environ(?=$|[\s,;:.)’])/i,
  /^retour vers(?=$|[\s,;:.)’])/i,
  /^effets? (?:favorable|positif|sanitaires?|d’aubaine|réel)(?=$|[\s,;:.)’])/i,
  /^gain quantitatif(?=$|[\s,;:.)’])/i,
  /^réduction modeste(?=$|[\s,;:.)’])/i,
  /^forte hausse(?=$|[\s,;:.)’])/i,
  /^carences documentées(?=$|[\s,;:.)’])/i,
  /^dispositif qui(?=$|[\s,;:.)’])/i,
  /^délais et complexité(?=$|[\s,;:.)’])/i,
  /^aides en hausse(?=$|[\s,;:.)’])/i,
  /^non-recours massif(?=$|[\s,;:.)’])/i,
  /^estimations corrigées(?=$|[\s,;:.)’])/i,
  /^paramètres non publiés(?=$|[\s,;:.)’])/i,
  /^rendement jugé(?=$|[\s,;:.)’])/i,
  /^fourchette du solde(?=$|[\s,;:.)’])/i,
  /^total très supérieur(?=$|[\s,;:.)’])/i,
  /^économies de postes(?=$|[\s,;:.)’])/i,
  /^montant non corrigé(?=$|[\s,;:.)’])/i,
  /^recommandations parlementaires(?=$|[\s,;:.)’])/i,
  /^impact du programme(?=$|[\s,;:.)’])/i,
  /^hausse modeste(?=$|[\s,;:.)’])/i,
  /^revue de nombreuses études(?=$|[\s,;:.)’])/i,
  /^risque d’accentuer(?=$|[\s,;:.)’])/i,
  /^pistes de recettes(?=$|[\s,;:.)’])/i,
  /^coût et solde publiés(?=$|[\s,;:.)’])/i,
  /^âge de 65 ans(?=$|[\s,;:.)’])/i,
  /^chiffrage détaillé de(?=$|[\s,;:.)’])/i,
  /^aucun coût ni financement(?=$|[\s,;:.)’])/i,
]

function joindreJustification(
  phrasePrincipale: string,
  justificationBrute: string | undefined,
  pronomSujet: 'Elle' | 'Il' = 'Elle',
): string {
  const base = avecPoint(phrasePrincipale)
  if (!justificationBrute) return base
  let propre = sansRepetitionSure(justificationBrute)
  if (!propre) return base

  // Évite « La mesure « … ». La mesure reprend… » en remplaçant la reprise nominale par « Elle ».
  if (
    pronomSujet === 'Elle' &&
    /^La mesure\s+/i.test(propre) &&
    /\bla mesure\b/i.test(phrasePrincipale)
  ) {
    propre = propre.replace(/^La mesure\s+/i, 'Elle ')
    return `${base} ${avecPoint(propre)}`
  }

  const premierMot = (propre.split(/[\s,;:()]/)[0] ?? '').toLowerCase()
  const estVerbeSansSujet = VERBES_SANS_SUJET.has(premierMot)
  if (estVerbeSansSujet) {
    return `${base} ${pronomSujet} ${decapitaliserSurement(avecPoint(propre))}`
  }

  const estNominal = DEBUTS_NOMINAUX.some((re) => re.test(propre))
  if (estNominal) {
    const sansPointFinal = phrasePrincipale.trim().replace(/[.!?]+$/, '')
    const aDeuxPoints = sansPointFinal.includes(':') || propre.includes(':')
    const debutMinuscule = peutDecapitaliser(propre)
    if (!aDeuxPoints && debutMinuscule) {
      return `${sansPointFinal} : ${decapitaliserSurement(avecPoint(propre))}`
    }
    if (debutMinuscule) {
      return `${sansPointFinal} — ${decapitaliserSurement(avecPoint(propre))}`
    }
    return `${base} ${avecPoint(propre)}`
  }

  return `${base} ${avecPoint(propre)}`
}

/** Raccorde la justification COR (`ret-f-m2`) avec virgule ou deux-points selon sa structure. */
function formulerDetailCor(detailBrut: string): string {
  const propre = sansRepetitionSure(detailBrut)
  if (!propre) return ''
  return `Au regard du cadre d’évaluation du COR, ${decapitaliserSurement(avecPoint(propre))}`
}

/** Raccorde la nuance `mitigatedBy` sans rupture syntaxique ni faute de majuscule. */
function formulerAttenuation(mitigatedBy: string | undefined): string | null {
  if (!mitigatedBy) return null
  const propre = normaliserTypographie(mitigatedBy).replace(/\.\s*$/, '')
  if (!propre) return null
  if (/^[a-zà-ÿ]/.test(propre)) {
    return `Ce risque est toutefois partiellement atténué par un élément du programme : ${avecPoint(propre)}`
  }
  if (/^(?:Le |La |L’|Les )/.test(propre)) {
    return `En contrepoint, ${decapitaliserSurement(avecPoint(propre))}`
  }
  return `Ce risque est toutefois partiellement atténué par un élément du programme : ${decapitaliserSurement(avecPoint(propre))}`
}

/** Formule en clair un sous-critère macroéconomique avec la valeur simulée exacte. */
function formulerCritereMacro(criterionId: string, rawLabel: string): string {
  const label = normaliserTypographie(rawLabel)
  const extraireParenthese = () => label.match(/\(([^)]+)\)/)?.[1]?.trim() ?? ''

  switch (criterionId) {
    case 'eco-f-m1': {
      const val = extraireParenthese().replace('/an', ' par an')
      return val ? `la croissance moyenne 2027–2035 (${val})` : 'la croissance moyenne 2027–2035'
    }
    case 'eco-f-m2': {
      const val = label.match(/:\s*([+−-]?\d[\d.,]*\s*%)/)?.[1]?.trim() ?? ''
      return val
        ? `le PIB potentiel en 2035 (${val} par rapport à la trajectoire sans réforme)`
        : 'le PIB potentiel en 2035'
    }
    case 'eco-f-m3':
    case 'emp-f-m1': {
      const val = extraireParenthese()
      return val
        ? `le taux de chômage moyen 2027–2035 (${val})`
        : 'le taux de chômage moyen 2027–2035'
    }
    case 'eco-f-m4':
    case 'fin-f-m1': {
      const val = extraireParenthese()
      return val
        ? `le déficit public moyen 2027–2035 (${val} du PIB)`
        : 'le déficit public moyen 2027–2035'
    }
    case 'eco-f-m5':
    case 'fin-f-m2': {
      const val = extraireParenthese()
      return val ? `la dette publique en 2035 (${val} du PIB)` : 'la dette publique en 2035'
    }
    case 'eco-f-m6': {
      const val = extraireParenthese()
      return val
        ? `les inégalités de niveau de vie (indice de Gini à ${val})`
        : 'les inégalités de niveau de vie'
    }
    case 'eco-f-m7': {
      const val = extraireParenthese()
      return val ? `le taux de pauvreté relative (${val})` : 'le taux de pauvreté relative'
    }
    case 'eco-f-pa': {
      const val = extraireParenthese().match(/^(\d[\d.,]*)/)?.[1] ?? ''
      return val
        ? `le pouvoir d’achat médian à l’horizon 2035 (indice ${val}, base 100 en 2026)`
        : 'le pouvoir d’achat médian à l’horizon 2035'
    }
    case 'emp-f-m2': {
      const m = extraireParenthese().match(/([+−-]?\d[\d.,]*)\s*pts?/)
      if (!m) return 'l’évolution du chômage entre 2026 et 2035'
      const brut = m[1]!
      const absVal = Number.parseFloat(brut.replace('−', '-').replace(',', '.'))
      const unite = Math.abs(absVal) < 2 ? 'point' : 'points'
      return `l’évolution du chômage entre 2026 et 2035 (${brut} ${unite})`
    }
    case 'ret-f-m1': {
      const val = extraireParenthese()
        .replace('déficit moy.', 'déficit moyen de')
        .replace(/(\d[\d.,]*\s*%)\s*,/, '$1 du PIB,')
        .replace('dette 2035', 'dette à')
      const enrichi = val.includes('dette à') ? `${val} du PIB en 2035` : val
      return enrichi
        ? `la soutenabilité macro-budgétaire (${enrichi})`
        : 'la soutenabilité macro-budgétaire'
    }
    case 'ret-f-m2':
      return 'l’équilibre financier des régimes de retraite à l’horizon 2030–2040'
    default:
      return CRITERES_MACRO_COURT[criterionId] ?? decapitaliserSurement(label)
  }
}

/** Formulation singulier/pluriel des mesures partageant un verrou juridique. */
function formulerVerrou(libelle: string, n: number): string {
  return n > 1 ? `${n} mesures supposent ${libelle}` : `une mesure suppose ${libelle}`
}

/** Sélection déterministe d’une variante éditoriale. */
function choisir<T>(liste: readonly T[], index: number): T {
  return liste[Math.abs(index) % liste.length]!
}

// --- Structure interne riche (sépare l’affichage en puces de la rédaction du paragraphe) ------------------

type PointKind =
  | 'measure'
  | 'macro'
  | 'inaction'
  | 'pillar'
  | 'missing-axes'
  | 'audit'
  | 'legal-constraint'
  | 'capacity-constraint'
  | 'costing-gap'
  | 'precision-gap'

interface RichPoint {
  readonly point: ReportCardPoint
  readonly weight: number
  readonly kind: PointKind
  readonly rawJustification?: string
  readonly mitigatedBy?: string
  readonly dimensionLabel?: string
  readonly amplitude?: number
  readonly macroRawLabel?: string
  readonly macroDetailText?: string
}

interface DomainAudit {
  readonly id: string
  readonly label: string
  readonly explication: string
  readonly verdict: AmountDispute['verdict']
}

interface RegulatoryConstraints {
  readonly verrous: readonly { readonly libelle: string; readonly count: number }[]
  readonly totalMesuresVerrou: number
  readonly contrainteMajeure: number
  readonly tensionCapacite: number
  readonly seuilTensionCapacite: number
  readonly hasContrainteMajeure: boolean
  readonly hasTensionCapacite: boolean
}

export function createReportCardModule(ctx: ProgramsContext) {
  const {
    candidates: CANDIDATES,
    categories: PROGRAM_CATEGORIES,
    categoriesById: PROGRAM_CATEGORIES_BY_ID,
  } = ctx
  const { computeGlobalDomainRanking } = createDomainRankingModule(ctx)

  const MAX_POINTS = 6
  const SEUIL_HAUT = 0.6
  const SEUIL_BAS = 0.4
  const SEUIL_PILIER_POSITIF_FORME = 0.7
  const MAX_AUDITS_GENERAUX = 3
  const SEUIL_VERROU_GENERAL = 8

  function fusionnerMesuresMemeTitre<
    T extends RichPoint & { readonly alwaysShown?: boolean },
  >(liste: readonly T[]): T[] {
    const mesuresParTitre = new Map<string, T[]>()
    const resultat: T[] = []
    for (const item of liste) {
      if (item.kind !== 'measure') {
        resultat.push(item)
        continue
      }
      const titre = item.point.title
      const existants = mesuresParTitre.get(titre)
      if (existants) existants.push(item)
      else mesuresParTitre.set(titre, [item])
    }

    for (const groupe of mesuresParTitre.values()) {
      if (groupe.length === 1) {
        resultat.push(groupe[0]!)
        continue
      }
      const tries = [...groupe].sort((a, b) => b.weight - a.weight)
      const principal = tries[0]!
      const poidsTotal = tries.reduce((s, e) => s + e.weight, 0)
      const dimensions = [...new Set(tries.map((e) => e.dimensionLabel).filter(Boolean))] as string[]
      const attenuations = [...new Set(tries.map((e) => e.mitigatedBy).filter(Boolean))] as string[]

      const justifsBrutes: string[] = []
      const vusJustif = new Set<string>()
      for (const e of tries) {
        const j = e.rawJustification?.trim()
        if (j && !vusJustif.has(j)) {
          vusJustif.add(j)
          justifsBrutes.push(j)
        }
      }

      const justifFusionnee = justifsBrutes
        .map((j, idx) => {
          const propre = sansRepetitionSure(j)
          if (!propre) return ''
          if (idx > 0) {
            const premierMot = (propre.split(/[\s,;:()]/)[0] ?? '').toLowerCase()
            if (VERBES_SANS_SUJET.has(premierMot)) {
              return `Elle ${decapitaliserSurement(avecPoint(propre))}`
            }
          }
          return avecPoint(propre)
        })
        .filter(Boolean)
        .join(' ')

      const attensPropres = attenuations
        .map((m) => normaliserTypographie(m).replace(/\.+$/, ''))
        .filter(Boolean)
      const attenueTexte =
        attensPropres.length > 0
          ? ` ${avecPoint(`Atténué par : ${attensPropres.join(' ; ')}`)}`
          : ''
      const dimTexte = dimensions.length > 0 ? ` (${dimensions.join(', ')})` : ''
      const detail = `${justifFusionnee}${attenueTexte}${dimTexte}`.trim()

      resultat.push({
        ...principal,
        point: {
          ...principal.point,
          detail,
        },
        weight: poidsTotal,
        rawJustification: justifFusionnee || principal.rawJustification,
        mitigatedBy: attenuations[0] ?? principal.mitigatedBy,
      })
    }

    return resultat
  }

  // --- Extraction des points forts / faibles d’un domaine -------------------------------------------------

  function extractPoints(
    ev: CategoryEvaluation,
    mode: EvaluationMode,
  ): {
    positives: ReportCardPoint[]
    negative: ReportCardPoint[]
    richPositives: RichPoint[]
    richNegative: RichPoint[]
  } {
    type Entree = RichPoint & { readonly alwaysShown?: boolean }
    let positifs: Entree[] = []
    let negatifs: Entree[] = []

    if (mode === 'fond') {
      for (const dim of ev.substanceEvaluation.dimensions) {
        for (const imp of dim.appliedImpacts) {
          if (imp.weightedContribution === 0) continue
          const title = imp.label ?? imp.measureTitle
          const justifDetail = avecPoint(sansRepetitionSure(imp.justification))
          const attenue =
            imp.weightedContribution < 0 && imp.mitigatedBy
              ? ` ${avecPoint(
                  `Atténué par : ${normaliserTypographie(imp.mitigatedBy).replace(/\.+$/, '')}`,
                )}`
              : ''
          const point: ReportCardPoint = {
            title,
            detail: `${justifDetail}${attenue} (${dim.label})`.trim(),
          }
          const cible = imp.weightedContribution > 0 ? positifs : negatifs
          cible.push({
            point,
            weight: Math.abs(imp.weightedContribution),
            kind: 'measure',
            rawJustification: imp.justification,
            mitigatedBy: imp.weightedContribution < 0 ? imp.mitigatedBy : undefined,
            dimensionLabel: dim.label,
            amplitude: imp.amplitude,
          })
        }
        const mixte = !dim.isMacro && dim.macroDetail !== undefined
        for (const m of dim.macroDetail ?? []) {
          if (mixte) {
            const cible = m.score >= m.max / 2 ? positifs : negatifs
            cible.push({
              point: {
                title: m.label,
                detail: `${formatNumber(m.score, 1)}/${m.max} points. ${m.detail} (${dim.label})`,
                criterionId: m.id,
              },
              weight: Math.max(m.score, m.max - m.score),
              kind: 'macro',
              macroRawLabel: m.label,
              macroDetailText: m.detail,
              dimensionLabel: dim.label,
              alwaysShown: true,
            })
            continue
          }
          const ratio = m.max > 0 ? m.score / m.max : 0.5
          if (ratio >= SEUIL_HAUT) {
            positifs.push({
              point: { title: m.label, criterionId: m.id },
              weight: ratio * m.max,
              kind: 'macro',
              macroRawLabel: m.label,
              macroDetailText: m.detail,
              dimensionLabel: dim.label,
            })
          } else if (ratio <= SEUIL_BAS) {
            negatifs.push({
              point: { title: m.label, criterionId: m.id },
              weight: (1 - ratio) * m.max,
              kind: 'macro',
              macroRawLabel: m.label,
              macroDetailText: m.detail,
              dimensionLabel: dim.label,
            })
          }
        }
        if (dim.inactionPenaltyApplied) {
          negatifs.push({
            point: {
              title: `Statu quo assumé sur « ${dim.label} »`,
              detail:
                'Une pénalité d’inaction (−10 %) s’applique face à un problème structurel non traité par choix programmatique.',
            },
            weight: 0.5,
            kind: 'inaction',
            dimensionLabel: dim.label,
          })
        }
      }
      positifs = fusionnerMesuresMemeTitre(positifs)
      negatifs = fusionnerMesuresMemeTitre(negatifs)
    } else {
      const mesures = mesuresDuDomaine(ev.categoryId, ev.candidateId)
      const nbAxes = PROGRAM_CATEGORIES_BY_ID[ev.categoryId].axes.length
      const nbDoc = ev.ratios.documentedAxes
      const manquants = nbAxes - nbDoc
      const nbBudgetaires = mesures.filter((m) => m.costingLevel !== 'sans-objet').length
      const nbChiffres = ev.ratios.costedAxes
      const audits = auditsDuDomaine(ev.categoryId, ev.candidateId)
      const contraintes = analyserContraintesReglementaires(ev)

      const f1 = ev.formalEvaluation.pillars[0]
      const f2 = ev.formalEvaluation.pillars[1]
      const f3 = ev.formalEvaluation.pillars[2]
      const ratioF1 = f1 && f1.max > 0 ? f1.score / f1.max : 0
      const ratioF2 = f2 && f2.max > 0 ? f2.score / f2.max : 0
      const ratioF3 = f3 && f3.max > 0 ? f3.score / f3.max : 0

      // F1 : complétude et précision
      if (f1) {
        if (ratioF1 >= SEUIL_PILIER_POSITIF_FORME) {
          positifs.push({
            point: { title: f1.title, detail: f1.description },
            weight: ratioF1,
            kind: 'pillar',
          })
        }
        if (manquants > 0) {
          negatifs.push({
            point: {
              title: `${manquants} axe${manquants > 1 ? 's' : ''} sur ${nbAxes} non documenté${manquants > 1 ? 's' : ''}`,
              detail: 'Aucune proposition retrouvée dans les sources publiques.',
            },
            weight: 0.62 + 0.3 * (manquants / nbAxes),
            kind: 'missing-axes',
          })
        } else if (ratioF1 < SEUIL_PILIER_POSITIF_FORME) {
          if (ratioF1 <= SEUIL_BAS) {
            negatifs.push({
              point: { title: f1.title, detail: f1.description },
              weight: Math.max(0.65, 1 - ratioF1),
              kind: 'pillar',
            })
          } else {
            negatifs.push({
              point: {
                title: `Précision inégale sur les ${nbAxes} axes`,
                detail:
                  'Plusieurs axes restent formulés à un stade général ou sans calendrier ni modalité précise.',
              },
              weight: 0.62,
              kind: 'precision-gap',
            })
          }
        }
      }

      // F2 : rigueur et crédibilité du chiffrage (uniquement si le domaine comporte des axes budgétaires)
      if (f2 && nbBudgetaires > 0) {
        if (ratioF2 >= SEUIL_PILIER_POSITIF_FORME && ev.ratios.outOfRangeAxes === 0) {
          positifs.push({
            point: { title: f2.title, detail: f2.description },
            weight: ratioF2,
            kind: 'pillar',
          })
        }

        if (audits.length > 0) {
          const principal = audits[0]!
          const autres = audits.length - 1
          const baseDetail = avecPoint(sansRepetitionSure(principal.explication))
          const complement =
            autres > 0
              ? ev.ratios.disputedAxes > 1
                ? ` ${autres} autre${autres > 1 ? 's' : ''} mesure${autres > 1 ? 's' : ''} ${autres > 1 ? 'sont également signalées' : 'est également signalée'} par l’audit (sur ${ev.ratios.disputedAxes} axes au total).`
                : ` ${autres} autre${autres > 1 ? 's' : ''} mesure${autres > 1 ? 's' : ''} ${autres > 1 ? 'sont également signalées' : 'est également signalée'} par l’audit sur ce même axe.`
              : ''
          negatifs.push({
            point: {
              title:
                principal.verdict === 'hors-fourchette'
                  ? `Chiffrage hors fourchette : ${citerTitre(principal.label)}`
                  : `Chiffrage contesté : ${citerTitre(principal.label)}`,
              detail: `${baseDetail}${complement}`,
            },
            weight: principal.verdict === 'hors-fourchette' ? 0.95 : 0.72,
            kind: 'audit',
          })
        }

        if (ratioF2 <= SEUIL_BAS) {
          negatifs.push({
            point: { title: f2.title, detail: f2.description },
            weight: Math.max(0.8, 1 - ratioF2),
            kind: 'pillar',
          })
        } else if (
          ratioF2 < SEUIL_PILIER_POSITIF_FORME ||
          ev.ratios.outOfRangeAxes > 0 ||
          (ev.ratios.disputedAxes > 0 && audits.length === 0)
        ) {
          const nonChiffres = nbBudgetaires - nbChiffres
          if (nonChiffres > 0) {
            negatifs.push({
              point: {
                title: `${nonChiffres} axe${nonChiffres > 1 ? 's' : ''} budgétaire${nonChiffres > 1 ? 's' : ''} sur ${nbBudgetaires} non chiffré${nonChiffres > 1 ? 's' : ''}`,
                detail:
                  nonChiffres === 1
                    ? 'Un axe à incidence budgétaire ne comporte pas encore de chiffrage complet et financé.'
                    : 'Plusieurs axes à incidence budgétaire ne comportent pas encore de chiffrage complet et financé.',
              },
              weight: 0.68,
              kind: 'costing-gap',
            })
          } else if (audits.length === 0) {
            negatifs.push({
              point: {
                title: 'Chiffrage partiel sur plusieurs axes budgétaires',
                detail:
                  'Tous les axes budgétaires sont abordés, mais une partie des montants reste partielle ou sans financement précisé.',
              },
              weight: 0.66,
              kind: 'costing-gap',
            })
          }
        }
      }

      // F3 : réalisme et faisabilité juridique et opérationnelle
      if (f3) {
        const hasReserveF3 =
          contraintes.verrous.length > 0 ||
          contraintes.hasContrainteMajeure ||
          contraintes.hasTensionCapacite
        if (ratioF3 >= SEUIL_PILIER_POSITIF_FORME) {
          positifs.push({
            point: {
              title: f3.title,
              detail: hasReserveF3
                ? 'Faisabilité globalement satisfaisante à droit existant, sous réserve des préalables juridiques ou tensions de capacité relevés.'
                : f3.description,
            },
            weight: ratioF3,
            kind: 'pillar',
          })
        }

        if (contraintes.verrous.length > 0) {
          const plusForts = contraintes.verrous.map((v) => formulerVerrou(v.libelle, v.count))
          negatifs.push({
            point: {
              title:
                contraintes.totalMesuresVerrou === 1
                  ? 'Préalable juridique à sécuriser'
                  : `Préalables juridiques (${contraintes.totalMesuresVerrou} mesures)`,
              detail: `Mise en œuvre conditionnée : ${list(plusForts)}.`,
            },
            weight: 0.88,
            kind: 'legal-constraint',
          })
        }

        if (contraintes.hasContrainteMajeure) {
          negatifs.push({
            point: {
              title: 'Contraintes administratives et industrielles majeures',
              detail:
                'L’exécution se heurte à des capacités administratives, humaines ou industrielles fortement limitées.',
            },
            weight: 0.82,
            kind: 'capacity-constraint',
          })
        } else if (contraintes.hasTensionCapacite) {
          negatifs.push({
            point: {
              title: 'Tensions de capacité de mise en œuvre',
              detail:
                'Le déploiement exige de lever des tensions notables de capacité (recrutements, formations ou filières industrielles).',
            },
            weight: 0.76,
            kind: 'capacity-constraint',
          })
        }

        if (
          nbDoc > 0 &&
          ratioF3 < 0.5 &&
          contraintes.verrous.length === 0 &&
          !contraintes.hasContrainteMajeure &&
          !contraintes.hasTensionCapacite
        ) {
          negatifs.push({
            point: { title: f3.title, detail: f3.description },
            weight: 1 - ratioF3,
            kind: 'pillar',
          })
        }
      }
    }

    const trier = (liste: Entree[]): Entree[] => {
      const tries = [...liste].sort((a, b) => b.weight - a.weight)
      // Au plus 4 places réservées aux mesures concrètes pour ne pas laisser les détails macro
      // évincer silencieusement une mesure structurante comme l’exit tax.
      const mesures = tries.filter((x) => x.kind === 'measure').slice(0, 4)
      const autres = tries
        .filter((x) => x.kind !== 'measure')
        .sort((a, b) => Number(b.alwaysShown ?? false) - Number(a.alwaysShown ?? false))
        .slice(0, MAX_POINTS - mesures.length)
      return [...mesures, ...autres]
        .sort((a, b) => b.weight - a.weight)
        .slice(0, MAX_POINTS)
    }

    const richPositives = trier(positifs)
    const richNegative = trier(negatifs)
    return {
      positives: richPositives.map((x) => x.point),
      negative: richNegative.map((x) => x.point),
      richPositives,
      richNegative,
    }
  }

  /** Vrai si la note vient des chiffres simulés : hors dimensions calculées sur la trajectoire, les mesures évaluées ne sont pas elles-mêmes « très insuffisantes ». */
  function isLoweredBySimulatedNumbers(dimensions: readonly SubstanceDimensionSubScore[]): boolean {
    const mesures = dimensions.filter((d) => d.macroDetail === undefined)
    if (mesures.length === dimensions.length) return false
    const max = mesures.reduce((a, d) => a + d.max, 0)
    if (max === 0) return true
    const note = (mesures.reduce((a, d) => a + d.score, 0) / max) * 100
    return degreeGradeLabel(note).level !== 'tres-insuffisant'
  }

  function domainOpeningFond(
    mention: DegreeGrade,
    simulee: boolean,
    voix: Voix,
    variante: number,
    richPositives: readonly RichPoint[],
    richNegative: readonly RichPoint[],
  ): string {
    if (mention.level === 'tres-insuffisant' && simulee) return OUVERTURE_CHIFFRES_SIMULES
    if (richNegative.length === 0 && richPositives.length > 0) {
      return accorder(choisir(OUVERTURE_FOND_SANS_NEGATIF[mention.level], variante), voix)
    }
    if (richPositives.length === 0 && richNegative.length > 0) {
      return accorder(choisir(OUVERTURE_FOND_SANS_POSITIF[mention.level], variante), voix)
    }
    return accorder(choisir(OUVERTURE_FOND[mention.level], variante), voix)
  }

  // --- Accès aux mesures documentées et aux audits --------------------------------------------------------

  function mesuresDuDomaine(
    categoryId: ProgramCategoryId,
    candidatId: CandidateId,
  ): readonly ThematicMeasure[] {
    return ctx.thematicPrograms[categoryId]?.measuresByCandidate[candidatId] ?? []
  }

  /** Audits de crédibilité contestés ou hors fourchette du candidat (jamais les annonces confirmées). */
  function auditsDuCandidat(
    candidatId: CandidateId,
  ): ReadonlyMap<string, { label: string; dispute: AmountDispute }> {
    const index = new Map<string, { label: string; dispute: AmountDispute }>()
    const candidat = CANDIDATES.find((c) => c.id === candidatId)
    for (const mesure of candidat?.measures ?? []) {
      if (mesure.dispute && mesure.dispute.verdict !== 'annonce-confirmee') {
        index.set(mesure.id, { label: mesure.label, dispute: mesure.dispute })
      }
    }
    return index
  }

  /** Audits rattachés au domaine, dédoublonnés par mesure du modèle et triés par gravité. */
  function auditsDuDomaine(
    categoryId: ProgramCategoryId,
    candidatId: CandidateId,
  ): readonly DomainAudit[] {
    const audits = auditsDuCandidat(candidatId)
    if (audits.size === 0) return []
    const vus = new Set<string>()
    const res: DomainAudit[] = []
    for (const m of mesuresDuDomaine(categoryId, candidatId)) {
      for (const id of m.modelMeasures ?? []) {
        if (vus.has(id)) continue
        const entree = audits.get(id)
        if (!entree) continue
        vus.add(id)
        res.push({
          id,
          label: entree.label,
          explication: entree.dispute.explanation,
          verdict: entree.dispute.verdict,
        })
      }
    }
    return res.sort(
      (a, b) => Number(b.verdict === 'hors-fourchette') - Number(a.verdict === 'hors-fourchette'),
    )
  }

  function formulerAuditDomaine(audit: DomainAudit): string {
    const amorce =
      audit.verdict === 'hors-fourchette'
        ? `Sur le plan budgétaire, l’audit de crédibilité juge le chiffrage de ${citerTitre(audit.label)} hors de la fourchette plausible.`
        : `S’agissant du chiffrage, l’audit de crédibilité relève des incertitudes sur ${citerTitre(audit.label)}.`
    return joindreJustification(amorce, audit.explication, 'Il')
  }

  /** Chiffrages « hors fourchette » uniques du candidat, lus directement sur le référentiel modèle. */
  function auditsGravesGeneraux(candidatId: CandidateId): {
    total: number
    exemples: readonly string[]
  } {
    const candidat = CANDIDATES.find((c) => c.id === candidatId)
    const graves = (candidat?.measures ?? []).filter(
      (m) => m.dispute?.verdict === 'hors-fourchette',
    )
    return {
      total: graves.length,
      exemples: graves.slice(0, MAX_AUDITS_GENERAUX).map((m) => m.label),
    }
  }

  // --- Contraintes juridiques et capacités de mise en œuvre -----------------------------------------------

  function analyserContraintesReglementaires(ev: CategoryEvaluation): RegulatoryConstraints {
    const mesures = mesuresDuDomaine(ev.categoryId, ev.candidateId)
    const verrousMap = new Map<string, number>()
    let contrainteMajeure = 0
    let tensionCapacite = 0
    for (const m of mesures) {
      const libelle = LIBELLES_VECTEUR[m.legalVector]
      if (libelle) verrousMap.set(libelle, (verrousMap.get(libelle) ?? 0) + 1)
      if (m.executionCapacity === 'contrainte-majeure') contrainteMajeure += 1
      else if (m.executionCapacity === 'tensions-capacite') tensionCapacite += 1
    }
    const verrous = [...verrousMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([libelle, count]) => ({ libelle, count }))
    const totalMesuresVerrou = verrous.reduce((a, v) => a + v.count, 0)
    const seuilTensionCapacite = Math.ceil(mesures.length * 0.6)
    const hasContrainteMajeure = contrainteMajeure >= 3
    const hasTensionCapacite =
      !hasContrainteMajeure && mesures.length > 0 && tensionCapacite >= seuilTensionCapacite

    return {
      verrous,
      totalMesuresVerrou,
      contrainteMajeure,
      tensionCapacite,
      seuilTensionCapacite,
      hasContrainteMajeure,
      hasTensionCapacite,
    }
  }

  function alerteReglementaire(
    ev: CategoryEvaluation,
    variante: number,
  ): string | null {
    const contraintes = analyserContraintesReglementaires(ev)
    const phrases: string[] = []
    if (contraintes.verrous.length > 0) {
      const plusForts = contraintes.verrous.map((v) => formulerVerrou(v.libelle, v.count))
      const modeles =
        contraintes.totalMesuresVerrou === 1
          ? [
              `Sur le plan juridique, ${list(plusForts)} — une évolution possible, mais qui devra être formellement obtenue avant toute mise en œuvre.`,
              `Côté faisabilité juridique, ${list(plusForts)}, un préalable à sécuriser pour rendre le dispositif effectif.`,
              `La mise en œuvre reste conditionnée sur le plan juridique (${list(plusForts)}), un cadre évolutif mais non acquis d’avance.`,
            ]
          : [
              `Sur le plan juridique, ${list(plusForts)} — des évolutions possibles, mais qui devront être formellement obtenues avant toute mise en œuvre.`,
              `Côté faisabilité juridique, ${list(plusForts)}, autant de préalables à sécuriser pour rendre le dispositif effectif.`,
              `La mise en œuvre reste conditionnée sur le plan juridique (${list(plusForts)}), un cadre évolutif mais non acquis d’avance.`,
            ]
      phrases.push(choisir(modeles, variante))
    }
    if (contraintes.hasContrainteMajeure) {
      phrases.push(
        choisir(
          [
            'Des contraintes administratives et industrielles majeures pèseront également sur l’exécution.',
            'L’exécution se heurtera par ailleurs à des capacités administratives et industrielles fortement limitées.',
          ],
          variante,
        ),
      )
    } else if (contraintes.hasTensionCapacite) {
      phrases.push(
        choisir(
          [
            'Des tensions de montée en charge (recrutements, formations, filières industrielles) sont aussi à anticiper.',
            'Le déploiement exigera de lever des tensions notables de capacité (recrutements, formations, chaînes industrielles).',
          ],
          variante,
        ),
      )
    }
    return phrases.length > 0 ? phrases.join(' ') : null
  }

  // --- Appréciation d’un domaine : mode « fond » ----------------------------------------------------------

  function formulerPointMacro(rp: RichPoint): string {
    const id = rp.point.criterionId ?? ''
    return formulerCritereMacro(id, rp.macroRawLabel ?? rp.point.title)
  }

  function domainAssessmentFond(args: {
    ouverture: string
    scoreOutOf100: number
    mention: DegreeGrade
    richPositives: readonly RichPoint[]
    richNegative: readonly RichPoint[]
    variante: number
  }): string {
    const {
      ouverture,
      scoreOutOf100,
      mention,
      richPositives,
      richNegative,
      variante,
    } = args
    const phrases: string[] = [ouverture]

    if (richPositives.length === 0 && richNegative.length === 0) {
      const neutralPhrases: string[] = [
        mention.level === 'passable'
          ? 'Chapitre neutre sur le fond : aucune mesure documentée dans ce domaine n’emporte d’effet positif ou négatif clairement établi par les références retenues ; la note demeure ainsi proche du niveau tendanciel de référence.'
          : `${ouverture} Aucune mesure documentée dans ce domaine n’emporte d’effet positif ou négatif clairement établi par les références retenues.`,
      ]
      neutralPhrases.push(
        mention.level === 'passable'
          ? 'Des éléments plus précis et documentés permettraient de faire évoluer cette évaluation.'
          : 'Des mesures documentées plus marquées permettraient de faire évoluer cette évaluation.',
      )
      return neutralPhrases.join(' ')
    }

    const premierPositif = richPositives[0]
    const premierNegatif = richNegative[0]
    let aEnoncePositif = false
    let aAjouteDeuxiemePositif = false

    if (premierPositif) {
      aEnoncePositif = true
      const deuxiemePositif = richPositives[1]

      if (premierPositif.kind === 'macro' && deuxiemePositif?.kind === 'macro') {
        const qualif = scoreOutOf100 >= 65 ? 'solides' : 'favorables'
        phrases.push(
          `Les résultats simulés sont ${qualif} sur ${formulerPointMacro(premierPositif)} ainsi que sur ${formulerPointMacro(deuxiemePositif)}.`,
        )
        const cor = [premierPositif, deuxiemePositif].find(
          (p) => p.point.criterionId === 'ret-f-m2' && p.macroDetailText,
        )
        if (cor?.macroDetailText) {
          phrases.push(formulerDetailCor(cor.macroDetailText))
        }
      } else if (premierPositif.kind === 'macro') {
        phrases.push(
          `Les résultats simulés sont favorables sur ${formulerPointMacro(premierPositif)}.`,
        )
        if (premierPositif.point.criterionId === 'ret-f-m2' && premierPositif.macroDetailText) {
          phrases.push(formulerDetailCor(premierPositif.macroDetailText))
        }
      } else {
        const titre = citerTitre(premierPositif.point.title)
        const fort = scoreOutOf100 >= 60 && (premierPositif.amplitude ?? 0) >= 1
        const intro = fort
          ? choisir(
              [
                `On retient favorablement la mesure ${titre}.`,
                `Le bilan s’appuie notamment sur la mesure ${titre}.`,
                `La mesure ${titre} constitue un point d’appui solide.`,
              ],
              variante,
            )
          : choisir(
              [
                `On relève positivement la mesure ${titre}.`,
                `La mesure ${titre} apporte un élément favorable.`,
                `À l’actif du programme figure la mesure ${titre}.`,
              ],
              variante,
            )
        phrases.push(joindreJustification(intro, premierPositif.rawJustification, 'Elle'))
      }

      // 2e positif uniquement s’il n’est pas déjà fusionné en macro et s’il a un titre distinct
      // du 1er positif ET du 1er négatif (pour éviter toute contradiction sur les mesures ambivalentes).
      if (
        !(premierPositif.kind === 'macro' && deuxiemePositif?.kind === 'macro') &&
        deuxiemePositif &&
        deuxiemePositif.point.title !== premierPositif.point.title &&
        deuxiemePositif.point.title !== premierNegatif?.point.title
      ) {
        if (deuxiemePositif.kind === 'macro') {
          aAjouteDeuxiemePositif = true
          phrases.push(
            `La trajectoire est également favorable sur ${formulerPointMacro(deuxiemePositif)}.`,
          )
        } else {
          aAjouteDeuxiemePositif = true
          const titre2 = citerTitre(deuxiemePositif.point.title)
          phrases.push(
            choisir(
              [
                `On relève également la mesure ${titre2}.`,
                `S’y ajoute la mesure ${titre2}.`,
                `Le programme comporte aussi la mesure ${titre2}.`,
              ],
              variante,
            ),
          )
        }
      }
    }

    if (premierNegatif) {
      const connecteur = aEnoncePositif
        ? choisir(['En revanche,', 'À l’inverse,', 'Toutefois,'], variante)
        : null
      const deuxiemeNegatif = richNegative[1]

      if (premierNegatif.kind === 'macro' && deuxiemeNegatif?.kind === 'macro') {
        const amorce = connecteur
          ? `${connecteur} la trajectoire simulée reste pénalisée sur`
          : 'La trajectoire simulée reste pénalisée sur'
        phrases.push(
          `${amorce} ${formulerPointMacro(premierNegatif)} ainsi que sur ${formulerPointMacro(deuxiemeNegatif)}.`,
        )
        const cor = [premierNegatif, deuxiemeNegatif].find(
          (p) => p.point.criterionId === 'ret-f-m2' && p.macroDetailText,
        )
        if (cor?.macroDetailText) {
          phrases.push(formulerDetailCor(cor.macroDetailText))
        }
      } else if (premierNegatif.kind === 'macro') {
        const amorce = connecteur
          ? `${connecteur} la trajectoire simulée accuse un retrait sur`
          : 'La trajectoire simulée accuse un retrait sur'
        phrases.push(`${amorce} ${formulerPointMacro(premierNegatif)}.`)
        if (premierNegatif.point.criterionId === 'ret-f-m2' && premierNegatif.macroDetailText) {
          phrases.push(formulerDetailCor(premierNegatif.macroDetailText))
        }
      } else if (premierNegatif.kind === 'inaction') {
        const volet = citerVolet(premierNegatif.dimensionLabel ?? '')
        const amorce = connecteur ? `${connecteur} le` : 'Le'
        phrases.push(
          `${amorce} statu quo assumé sur le volet ${volet} est pénalisé (−10 %), faute de réponse à un problème structurel identifié.`,
        )
      } else {
        const memeTitreQuePremierPositif =
          premierPositif !== undefined &&
          premierNegatif.point.title === premierPositif.point.title
        const presentDansPositifs = richPositives.some(
          (p) => p.point.title === premierNegatif.point.title,
        )
        const titre = citerTitre(premierNegatif.point.title)
        const volet = premierNegatif.dimensionLabel
          ? citerVolet(premierNegatif.dimensionLabel)
          : null

        let phraseNeg: string
        if (memeTitreQuePremierPositif) {
          const intro = aAjouteDeuxiemePositif
            ? volet
              ? `La mesure ${titre}, déjà relevée plus haut, comporte toutefois un revers sur le volet ${volet}.`
              : `La mesure ${titre}, déjà relevée plus haut, comporte toutefois un revers documenté.`
            : volet
              ? `Cette même mesure comporte toutefois un revers sur le volet ${volet}.`
              : 'Cette même mesure comporte toutefois un revers documenté.'
          phraseNeg = joindreJustification(intro, premierNegatif.rawJustification, 'Elle')
        } else if (presentDansPositifs) {
          const intro = volet
            ? `La mesure ${titre} présente un bilan ambivalent : favorable sur un premier plan, elle appelle en revanche des réserves sur le volet ${volet}.`
            : `La mesure ${titre} présente un bilan ambivalent et appelle des réserves.`
          phraseNeg = joindreJustification(intro, premierNegatif.rawJustification, 'Elle')
        } else if (connecteur) {
          const intro = choisir(
            [
              `${connecteur} la mesure ${titre} suscite des réserves.`,
              `${connecteur} le bilan est fragilisé par la mesure ${titre}.`,
              `${connecteur} la mesure ${titre} pèse sur l’évaluation.`,
            ],
            variante,
          )
          phraseNeg = joindreJustification(intro, premierNegatif.rawJustification, 'Elle')
        } else {
          const intro = choisir(
            [
              `Les principales réserves portent sur la mesure ${titre}.`,
              `Le bilan est principalement pénalisé par la mesure ${titre}.`,
              `La mesure ${titre} pèse directement sur la note.`,
            ],
            variante,
          )
          phraseNeg = joindreJustification(intro, premierNegatif.rawJustification, 'Elle')
        }
        phrases.push(phraseNeg)
        const attenuation = formulerAttenuation(premierNegatif.mitigatedBy)
        if (attenuation) phrases.push(attenuation)
      }

      if (
        !(premierNegatif.kind === 'macro' && deuxiemeNegatif?.kind === 'macro') &&
        deuxiemeNegatif &&
        deuxiemeNegatif.point.title !== premierNegatif.point.title
      ) {
        if (deuxiemeNegatif.kind === 'macro') {
          phrases.push(
            `La trajectoire simulée accuse aussi un retrait sur ${formulerPointMacro(deuxiemeNegatif)}.`,
          )
        } else if (deuxiemeNegatif.kind === 'inaction') {
          const volet2 = citerVolet(deuxiemeNegatif.dimensionLabel ?? '')
          phrases.push(`Le statu quo assumé sur le volet ${volet2} pèse également sur la note.`)
        } else {
          const titre2 = citerTitre(deuxiemeNegatif.point.title)
          phrases.push(
            choisir(
              [
                `La mesure ${titre2} appelle également des réserves.`,
                `Le choix ${titre2} pèse par ailleurs sur la note.`,
              ],
              variante,
            ),
          )
        }
      }
    }

    const conclusionFond =
      richNegative.length === 0 && richPositives.length > 0
        ? choisir(CONCLUSION_FOND_SANS_NEGATIF[mention.level], variante)
        : richPositives.length === 0 && richNegative.length > 0
          ? choisir(CONCLUSION_FOND_SANS_POSITIF[mention.level], variante)
          : choisir(CONCLUSION_FOND[mention.level], variante)
    phrases.push(conclusionFond)
    return phrases.join(' ')
  }

  // --- Appréciation d’un domaine : mode « forme » ---------------------------------------------------------

  function domainAssessmentForme(args: {
    ev: CategoryEvaluation
    voix: Voix
    mention: DegreeGrade
    richPositives: readonly RichPoint[]
    richNegative: readonly RichPoint[]
    audits: readonly DomainAudit[]
    reglementaire: string | null
    variante: number
  }): string {
    const {
      ev,
      voix,
      mention,
      richPositives,
      richNegative,
      audits,
      reglementaire,
      variante,
    } = args
    const ouvertureForme =
      richNegative.length === 0 && richPositives.length > 0
        ? choisir(OUVERTURE_FORME_SANS_NEGATIF[mention.level], variante)
        : richPositives.length === 0 && richNegative.length > 0
          ? choisir(OUVERTURE_FORME_SANS_POSITIF[mention.level], variante)
          : choisir(OUVERTURE_FORME[mention.level], variante)
    const phrases: string[] = [accorder(ouvertureForme, voix)]

    const mesures = mesuresDuDomaine(ev.categoryId, ev.candidateId)
    const nbAxes = PROGRAM_CATEGORIES_BY_ID[ev.categoryId].axes.length
    const nbDoc = ev.ratios.documentedAxes
    const nbBudgetaires = mesures.filter((m) => m.costingLevel !== 'sans-objet').length
    const nbChiffres = ev.ratios.costedAxes
    const f1 = ev.formalEvaluation.pillars[0]
    const f2 = ev.formalEvaluation.pillars[1]
    const f3 = ev.formalEvaluation.pillars[2]
    const ratioF1 = f1 && f1.max > 0 ? f1.score / f1.max : 0
    const ratioF2 = f2 && f2.max > 0 ? f2.score / f2.max : 0
    const ratioF3 = f3 && f3.max > 0 ? f3.score / f3.max : 0

    // F1 : couverture et précision
    let f1Favorable = false
    if (nbDoc === nbAxes) {
      f1Favorable = ratioF1 >= SEUIL_PILIER_POSITIF_FORME
      phrases.push(
        f1Favorable
          ? `Les ${nbAxes} axes du thème sont tous couverts avec un bon niveau de précision.`
          : `Les ${nbAxes} axes du thème sont documentés, même si plusieurs restent formulés à un stade encore général.`,
      )
    } else if (nbDoc === 0) {
      phrases.push(
        `Aucun des ${nbAxes} axes du thème n’est documenté dans les sources publiques consultées.`,
      )
    } else if (nbDoc === 1) {
      phrases.push(
        `Seul 1 axe sur ${nbAxes} est documenté dans les sources publiques consultées.`,
      )
    } else {
      f1Favorable = ratioF1 >= SEUIL_PILIER_POSITIF_FORME
      const manquants = nbAxes - nbDoc
      const precision = f1Favorable
        ? 'avec des mesures généralement précises'
        : manquants >= Math.ceil(nbAxes / 3)
          ? `laissant ${manquants} axes sans proposition identifiée`
          : 'avec un niveau de détail encore inégal'
      phrases.push(`${nbDoc} axes sur ${nbAxes} sont documentés (${precision}).`)
    }

    // F2 : rigueur et crédibilité du chiffrage budgétaire
    if (nbBudgetaires > 0) {
      const auditParts: string[] = []
      if (ev.ratios.outOfRangeAxes > 0) {
        auditParts.push(
          ev.ratios.outOfRangeAxes === 1
            ? '1 axe hors fourchette d’audit'
            : `${ev.ratios.outOfRangeAxes} axes hors fourchette d’audit`,
        )
      }
      const contestedOnly = ev.ratios.disputedAxes - ev.ratios.outOfRangeAxes
      if (contestedOnly > 0) {
        auditParts.push(
          contestedOnly === 1
            ? '1 axe contesté par l’audit'
            : `${contestedOnly} axes contestés par l’audit`,
        )
      }
      const precisionAudit = auditParts.length > 0 ? ` (${auditParts.join(', ')})` : ''
      if (nbChiffres === 0) {
        const amorce = f1Favorable ? 'En revanche, aucun' : 'De plus, aucun'
        phrases.push(
          `${amorce} des ${nbBudgetaires} axes à incidence budgétaire ne comporte de chiffrage${precisionAudit}.`,
        )
      } else if (nbChiffres === 1 && nbBudgetaires > 1) {
        const amorce = f1Favorable ? 'En revanche, seul' : 'Par ailleurs, seul'
        phrases.push(
          `${amorce} 1 axe sur ${nbBudgetaires} à incidence budgétaire est chiffré${precisionAudit}.`,
        )
      } else if (ratioF2 >= SEUIL_PILIER_POSITIF_FORME && ev.ratios.outOfRangeAxes === 0) {
        const amorce = f1Favorable
          ? 'Le chiffrage est également solide et crédible :'
          : 'En revanche, le chiffrage est solide et crédible :'
        const detailChiffre =
          nbBudgetaires === 1
            ? `1 axe sur 1 à incidence budgétaire est chiffré${precisionAudit}`
            : `${nbChiffres} axes sur ${nbBudgetaires} à incidence budgétaire sont chiffrés${precisionAudit}`
        phrases.push(`${amorce} ${detailChiffre}.`)
      } else {
        const amorce = f1Favorable
          ? 'En revanche, la rigueur et la crédibilité du chiffrage demeurent limitées :'
          : 'La rigueur et la crédibilité du chiffrage demeurent elles aussi limitées :'
        const detailChiffre =
          nbBudgetaires === 1
            ? `1 axe sur 1 à incidence budgétaire est chiffré${precisionAudit}`
            : `${nbChiffres} axes sur ${nbBudgetaires} à incidence budgétaire sont chiffrés${precisionAudit}`
        phrases.push(`${amorce} ${detailChiffre}.`)
      }
    }

    // F3 : faisabilité juridique et opérationnelle
    if (reglementaire) {
      phrases.push(reglementaire)
    } else if (nbDoc > 0 && ratioF3 >= SEUIL_PILIER_POSITIF_FORME) {
      phrases.push(
        'Sur le plan juridique et opérationnel, les mesures documentées s’appuient majoritairement sur des leviers législatifs ou réglementaires directs et des capacités mobilisables.',
      )
    } else if (nbDoc > 0 && ratioF3 < 0.5) {
      phrases.push(
        'La faisabilité juridique et opérationnelle reste contrainte au regard du droit existant et des capacités d’exécution.',
      )
    }

    if (audits.length > 0) phrases.push(formulerAuditDomaine(audits[0]!))
    const conclusionForme =
      richNegative.length === 0 && richPositives.length > 0
        ? choisir(CONCLUSION_FORME_SANS_NEGATIF[mention.level], variante)
        : richPositives.length === 0 && richNegative.length > 0
          ? choisir(CONCLUSION_FORME_SANS_POSITIF[mention.level], variante)
          : choisir(CONCLUSION_FORME[mention.level], variante)
    phrases.push(conclusionForme)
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
    return `Sur le plan de la méthode, ${nombre} mesures recensées supposent ${plusFreinant}. Ce cadre juridique n’est pas figé et peut évoluer, mais il conditionne une part importante du programme et ne peut être tenu pour acquis.`
  }

  /** Décrit la faiblesse ou la force formelle dominante d’un ensemble de domaines (mode « forme »). */
  function qualifierCauseForme(
    domaines: readonly DomainReportCard[],
    evalParDomaine: ReadonlyMap<ProgramCategoryId, CategoryEvaluation>,
    cote: 'fort' | 'faible',
  ): string {
    const compteurs = { F1: 0, F2: 0, F3: 0 }
    for (const d of domaines) {
      const ev = evalParDomaine.get(d.id)
      if (!ev) continue
      const piliers = [...ev.formalEvaluation.pillars].map((p) => ({
        id: p.id,
        ratio: p.max > 0 ? p.score / p.max : 0,
      }))
      piliers.sort((a, b) => (cote === 'fort' ? b.ratio - a.ratio : a.ratio - b.ratio))
      const top = piliers[0]
      if (top) compteurs[top.id] += 1
    }
    const actifs = (['F1', 'F2', 'F3'] as const).filter((id) => compteurs[id] > 0)
    if (cote === 'fort') {
      const libelles: Record<'F1' | 'F2' | 'F3', string> = {
        F1: 'la complétude et la précision des axes',
        F2: 'la rigueur et la crédibilité du chiffrage',
        F3: 'la faisabilité juridique et opérationnelle',
      }
      return actifs.length > 0
        ? `où la copie se distingue par ${list(actifs.map((id) => libelles[id]))}`
        : 'où la présentation d’ensemble est la plus aboutie'
    }
    const libelles: Record<'F1' | 'F2' | 'F3', string> = {
      F1: 'la complétude et la précision des axes',
      F2: 'la crédibilité du chiffrage budgétaire',
      F3: 'la faisabilité juridique et opérationnelle',
    }
    if (actifs.length === 0) return 'où la documentation demeure insuffisante'
    if (actifs.length === 1 && actifs[0] !== 'F1') {
      return `où ${libelles[actifs[0]!]} fait le plus défaut`
    }
    return `où ${list(actifs.map((id) => libelles[id]))} font le plus défaut`
  }

  function overallAssessment(args: {
    candidatId: CandidateId
    nom: string
    mode: EvaluationMode
    rang: number
    mention: DegreeGrade
    meilleurs: readonly DomainReportCard[]
    faibles: readonly DomainReportCard[]
    evalParDomaine: ReadonlyMap<ProgramCategoryId, CategoryEvaluation>
    auditsGraves: { total: number; exemples: readonly string[] }
    reglementaireGenerale: string | null
  }): string {
    const {
      candidatId,
      nom,
      mode,
      rang,
      mention,
      meilleurs,
      faibles,
      evalParDomaine,
      auditsGraves,
      reglementaireGenerale,
    } = args
    const voix = voixDe(candidatId, nom)
    const nbDomaines = PROGRAM_CATEGORIES.length
    const verdict =
      mode === 'fond' ? VERDICT_GLOBAL_FOND[mention.level] : VERDICT_GLOBAL_FORME[mention.level]
    const rangTexte = rang === 1 ? voix.premier : `${rang}e`
    const ouverture =
      mode === 'fond'
        ? `Après examen des ${nbDomaines} domaines évalués, ${voix.candidat} se classe ${rangTexte} sur ${CANDIDATES.length}, avec une note globale ${verdict}`
        : `Au regard de la qualité formelle et de la crédibilité des ${nbDomaines} domaines examinés, ${voix.candidat} se classe ${rangTexte} sur ${CANDIDATES.length}, avec une note globale ${verdict}`

    const paragraphes: string[] = [ouverture]

    const rappelPoint = (point: ReportCardPoint | undefined): string | null => {
      if (!point) return null
      const macro = point.criterionId ? CRITERES_MACRO_COURT[point.criterionId] : undefined
      return macro ?? citerTitre(point.title)
    }

    const rappelDomaine = (d: DomainReportCard, cote: 'fort' | 'faible'): string => {
      const nomDomaine = PHRASING_DOMAINE[d.id]
      if (mode === 'forme') return nomDomaine
      // En mode fond, un domaine fort rappelle son 1er point positif, un domaine faible son 1er point négatif.
      const point = cote === 'fort' ? d.positives[0] : d.negative[0]
      const detail = rappelPoint(point)
      return detail ? `${nomDomaine} (${detail})` : nomDomaine
    }

    if (meilleurs.length > 0) {
      const sujet =
        meilleurs.length === 1 ? 'Le meilleur résultat porte sur' : 'Les meilleurs résultats portent sur'
      const fin =
        mode === 'forme'
          ? `, ${qualifierCauseForme(meilleurs, evalParDomaine, 'fort')}.`
          : `, où ${voix.il} obtient ses évaluations les plus solides.`
      paragraphes.push(
        `${sujet} ${list(meilleurs.map((d) => rappelDomaine(d, 'fort')))}${fin}`,
      )
    }

    if (faibles.length > 0) {
      const amorce =
        meilleurs.length > 0
          ? faibles.length === 1
            ? 'En revanche, le point le plus fragile porte sur'
            : 'En revanche, les résultats les plus fragiles portent sur'
          : faibles.length === 1
            ? 'Sur l’ensemble, le point le plus fragile porte sur'
            : 'Sur l’ensemble, les résultats les plus fragiles portent sur'
      const fin =
        mode === 'forme'
          ? `, ${qualifierCauseForme(faibles, evalParDomaine, 'faible')}.`
          : ', où les effets attendus ou la trajectoire simulée appellent des réserves majeures.'
      paragraphes.push(`${amorce} ${list(faibles.map((d) => rappelDomaine(d, 'faible')))}${fin}`)
    }

    if (auditsGraves.total > 0) {
      const { total, exemples } = auditsGraves
      const citations = list(exemples.map(citerTitre))
      if (mode === 'fond') {
        if (total === 1) {
          paragraphes.push(
            `Par ailleurs, l’audit de crédibilité budgétaire retient un chiffrage corrigé sur une mesure phare dont le montant annoncé sort de la fourchette plausible (${citations}) ; l’impact sur le fond est évalué sur cette base crédible.`,
          )
        } else if (total <= MAX_AUDITS_GENERAUX) {
          paragraphes.push(
            `Par ailleurs, l’audit de crédibilité budgétaire retient des chiffrages corrigés sur ${total} mesures phares dont les montants annoncés sortent de la fourchette plausible (${citations}) ; l’impact sur le fond est évalué sur cette base crédible.`,
          )
        } else {
          paragraphes.push(
            `Par ailleurs, l’audit de crédibilité budgétaire retient des chiffrages corrigés sur ${total} mesures phares dont les montants annoncés sortent de la fourchette plausible (notamment ${citations}) ; l’impact sur le fond est évalué sur cette base crédible.`,
          )
        }
      } else {
        if (total === 1) {
          paragraphes.push(
            `Par ailleurs, l’audit de crédibilité budgétaire relève un chiffrage phare hors de la fourchette plausible (${citations}), ce qui pénalise la note de rigueur et de crédibilité du chiffrage.`,
          )
        } else if (total <= MAX_AUDITS_GENERAUX) {
          paragraphes.push(
            `Par ailleurs, l’audit de crédibilité budgétaire relève ${total} chiffrages phares hors de la fourchette plausible (${citations}), ce qui pénalise la note de rigueur et de crédibilité du chiffrage.`,
          )
        } else {
          paragraphes.push(
            `Par ailleurs, l’audit de crédibilité budgétaire relève ${total} chiffrages hors de la fourchette plausible (notamment ${citations}), ce qui pénalise fortement la note de rigueur et de crédibilité du chiffrage.`,
          )
        }
      }
    }

    if (mode === 'forme' && reglementaireGenerale) paragraphes.push(reglementaireGenerale)

    if (candidatId === 'polony') {
      paragraphes.push(
        'Le jury précise que le programme intégralement chiffré et son bouclage budgétaire n’étant pas encore publiés, la présente évaluation repose sur un périmètre documentaire partiel.',
      )
    }

    const conclusion =
      mode === 'fond'
        ? ATTENDUS_GENERAL_FOND[mention.level]
        : ATTENDUS_GENERAL_FORME[mention.level]
    paragraphes.push(accorder(conclusion, voix))
    return paragraphes.join('\n\n')
  }

  /** Points saillants d’un domaine (un point fort et un point faible au plus). */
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

    const candidatIndex = CANDIDATES.findIndex((c) => c.id === candidatId)
    const candidat = CANDIDATES[candidatIndex]
    if (!candidat) throw new Error(`Candidat inconnu : ${candidatId}`)

    const voix = voixDe(candidatId, candidat.name)
    const evalParDomaine = new Map<ProgramCategoryId, CategoryEvaluation>()

    const domaines: DomainReportCard[] = PROGRAM_CATEGORIES.map((cat, categoryIndex) => {
      const ev = ligne.byCategory[cat.id]
      evalParDomaine.set(cat.id, ev)
      const noteSur100 =
        mode === 'fond' ? ev.substanceEvaluation.exactSum : ev.formalEvaluation.exactSum
      const mention = degreeGradeLabel(noteSur100)
      const { positives, negative, richPositives, richNegative } = extractPoints(ev, mode)
      const simulee = mode === 'fond' && isLoweredBySimulatedNumbers(ev.substanceEvaluation.dimensions)
      const variante = categoryIndex + candidatIndex
      const audits = auditsDuDomaine(cat.id, candidatId)
      const reglementaire = mode === 'forme' ? alerteReglementaire(ev, variante) : null

      const reportCard =
        mode === 'fond'
          ? domainAssessmentFond({
              ouverture: domainOpeningFond(
                mention,
                simulee,
                voix,
                variante,
                richPositives,
                richNegative,
              ),
              scoreOutOf100: noteSur100,
              mention,
              richPositives,
              richNegative,
              variante,
            })
          : domainAssessmentForme({
              ev,
              voix,
              mention,
              richPositives,
              richNegative,
              audits,
              reglementaire,
              variante,
            })

      return {
        id: cat.id,
        label: cat.label,
        scoreOutOf100: noteSur100,
        scoreOutOf20: noteSur100 / 5,
        notice: mention,
        positives,
        negative,
        highlights: buildHighlights(positives, negative),
        reportCard,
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
        mode,
        rang: ligne.rank,
        mention,
        meilleurs,
        faibles,
        evalParDomaine,
        auditsGraves: auditsGravesGeneraux(candidatId),
        reglementaireGenerale: mode === 'forme' ? alerteReglementaireGenerale(candidatId) : null,
      }),
      domains: domaines,
    }
  }

  return {
    estBasseParChiffresSimules: isLoweredBySimulatedNumbers,
    buildReportCard,
  }
}
