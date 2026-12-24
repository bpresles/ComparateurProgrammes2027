import { ArrowLeft, ArrowRight, List } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import {
  OPTIONS_LIKERT,
  SITUATIONS_CHOIX_SOCIETE,
  type ReponseLikert,
  type SituationChoixSociete,
} from '../../data/choixSociete'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques/categories'
import {
  estReponseActive,
  estSituationExploree,
  ordonnerSituationsEntrelacees,
  type ReponsesChoixSociete,
} from '../../model/choixSociete'
import type { CategorieProgrammeId } from '../../model/programmesTypes'

interface Props {
  priorites: readonly CategorieProgrammeId[]
  reponses: ReponsesChoixSociete
  onRepondre: (situationId: string, reponse: ReponseLikert) => void
  onReinitialiser: () => void
  indexCarteControle?: number
  onChangerIndexCarte?: (index: number) => void
}

function renderLikert(
  situation: SituationChoixSociete,
  valeurActuelle: ReponseLikert | undefined,
  onSelect: (rep: ReponseLikert) => void,
) {
  return (
    <div
      role="radiogroup"
      aria-label={situation.titre}
      className="mt-3 space-y-2"
    >
      {OPTIONS_LIKERT.map((opt) => {
        const actif = valeurActuelle === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={actif}
            onClick={() => onSelect(opt.id)}
            className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs font-semibold transition-colors sm:text-sm ${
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
  )
}

export function SectionChoixSociete({
  priorites,
  reponses,
  onRepondre,
  onReinitialiser,
  indexCarteControle,
  onChangerIndexCarte,
}: Props) {
  const titreId = useId()
  const [modeListe, setModeListe] = useState(false)
  const [indexInterne, setIndexInterne] = useState(0)

  const indexCarte = indexCarteControle ?? indexInterne
  const definirIndex = (idx: number) => {
    if (onChangerIndexCarte) onChangerIndexCarte(idx)
    else setIndexInterne(idx)
  }

  const situationsOrdonnees = useMemo(
    () => ordonnerSituationsEntrelacees(SITUATIONS_CHOIX_SOCIETE, priorites),
    [priorites],
  )

  const nbAvisExprimes = useMemo(
    () => Object.values(reponses).filter((v) => estReponseActive(v)).length,
    [reponses],
  )

  const nbExplorees = useMemo(
    () => situationsOrdonnees.filter((s) => estSituationExploree(reponses[s.id])).length,
    [situationsOrdonnees, reponses],
  )

  const indexValide = Math.min(indexCarte, Math.max(0, situationsOrdonnees.length - 1))
  const carteCourante = situationsOrdonnees[indexValide]
  const pctProgression = Math.round((nbExplorees / situationsOrdonnees.length) * 100)

  const repondreEtAvancer = (situationId: string, rep: ReponseLikert) => {
    const nouvellesReponses: ReponsesChoixSociete = { ...reponses, [situationId]: rep }
    onRepondre(situationId, rep)
    if (modeListe) return

    const apres = situationsOrdonnees.findIndex(
      (s, i) => i > indexValide && !estSituationExploree(nouvellesReponses[s.id]),
    )
    if (apres !== -1) {
      definirIndex(apres)
      return
    }
    const avant = situationsOrdonnees.findIndex(
      (s, i) => i < indexValide && !estSituationExploree(nouvellesReponses[s.id]),
    )
    if (avant !== -1) {
      definirIndex(avant)
      return
    }
    if (indexValide < situationsOrdonnees.length - 1) {
      definirIndex(indexValide + 1)
    }
  }

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2
            id={titreId}
            className="text-sm font-extrabold uppercase tracking-wide text-ink"
          >
            3. Vos souhaits &amp; choix
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            Indiquez votre degré d’accord sur chacune des {situationsOrdonnees.length} affirmations
            ci-dessous.
          </p>
        </div>
        <span className="nombre shrink-0 rounded-full bg-neutre-soft px-2.5 py-0.5 text-xs font-bold text-ink">
          {nbExplorees} / {situationsOrdonnees.length}
        </span>
      </div>

      {/* Barre de progression */}
      <div className="mt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink-soft" aria-live="polite">
            <strong className="nombre text-ink">
              {nbExplorees} / {situationsOrdonnees.length}
            </strong>{' '}
            explorées ({nbAvisExprimes} avis exprimé{nbAvisExprimes > 1 ? 's' : ''})
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setModeListe((v) => !v)}
              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
            >
              <List aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{modeListe ? 'Mode cartes rapides' : 'Voir toutes les questions'}</span>
            </button>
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
          aria-valuemax={situationsOrdonnees.length}
          aria-label={`Progression des ${situationsOrdonnees.length} affirmations explorées`}
        >
          <div
            className="h-full rounded-full bg-brand transition-all"
            style={{ width: `${pctProgression}%` }}
          />
        </div>
      </div>

      {!modeListe && carteCourante ? (
        <div className="mt-4 rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
            <span className="font-semibold uppercase tracking-wide">
              {CATEGORIES_PROGRAMMES_PAR_ID[carteCourante.domaine]?.label ?? carteCourante.domaine}
            </span>
            <span className="nombre font-semibold">
              Question {indexValide + 1} / {situationsOrdonnees.length}
            </span>
          </div>
          <h3 className="mt-1 text-base font-bold text-ink">{carteCourante.titre}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">
            « {carteCourante.affirmation} »
          </p>

          {renderLikert(carteCourante, reponses[carteCourante.id], (rep) =>
            repondreEtAvancer(carteCourante.id, rep),
          )}

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
            <button
              type="button"
              disabled={indexValide === 0}
              onClick={() => definirIndex(Math.max(0, indexValide - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand/60 disabled:opacity-40"
            >
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Question précédente</span>
            </button>
            <button
              type="button"
              disabled={indexValide >= situationsOrdonnees.length - 1}
              onClick={() =>
                definirIndex(Math.min(situationsOrdonnees.length - 1, indexValide + 1))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand/60 disabled:opacity-40"
            >
              <span>Question suivante</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {situationsOrdonnees.map((sit, idx) => (
            <article
              key={sit.id}
              className="rounded-xl border border-line bg-surface p-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
                <span className="font-semibold uppercase tracking-wide">
                  {idx + 1}. {CATEGORIES_PROGRAMMES_PAR_ID[sit.domaine]?.label ?? sit.domaine}
                </span>
                <span className="nombre font-semibold">
                  {estSituationExploree(reponses[sit.id]) ? 'Explorée' : 'À explorer'}
                </span>
              </div>
              <h3 className="mt-0.5 text-sm font-bold text-ink">{sit.titre}</h3>
              <p className="mt-1 text-xs leading-snug text-ink sm:text-sm">
                « {sit.affirmation} »
              </p>
              {renderLikert(sit, reponses[sit.id], (rep) => onRepondre(sit.id, rep))}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
