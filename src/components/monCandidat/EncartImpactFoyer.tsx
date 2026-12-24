import { AlertTriangle, Clock } from 'lucide-react'
import { useId, useState } from 'react'
import { fmtNombre } from '../../lib/format'
import type { ProfilFoyer } from '../../model/fiscaliteFoyer'
import { HORIZONS_DISPONIBLES, type HorizonImpact } from '../../model/impactFoyer'
import type { ResultatMonCandidat } from '../../model/monCandidat'
import type { CandidatId } from '../../model/types'
import { SimulateurVariantesVie } from './SimulateurVariantesVie'

interface Props {
  resultat: ResultatMonCandidat
  profil: ProfilFoyer
  candidatSelectionneId: CandidatId | null
  onSelectionnerCandidat: (id: CandidatId) => void
  onChangerHorizon: (horizon: HorizonImpact) => void
  onAppliquerVariante: (nouveauProfil: ProfilFoyer) => void
}

function fmtEuroSigne(v: number): string {
  return `${v >= 0 ? '+' : ''}${fmtNombre(v, 0)} €`
}

export function EncartImpactFoyer({
  resultat,
  profil,
  candidatSelectionneId,
  onSelectionnerCandidat,
  onChangerHorizon,
  onAppliquerVariante,
}: Props) {
  const titreId = useId()
  const [modeTous, setModeTous] = useState(false)
  const [prevCandidatId, setPrevCandidatId] = useState(candidatSelectionneId)
  if (prevCandidatId !== candidatSelectionneId) {
    setPrevCandidatId(candidatSelectionneId)
    if (candidatSelectionneId !== null) setModeTous(false)
  }
  const top3 = resultat.classement.slice(0, 3)
  const ligneActive =
    resultat.classement.find((l) => l.candidatId === candidatSelectionneId) ??
    resultat.classement[0]
  if (!ligneActive) return null

  const impact = ligneActive.impactFoyer
  const retraitesEnExergue = profil.age >= 50 && profil.age < 65

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titreId} className="text-sm font-extrabold uppercase tracking-wide text-ink">
          Impact estimé sur votre foyer
        </h2>

        {/* Sélecteur d'horizon temporel */}
        <div
          role="radiogroup"
          aria-label="Horizon temporel de simulation"
          className="inline-flex rounded-lg border border-line bg-surface-alt p-0.5"
        >
          {HORIZONS_DISPONIBLES.map((h) => {
            const actif = resultat.horizon === h
            return (
              <button
                key={h}
                type="button"
                role="radio"
                aria-checked={actif}
                onClick={() => onChangerHorizon(h)}
                className={`nombre rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  actif ? 'bg-brand text-on-brand' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {h}
              </button>
            )
          })}
        </div>
      </div>

      {/* Onglets #1 / #2 / #3 / Tous 7 */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {top3.map((l) => {
          const actif = !modeTous && l.candidatId === ligneActive.candidatId
          return (
            <button
              key={l.candidatId}
              type="button"
              onClick={() => {
                setModeTous(false)
                onSelectionnerCandidat(l.candidatId)
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                actif
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-line bg-surface-alt text-ink hover:border-brand/60'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: l.couleurVar }}
              />
              <span>
                #{l.rang} {l.nomFamille}
              </span>
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => setModeTous(true)}
          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
            modeTous
              ? 'border-brand bg-brand-soft text-brand'
              : 'border-line bg-surface-alt text-ink hover:border-brand/60'
          }`}
        >
          Tous ({resultat.classement.length})
        </button>
      </div>

      {modeTous ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-ink-soft">
                <th className="py-1.5 pr-2 font-semibold">Candidat</th>
                <th className="py-1.5 px-2 text-right font-semibold">Fourchette / an</th>
                <th className="py-1.5 px-2 text-right font-semibold">Macro / Prix</th>
                <th className="py-1.5 px-2 text-right font-semibold">Micro profil</th>
                <th className="py-1.5 pl-2 text-right font-semibold">Autres flux</th>
              </tr>
            </thead>
            <tbody>
              {resultat.classement.map((l) => (
                <tr key={l.candidatId} className="border-b border-line/60">
                  <td className="py-1.5 pr-2 font-semibold text-ink">
                    {l.nomFamille}
                    {l.perimetrePartiel && (
                      <span className="ml-1 rounded bg-attention-soft px-1 py-0.5 text-[10px] font-bold text-attention">
                        partiel
                      </span>
                    )}
                  </td>
                  <td className="nombre py-1.5 px-2 text-right font-bold text-ink">
                    {fmtEuroSigne(l.impactFoyer.borneBasse)} à {fmtEuroSigne(l.impactFoyer.borneHaute)}
                  </td>
                  <td className="nombre py-1.5 px-2 text-right text-ink-soft">
                    {fmtEuroSigne(l.impactFoyer.deltaMacroPrix)}
                  </td>
                  <td className="nombre py-1.5 px-2 text-right text-ink-soft">
                    {fmtEuroSigne(l.impactFoyer.deltaMicro)}
                  </td>
                  <td className="nombre py-1.5 pl-2 text-right text-ink-soft">
                    {fmtEuroSigne(l.impactFoyer.deltaResiduel)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-3 space-y-3 text-xs">
          <div className="rounded-lg border border-line bg-surface-alt p-3">
            <p className="text-ink-soft">
              Variation estimée du revenu disponible en {resultat.horizon} pour{' '}
              <strong className="text-ink">{ligneActive.nom}</strong> :
            </p>
            <p className="nombre mt-1 text-lg font-extrabold text-ink">
              {fmtEuroSigne(impact.borneBasse)} à {fmtEuroSigne(impact.borneHaute)} / an
            </p>

            {/* Ventilation 3 lignes */}
            <dl className="mt-2.5 space-y-1 border-t border-line/70 pt-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-ink-soft">1. Effets macro, prix, énergie, chômage &amp; SMIC</dt>
                <dd className="nombre font-semibold text-ink">{fmtEuroSigne(impact.deltaMacroPrix)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-soft">2. Mesures socio-fiscales ciblées sur votre profil</dt>
                <dd className="nombre font-semibold text-ink">{fmtEuroSigne(impact.deltaMicro)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-soft">3. Autres flux du programme (résiduels éligibles)</dt>
                <dd className="nombre font-semibold text-ink">{fmtEuroSigne(impact.deltaResiduel)}</dd>
              </div>
            </dl>
          </div>

          {/* Notes de prudence & Polony */}
          {impact.notesPrudence.length > 0 && (
            <div className="space-y-1.5">
              {impact.notesPrudence.map((note, idx) => (
                <p
                  key={idx}
                  className="flex items-start gap-2 rounded-lg bg-attention-soft px-3 py-2 text-[11px] font-medium text-attention"
                >
                  <AlertTriangle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{note}</span>
                </p>
              ))}
            </div>
          )}

          {/* Mesures contestées touchant le foyer */}
          {impact.mesuresContestees.length > 0 && (
            <div className="rounded-lg border border-attention/30 bg-attention-soft/50 p-2.5 text-[11px]">
              <p className="font-bold text-attention">
                Montant(s) contesté(s) touchant votre foyer :
              </p>
              <ul className="mt-1 space-y-1 text-ink-soft">
                {impact.mesuresContestees.map((mc) => (
                  <li key={mc.mesureId}>
                    <strong className="text-ink">{mc.libelle}</strong> — {mc.explication}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Repère âge légal de la retraite (factuel et non-normatif) */}
          {impact.repereRetraite && (
            <div
              className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] ${
                retraitesEnExergue
                  ? 'border-brand/40 bg-brand-soft/60 text-ink'
                  : 'border-line bg-surface-alt text-ink-soft'
              }`}
            >
              <Clock aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              <div>
                <p className="font-bold text-ink">
                  Repère retraite (factuel, non noté ici) : {impact.repereRetraite.ageLegalLabel}
                  {impact.repereRetraite.deltaAnneesVs64 !== null && (
                    <span className="nombre ml-1 text-ink-soft">
                      ({impact.repereRetraite.deltaAnneesVs64 >= 0 ? '+' : ''}
                      {impact.repereRetraite.deltaAnneesVs64} an vs 64 ans)
                    </span>
                  )}
                </p>
                <p className="mt-0.5">{impact.repereRetraite.resume}</p>
                {impact.noteTroisEnfantsRetraite && (
                  <p className="mt-1 font-semibold text-ink">{impact.noteTroisEnfantsRetraite}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <SimulateurVariantesVie profil={profil} onAppliquerVariante={onAppliquerVariante} />
    </section>
  )
}
