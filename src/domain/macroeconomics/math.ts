/** Bornage numérique pur partagé par les blocs du moteur macroéconomique. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
