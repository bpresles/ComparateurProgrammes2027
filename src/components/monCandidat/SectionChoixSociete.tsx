import {
  Angry,
  ArrowLeft,
  ArrowRight,
  Check,
  Frown,
  Laugh,
  Meh,
  Shuffle,
  Smile,
} from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import {
  NB_DOMAINES_CHOIX_SOCIETE,
  NB_PROPOSITIONS_PAR_DOMAINE,
  OPTIONS_LIKERT,
  type ReponseLikert,
} from '../../data/choixSociete'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques/categories'
import {
  estReponseActive,
  estSituationExploree,
  ordonnerEtapesDomaines,
  type ReponsesChoixSociete,
  type TirageChoixSociete,
} from '../../model/choixSociete'
import type { CategorieProgrammeId } from '../../model/programmesTypes'

interface Props {
  priorites: readonly CategorieProgrammeId[]
  tirage: TirageChoixSociete
  reponses: ReponsesChoixSociete
  onRepondre: (propositionId: string, reponse: ReponseLikert) => void
  onReinitialiser: () => void
  onNouveauTirageDomaine: (domaine: CategorieProgrammeId) => void
  indexDomaineControle?: number
  onChangerIndexDomaine?: (index: number) => void
}

const SMILEYS_LIKERT: Record<ReponseLikert, { Icone: typeof Laugh; classeCouleur: string }> = {
  totalement_d_accord: { Icone: Laugh, classeCouleur: 'text-mention-vert' },
  plutot_d_accord: { Icone: Smile, classeCouleur: 'text-mention-vert/75' },
  plutot_pas_d_accord: { Icone: Frown, classeCouleur: 'text-mention-orange' },
  pas_du_tout_d_accord: { Icone: Angry, classeCouleur: 'text-mention-rouge' },
  pas_d_avis: { Icone: Meh, classeCouleur: 'text-ink-soft' },
}

export function SectionChoixSociete({
  priorites,
  tirage,
  reponses,
  onRepondre,
  onReinitialiser,
  onNouveauTirageDomaine,
  indexDomaineControle,
  onChangerIndexDomaine,
}: Props) {
  const titreId = useId()
  const basePropId = useId()
  const [indexInterne, setIndexInterne] = useState(0)

  const indexDomaine = indexDomaineControle ?? indexInterne
  const definirIndex = (idx: number) => {
    if (onChangerIndexDomaine) onChangerIndexDomaine(idx)
    else setIndexInterne(idx)
  }

  const etapes = useMemo(
    () => ordonnerEtapesDomaines(tirage, priorites),
    [tirage, priorites],
  )

  const totalPropositions = tirage.propositions.length
  const totalDomaines = etapes.length || NB_DOMAINES_CHOIX_SOCIETE

  const nbExplorees = useMemo(
    () => tirage.propositions.filter((p) => estSituationExploree(reponses[p.id])).length,
    [tirage.propositions, reponses],
  )

  const nbAvisExprimes = useMemo(
    () => tirage.propositions.filter((p) => estReponseActive(reponses[p.id])).length,
    [tirage.propositions, reponses],
  )

  const comptesParEtape = useMemo(
    () =>
      etapes.map((e) =>
        e.propositions.filter((p) => estSituationExploree(reponses[p.id])).length,
      ),
    [etapes, reponses],
  )

  const nbDomainesCompletes = useMemo(
    () => comptesParEtape.filter((n) => n === NB_PROPOSITIONS_PAR_DOMAINE).length,
    [comptesParEtape],
  )

  const indexValide = Math.max(0, Math.min(indexDomaine, Math.max(0, totalDomaines - 1)))
  const etapeActive = etapes[indexValide]
  const catActive = etapeActive ? CATEGORIES_PROGRAMMES_PAR_ID[etapeActive.domaine] : undefined
  const nbReponduesDomaine = comptesParEtape[indexValide] ?? 0
  const domaineComplete = nbReponduesDomaine === NB_PROPOSITIONS_PAR_DOMAINE
  const pctProgression =
    totalPropositions > 0 ? Math.round((nbExplorees / totalPropositions) * 100) : 0

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      {/* En-tête */}
      <div className="min-w-0">
        <h2
          id={titreId}
          className="text-sm font-extrabold uppercase tracking-wide text-ink"
        >
          3. Vos souhaits &amp; choix
        </h2>
        <p className="mt-0.5 text-xs text-ink-soft">
          {totalDomaines} domaines · {NB_PROPOSITIONS_PAR_DOMAINE} propositions réelles tirées au
          hasard par domaine.
        </p>
      </div>

      {/* Compteur + actions + barre de progression */}
      <div className="mt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink-soft" aria-live="polite">
            <strong className="nombre text-ink">
              {nbDomainesCompletes} / {totalDomaines}
            </strong>{' '}
            domaines complétés ({nbAvisExprimes} avis exprimé{nbAvisExprimes > 1 ? 's' : ''})
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {nbExplorees > 0 && (
              <button
                type="button"
                onClick={() => {
                  onReinitialiser()
                  definirIndex(0)
                }}
                className="font-semibold text-ink-soft hover:text-ink hover:underline"
              >
                Réinitialiser
              </button>
            )}
          </div>
        </div>
        <div
          className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-neutre-soft"
          role="progressbar"
          aria-valuenow={nbExplorees}
          aria-valuemin={0}
          aria-valuemax={totalPropositions}
          aria-label={`Progression des ${totalPropositions} propositions explorées`}
        >
          <div
            className="h-full rounded-full bg-brand transition-all"
            style={{ width: `${pctProgression}%` }}
          />
        </div>
      </div>

      {/* Navigateur compact cliquable des 18 domaines */}
      <nav aria-label="Domaines des souhaits et choix" className="mt-4">
        <ol className="flex flex-wrap gap-1.5">
          {etapes.map((e, idx) => {
            const actif = idx === indexValide
            const nb = comptesParEtape[idx] ?? 0
            const fini = nb === NB_PROPOSITIONS_PAR_DOMAINE
            const partiel = nb > 0 && !fini
            const labelCourt = CATEGORIES_PROGRAMMES_PAR_ID[e.domaine]?.labelCourt ?? e.domaine
            return (
              <li key={e.domaine}>
                <button
                  type="button"
                  aria-current={actif ? 'step' : undefined}
                  onClick={() => definirIndex(idx)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    actif
                      ? 'border-brand bg-brand text-on-brand'
                      : fini
                        ? 'border-mention-vert/40 bg-surface-alt text-ink hover:border-brand/60'
                        : 'border-line bg-surface-alt text-ink-soft hover:border-brand/60 hover:text-ink'
                  }`}
                >
                  <span className="nombre">{idx + 1}.</span>
                  <span>{labelCourt}</span>
                  {fini && (
                    <Check
                      aria-hidden="true"
                      className={`h-3 w-3 ${actif ? 'text-on-brand' : 'text-mention-vert'}`}
                    />
                  )}
                  {partiel && (
                    <span
                      className={`nombre text-[10px] ${
                        actif ? 'text-on-brand/90' : 'text-ink-soft'
                      }`}
                    >
                      {nb}/{NB_PROPOSITIONS_PAR_DOMAINE}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Carte domaine active : 7 propositions empilées + 5 options Likert à droite */}
      {etapeActive && (
        <div className="mt-4 rounded-xl border border-line bg-surface p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Étape {indexValide + 1} / {totalDomaines}
              </div>
              <h3 className="mt-0.5 text-base font-bold text-ink">
                {catActive?.label ?? etapeActive.domaine}
              </h3>
              {catActive?.description && (
                <p className="mt-0.5 text-xs text-ink-soft">{catActive.description}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNouveauTirageDomaine(etapeActive.domaine)}
                title={`Tirer au sort ${NB_PROPOSITIONS_PAR_DOMAINE} nouvelles propositions pour ${catActive?.label ?? etapeActive.domaine}`}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-alt px-2.5 py-1 text-xs font-semibold text-brand transition-colors hover:border-brand/60 hover:underline"
              >
                <Shuffle aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Nouveau tirage</span>
              </button>
              <span
                className={`nombre rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  domaineComplete
                    ? 'bg-mention-vert/15 text-mention-vert'
                    : 'bg-neutre-soft text-ink'
                }`}
              >
                {nbReponduesDomaine} / {NB_PROPOSITIONS_PAR_DOMAINE}
              </span>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="mt-4 hidden border border-transparent px-3.5 pb-1.5 md:flex md:items-center md:justify-between md:gap-4"
          >
            <div className="min-w-0 md:flex-1" />
            <div className="grid grid-cols-5 gap-1.5 md:w-[470px] md:shrink-0 lg:w-[530px]">
              {OPTIONS_LIKERT.map((opt) => {
                const { Icone, classeCouleur } = SMILEYS_LIKERT[opt.id]
                return (
                  <div
                    key={opt.id}
                    data-smiley-colonne={opt.id}
                    title={opt.label}
                    className="flex items-center justify-center"
                  >
                    <Icone className={`h-6 w-6 ${classeCouleur}`} strokeWidth={2} />
                  </div>
                )
              })}
            </div>
          </div>

          <ol className="mt-4 space-y-3 md:mt-0">
            {etapeActive.propositions.map((prop, propIdx) => {
              const valeurActuelle = reponses[prop.id]
              const estRepondue = estSituationExploree(valeurActuelle)
              const propLabelId = `${basePropId}-${prop.id}`
              const indexSelection = OPTIONS_LIKERT.findIndex((o) => o.id === valeurActuelle)
              const indexTabbable = indexSelection >= 0 ? indexSelection : 0
              return (
                <li
                  key={prop.id}
                  className={`flex flex-col gap-3 rounded-lg border p-3.5 md:flex-row md:items-center md:justify-between md:gap-4 ${
                    estRepondue
                      ? 'border-brand/35 bg-surface-alt/70'
                      : 'border-line bg-surface'
                  }`}
                >
                  <div className="min-w-0 md:flex-1">
                    <p id={propLabelId} className="text-sm font-medium leading-snug text-ink">
                      <span className="nombre mr-1.5 font-bold text-ink-soft">
                        {propIdx + 1}.
                      </span>
                      {prop.affirmation}
                    </p>
                    {prop.explication && (
                      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                        {prop.explication}
                      </p>
                    )}
                  </div>

                  <div
                    role="radiogroup"
                    aria-labelledby={propLabelId}
                    className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 md:w-[470px] md:shrink-0 lg:w-[530px]"
                  >
                    {OPTIONS_LIKERT.map((opt, optIdx) => {
                      const actif = valeurActuelle === opt.id
                      const estPasDAvis = opt.id === 'pas_d_avis'
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={actif}
                          tabIndex={optIdx === indexTabbable ? 0 : -1}
                          onClick={() => onRepondre(prop.id, opt.id)}
                          onKeyDown={(e) => {
                            let cible: number | null = null
                            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                              cible = (optIdx + 1) % OPTIONS_LIKERT.length
                            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                              cible = (optIdx - 1 + OPTIONS_LIKERT.length) % OPTIONS_LIKERT.length
                            } else if (e.key === 'Home') {
                              cible = 0
                            } else if (e.key === 'End') {
                              cible = OPTIONS_LIKERT.length - 1
                            }
                            if (cible === null) return
                            e.preventDefault()
                            onRepondre(prop.id, OPTIONS_LIKERT[cible].id)
                            const boutons =
                              e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                                '[role="radio"]',
                              )
                            boutons?.[cible]?.focus()
                          }}
                          className={`min-h-[44px] rounded-lg border px-2 py-1.5 text-center text-[11px] leading-tight font-semibold transition-colors ${
                            estPasDAvis ? 'col-span-2 sm:col-span-1' : ''
                          } ${
                            actif
                              ? 'border-brand bg-brand-soft text-ink'
                              : 'border-line bg-surface-alt text-ink hover:border-brand/60'
                          }`}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <button
              type="button"
              disabled={indexValide === 0}
              onClick={() => definirIndex(Math.max(0, indexValide - 1))}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand/60 disabled:opacity-40"
            >
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Domaine précédent</span>
            </button>

            <button
              type="button"
              disabled={indexValide >= totalDomaines - 1}
              onClick={() => definirIndex(Math.min(totalDomaines - 1, indexValide + 1))}
              className={`inline-flex min-h-[40px] items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 ${
                domaineComplete && indexValide < totalDomaines - 1
                  ? 'border-brand bg-brand text-on-brand hover:opacity-90'
                  : 'border-line bg-surface-alt text-ink hover:border-brand/60'
              }`}
            >
              <span>Domaine suivant</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
