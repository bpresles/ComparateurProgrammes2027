import { PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import type { ComparaisonComplete } from './comparateur'
import { calculerEvaluationCategorie } from './evaluationProgrammes'
import { normaliserProfilFoyer, type ProfilFoyer } from './fiscaliteFoyer'
import type { CategorieProgrammeId, MesureThematique } from './programmesTypes'
import type { CandidatId } from './types'

/**
 * Évaluation qualitative des impacts sur les services publics les plus sollicités
 * par le profil du foyer (Pilier complémentaire non additionné aux montants en euros).
 * Zéro note inventée : s'appuie exclusivement sur `PROGRAMMES_THEMATIQUES` et
 * `calculerEvaluationCategorie`. Zéro dépendance DOM/React.
 */

export type NiveauExpositionServicePublic =
  | 'tres-forte'
  | 'forte'
  | 'elevee'
  | 'moderee'
  | 'faible'

export interface MesureServicePublicResume {
  readonly axeId: string
  readonly titre: string
  readonly badgeChiffre?: string
  readonly tendance: 'favorable' | 'mitige' | 'defavorable' | 'neutre'
  readonly nonPrecise: boolean
}

export interface ImpactServicePublicFoyer {
  readonly id: string
  readonly label: string
  readonly categorieId: CategorieProgrammeId
  readonly exposition: NiveauExpositionServicePublic
  readonly poidsProfil: number
  readonly raisonProfil: string
  readonly scoreFond: number
  readonly tendance: 'favorable' | 'intermediaire' | 'vigilance'
  readonly mesuresCles: readonly MesureServicePublicResume[]
}

function deduireTendanceMesure(
  mesure: MesureThematique,
): MesureServicePublicResume['tendance'] {
  const impacts = mesure.impactsFond
  if (!impacts || impacts.length === 0) return 'neutre'
  const aPositif = impacts.some((imp) => imp.amplitude > 0)
  const aNegatif = impacts.some((imp) => imp.amplitude < 0)
  if (aPositif && aNegatif) return 'mitige'
  if (aPositif) return 'favorable'
  if (aNegatif) return 'defavorable'
  return 'neutre'
}

function deduireTendancePole(scoreFond: number): ImpactServicePublicFoyer['tendance'] {
  if (scoreFond >= 60) return 'favorable'
  if (scoreFond < 48) return 'vigilance'
  return 'intermediaire'
}

function calculerMoyenneDimensions(
  sources: readonly { categorieId: CategorieProgrammeId; dimensionIds: readonly string[] }[],
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): number {
  const notes: number[] = []
  for (const src of sources) {
    const ev = calculerEvaluationCategorie(src.categorieId, candidatId, comparaison)
    for (const d of ev.evaluationFond.dimensions) {
      if (src.dimensionIds.includes(d.dimensionId)) {
        notes.push(d.max > 0 ? (100 * d.score) / d.max : 50)
      }
    }
  }
  if (notes.length === 0) return 50
  return notes.reduce((acc, v) => acc + v, 0) / notes.length
}

function categoriePourAxe(axeId: string, defaut: CategorieProgrammeId): CategorieProgrammeId {
  if (axeId.startsWith('jus-')) return 'justice'
  if (axeId.startsWith('sec-')) return 'securite'
  return defaut
}

function extraireMesuresCles(
  axeIds: readonly string[],
  categorieDefaut: CategorieProgrammeId,
  candidatId: CandidatId,
): readonly MesureServicePublicResume[] {
  const resumes: MesureServicePublicResume[] = []
  for (const axeId of axeIds) {
    if (resumes.length >= 3) break
    const cat = categoriePourAxe(axeId, categorieDefaut)
    const mesure = PROGRAMMES_THEMATIQUES[cat].mesuresParCandidat[candidatId].find(
      (m) => m.axeId === axeId,
    )
    if (!mesure) continue
    resumes.push({
      axeId: mesure.axeId,
      titre: mesure.titre,
      badgeChiffre: mesure.badgeChiffre,
      tendance: deduireTendanceMesure(mesure),
      nonPrecise: mesure.niveauPrecision === 'non-precise',
    })
  }
  return resumes
}

interface ConfigPoleProfil {
  readonly id: string
  readonly label: string
  readonly categorieId: CategorieProgrammeId
  readonly exposition: NiveauExpositionServicePublic
  readonly poidsProfil: number
  readonly raisonProfil: string
  readonly dimensions: readonly { categorieId: CategorieProgrammeId; dimensionIds: readonly string[] }[]
  readonly axesPrioritaires: readonly string[]
}

export function evaluerImpactsServicesPublicsCandidat(
  profil: ProfilFoyer,
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): readonly ImpactServicePublicFoyer[] {
  const p = normaliserProfilFoyer(profil)

  const santeConfig: ConfigPoleProfil = (() => {
    if (p.age >= 75) {
      return {
        id: 'sante_soins',
        label: 'Santé, soins & frais de santé',
        categorieId: 'sante',
        exposition: 'tres-forte',
        poidsProfil: 100,
        raisonProfil: 'Âge 75 ans et + : forte sollicitation des soins, de l’hôpital et de l’autonomie.',
        dimensions: [{ categorieId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
        axesPrioritaires: ['san-7', 'san-11', 'san-4', 'san-1'],
      }
    }
    if (p.age >= 65 || p.statutPro === 'retraite') {
      return {
        id: 'sante_soins',
        label: 'Santé, soins & frais de santé',
        categorieId: 'sante',
        exposition: 'forte',
        poidsProfil: 92,
        raisonProfil: 'Senior ou retraité(e) : accès aux soins, reste à charge et grand âge prioritaires.',
        dimensions: [{ categorieId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
        axesPrioritaires: ['san-7', 'san-1', 'san-4', 'san-11'],
      }
    }
    if (p.aEnfantMoins3Ans) {
      return {
        id: 'sante_soins',
        label: 'Santé, soins & frais de santé',
        categorieId: 'sante',
        exposition: 'elevee',
        poidsProfil: 75,
        raisonProfil: 'Jeune enfant au foyer : suivi pédiatrique, médecins de proximité et prévention.',
        dimensions: [{ categorieId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
        axesPrioritaires: ['san-1', 'san-9', 'san-7'],
      }
    }
    if (p.age >= 50) {
      return {
        id: 'sante_soins',
        label: 'Santé, soins & frais de santé',
        categorieId: 'sante',
        exposition: 'elevee',
        poidsProfil: 72,
        raisonProfil: '50 ans et + : accès aux médecins, prévention et couverture des frais de santé.',
        dimensions: [{ categorieId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
        axesPrioritaires: ['san-1', 'san-7', 'san-9', 'san-4'],
      }
    }
    return {
      id: 'sante_soins',
      label: 'Santé, soins & frais de santé',
      categorieId: 'sante',
      exposition: 'moderee',
      poidsProfil: 50,
      raisonProfil: 'Soins courants : délais médicaux, reste à charge et capacité hospitalière.',
      dimensions: [{ categorieId: 'sante', dimensionIds: ['san-d1', 'san-d2', 'san-d3'] }],
      axesPrioritaires: ['san-1', 'san-7', 'san-4'],
    }
  })()

  const educationConfig: ConfigPoleProfil = (() => {
    if (p.nbEnfants >= 1) {
      return {
        id: 'education_ecole',
        label: 'École, éducation & études supérieures',
        categorieId: 'education',
        exposition: 'forte',
        poidsProfil: 88,
        raisonProfil:
          p.nbEnfants14Plus > 0
            ? 'Enfant(s) de 14 ans et + : lycée, voie professionnelle et enseignement supérieur.'
            : 'Enfant(s) à charge : école primaire, collège, effectifs par classe et périscolaire.',
        dimensions: [{ categorieId: 'education', dimensionIds: ['edu-d1', 'edu-d2', 'edu-d3', 'edu-d4'] }],
        axesPrioritaires:
          p.nbEnfants14Plus > 0
            ? ['edu-10', 'edu-11', 'edu-12', 'edu-13']
            : ['edu-3', 'edu-4', 'edu-1', 'edu-8'],
      }
    }
    if (p.statutPro === 'etudiant_jeune' || p.age <= 24) {
      return {
        id: 'education_ecole',
        label: 'École, éducation & études supérieures',
        categorieId: 'education',
        exposition: 'forte',
        poidsProfil: 88,
        raisonProfil: 'Jeune adulte ou étudiant(e) : accès au supérieur, bourses et vie étudiante.',
        dimensions: [{ categorieId: 'education', dimensionIds: ['edu-d1', 'edu-d2', 'edu-d3', 'edu-d4'] }],
        axesPrioritaires: ['edu-12', 'edu-13', 'edu-14'],
      }
    }
    return {
      id: 'education_ecole',
      label: 'École, éducation & études supérieures',
      categorieId: 'education',
      exposition: 'faible',
      poidsProfil: 18,
      raisonProfil: 'Foyer sans enfant à charge ni statut étudiant : exposition indirecte.',
      dimensions: [{ categorieId: 'education', dimensionIds: ['edu-d1', 'edu-d2', 'edu-d3', 'edu-d4'] }],
      axesPrioritaires: ['edu-1', 'edu-3', 'edu-12'],
    }
  })()

  const petiteEnfanceConfig: ConfigPoleProfil = (() => {
    if (p.aEnfantMoins3Ans) {
      return {
        id: 'petite_enfance',
        label: 'Petite enfance & soutien familial',
        categorieId: 'famille',
        exposition: 'tres-forte',
        poidsProfil: 95,
        raisonProfil: 'Enfant de moins de 3 ans ou naissance prévue : accueil du jeune enfant et congés.',
        dimensions: [{ categorieId: 'famille', dimensionIds: ['fam-d1', 'fam-d2', 'fam-d3'] }],
        axesPrioritaires: ['fam-4', 'fam-3', 'fam-1'],
      }
    }
    if (p.situationFamiliale === 'parent_isole') {
      return {
        id: 'petite_enfance',
        label: 'Petite enfance & soutien familial',
        categorieId: 'famille',
        exposition: 'forte',
        poidsProfil: 86,
        raisonProfil: 'Parent isolé : soutien aux familles monoparentales et modes de garde.',
        dimensions: [{ categorieId: 'famille', dimensionIds: ['fam-d1', 'fam-d2', 'fam-d3'] }],
        axesPrioritaires: ['fam-1', 'fam-4', 'fam-3'],
      }
    }
    if (p.nbEnfants >= 1) {
      return {
        id: 'petite_enfance',
        label: 'Petite enfance & soutien familial',
        categorieId: 'famille',
        exposition: 'elevee',
        poidsProfil: 70,
        raisonProfil: 'Foyer avec enfant(s) : prestations familiales et conciliation vie pro/perso.',
        dimensions: [{ categorieId: 'famille', dimensionIds: ['fam-d1', 'fam-d2', 'fam-d3'] }],
        axesPrioritaires: ['fam-1', 'fam-4'],
      }
    }
    return {
      id: 'petite_enfance',
      label: 'Petite enfance & soutien familial',
      categorieId: 'famille',
      exposition: 'faible',
      poidsProfil: 12,
      raisonProfil: 'Foyer sans enfant à charge : exposition faible aux dispositifs familiaux.',
      dimensions: [{ categorieId: 'famille', dimensionIds: ['fam-d1', 'fam-d2', 'fam-d3'] }],
      axesPrioritaires: ['fam-1', 'fam-4'],
    }
  })()

  const logementConfig: ConfigPoleProfil = (() => {
    if (p.logement === 'locataire_hlm') {
      return {
        id: 'logement_public',
        label: 'Logement, loyers & parc social',
        categorieId: 'logement',
        exposition: 'forte',
        poidsProfil: 85,
        raisonProfil: 'Locataire HLM : construction sociale, quotas communaux et aides au logement.',
        dimensions: [{ categorieId: 'logement', dimensionIds: ['log-d1', 'log-d2', 'log-d3', 'log-d4'] }],
        axesPrioritaires: ['log-4', 'log-5', 'log-11', 'log-7'],
      }
    }
    if (p.logement === 'locataire_prive') {
      return {
        id: 'logement_public',
        label: 'Logement, loyers & parc social',
        categorieId: 'logement',
        exposition: 'forte',
        poidsProfil: 82,
        raisonProfil: 'Locataire du parc privé : encadrement des loyers, APL et offre locative.',
        dimensions: [{ categorieId: 'logement', dimensionIds: ['log-d1', 'log-d2', 'log-d3', 'log-d4'] }],
        axesPrioritaires: ['log-7', 'log-11', 'log-1', 'log-6'],
      }
    }
    if (p.age < 30 && p.logement !== 'proprietaire') {
      return {
        id: 'logement_public',
        label: 'Logement, loyers & parc social',
        categorieId: 'logement',
        exposition: 'elevee',
        poidsProfil: 72,
        raisonProfil: 'Jeune actif (< 30 ans) non propriétaire : accès au logement, loyers et garanties.',
        dimensions: [{ categorieId: 'logement', dimensionIds: ['log-d1', 'log-d2', 'log-d3', 'log-d4'] }],
        axesPrioritaires: ['log-7', 'log-11', 'log-6'],
      }
    }
    return {
      id: 'logement_public',
      label: 'Logement, loyers & parc social',
      categorieId: 'logement',
      exposition: 'moderee',
      poidsProfil: 38,
      raisonProfil: 'Logement & rénovation : construction neuve et performance énergétique.',
      dimensions: [{ categorieId: 'logement', dimensionIds: ['log-d1', 'log-d2', 'log-d3', 'log-d4'] }],
      axesPrioritaires: ['log-1', 'log-9'],
    }
  })()

  const territoiresConfig: ConfigPoleProfil = (() => {
    if (p.forteDepenseEnergie) {
      return {
        id: 'territoires_mobilites',
        label: 'Transports & services publics de proximité',
        categorieId: 'territoires',
        exposition: 'forte',
        poidsProfil: 80,
        raisonProfil: 'Forte dépense énergie/carburant : offre de transports collectifs et services locaux.',
        dimensions: [{ categorieId: 'territoires', dimensionIds: ['ter-d1', 'ter-d2'] }],
        axesPrioritaires: ['ter-6', 'ter-3'],
      }
    }
    if (p.age >= 65) {
      return {
        id: 'territoires_mobilites',
        label: 'Transports & services publics de proximité',
        categorieId: 'territoires',
        exposition: 'elevee',
        poidsProfil: 68,
        raisonProfil: '65 ans et + : maintien des services publics de proximité et mobilités du quotidien.',
        dimensions: [{ categorieId: 'territoires', dimensionIds: ['ter-d1', 'ter-d2'] }],
        axesPrioritaires: ['ter-3', 'ter-6'],
      }
    }
    return {
      id: 'territoires_mobilites',
      label: 'Transports & services publics de proximité',
      categorieId: 'territoires',
      exposition: 'moderee',
      poidsProfil: 45,
      raisonProfil: 'Accès territorial : guichets publics de proximité et transports régionaux.',
      dimensions: [{ categorieId: 'territoires', dimensionIds: ['ter-d1', 'ter-d2'] }],
      axesPrioritaires: ['ter-3', 'ter-6'],
    }
  })()

  const emploiConfig: ConfigPoleProfil = (() => {
    if (p.statutPro === 'sans_emploi') {
      return {
        id: 'emploi_formation',
        label: 'Emploi, chômage & formation',
        categorieId: 'emploi',
        exposition: 'tres-forte',
        poidsProfil: 96,
        raisonProfil: 'Sans emploi : indemnisation chômage, accompagnement vers l’emploi et formation.',
        dimensions: [{ categorieId: 'emploi', dimensionIds: ['emp-d2', 'emp-d3', 'emp-d4'] }],
        axesPrioritaires: ['emp-4', 'emp-15', 'emp-6', 'emp-9'],
      }
    }
    if (
      p.statutPro === 'salarie_prive' ||
      p.statutPro === 'fonctionnaire' ||
      p.statutPro === 'independant'
    ) {
      return {
        id: 'emploi_formation',
        label: 'Emploi, chômage & formation',
        categorieId: 'emploi',
        exposition: 'moderee',
        poidsProfil: 55,
        raisonProfil:
          p.age >= 50
            ? 'Actif de 50 ans et + : maintien en emploi des seniors, formation et chômage.'
            : 'Actif en emploi : formation professionnelle, droits au chômage et accompagnement.',
        dimensions: [{ categorieId: 'emploi', dimensionIds: ['emp-d2', 'emp-d3', 'emp-d4'] }],
        axesPrioritaires:
          p.age >= 50 ? ['emp-8', 'emp-6', 'emp-4'] : ['emp-6', 'emp-4', 'emp-15'],
      }
    }
    if (p.statutPro === 'etudiant_jeune') {
      return {
        id: 'emploi_formation',
        label: 'Emploi, chômage & formation',
        categorieId: 'emploi',
        exposition: 'moderee',
        poidsProfil: 48,
        raisonProfil: 'Étudiant ou jeune actif : apprentissage, formation et entrée sur le marché du travail.',
        dimensions: [{ categorieId: 'emploi', dimensionIds: ['emp-d2', 'emp-d3', 'emp-d4'] }],
        axesPrioritaires: ['emp-6', 'emp-4', 'emp-15'],
      }
    }
    return {
      id: 'emploi_formation',
      label: 'Emploi, chômage & formation',
      categorieId: 'emploi',
      exposition: 'faible',
      poidsProfil: 10,
      raisonProfil: 'Retraité(e) : exposition faible aux règles d’emploi et d’assurance chômage.',
      dimensions: [{ categorieId: 'emploi', dimensionIds: ['emp-d2', 'emp-d3', 'emp-d4'] }],
      axesPrioritaires: ['emp-8', 'emp-6'],
    }
  })()

  const securiteConfig: ConfigPoleProfil = {
    id: 'securite_justice',
    label: 'Sécurité & justice du quotidien',
    categorieId: 'securite',
    exposition: p.age >= 65 && p.situationFamiliale !== 'couple' ? 'elevee' : 'moderee',
    poidsProfil: p.age >= 65 && p.situationFamiliale !== 'couple' ? 62 : 42,
    raisonProfil:
      p.age >= 65 && p.situationFamiliale !== 'couple'
        ? 'Personne seule de 65 ans et + : sécurité du quotidien, police de proximité et justice rapide.'
        : 'Sécurité publique, police de proximité et délais de justice au quotidien.',
    dimensions: [
      { categorieId: 'securite', dimensionIds: ['sec-d1'] },
      { categorieId: 'justice', dimensionIds: ['jus-d2', 'jus-d4'] },
    ],
    axesPrioritaires: ['sec-1', 'jus-1', 'jus-2'],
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

  const poles: ImpactServicePublicFoyer[] = configs.map((cfg) => {
    const scoreFond = calculerMoyenneDimensions(cfg.dimensions, candidatId, comparaison)
    return {
      id: cfg.id,
      label: cfg.label,
      categorieId: cfg.categorieId,
      exposition: cfg.exposition,
      poidsProfil: cfg.poidsProfil,
      raisonProfil: cfg.raisonProfil,
      scoreFond,
      tendance: deduireTendancePole(scoreFond),
      mesuresCles: extraireMesuresCles(cfg.axesPrioritaires, cfg.categorieId, candidatId),
    }
  })

  poles.sort((a, b) => {
    if (b.poidsProfil !== a.poidsProfil) return b.poidsProfil - a.poidsProfil
    return a.id.localeCompare(b.id)
  })

  return poles
}
