/** Évaluation qualitative pure des impacts sur les services publics sollicités par le foyer. */
import type { TaxSchedulesByCandidate } from '../macroeconomics/taxBrackets'
import type { FullComparison } from '../macroeconomics/comparator'
import { createProgramEvaluationModule } from '../programs/programEvaluation'
import type { ProgramCategoryId, ThematicMeasure } from '../programs/types'
import type { DistributionCalibration, ProgramsContext } from '../shared/dataContracts'
import type { CandidateId } from '../shared/types'
import type { ReferenceTaxationData } from './contracts'
import { createHouseholdTaxModule, type HouseholdTaxModule, type HouseholdProfile } from './householdTax'

export type PublicServiceExposureLevel =
  | 'tres-forte'
  | 'forte'
  | 'elevee'
  | 'moderee'
  | 'faible'

export interface PublicServiceMeasureSummary {
  readonly axisId: string
  readonly title: string
  readonly numericBadge?: string
  readonly trend: 'favorable' | 'mitige' | 'defavorable' | 'neutre'
  readonly unspecified: boolean
}

export interface HouseholdPublicServiceImpact {
  readonly id: string
  readonly label: string
  readonly categoryId: ProgramCategoryId
  readonly exposure: PublicServiceExposureLevel
  readonly profileWeight: number
  readonly profileReason: string
  readonly substanceScore: number
  readonly trend: 'favorable' | 'intermediaire' | 'vigilance'
  readonly keyMeasures: readonly PublicServiceMeasureSummary[]
}

export function createHouseholdPublicServicesModule(deps: {
  programsContext: Pick<ProgramsContext, 'categoriesById' | 'thematicPrograms' | 'allSeries'>
  taxation: ReferenceTaxationData
  taxSchedules: TaxSchedulesByCandidate
  distributionCalibration: DistributionCalibration
  taxModule?: HouseholdTaxModule
}) {
  const THEMATIC_PROGRAMS = deps.programsContext.thematicPrograms
  const { computeCategoryEvaluation: computeCategoryEvaluation } = createProgramEvaluationModule(deps.programsContext)
  const { normalizeHouseholdProfile: normalizeHouseholdProfile } = deps.taxModule ?? createHouseholdTaxModule({
    taxation: deps.taxation,
    taxSchedules: deps.taxSchedules,
    distributionCalibration: deps.distributionCalibration,
  })







  function inferMeasureTrend(
    mesure: ThematicMeasure,
  ): PublicServiceMeasureSummary['trend'] {
    const impacts = mesure.substanceImpacts
    if (!impacts || impacts.length === 0) return 'neutre'
    const aPositif = impacts.some((imp) => imp.amplitude > 0)
    const aNegatif = impacts.some((imp) => imp.amplitude < 0)
    if (aPositif && aNegatif) return 'mitige'
    if (aPositif) return 'favorable'
    if (aNegatif) return 'defavorable'
    return 'neutre'
  }

  function inferPoleTrend(scoreFond: number): HouseholdPublicServiceImpact['trend'] {
    if (scoreFond >= 60) return 'favorable'
    if (scoreFond < 48) return 'vigilance'
    return 'intermediaire'
  }

  function computeDimensionAverage(
    sources: readonly { categoryId: ProgramCategoryId; dimensionIds: readonly string[] }[],
    candidatId: CandidateId,
    comparaison: FullComparison,
  ): number {
    const notes: number[] = []
    for (const src of sources) {
      const ev = computeCategoryEvaluation(src.categoryId, candidatId, comparaison)
      for (const d of ev.substanceEvaluation.dimensions) {
        if (src.dimensionIds.includes(d.dimensionId)) {
          notes.push(d.max > 0 ? (100 * d.score) / d.max : 50)
        }
      }
    }
    if (notes.length === 0) return 50
    return notes.reduce((acc, v) => acc + v, 0) / notes.length
  }

  function categoryForAxis(axeId: string, defaut: ProgramCategoryId): ProgramCategoryId {
    if (axeId.startsWith('jus-')) return 'justice'
    if (axeId.startsWith('sec-')) return 'securite'
    return defaut
  }

  function extractKeyMeasures(
    axeIds: readonly string[],
    categorieDefaut: ProgramCategoryId,
    candidatId: CandidateId,
  ): readonly PublicServiceMeasureSummary[] {
    const resumes: PublicServiceMeasureSummary[] = []
    for (const axeId of axeIds) {
      if (resumes.length >= 3) break
      const cat = categoryForAxis(axeId, categorieDefaut)
      const mesure = THEMATIC_PROGRAMS[cat].measuresByCandidate[candidatId].find(
        (m) => m.axisId === axeId,
      )
      if (!mesure) continue
      resumes.push({
        axisId: mesure.axisId,
        title: mesure.title,
        numericBadge: mesure.numericBadge,
        trend: inferMeasureTrend(mesure),
        unspecified: mesure.precisionLevel === 'non-precise',
      })
    }
    return resumes
  }

  interface ConfigPoleProfil {
    readonly id: string
    readonly label: string
    readonly categoryId: ProgramCategoryId
    readonly exposure: PublicServiceExposureLevel
    readonly profileWeight: number
    readonly profileReason: string
    readonly dimensions: readonly { categoryId: ProgramCategoryId; dimensionIds: readonly string[] }[]
    readonly priorityAxes: readonly string[]
  }

  function evaluateCandidatePublicServiceImpacts(
    profil: HouseholdProfile,
    candidatId: CandidateId,
    comparaison: FullComparison,
  ): readonly HouseholdPublicServiceImpact[] {
    const p = normalizeHouseholdProfile(profil)

    const santeConfig: ConfigPoleProfil = (() => {
      if (p.age >= 75) {
        return {
          id: 'sante_soins',
          label: 'Santé, soins & frais de santé',
          categoryId: 'sante',
          exposure: 'tres-forte',
          profileWeight: 100,
          profileReason: 'Âge 75 ans et + : forte sollicitation des soins, de l’hôpital et de l’autonomie.',
          dimensions: [{ categoryId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
          priorityAxes: ['san-7', 'san-11', 'san-4', 'san-1'],
        }
      }
      if (p.age >= 65 || p.employmentStatus === 'retraite') {
        return {
          id: 'sante_soins',
          label: 'Santé, soins & frais de santé',
          categoryId: 'sante',
          exposure: 'forte',
          profileWeight: 92,
          profileReason: 'Senior ou retraité(e) : accès aux soins, reste à charge et grand âge prioritaires.',
          dimensions: [{ categoryId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
          priorityAxes: ['san-7', 'san-1', 'san-4', 'san-11'],
        }
      }
      if (p.hasChildUnder3) {
        return {
          id: 'sante_soins',
          label: 'Santé, soins & frais de santé',
          categoryId: 'sante',
          exposure: 'elevee',
          profileWeight: 75,
          profileReason: 'Jeune enfant au foyer : suivi pédiatrique, médecins de proximité et prévention.',
          dimensions: [{ categoryId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
          priorityAxes: ['san-1', 'san-9', 'san-7'],
        }
      }
      if (p.age >= 50) {
        return {
          id: 'sante_soins',
          label: 'Santé, soins & frais de santé',
          categoryId: 'sante',
          exposure: 'elevee',
          profileWeight: 72,
          profileReason: '50 ans et + : accès aux médecins, prévention et couverture des frais de santé.',
          dimensions: [{ categoryId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
          priorityAxes: ['san-1', 'san-7', 'san-9', 'san-4'],
        }
      }
      return {
        id: 'sante_soins',
        label: 'Santé, soins & frais de santé',
        categoryId: 'sante',
        exposure: 'moderee',
        profileWeight: 50,
        profileReason: 'Soins courants : délais médicaux, reste à charge et capacité hospitalière.',
        dimensions: [{ categoryId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
        priorityAxes: ['san-1', 'san-7', 'san-4'],
      }
    })()

    const educationConfig: ConfigPoleProfil = (() => {
      if (p.childCount >= 1) {
        return {
          id: 'education_ecole',
          label: 'École, éducation & études supérieures',
          categoryId: 'education',
          exposure: 'forte',
          profileWeight: 88,
          profileReason:
            p.children14PlusCount > 0
              ? 'Enfant(s) de 14 ans et + : lycée, voie professionnelle et enseignement supérieur.'
              : 'Enfant(s) à charge : école primaire, collège, effectifs par classe et périscolaire.',
          dimensions: [{ categoryId: 'education', dimensionIds: ['edu-d1', 'edu-d2', 'edu-d3', 'edu-d4'] }],
          priorityAxes:
            p.children14PlusCount > 0
              ? ['edu-10', 'edu-11', 'edu-12', 'edu-13']
              : ['edu-3', 'edu-4', 'edu-1', 'edu-8'],
        }
      }
      if (p.employmentStatus === 'etudiant_jeune' || p.age <= 24) {
        return {
          id: 'education_ecole',
          label: 'École, éducation & études supérieures',
          categoryId: 'education',
          exposure: 'forte',
          profileWeight: 88,
          profileReason: 'Jeune adulte ou étudiant(e) : accès au supérieur, bourses et vie étudiante.',
          dimensions: [{ categoryId: 'education', dimensionIds: ['edu-d1', 'edu-d2', 'edu-d3', 'edu-d4'] }],
          priorityAxes: ['edu-12', 'edu-13', 'edu-14'],
        }
      }
      return {
        id: 'education_ecole',
        label: 'École, éducation & études supérieures',
        categoryId: 'education',
        exposure: 'faible',
        profileWeight: 18,
        profileReason: 'Foyer sans enfant à charge ni statut étudiant : exposition indirecte.',
        dimensions: [{ categoryId: 'education', dimensionIds: ['edu-d1', 'edu-d2', 'edu-d3', 'edu-d4'] }],
        priorityAxes: ['edu-1', 'edu-3', 'edu-12'],
      }
    })()

    const petiteEnfanceConfig: ConfigPoleProfil = (() => {
      if (p.hasChildUnder3) {
        return {
          id: 'petite_enfance',
          label: 'Petite enfance & soutien familial',
          categoryId: 'famille',
          exposure: 'tres-forte',
          profileWeight: 95,
          profileReason: 'Enfant de moins de 3 ans ou naissance prévue : accueil du jeune enfant et congés.',
          dimensions: [{ categoryId: 'famille', dimensionIds: ['fam-d1', 'fam-d2', 'fam-d3'] }],
          priorityAxes: ['fam-4', 'fam-3', 'fam-1'],
        }
      }
      if (p.familyStatus === 'parent_isole') {
        return {
          id: 'petite_enfance',
          label: 'Petite enfance & soutien familial',
          categoryId: 'famille',
          exposure: 'forte',
          profileWeight: 86,
          profileReason: 'Parent isolé : soutien aux familles monoparentales et modes de garde.',
          dimensions: [{ categoryId: 'famille', dimensionIds: ['fam-d1', 'fam-d2', 'fam-d3'] }],
          priorityAxes: ['fam-1', 'fam-4', 'fam-3'],
        }
      }
      if (p.childCount >= 1) {
        return {
          id: 'petite_enfance',
          label: 'Petite enfance & soutien familial',
          categoryId: 'famille',
          exposure: 'elevee',
          profileWeight: 70,
          profileReason: 'Foyer avec enfant(s) : prestations familiales et conciliation vie pro/perso.',
          dimensions: [{ categoryId: 'famille', dimensionIds: ['fam-d1', 'fam-d2', 'fam-d3'] }],
          priorityAxes: ['fam-1', 'fam-4'],
        }
      }
      return {
        id: 'petite_enfance',
        label: 'Petite enfance & soutien familial',
        categoryId: 'famille',
        exposure: 'faible',
        profileWeight: 12,
        profileReason: 'Foyer sans enfant à charge : exposition faible aux dispositifs familiaux.',
        dimensions: [{ categoryId: 'famille', dimensionIds: ['fam-d1', 'fam-d2', 'fam-d3'] }],
        priorityAxes: ['fam-1', 'fam-4'],
      }
    })()

    const logementConfig: ConfigPoleProfil = (() => {
      if (p.housing === 'locataire_hlm') {
        return {
          id: 'logement_public',
          label: 'Logement, loyers & parc social',
          categoryId: 'logement',
          exposure: 'forte',
          profileWeight: 85,
          profileReason: 'Locataire HLM : construction sociale, quotas communaux et aides au logement.',
          dimensions: [{ categoryId: 'logement', dimensionIds: ['log-d1', 'log-d2', 'log-d3', 'log-d4'] }],
          priorityAxes: ['log-4', 'log-5', 'log-11', 'log-7'],
        }
      }
      if (p.housing === 'locataire_prive') {
        return {
          id: 'logement_public',
          label: 'Logement, loyers & parc social',
          categoryId: 'logement',
          exposure: 'forte',
          profileWeight: 82,
          profileReason: 'Locataire du parc privé : encadrement des loyers, APL et offre locative.',
          dimensions: [{ categoryId: 'logement', dimensionIds: ['log-d1', 'log-d2', 'log-d3', 'log-d4'] }],
          priorityAxes: ['log-7', 'log-11', 'log-1', 'log-6'],
        }
      }
      if (p.age < 30 && p.housing !== 'proprietaire') {
        return {
          id: 'logement_public',
          label: 'Logement, loyers & parc social',
          categoryId: 'logement',
          exposure: 'elevee',
          profileWeight: 72,
          profileReason: 'Jeune actif (< 30 ans) non propriétaire : accès au logement, loyers et garanties.',
          dimensions: [{ categoryId: 'logement', dimensionIds: ['log-d1', 'log-d2', 'log-d3', 'log-d4'] }],
          priorityAxes: ['log-7', 'log-11', 'log-6'],
        }
      }
      return {
        id: 'logement_public',
        label: 'Logement, loyers & parc social',
        categoryId: 'logement',
        exposure: 'moderee',
        profileWeight: 38,
        profileReason: 'Logement & rénovation : construction neuve et performance énergétique.',
        dimensions: [{ categoryId: 'logement', dimensionIds: ['log-d1', 'log-d2', 'log-d3', 'log-d4'] }],
        priorityAxes: ['log-1', 'log-9'],
      }
    })()

    const territoiresConfig: ConfigPoleProfil = (() => {
      if (p.highEnergySpending) {
        return {
          id: 'territoires_mobilites',
          label: 'Transports & services publics de proximité',
          categoryId: 'territoires',
          exposure: 'forte',
          profileWeight: 80,
          profileReason: 'Forte dépense énergie/carburant : offre de transports collectifs et services locaux.',
          dimensions: [{ categoryId: 'territoires', dimensionIds: ['ter-d1', 'ter-d2'] }],
          priorityAxes: ['ter-6', 'ter-3'],
        }
      }
      if (p.age >= 65) {
        return {
          id: 'territoires_mobilites',
          label: 'Transports & services publics de proximité',
          categoryId: 'territoires',
          exposure: 'elevee',
          profileWeight: 68,
          profileReason: '65 ans et + : maintien des services publics de proximité et mobilités du quotidien.',
          dimensions: [{ categoryId: 'territoires', dimensionIds: ['ter-d1', 'ter-d2'] }],
          priorityAxes: ['ter-3', 'ter-6'],
        }
      }
      return {
        id: 'territoires_mobilites',
        label: 'Transports & services publics de proximité',
        categoryId: 'territoires',
        exposure: 'moderee',
        profileWeight: 45,
        profileReason: 'Accès territorial : guichets publics de proximité et transports régionaux.',
        dimensions: [{ categoryId: 'territoires', dimensionIds: ['ter-d1', 'ter-d2'] }],
        priorityAxes: ['ter-3', 'ter-6'],
      }
    })()

    const emploiConfig: ConfigPoleProfil = (() => {
      if (p.employmentStatus === 'sans_emploi') {
        return {
          id: 'emploi_formation',
          label: 'Emploi, chômage & formation',
          categoryId: 'emploi',
          exposure: 'tres-forte',
          profileWeight: 96,
          profileReason: 'Sans emploi : indemnisation chômage, accompagnement vers l’emploi et formation.',
          dimensions: [{ categoryId: 'emploi', dimensionIds: ['emp-d2', 'emp-d3', 'emp-d4'] }],
          priorityAxes: ['emp-4', 'emp-15', 'emp-6', 'emp-9'],
        }
      }
      if (
        p.employmentStatus === 'salarie_prive' ||
        p.employmentStatus === 'fonctionnaire' ||
        p.employmentStatus === 'independant'
      ) {
        return {
          id: 'emploi_formation',
          label: 'Emploi, chômage & formation',
          categoryId: 'emploi',
          exposure: 'moderee',
          profileWeight: 55,
          profileReason:
            p.age >= 50
              ? 'Actif de 50 ans et + : maintien en emploi des seniors, formation et chômage.'
              : 'Actif en emploi : formation professionnelle, droits au chômage et accompagnement.',
          dimensions: [{ categoryId: 'emploi', dimensionIds: ['emp-d2', 'emp-d3', 'emp-d4'] }],
          priorityAxes:
            p.age >= 50 ? ['emp-8', 'emp-6', 'emp-4'] : ['emp-6', 'emp-4', 'emp-15'],
        }
      }
      if (p.employmentStatus === 'etudiant_jeune') {
        return {
          id: 'emploi_formation',
          label: 'Emploi, chômage & formation',
          categoryId: 'emploi',
          exposure: 'moderee',
          profileWeight: 48,
          profileReason: 'Étudiant ou jeune actif : apprentissage, formation et entrée sur le marché du travail.',
          dimensions: [{ categoryId: 'emploi', dimensionIds: ['emp-d2', 'emp-d3', 'emp-d4'] }],
          priorityAxes: ['emp-6', 'emp-4', 'emp-15'],
        }
      }
      return {
        id: 'emploi_formation',
        label: 'Emploi, chômage & formation',
        categoryId: 'emploi',
        exposure: 'faible',
        profileWeight: 10,
        profileReason: 'Retraité(e) : exposition faible aux règles d’emploi et d’assurance chômage.',
        dimensions: [{ categoryId: 'emploi', dimensionIds: ['emp-d2', 'emp-d3', 'emp-d4'] }],
        priorityAxes: ['emp-8', 'emp-6'],
      }
    })()

    const securiteConfig: ConfigPoleProfil = {
      id: 'securite_justice',
      label: 'Sécurité & justice du quotidien',
      categoryId: 'securite',
      exposure: p.age >= 65 && p.familyStatus !== 'couple' ? 'elevee' : 'moderee',
      profileWeight: p.age >= 65 && p.familyStatus !== 'couple' ? 62 : 42,
      profileReason:
        p.age >= 65 && p.familyStatus !== 'couple'
          ? 'Personne seule de 65 ans et + : sécurité du quotidien, police de proximité et justice rapide.'
          : 'Sécurité publique, police de proximité et délais de justice au quotidien.',
      dimensions: [
        { categoryId: 'securite', dimensionIds: ['sec-d1'] },
        { categoryId: 'justice', dimensionIds: ['jus-d2', 'jus-d4'] },
      ],
      priorityAxes: ['sec-1', 'jus-1', 'jus-2'],
    }

    const configs: readonly ConfigPoleProfil[] = [
      santeConfig,
      educationConfig,
      petiteEnfanceConfig,
      logementConfig,
      territoiresConfig,
      emploiConfig,
      securiteConfig,
    ]

    const poles: HouseholdPublicServiceImpact[] = configs.map((cfg) => {
      const scoreFond = computeDimensionAverage(cfg.dimensions, candidatId, comparaison)
      return {
        id: cfg.id,
        label: cfg.label,
        categoryId: cfg.categoryId,
        exposure: cfg.exposure,
        profileWeight: cfg.profileWeight,
        profileReason: cfg.profileReason,
        substanceScore: scoreFond,
        trend: inferPoleTrend(scoreFond),
        keyMeasures: extractKeyMeasures(cfg.priorityAxes, cfg.categoryId, candidatId),
      }
    })

    poles.sort((a, b) => {
      if (b.profileWeight !== a.profileWeight) return b.profileWeight - a.profileWeight
      return a.id.localeCompare(b.id)
    })

    return poles
  }

  return {
    evaluateCandidatePublicServiceImpacts: evaluateCandidatePublicServiceImpacts
  }
}
