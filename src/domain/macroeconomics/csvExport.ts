/** Sérialisation CSV pure compatible Excel (séparateur « ; », BOM UTF-8). */
import { formatNumber } from '../shared/formatting'
import type { SeriesMetadata } from '../shared/types'
import type { FullComparison } from './comparator'

export function toCsv(entetes: readonly string[], lignes: readonly (readonly string[])[]): string {
  const echapper = (v: string) => (/[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  const corps = [entetes, ...lignes].map((l) => l.map(echapper).join(';')).join('\r\n')
  return '\uFEFF' + corps
}

export function buildComparisonCsv({
  comparison,
  activeMetas,
  scenarioLabel,
}: {
  comparison: FullComparison
  activeMetas: readonly SeriesMetadata[]
  scenarioLabel: string
}): { fileName: string; content: string } {
  const entetes = [
    'Scénario',
    'Programme',
    'Année',
    'Croissance (%/an)',
    'Chômage BIT (%)',
    'Recettes (% PIB)',
    'Dépenses (% PIB)',
    'Déficit (% PIB)',
    'Dette (% PIB)',
    'Gini du niveau de vie (0–1)',
    'Pauvreté relative à 60 % du médian (%)',
    'Pouvoir d’achat médian (base 100 en 2026)',
  ]
  const lignes: string[][] = []

  for (const meta of activeMetas) {
    for (const p of comparison.byId[meta.id].points) {
      lignes.push([
        scenarioLabel,
        meta.name,
        String(p.year),
        formatNumber(p.realGrowth, 2),
        formatNumber(p.iloUnemployment, 2),
        formatNumber(p.revenuePct, 2),
        formatNumber(p.spendingPct, 2),
        formatNumber(p.deficitPct, 2),
        formatNumber(p.debtPct, 2),
        formatNumber(p.livingStandardGini, 3),
        formatNumber(p.povertyRate, 1),
        formatNumber(p.medianPurchasingPower, 1),
      ])
    }
  }

  return {
    fileName: `comparateur-2027-${comparison.scenario}.csv`,
    content: toCsv(entetes, lignes),
  }
}
