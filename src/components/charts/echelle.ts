/** Échelle linéaire simple, graduations propres et placement d'étiquettes sans chevauchement. */

export function echelle(d0: number, d1: number, r0: number, r1: number) {
  const span = d1 - d0 || 1
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0)
}

export function graduations(min: number, max: number, cible = 5): number[] {
  const span = max - min || 1
  const brut = span / cible
  const mag = Math.pow(10, Math.floor(Math.log10(brut)))
  const norm = brut / mag
  const pas = (norm >= 5 ? 5 : norm >= 2 ? 2 : 1) * mag
  const out: number[] = []
  for (let v = Math.ceil(min / pas) * pas; v <= max + 1e-9; v += pas) {
    out.push(Math.round(v / pas) * pas)
  }
  return out
}

export function bornes(valeurs: number[], marge = 0.1): [number, number] {
  if (valeurs.length === 0) return [0, 10]
  const lo = Math.min(...valeurs)
  const hi = Math.max(...valeurs)
  const m = (hi - lo || 1) * marge
  return [lo - m, hi + m]
}

export interface EtiquettePlacee<T> {
  item: T
  yCible: number
  yAffiche: number
}

/**
 * Écarte verticalement des étiquettes situées à la même abscisse pour éviter tout chevauchement
 * tout en restant dans l'intervalle [minY, maxY].
 */
export function resoudreCollisionsY<T>(
  entrees: { item: T; y: number }[],
  ecartMin: number,
  minY: number,
  maxY: number,
): EtiquettePlacee<T>[] {
  if (entrees.length === 0) return []
  const triees = [...entrees]
    .sort((a, b) => a.y - b.y)
    .map((e) => ({ item: e.item, yCible: e.y, yAffiche: Math.min(maxY, Math.max(minY, e.y)) }))

  // Passe descendante : garantit un écart minimal entre chaque étiquette
  for (let i = 1; i < triees.length; i++) {
    if (triees[i].yAffiche < triees[i - 1].yAffiche + ecartMin) {
      triees[i].yAffiche = triees[i - 1].yAffiche + ecartMin
    }
  }

  // Si la dernière déborde en bas, on remonte en cascade
  const derniere = triees[triees.length - 1]
  if (derniere.yAffiche > maxY) {
    derniere.yAffiche = maxY
    for (let i = triees.length - 2; i >= 0; i--) {
      if (triees[i].yAffiche > triees[i + 1].yAffiche - ecartMin) {
        triees[i].yAffiche = Math.max(minY, triees[i + 1].yAffiche - ecartMin)
      }
    }
  }

  return triees
}
