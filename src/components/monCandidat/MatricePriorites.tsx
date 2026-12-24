import { ArrowRight, Info } from 'lucide-react'
import { useId, useState } from 'react'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques/categories'
import { fmtNombre } from '../../lib/format'
import { POIDS_PRIORITES, type ResultatMonCandidat } from '../../model/monCandidat'
import { urlCategorieProgramme } from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'
import { MentionHorsRepere } from '../ui/MentionHorsRepere'
import { RadarPrioritesSvg } from './RadarPrioritesSvg'

interface Props {
  resultat: ResultatMonCandidat
  onNaviguer: (href: string) => void
}

export function MatricePriorites({ resultat, onNaviguer }: Props) {
  const titreId = useId()
  const [voirTous, setVoirTous] = useState(false)
  const [voirTousDomaines, setVoirTousDomaines] = useState(false)
  const premier = resultat.classement[0]
  const second = resultat.classement[1]
  if (!premier) return null

  const colonnes = voirTous ? resultat.classement : resultat.classement.slice(0, 3)
  const domainesAffiches = voirTousDomaines ? resultat.priorites : resultat.priorites.slice(0, 5)
  const hrefCompare = second
    ? `${urlCategorieProgramme(resultat.priorites[0])}?compare=${premier.candidatId},${second.candidatId}`
    : urlCategorieProgramme(resultat.priorites[0])

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titreId} className="text-sm font-extrabold uppercase tracking-wide text-ink">
          Vos priorités : Radar Top 5 &amp; Matrice des 18 domaines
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
            {voirTous ? 'Afficher Top 3' : `Afficher les ${resultat.classement.length} candidats`}
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 items-center gap-4 xl:grid-cols-[320px_1fr]">
        <RadarPrioritesSvg premier={premier} second={second} />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-ink-soft">
                <th className="py-1.5 pr-2 font-semibold">Priorité</th>
                <th className="py-1.5 px-2 text-right font-semibold">Poids</th>
                {colonnes.map((col) => (
                  <th key={col.candidatId} className="py-1.5 px-2 text-right font-semibold">
                    #{col.rang} {col.nomFamille}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {domainesAffiches.map((catId, idx) => {
                const cat = CATEGORIES_PROGRAMMES_PAR_ID[catId]
                const poids = POIDS_PRIORITES[idx] ?? 0
                return (
                  <tr key={catId} className="border-b border-line/60">
                    <td className="py-2 pr-2 font-semibold text-ink">
                      <span className="nombre mr-1 text-[11px] text-ink-soft">#{idx + 1}</span>
                      {cat?.label ?? catId}
                    </td>
                    <td className="nombre py-2 px-2 text-right text-ink-soft">
                      {fmtNombre(poids * 100, 1)}&nbsp;%
                    </td>
                    {colonnes.map((col) => {
                      const d = col.detailsPriorites[idx]
                      const score = d?.score ?? 0
                      return (
                        <td key={col.candidatId} className="nombre py-2 px-2 text-right font-semibold text-ink">
                          {fmtNombre(score, 0)}
                          <MentionHorsRepere note={score} />
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alerte contextuelle axesChoixDeSociete */}
      {resultat.totalAxesChoixDeSociete > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-info/30 bg-info-soft px-3 py-2 text-xs text-ink">
          <div className="flex min-w-0 items-start gap-2">
            <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
            <span>
              Sur vos priorités,{' '}
              <strong className="nombre">{resultat.totalAxesChoixDeSociete}</strong> axe
              {resultat.totalAxesChoixDeSociete > 1 ? 's' : ''} relève
              {resultat.totalAxesChoixDeSociete > 1 ? 'nt' : ''} de choix de société non notés
              objectivement — comparez les positions de votre Top 2.
            </span>
          </div>
          <LienInterne
            href={hrefCompare}
            onNaviguer={onNaviguer}
            className="inline-flex shrink-0 items-center gap-1 font-bold text-brand hover:underline"
          >
            <span>Comparer sur {CATEGORIES_PROGRAMMES_PAR_ID[resultat.priorites[0]]?.labelCourt}</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </LienInterne>
        </div>
      )}
    </section>
  )
}
