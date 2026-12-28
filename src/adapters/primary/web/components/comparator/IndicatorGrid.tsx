import { useMemo, useState } from 'react'
import { Info } from 'lucide-react'
import { useAppContainer } from '../../context/AppContainerContext'
import type { FullComparison } from '../../../../../domain/macroeconomics/comparator'
import type { KeyIndicator, SeriesId } from '../../../../../domain/shared/types'
import { IndicatorCard } from './IndicatorCard'

interface ConfigIndicateur {
  key: KeyIndicator
  title: string
  subtitle: string
  unit: string
  decimals?: number
  benchmark?: { value: number; label: string }
  zeroLine?: boolean
}

const INDICATEURS: readonly ConfigIndicateur[] = [
  {
    key: 'realGrowth',
    title: '1. Croissance économique',
    subtitle: 'Évolution annuelle de la richesse produite en France.',
    unit: '%/an',
    zeroLine: true,
  },
  {
    key: 'iloUnemployment',
    title: '2. Taux de chômage BIT',
    subtitle: 'Part de la population active sans emploi.',
    unit: '%',
  },
  {
    key: 'revenuePct',
    title: '3. Recettes publiques',
    subtitle: 'Impôts, taxes et cotisations perçus par les administrations.',
    unit: '% du PIB',
  },
  {
    key: 'spendingPct',
    title: '4. Dépenses publiques',
    subtitle: 'Ensemble des dépenses de l’État, de la Sécurité sociale et des collectivités.',
    unit: '% du PIB',
  },
  {
    key: 'deficitPct',
    title: '5. Déficit public',
    subtitle: 'Écart entre dépenses et recettes publiques (repère européen : 3 %).',
    unit: '% du PIB',
    benchmark: { value: 3, label: 'Repère européen 3 %' },
    zeroLine: true,
  },
  {
    key: 'debtPct',
    title: '6. Dette publique',
    subtitle: 'Total des emprunts publics cumulés.',
    unit: '% du PIB',
  },
  {
    key: 'livingStandardGini',
    title: '7. Inégalités de niveau de vie',
    subtitle: 'Indice de Gini du revenu disponible par unité de consommation : plus il est élevé, plus les inégalités sont fortes.',
    unit: 'indice (0–1)',
    decimals: 3,
  },
  {
    key: 'povertyRate',
    title: '8. Pauvreté monétaire relative',
    subtitle: 'Part des personnes sous 60 % du niveau de vie médian contemporain, seuil mobile.',
    unit: '% des personnes',
    decimals: 1,
  },
  {
    key: 'medianPurchasingPower',
    title: '9. Pouvoir d’achat médian',
    subtitle: 'Niveau de vie médian réel par UC déflaté par l’IPC, et non RDB moyen par UC des comptes nationaux.',
    unit: 'base 100 en 2026',
    decimals: 1,
  },
]

interface Props {
  comparison: FullComparison
  activeSeries: readonly SeriesId[]
}

export function IndicatorGrid({ comparison, activeSeries }: Props) {
  const { repositories } = useAppContainer()
  const [hoveredYear, setHoveredYear] = useState<number | null>(null)
  const ALL_SERIES = repositories.candidates.listAllSeries()
  const { years: YEARS, modelParameters } = repositories.macro.getMacroContext()
  const SCENARIO_META = modelParameters.scenarioMeta
  const metasActives = useMemo(
    () => ALL_SERIES.filter((m) => activeSeries.includes(m.id)),
    [ALL_SERIES, activeSeries],
  )
  const metaScenario = SCENARIO_META[comparison.scenario]
  const cartes = useMemo(
    () =>
      INDICATEURS.map((ind) => ({
        config: ind,
        series: metasActives.map((meta) => ({
          id: meta.id,
          name: meta.name,
          shortName: meta.shortName,
          color: meta.colorVar,
          dashed: meta.dashed,
          values: comparison.byId[meta.id].points.map((p) => p[ind.key]),
        })),
      })),
    [comparison, metasActives],
  )

  return (
    <section aria-label="Trajectoires des neuf indicateurs économiques de 2026 à 2035" className="space-y-3">
      <h2 className="sr-only">Trajectoires des neuf indicateurs économiques de 2026 à 2035</h2>
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs shadow-2xs sm:text-sm"
        title={metaScenario.tooltip}
      >
        <div className="flex items-center gap-2 text-ink">
          <Info aria-hidden="true" className="h-4 w-4 shrink-0 text-brand" />
          <span>
            <strong className="font-bold text-brand">{metaScenario.label} :</strong>{' '}
            <span className="text-ink-soft">{metaScenario.legend}.</span>
          </span>
        </div>
        <span className="text-[11px] font-medium text-ink-soft">
          Périmètre APU consolidé (SEC 2010 / Maastricht) · Transferts internes neutres
        </span>
      </div>
      <p className="rounded-xl border border-line bg-surface-alt px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
        <strong className="text-ink">Indicateurs 7 à 9 — module distributionnel simplifié :</strong> nowcast 2026 recalé sur ERFS 2024, puis estimations conditionnelles 2026–2035. Ce ne sont ni des prévisions officielles ni une microsimulation EUROMOD. La pauvreté utilise un seuil relatif mobile ; une inflation uniforme ne change ni le Gini ni ce taux de pauvreté.
      </p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {cartes.map(({ config: ind, series }) => {
          const ptsBase = comparison.baseline.points
          return (
            <IndicatorCard
              key={ind.key}
              title={ind.title}
              subtitle={ind.subtitle}
              unit={ind.unit}
              decimals={ind.decimals}
              years={YEARS}
              series={series}
              value2026={ptsBase[0]![ind.key]}
              baselineValue2035={ptsBase[ptsBase.length - 1]![ind.key]}
              benchmark={ind.benchmark}
              zeroLine={ind.zeroLine}
              hoveredYear={hoveredYear}
              onHoverYear={setHoveredYear}
            />
          )
        })}
      </div>
    </section>
  )
}
