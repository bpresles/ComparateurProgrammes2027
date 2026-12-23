import { useEffect, useState } from 'react'

export type Chargement<T> =
  | { statut: 'chargement' }
  | { statut: 'pret'; valeur: T }
  | { statut: 'erreur' }

/** Charge une donnée côté navigateur ; `charger` doit être stable (useCallback). */
export function useChargement<T>(charger: () => Promise<T>): Chargement<T> {
  const [resultat, setResultat] = useState<{
    charger: () => Promise<T>
    etat: Chargement<T>
  } | null>(null)

  useEffect(() => {
    let actif = true
    const publier = (etat: Chargement<T>) => {
      if (actif) setResultat({ charger, etat })
    }
    charger().then(
      (valeur) => publier({ statut: 'pret', valeur }),
      () => publier({ statut: 'erreur' }),
    )
    return () => {
      actif = false
    }
  }, [charger])

  // Une réponse d’une demande précédente n’est jamais affichée.
  return resultat?.charger === charger ? resultat.etat : { statut: 'chargement' }
}
