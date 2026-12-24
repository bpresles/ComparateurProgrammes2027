import { AlertTriangle, Building2, ChevronDown, ChevronUp, Clock } from 'lucide-react'
import { useId, useState } from 'react'
import { fmtNombre } from '../../lib/format'
import type { ProfilFoyer } from '../../model/fiscaliteFoyer'
import { HORIZONS_DISPONIBLES, type HorizonImpact } from '../../model/impactFoyer'
import type { ResultatMonCandidat } from '../../model/monCandidat'
import type {
  ImpactServicePublicFoyer,
  MesureServicePublicResume,
  NiveauExpositionServicePublic,
} from '../../model/servicesPublicsFoyer'
import type { CandidatId } from '../../model/types'
import { SimulateurVariantesVie } from './SimulateurVariantesVie'

interface Props {
  resultat: ResultatMonCandidat
  profil: ProfilFoyer
  candidatSelectionneId: CandidatId | null
  retraiteSimuleeActive: boolean
  onSelectionnerCandidat: (id: CandidatId) => void
  onChangerHorizon: (horizon: HorizonImpact) => void
  onAjusterEnfants: (delta: -1 | 1) => void
  onAjusterRevenu: (direction: 'hausse' | 'baisse') => void
  onBasculerRetraite: () => void
}

function fmtEuroSigne(v: number): string {
  return `${v >= 0 ? '+' : ''}${fmtNombre(v, 0)} €`
}

const BADGE_EXPOSITION: Readonly<
  Record<NiveauExpositionServicePublic, { label: string; cls: string }>
> = {
  'tres-forte': { label: 'Sollicitation très forte', cls: 'bg-brand-soft text-brand' },
  forte: { label: 'Sollicitation forte', cls: 'bg-brand-soft text-brand' },
  elevee: { label: 'Sollicitation élevée', cls: 'bg-info-soft text-info' },
  moderee: { label: 'Sollicitation modérée', cls: 'bg-neutre-soft text-ink-soft' },
  faible: { label: 'Sollicitation faible', cls: 'bg-neutre-soft text-ink-soft' },
}

function styleTendanceScore(tendance: ImpactServicePublicFoyer['tendance']): string {
  switch (tendance) {
    case 'favorable':
      return 'text-mention-vert'
    case 'vigilance':
      return 'text-attention'
    case 'intermediaire':
      return 'text-ink'
  }
}

function libelleTendanceMesure(m: MesureServicePublicResume): { label: string; cls: string } {
  if (m.nonPrecise) {
    return { label: 'Non précisé', cls: 'text-ink-soft' }
  }
  switch (m.tendance) {
    case 'favorable':
      return { label: 'Favorable', cls: 'text-mention-vert' }
    case 'mitige':
      return { label: 'Mitigé', cls: 'text-info' }
    case 'defavorable':
      return { label: 'Vigilance', cls: 'text-attention' }
    case 'neutre':
      return { label: 'Neutre', cls: 'text-ink-soft' }
  }
}

export function EncartImpactFoyer({
  resultat,
  profil,
  candidatSelectionneId,
  retraiteSimuleeActive,
  onSelectionnerCandidat,
  onChangerHorizon,
  onAjusterEnfants,
  onAjusterRevenu,
  onBasculerRetraite,
}: Props) {
  const titreId = useId()
  const [modeTous, setModeTous] = useState(false)
  const [autresServicesOuverts, setAutresServicesOuverts] = useState(false)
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
  const polesServices = ligneActive.impactsServicesPublics
  const polesAffiches = autresServicesOuverts ? polesServices : polesServices.slice(0, 3)
  const nbAutresPoles = Math.max(0, polesServices.length - 3)
  const polePrincipalLabel = resultat.classement[0]?.impactsServicesPublics[0]?.label ?? 'Service #1'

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
                <th className="py-1.5 px-2 text-right font-semibold">Autres flux</th>
                <th className="py-1.5 pl-2 text-right font-semibold" title={polePrincipalLabel}>
                  Service #1 (/100)
                </th>
              </tr>
            </thead>
            <tbody>
              {resultat.classement.map((l) => {
                const pole1 = l.impactsServicesPublics[0]
                return (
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
                    <td className="nombre py-1.5 px-2 text-right text-ink-soft">
                      {fmtEuroSigne(l.impactFoyer.deltaResiduel)}
                    </td>
                    <td className="nombre py-1.5 pl-2 text-right font-semibold text-ink">
                      {pole1 ? `${fmtNombre(pole1.scoreFond, 0)}/100` : '—'}
                    </td>
                  </tr>
                )
              })}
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

          {/* Impacts sur les services publics adaptés au profil */}
          {polesServices.length > 0 && (
            <div className="rounded-lg border border-line bg-surface-alt p-3">
              <div className="flex items-start gap-2">
                <Building2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wide text-ink">
                    Impacts sur les services publics (adaptés à votre profil)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-ink-soft">
                    Évaluation qualitative des mesures publiées sur les services publics que votre
                    profil sollicite le plus (non additionnée aux montants en euros ci-dessus).
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {polesAffiches.map((pole) => {
                  const badgeExpo = BADGE_EXPOSITION[pole.exposition]
                  return (
                    <article
                      key={pole.id}
                      className="rounded-lg border border-line bg-surface p-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-ink">{pole.label}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeExpo.cls}`}
                          >
                            {badgeExpo.label}
                          </span>
                        </div>
                        <span
                          className={`nombre text-xs font-extrabold ${styleTendanceScore(pole.tendance)}`}
                        >
                          {fmtNombre(pole.scoreFond, 0)} / 100
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-ink-soft">{pole.raisonProfil}</p>
                      {pole.mesuresCles.length > 0 && (
                        <ul className="mt-1.5 space-y-1 border-t border-line/60 pt-1.5 text-[11px]">
                          {pole.mesuresCles.map((m) => {
                            const tend = libelleTendanceMesure(m)
                            return (
                              <li
                                key={m.axeId}
                                className="flex flex-wrap items-baseline justify-between gap-1.5"
                              >
                                <span className="text-ink">
                                  • {m.titre}
                                  {m.badgeChiffre && (
                                    <span className="nombre ml-1 rounded bg-neutre-soft px-1 py-0.5 text-[10px] font-semibold text-ink">
                                      {m.badgeChiffre}
                                    </span>
                                  )}
                                </span>
                                <span className={`shrink-0 text-[10px] font-bold ${tend.cls}`}>
                                  {tend.label}
                                </span>
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </article>
                  )
                })}
              </div>

              {nbAutresPoles > 0 && (
                <button
                  type="button"
                  aria-expanded={autresServicesOuverts}
                  onClick={() => setAutresServicesOuverts((v) => !v)}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  <span>
                    {autresServicesOuverts
                      ? 'Masquer les autres services publics'
                      : `Voir les autres services publics (${nbAutresPoles})`}
                  </span>
                  {autresServicesOuverts ? (
                    <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          )}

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
                Montant(s) annoncés dans le programme du candidat, contesté(s) factuellement,
                touchant votre foyer :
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

      <SimulateurVariantesVie
        profil={profil}
        retraiteSimuleeActive={retraiteSimuleeActive}
        onAjusterEnfants={onAjusterEnfants}
        onAjusterRevenu={onAjusterRevenu}
        onBasculerRetraite={onBasculerRetraite}
      />
    </section>
  )
}
