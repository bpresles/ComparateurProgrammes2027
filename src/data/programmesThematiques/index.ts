import type { CategorieProgrammeId, DonneesCategorieProgramme } from '../../model/programmesTypes'
import { DONNEES_CULTURE } from './culture'
import { DONNEES_DEFENSE } from './defense'
import { DONNEES_DEMOCRATIE } from './democratie'
import { DONNEES_ECOLOGIE } from './ecologie'
import { DONNEES_ECONOMIE } from './economie'
import { DONNEES_EDUCATION } from './education'
import { DONNEES_EMPLOI } from './emploi'
import { DONNEES_FINANCES_PUBLIQUES } from './financesPubliques'
import { DONNEES_RETRAITE } from './retraite'
import { DONNEES_SANTE } from './sante'

export { CATEGORIES_PROGRAMMES, CATEGORIES_PROGRAMMES_PAR_ID } from './categories'

/** Agrégation typée des 10 catégories × 15 axes × 7 candidats (1 050 mesures sourcées). Zéro logique ici. */
export const PROGRAMMES_THEMATIQUES: Record<CategorieProgrammeId, DonneesCategorieProgramme> = {
  economie: DONNEES_ECONOMIE,
  emploi: DONNEES_EMPLOI,
  ecologie: DONNEES_ECOLOGIE,
  education: DONNEES_EDUCATION,
  sante: DONNEES_SANTE,
  retraite: DONNEES_RETRAITE,
  democratie: DONNEES_DEMOCRATIE,
  finances_publiques: DONNEES_FINANCES_PUBLIQUES,
  culture: DONNEES_CULTURE,
  defense: DONNEES_DEFENSE,
}
