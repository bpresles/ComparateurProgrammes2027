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
import { DONNEES_AFFAIRES_ETRANGERES } from './affairesEtrangeres'
import { DONNEES_TERRITOIRES } from './territoires'
import { DONNEES_LOGEMENT } from './logement'
import { DONNEES_SOCIETE } from './societe'
import { DONNEES_FAMILLE } from './famille'
import { DONNEES_IMMIGRATION } from './immigration'
import { DONNEES_JUSTICE } from './justice'
import { DONNEES_SECURITE } from './securite'

export {
  CATEGORIES_PROGRAMMES,
  CATEGORIES_PROGRAMMES_PAR_ID,
  LIBELLE_AXES_PAR_RUBRIQUE,
  LIBELLE_DIMENSIONS_PAR_RUBRIQUE,
  LIBELLE_POIDS_DOMAINE,
  NB_AXES_TOTAL,
  NB_CATEGORIES,
} from './categories'

/** Agrégation typée des catégories × axes × candidats (mesures sourcées). Zéro logique ici. */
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
  securite: DONNEES_SECURITE,
  justice: DONNEES_JUSTICE,
  immigration: DONNEES_IMMIGRATION,
  famille: DONNEES_FAMILLE,
  societe: DONNEES_SOCIETE,
  logement: DONNEES_LOGEMENT,
  territoires: DONNEES_TERRITOIRES,
  affaires_etrangeres: DONNEES_AFFAIRES_ETRANGERES,
}
