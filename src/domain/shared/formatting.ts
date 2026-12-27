/** Formatage numérique français pur (déterministe, sans dépendance DOM/React). */
const NBSP = '\u00A0'

const FORMATTER_CACHE = new Map<string, Intl.NumberFormat>()

function getFormatter(decimales: number, signe: boolean): Intl.NumberFormat {
  const key = `${decimales}:${signe ? 1 : 0}`
  let formatter = FORMATTER_CACHE.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
      signDisplay: signe ? 'exceptZero' : 'auto',
    })
    FORMATTER_CACHE.set(key, formatter)
  }
  return formatter
}

/** Évite l'affichage « -0,0 » après arrondi. */
const net = (v: number, d: number) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v)

export function formatNumber(v: number, decimales = 1, signe = false): string {
  return getFormatter(decimales, signe).format(net(v, decimales))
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
  const { decimals = 1, sign = false, unit = true } = opts
  const s = formatNumber(v, decimals, sign)
  return unit ? `${s}${NBSP}Md€` : s
}
