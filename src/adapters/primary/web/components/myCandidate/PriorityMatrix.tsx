import { ChevronDown, ChevronUp } from 'lucide-react'
import { useId, useState } from 'react'
import { useAppContainer, useMyCandidateContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'
import type { MyCandidateResult } from '../../../../../domain/myCandidate/orchestration'
import { OutOfBoundsLabel } from '../ui/OutOfBoundsLabel'
import { PriorityRadarSvg } from './PriorityRadarSvg'

interface Props {
  result: MyCandidateResult
  tableInitiallyOpen?: boolean
}

export function PriorityMatrix({ result: resultat, tableInitiallyOpen: tableauOuvertInitial = false }: Props) {
  const { repositories: referentiels } = useAppContainer()
  const { computeMyCandidateResult: calculerResultatMonCandidat } = useMyCandidateContainer()
  const { POIDS_PRIORITES } = calculerResultatMonCandidat.module
  const PROGRAM_CATEGORIES_BY_ID = referentiels.programs.getCategoriesById()
  const titreId = useId()
  const [voirTous, setVoirTous] = useState(false)
  const [voirTousDomaines, setVoirTousDomaines] = useState(true)
  const [tableauOuvert, setTableauOuvert] = useState(tableauOuvertInitial)
  const premier = resultat.ranking[0]
  if (!premier) return null

  const colonnes = voirTous ? resultat.ranking : resultat.ranking.slice(0, 3)
  const domainesAffiches = voirTousDomaines ? resultat.priorities : resultat.priorities.slice(0, 5)

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titreId} className="text-sm font-extrabold uppercase tracking-wide text-ink">
          Vos priorités : Radar ({domainesAffiches.length} domaines) &amp; Matrice
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setVoirTousDomaines((v) => !v)}
            className="text-xs font-semibold text-brand hover:underline"
          >
            {voirTousDomaines ? 'Afficher le Top 5' : 'Afficher les 18 domaines'}
          </button>
          <button
            type="button"
            onClick={() => setVoirTous((v) => !v)}
            className="text-xs font-semibold text-brand hover:underline"
          >
            {voirTous ? 'Afficher Top 3' : `Afficher les ${resultat.ranking.length} candidats`}
          </button>
        </div>
      </div>

      <div className="mt-4">
        <PriorityRadarSvg candidates={colonnes} domainCount={domainesAffiches.length} />
      </div>

      <div className="mt-4 border-t border-line pt-3">
        <button
          type="button"
          aria-expanded={tableauOuvert}
          onClick={() => setTableauOuvert((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-xs font-bold text-brand hover:underline"
        >
          <span>
            {tableauOuvert
              ? 'Masquer le tableau détaillé'
              : `Afficher le tableau détaillé (${domainesAffiches.length} domaines)`}
          </span>
          {tableauOuvert ? (
            <ChevronUp aria-hidden="true" className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0" />
          )}
        </button>

        {tableauOuvert && (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-ink-soft">
                  <th className="py-1.5 pr-2 font-semibold">Priorité</th>
                  <th className="py-1.5 px-2 text-right font-semibold">Poids</th>
                  {colonnes.map((col) => (
                    <th key={col.candidateId} className="py-1.5 px-2 text-right font-semibold">
                      #{col.rank} {col.lastName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {domainesAffiches.map((catId, idx) => {
                  const cat = PROGRAM_CATEGORIES_BY_ID[catId]
                  const poids = POIDS_PRIORITES[idx] ?? 0
                  return (
                    <tr key={catId} className="border-b border-line/60">
                      <td className="py-2 pr-2 font-semibold text-ink">
                        <span className="nombre mr-1 text-[11px] text-ink-soft">#{idx + 1}</span>
                        {cat?.label ?? catId}
                      </td>
                      <td className="nombre py-2 px-2 text-right text-ink-soft">
                        {formatNumber(poids * 100, 1)}&nbsp;%
                      </td>
                      {colonnes.map((col) => {
                        const d = col.priorityDetails[idx]
                        const score = d?.score ?? 0
                        return (
                          <td key={col.candidateId} className="nombre py-2 px-2 text-right font-semibold text-ink">
                            {formatNumber(score, 0)}
                            <OutOfBoundsLabel note={score} />
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
