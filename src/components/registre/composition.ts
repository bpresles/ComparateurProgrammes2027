/** Assemblage des cas d’usage du registre avec leur source de données. */
import {
  CompterMesuresAxe,
  ConsulterMesuresAxe,
  MesurerCouverture,
} from '../../application/consulterRegistre'
import { CATEGORIES_PROGRAMMES_PAR_ID, PROGRAMMES_THEMATIQUES } from '../../data/programmesThematiques'
import { creerRegistreHttp } from '../../infra/registreHttp'
import { fichesDuCandidat } from '../../model/registre'

const registre = creerRegistreHttp({ base: '/', requete: (url) => fetch(url) })

export const consulterMesuresAxe = new ConsulterMesuresAxe({
  registre,
  axesParCategorie: CATEGORIES_PROGRAMMES_PAR_ID,
})
export const compterMesuresAxe = new CompterMesuresAxe({ registre })
export const mesurerCouverture = new MesurerCouverture({
  registre,
  fiches: (candidatId) => fichesDuCandidat(PROGRAMMES_THEMATIQUES, candidatId),
})
