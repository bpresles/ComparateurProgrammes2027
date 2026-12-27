/** Formatage numérique français pur (déterministe, sans dépendance DOM/React). */
const NBSP = '\u00A0'

function createFormatter(decimales: number, signe: boolean): Intl.NumberFormat {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
    signDisplay: signe ? 'exceptZero' : 'auto',
  })
}

/** Évite l'affichage « -0,0 » après arrondi. */
const net = (v: number, d: number) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v)

export function formatNumber(v: number, decimales = 1, signe = false): string {
  return createFormatter(decimales, signe).format(net(v, decimales))
}

export function formatPct(v: number, decimales = 1, signe = false): string {
  return `${formatNumber(v, decimales, signe)}${NBSP}%`
}

export function formatPts(v: number, decimales = 1, signe = true): string {
  const abs = Math.abs(net(v, decimales))
  const mot = abs >= 2 ? 'pts' : 'pt'
  return `${formatNumber(v, decimales, signe)}${NBSP}${mot}`
}

export function formatBn(
  v: number,
  opts: { decimals?: number; sign?: boolean; unit?: boolean } = {},
): string {
  const { decimals: decimales = 1, sign: signe = false, unit: unite = true } = opts
  const s = formatNumber(v, decimales, signe)
  return unite ? `${s}${NBSP}Md€` : s
}
