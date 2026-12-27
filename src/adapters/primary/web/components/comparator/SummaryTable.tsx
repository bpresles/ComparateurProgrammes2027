import { Download } from 'lucide-react'
import { useAppContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'
import type { FullComparison } from '../../../../../domain/macroeconomics/comparator'
import type { SeriesId } from '../../../../../domain/shared/types'
import type { SummaryYear } from '../../hooks/useComparatorController'

interface Props {
  comparison: FullComparison
  activeSeries: readonly SeriesId[]
  year: SummaryYear
  onChangeYear: (a: SummaryYear) => void
}

export function SummaryTable({
  comparison: comparaison,
  activeSeries: seriesActives,
  year: annee,
  onChangeYear: onChangerAnnee,
}: Props) {
  const { repositories: referentiels, resolveNavigation: resoudreNavigation, exportComparisonCsv: exporterComparaisonCsv } = useAppContainer()
  const ALL_SERIES = referentiels.candidates.listAllSeries()
  const SUMMARY_YEARS = resoudreNavigation.config.summaryYears
  const SCENARIO_META =
    referentiels.macro.getMacroContext().modelParameters.scenarioMeta
  const metasActives = ALL_SERIES.filter((m) => seriesActives.includes(m.id))

  const exportCsv = () => {
    exporterComparaisonCsv.execute({ comparison: comparaison, activeSeries: seriesActives })
  }

  return (
    <section
      aria-label="Tableau comparatif par année clé"
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-bold text-ink">Chiffres clés en</h2>
          <div
            role="group"
            aria-label="Choisir l’année du tableau comparatif"
            className="inline-flex rounded-lg border border-line bg-surface-alt p-0.5"
          >
            {SUMMARY_YEARS.map((a) => {
              const actif = a === annee
              return (
                <button
                  key={a}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => onChangerAnnee(a)}
                  className={`nombre rounded-md px-3 py-1 text-sm font-semibold transition-colors ${
                    actif
                      ? 'bg-brand text-on-brand'
                      : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                  }`}
                >
                  {a}
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={metasActives.length === 0}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft disabled:opacity-45"
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          <span>Exporter CSV</span>
        </button>
      </div>

      {metasActives.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Chiffres clés comparés en {annee} ({SCENARIO_META[comparaison.scenario].label}) pour les neuf indicateurs macroéconomiques et distributionnels
            </caption>
            <thead>
              <tr className="border-b border-line text-xs text-ink-soft">
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Programme
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                  Croissance
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                  Chômage BIT
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                  Recettes
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                  Dépenses
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                  Déficit
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                  Dette
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                  Gini
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                  Pauvreté
                </th>
                <th scope="col" className="pl-3 py-2 text-right font-semibold whitespace-nowrap">
                  Pouvoir d’achat
                </th>
              </tr>
            </thead>
            <tbody>
              {metasActives.map((meta) => {
                const pt = comparaison.byId[meta.id].points.find((p) => p.year === annee)!
                const estBase = meta.id === 'baseline'
                return (
                  <tr
                    key={meta.id}
                    className={`border-b border-line/60 ${estBase ? 'bg-surface-alt/70' : ''}`}
                  >
                    <th scope="row" className="py-2.5 pr-3 font-semibold text-ink whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: meta.colorVar }}
                        />
                        <span>{meta.name}</span>
                      </span>
                    </th>
                    <td className="nombre px-3 py-2.5 text-right whitespace-nowrap">
                      {formatNumber(pt.realGrowth, 1, true)}&nbsp;%
                    </td>
                    <td className="nombre px-3 py-2.5 text-right whitespace-nowrap">
                      {formatNumber(pt.iloUnemployment, 1)}&nbsp;%
                    </td>
                    <td className="nombre px-3 py-2.5 text-right whitespace-nowrap">
                      {formatNumber(pt.revenuePct, 1)}&nbsp;%
                    </td>
                    <td className="nombre px-3 py-2.5 text-right whitespace-nowrap">
                      {formatNumber(pt.spendingPct, 1)}&nbsp;%
                    </td>
                    <td className="nombre px-3 py-2.5 text-right font-semibold whitespace-nowrap">
                      {formatNumber(pt.deficitPct, 1)}&nbsp;%
                    </td>
                    <td className="nombre px-3 py-2.5 text-right font-semibold whitespace-nowrap">
                      {formatNumber(pt.debtPct, 1)}&nbsp;%
                    </td>
                    <td className="nombre px-3 py-2.5 text-right whitespace-nowrap">
                      {formatNumber(pt.livingStandardGini, 3)}
                    </td>
                    <td className="nombre px-3 py-2.5 text-right whitespace-nowrap">
                      {formatNumber(pt.povertyRate, 1)}&nbsp;%
                    </td>
                    <td className="nombre pl-3 py-2.5 text-right whitespace-nowrap">
                      {formatNumber(pt.medianPurchasingPower, 1)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-ink-soft">
            Scénario actif : <strong className="text-ink">{SCENARIO_META[comparaison.scenario].label}</strong> ({SCENARIO_META[comparaison.scenario].legend}). Unités : croissance en %/an, chômage en % de la population active, recettes, dépenses, déficit et dette en % du PIB. Gini entre 0 et 1, pauvreté sous 60 % du médian mobile, pouvoir d’achat médian réel base 100 en 2026. Un déficit positif signifie que les dépenses dépassent les recettes.
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink-soft">
          Sélectionnez au moins un programme ci-dessus pour afficher les chiffres comparés.
        </p>
      )}
    </section>
  )
}
