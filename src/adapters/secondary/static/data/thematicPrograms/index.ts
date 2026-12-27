import type { ProgramCategoryId, ProgramCategoryData } from '../../../../../domain/programs/types'
import { CULTURE_DATA } from './culture'
import { DEFENSE_DATA } from './defense'
import { DEMOCRACY_DATA } from './democracy'
import { ECOLOGY_DATA } from './ecology'
import { ECONOMY_DATA } from './economy'
import { EDUCATION_DATA } from './education'
import { EMPLOYMENT_DATA } from './employment'
import { PUBLIC_FINANCES_DATA } from './publicFinances'
import { PENSIONS_DATA } from './pensions'
import { HEALTH_DATA } from './health'
import { FOREIGN_AFFAIRS_DATA } from './foreignAffairs'
import { TERRITORIES_DATA } from './territories'
import { HOUSING_DATA } from './housing'
import { SOCIETY_DATA } from './society'
import { FAMILY_DATA } from './family'
import { IMMIGRATION_DATA } from './immigration'
import { JUSTICE_DATA } from './justice'
import { SECURITY_DATA } from './security'

export {
  PROGRAM_CATEGORIES,
  PROGRAM_CATEGORIES_BY_ID,
  AXES_PER_CATEGORY_LABEL,
  DIMENSIONS_PER_CATEGORY_LABEL,
  DOMAIN_WEIGHT_LABEL,
  TOTAL_AXES_COUNT,
  CATEGORIES_COUNT,
} from './categories'

/** Agrégation typée des catégories × axes × candidats (mesures sourcées). Zéro logique ici. */
export const THEMATIC_PROGRAMS: Record<ProgramCategoryId, ProgramCategoryData> = {
  economie: ECONOMY_DATA,
  emploi: EMPLOYMENT_DATA,
  ecologie: ECOLOGY_DATA,
  education: EDUCATION_DATA,
  sante: HEALTH_DATA,
  retraite: PENSIONS_DATA,
  democratie: DEMOCRACY_DATA,
  finances_publiques: PUBLIC_FINANCES_DATA,
  culture: CULTURE_DATA,
  defense: DEFENSE_DATA,
  securite: SECURITY_DATA,
  justice: JUSTICE_DATA,
  immigration: IMMIGRATION_DATA,
  famille: FAMILY_DATA,
  societe: SOCIETY_DATA,
  logement: HOUSING_DATA,
  territoires: TERRITORIES_DATA,
  affaires_etrangeres: FOREIGN_AFFAIRS_DATA,
}
