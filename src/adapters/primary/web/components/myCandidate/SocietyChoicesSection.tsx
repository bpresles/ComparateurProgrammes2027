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
import type { LikertResponse } from '../../../../../domain/myCandidate/contracts'
import type {
  SocietyChoiceResponses,
  SocietyChoiceDraw,
} from '../../../../../domain/myCandidate/societyChoices'
import type { ProgramCategoryId } from '../../../../../domain/programs/types'
import { useAppContainer, useMyCandidateContainer } from '../../context/AppContainerContext'

interface Props {
  priorities: readonly ProgramCategoryId[]
  draw: SocietyChoiceDraw
  responses: SocietyChoiceResponses
  onAnswer: (propositionId: string, reponse: LikertResponse) => void
  onReset: () => void
  onRedrawDomain: (domaine: ProgramCategoryId) => void
  controlledDomainIndex?: number
  onChangeDomainIndex?: (index: number) => void
}

const SMILEYS_LIKERT: Record<LikertResponse, { Icon: typeof Laugh; colorClass: string }> = {
  totalement_d_accord: { Icon: Laugh, colorClass: 'text-mention-vert' },
  plutot_d_accord: { Icon: Smile, colorClass: 'text-mention-vert/75' },
  plutot_pas_d_accord: { Icon: Frown, colorClass: 'text-mention-orange' },
  pas_du_tout_d_accord: { Icon: Angry, colorClass: 'text-mention-rouge' },
  pas_d_avis: { Icon: Meh, colorClass: 'text-ink-soft' },
}

export function SocietyChoicesSection({
  priorities: priorites,
  draw: tirage,
  responses: reponses,
  onAnswer: onRepondre,
  onReset: onReinitialiser,
  onRedrawDomain: onNouveauTirageDomaine,
  controlledDomainIndex: indexDomaineControle,
  onChangeDomainIndex: onChangerIndexDomaine,
}: Props) {
  const { repositories: referentiels } = useAppContainer()
  const { generateSocietyDraw: genererTirageSociete } = useMyCandidateContainer()
  const PROGRAM_CATEGORIES_BY_ID = referentiels.programs.getCategoriesById()
  const {
    domainCount: SOCIETY_CHOICE_DOMAINS_COUNT,
    proposalsPerDomainCount: PROPOSALS_PER_DOMAIN_COUNT,
    likertOptions: LIKERT_OPTIONS,
  } = genererTirageSociete.getDrawMetadata()
  const { isActiveResponse: isActiveResponse, isSituationExplored, orderDomainSteps: orderDomainSteps } =
    genererTirageSociete.societyChoices

  const titreId = useId()
  const basePropId = useId()
  const [indexInterne, setIndexInterne] = useState(0)

  const indexDomaine = indexDomaineControle ?? indexInterne
  const definirIndex = (idx: number) => {
    if (onChangerIndexDomaine) onChangerIndexDomaine(idx)
    else setIndexInterne(idx)
  }

  const etapes = useMemo(
    () => orderDomainSteps(tirage, priorites),
    [orderDomainSteps, tirage, priorites],
  )

  const totalPropositions = tirage.proposals.length
  const totalDomaines = etapes.length || SOCIETY_CHOICE_DOMAINS_COUNT

  const nbExplorees = useMemo(
    () => tirage.proposals.filter((p) => isSituationExplored(reponses[p.id])).length,
    [isSituationExplored, tirage.proposals, reponses],
  )

  const nbAvisExprimes = useMemo(
    () => tirage.proposals.filter((p) => isActiveResponse(reponses[p.id])).length,
    [isActiveResponse, tirage.proposals, reponses],
  )

  const comptesParEtape = useMemo(
    () =>
      etapes.map((e) =>
        e.proposals.filter((p) => isSituationExplored(reponses[p.id])).length,
      ),
    [isSituationExplored, etapes, reponses],
  )

  const nbDomainesCompletes = comptesParEtape.filter((n) => n === PROPOSALS_PER_DOMAIN_COUNT).length

  const indexValide = Math.max(0, Math.min(indexDomaine, Math.max(0, totalDomaines - 1)))
  const etapeActive = etapes[indexValide]
  const catActive = etapeActive ? PROGRAM_CATEGORIES_BY_ID[etapeActive.domain] : undefined
  const nbReponduesDomaine = comptesParEtape[indexValide] ?? 0
  const domaineComplete = nbReponduesDomaine === PROPOSALS_PER_DOMAIN_COUNT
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
          {totalDomaines} domaines · {PROPOSALS_PER_DOMAIN_COUNT} propositions réelles tirées au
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
            const fini = nb === PROPOSALS_PER_DOMAIN_COUNT
            const partiel = nb > 0 && !fini
            const labelCourt = PROGRAM_CATEGORIES_BY_ID[e.domain]?.shortLabel ?? e.domain
            return (
              <li key={e.domain}>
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
                      {nb}/{PROPOSALS_PER_DOMAIN_COUNT}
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
                {catActive?.label ?? etapeActive.domain}
              </h3>
              {catActive?.description && (
                <p className="mt-0.5 text-xs text-ink-soft">{catActive.description}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNouveauTirageDomaine(etapeActive.domain)}
                title={`Tirer au sort ${PROPOSALS_PER_DOMAIN_COUNT} nouvelles propositions pour ${catActive?.label ?? etapeActive.domain}`}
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
                {nbReponduesDomaine} / {PROPOSALS_PER_DOMAIN_COUNT}
              </span>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="mt-4 hidden border border-transparent px-3.5 pb-1.5 md:flex md:items-center md:justify-between md:gap-4"
          >
            <div className="min-w-0 md:flex-1" />
            <div className="grid grid-cols-5 gap-1.5 md:w-[470px] md:shrink-0 lg:w-[530px]">
              {LIKERT_OPTIONS.map((opt) => {
                const { Icon: Icone, colorClass: classeCouleur } = SMILEYS_LIKERT[opt.id]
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
            {etapeActive.proposals.map((prop, propIdx) => {
              const valeurActuelle = reponses[prop.id]
              const estRepondue = isSituationExplored(valeurActuelle)
              const propLabelId = `${basePropId}-${prop.id}`
              const indexSelection = LIKERT_OPTIONS.findIndex((o) => o.id === valeurActuelle)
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
                      {prop.statement}
                    </p>
                    {prop.explanation && (
                      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                        {prop.explanation}
                      </p>
                    )}
                  </div>

                  <div
                    role="radiogroup"
                    aria-labelledby={propLabelId}
                    className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 md:w-[470px] md:shrink-0 lg:w-[530px]"
                  >
                    {LIKERT_OPTIONS.map((opt, optIdx) => {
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
                              cible = (optIdx + 1) % LIKERT_OPTIONS.length
                            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                              cible = (optIdx - 1 + LIKERT_OPTIONS.length) % LIKERT_OPTIONS.length
                            } else if (e.key === 'Home') {
                              cible = 0
                            } else if (e.key === 'End') {
                              cible = LIKERT_OPTIONS.length - 1
                            }
                            if (cible === null) return
                            e.preventDefault()
                            onRepondre(prop.id, LIKERT_OPTIONS[cible].id)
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
