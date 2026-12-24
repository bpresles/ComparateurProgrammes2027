import { AlertTriangle } from 'lucide-react'
import { useId } from 'react'
import { CANDIDATS } from '../../data/candidats'
import { fmtNombre, largeurBarreNote } from '../../lib/format'
import type { ResultatMonCandidat } from '../../model/monCandidat'
import type { CandidatId, ScenarioExecution } from '../../model/types'
import { MentionHorsRepere } from '../ui/MentionHorsRepere'

interface Props {
  resultat: ResultatMonCandidat
  onChangerScenario: (scenario: ScenarioExecution) => void
  onSelectionnerCandidat: (id: CandidatId) => void
}

const LABELS_SCENARIO: Readonly<Record<ScenarioExecution, string>> = {
  median: 'Médian',
  rupture: 'Rupture',
  '100': '100 %',
}

function nomCourtCandidat(id: CandidatId | null): string {
  if (!id) return '—'
  return CANDIDATS.find((c) => c.id === id)?.nomFamille ?? id
}

export function ClassementPersonnalise({
  resultat,
  onChangerScenario,
  onSelectionnerCandidat,
}: Props) {
  const baseId = useId()
  const poidsFoyerEff = Math.round((1 - resultat.gamma) * resultat.alpha * 100)
  const poidsPrioEff = Math.round((1 - resultat.gamma) * (1 - resultat.alpha) * 100)
  const poidsSocieteEff = resultat.pilierCActif ? Math.round(resultat.gamma * 100) : 0

  return (
    <div className="space-y-4">
      {/* Pondération fixe du modèle (lecture seule) & Détecteur de scénario */}
      <section
        aria-labelledby={`${baseId}-titre-ponderation`}
        className="rounded-xl border border-line bg-surface p-4 shadow-xs"
      >
        <h2
          id={`${baseId}-titre-ponderation`}
          className="text-sm font-extrabold uppercase tracking-wide text-ink"
        >
          Pondération du modèle
        </h2>

        <div className="mt-2.5">
          <p className="nombre text-xs font-semibold text-ink">
            {poidsFoyerEff} % Impact foyer · {poidsPrioEff} % Priorités (18 domaines)
            {resultat.pilierCActif ? ` · ${poidsSocieteEff} % Choix de société` : ''}
          </p>
          <div
            className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft"
            aria-hidden="true"
          >
            <div className="h-full bg-brand" style={{ width: `${poidsFoyerEff}%` }} />
            <div className="h-full bg-info" style={{ width: `${poidsPrioEff}%` }} />
            {resultat.pilierCActif && (
              <div className="h-full bg-mention-vert" style={{ width: `${poidsSocieteEff}%` }} />
            )}
          </div>
        </div>

        {/* Détecteur de scénario 1 clic + sensibilité */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-ink-soft">Scénarios :</span>
            {(['median', 'rupture', '100'] as const).map((sc) => {
              const actif = resultat.scenario === sc
              return (
                <button
                  key={sc}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => onChangerScenario(sc)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    actif
                      ? 'border-brand bg-brand text-on-brand'
                      : 'border-line bg-surface-alt text-ink hover:border-brand/60'
                  }`}
                >
                  {LABELS_SCENARIO[sc]} :{' '}
                  {nomCourtCandidat(resultat.sensibilite.leadersParScenario[sc])}
                </button>
              )
            })}
          </div>

          <span className="text-[11px] font-medium text-ink-soft">
            {resultat.sensibilite.stableAlpha
              ? 'Sensibilité : #1 stable à α ± 15 %'
              : `Sensibilité : #1 varie à α ± 15 % (${nomCourtCandidat(resultat.sensibilite.leaderAlphaMoins)} / ${nomCourtCandidat(resultat.sensibilite.leaderAlphaPlus)})`}
          </span>
        </div>
      </section>

      {/* Classement complet des 7 candidats */}
      <section
        aria-labelledby={`${baseId}-titre-classement`}
        className="rounded-xl border border-line bg-surface p-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={`${baseId}-titre-classement`} className="text-sm font-extrabold uppercase tracking-wide text-ink">
            Classement complet ({resultat.classement.length} candidats)
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-soft">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-brand" /> Foyer
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-info" /> Priorités
            </span>
            {resultat.pilierCActif && (
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-mention-vert" /> Société
              </span>
            )}
          </div>
        </div>

        <ol className="mt-3 space-y-2.5">
          {resultat.classement.map((ligne) => {
            const largeurTotale = largeurBarreNote(ligne.scoreGlobal)
            const partFoyer = (1 - resultat.gamma) * resultat.alpha * Math.max(0, ligne.scoreFoyer)
            const partPrio = (1 - resultat.gamma) * (1 - resultat.alpha) * Math.max(0, ligne.scorePriorites)
            const partSoc =
              ligne.scoreSociete !== null ? resultat.gamma * Math.max(0, ligne.scoreSociete) : 0
            const sommeParts = Math.max(1e-6, partFoyer + partPrio + partSoc)

            return (
              <li
                key={ligne.candidatId}
                className="rounded-lg border border-line bg-surface-alt p-2.5 transition-colors hover:border-brand/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectionnerCandidat(ligne.candidatId)}
                    className="flex min-w-0 items-center gap-2 text-left hover:underline"
                  >
                    <span className="nombre w-7 shrink-0 text-xs font-extrabold text-ink-soft">
                      {ligne.rang}e
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: ligne.couleurVar }}
                    />
                    <span className="truncate text-sm font-bold text-ink">{ligne.nom}</span>
                    {ligne.perimetrePartiel && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                        <AlertTriangle aria-hidden="true" className="h-3 w-3" />
                        <span>Périmètre partiel</span>
                      </span>
                    )}
                  </button>

                  <div className="nombre flex shrink-0 items-center gap-3 text-xs">
                    <span className="font-semibold text-ink-soft">
                      {ligne.impactFoyer.deltaTotal >= 0 ? '+' : ''}
                      {fmtNombre(ligne.impactFoyer.deltaTotal, 0)} €/an
                    </span>
                    <span className="text-sm font-extrabold text-ink">
                      {fmtNombre(ligne.scoreGlobal, 1)}
                      <MentionHorsRepere note={ligne.scoreGlobal} />
                    </span>
                  </div>
                </div>

                {/* Barre empilée par pilier */}
                <div
                  className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft"
                  aria-hidden="true"
                >
                  <div className="flex h-full overflow-hidden" style={{ width: `${largeurTotale}%` }}>
                    <div
                      className="h-full bg-brand"
                      style={{ width: `${(partFoyer / sommeParts) * 100}%` }}
                    />
                    <div
                      className="h-full bg-info"
                      style={{ width: `${(partPrio / sommeParts) * 100}%` }}
                    />
                    {resultat.pilierCActif && (
                      <div
                        className="h-full bg-mention-vert"
                        style={{ width: `${(partSoc / sommeParts) * 100}%` }}
                      />
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
