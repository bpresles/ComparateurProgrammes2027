import { useEffect, useState } from 'react'

export type AsyncLoadState<T> =
  | { status: 'chargement' }
  | { status: 'pret'; value: T }
  | { status: 'erreur' }

/** Exécute une lecture asynchrone et ignore son résultat si la demande a changé entre-temps. */
export function useAsyncLoad<T>(charger: () => Promise<T>): AsyncLoadState<T> {
  const [dernier, setDernier] = useState<{
    load: () => Promise<T>
    state: AsyncLoadState<T>
  } | null>(null)

  useEffect(() => {
    let actif = true
    charger().then(
      (valeur) => {
        if (actif) setDernier({ load: charger, state: { status: 'pret', value: valeur } })
      },
      () => {
        if (actif) setDernier({ load: charger, state: { status: 'erreur' } })
      },
    )
    return () => {
      actif = false
    }
  }, [charger])

  return dernier?.load === charger ? dernier.state : { status: 'chargement' }
}
