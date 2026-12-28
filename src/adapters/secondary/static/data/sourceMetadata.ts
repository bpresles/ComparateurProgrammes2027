import type { SourceReference } from '../../../../domain/shared/types'

/** Métadonnées légères du registre des sources (sans les 670 entrées bibliographiques). */
export const VERIFICATION_DATE = '27/12/2026'

/** Nombre total d'entrées du registre complet `SOURCES` (vérifié par test). */
export const SOURCE_COUNT = 670

export const SOURCE_CATEGORY_LABELS: Record<SourceReference['category'], string> = {
  programme: 'Programmes des candidats et chiffrages associés',
  institution: 'Statistiques publiques et institutions budgétaires',
  'institution-sectorielle': 'Référentiels institutionnels sectoriels (climat, énergie, éducation, santé, droit, culture, défense)',
  'academique-macro-dette': 'Modèles macroéconomiques, multiplicateurs et dette publique',
  'academique-distribution': 'Inégalités, pauvreté, pouvoir d’achat et microsimulation',
  'academique-salaire-emploi': 'Salaire minimum, exonérations sociales et marché du travail',
  'academique-fiscalite-patrimoine': 'Fiscalité du capital, hauts patrimoines et mobilité fiscale',
  'academique-retraites': 'Système de retraites et démographie',
  'academique-prix-marches': 'Formation des prix et régulation énergétique',
  'academique-sectoriel': 'Littérature académique et évaluations sectorielles (santé, éducation, écologie, défense, démocratie, culture)',
}
