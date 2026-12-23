import { ArrowLeft, ThumbsDown, ThumbsUp } from 'lucide-react'
import { CATEGORIES_PROGRAMMES_PAR_ID, NB_CATEGORIES } from '../../data/programmesThematiques'
import { useMemo } from 'react'
import { CANDIDATS, CANDIDATS_ECHIQUIER } from '../../data/candidats'
import { fmtNombre, type MentionBac } from '../../lib/format'
import {
  construireBulletin,
  type BulletinDomaine,
  type PointBulletin,
} from '../../model/appreciation'
import type { ComparaisonComplete } from '../../model/comparateur'
import type { ModeEvaluation } from '../../model/programmesTypes'
import type { CandidatId } from '../../model/types'
import { urlCandidat, urlCategorieProgramme, urlClassement } from '../../seo/routes'
import { TamponMention } from '../classement/TamponMention'
import { DetailsChiffrageCandidat } from '../comparateur/FicheCandidat'
import { LienInterne } from '../ui/LienInterne'
import { TamponAdmis } from './TamponAdmis'

interface Props {
  comparaison: ComparaisonComplete
  candidatId: CandidatId
  modeEvaluation: ModeEvaluation
  onChangerModeEvaluation: (m: ModeEvaluation) => void
  onNaviguer: (href: string) => void
}

/** Écriture « stylo rouge de correcteur ». */
const STYLO = {
  fontFamily: '"Segoe Script", "Bradley Hand", "Comic Sans MS", "Brush Script MT", cursive',
} as const

/** Libellé de mention : « Très bien » également à partir de 18/20 (les félicitations sont signalées sous la note). */
function libelleMention(mention: MentionBac): string {
  return mention.niveau === 'felicitations' ? 'Très bien' : mention.court
}

/** « Félicitations » écrites au stylo rouge sous la note, uniquement à partir de 18/20. */
function Felicitations({ mention }: { mention: MentionBac }) {
  if (mention.niveau !== 'felicitations') return null
  return (
    <div style={STYLO} className="mt-1 text-center text-xs font-semibold text-mention-rouge">
      {mention.court}
    </div>
  )
}

function NoteRouge({ noteSur20, grande = false }: { noteSur20: number; grande?: boolean }) {
  return (
    <div
      style={STYLO}
      className={`inline-flex -rotate-3 items-baseline font-bold leading-none text-mention-rouge ${
        grande ? 'text-6xl sm:text-7xl' : 'text-3xl'
      }`}
      aria-label={`Note : ${fmtNombre(noteSur20, 1)} sur 20`}
    >
      <span className="underline decoration-2 underline-offset-4">{fmtNombre(noteSur20, 1)}</span>
      <span className={grande ? 'ml-1 text-3xl sm:text-4xl' : 'ml-0.5 text-lg'}>/20</span>
    </div>
  )
}

function ColonnePoints({
  titre,
  points,
  positif,
}: {
  titre: string
  points: readonly PointBulletin[]
  positif: boolean
}) {
  const Icone = positif ? ThumbsUp : ThumbsDown
  const couleur = positif ? 'text-mention-vert' : 'text-mention-rouge'
  return (
    <div>
      <h4 className={`flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide ${couleur}`}>
        <Icone aria-hidden="true" className="h-3.5 w-3.5" />
        {titre}
      </h4>
      {points.length === 0 ? (
        <p className="mt-2 text-xs italic text-ink-soft">
          {positif
            ? 'Aucun élément favorable identifié dans les sources publiques.'
            : 'Aucun élément défavorable identifié.'}
        </p>
      ) : (
        <ul className="mt-2 list-disc space-y-2 pl-4 text-sm marker:text-ink-soft">
          {points.map((p, i) => (
            <li key={`${i}-${p.titre}`} className="text-ink">
              <span className="font-semibold">{p.titre}</span>
              {p.detail && <span className="block text-xs leading-relaxed text-ink-soft">{p.detail}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function CarteDomaine({
  domaine,
  onNaviguer,
}: {
  domaine: BulletinDomaine
  onNaviguer: (href: string) => void
}) {
  return (
    <section
      aria-label={`Domaine ${domaine.label}`}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <div className="border-b border-line pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-base font-extrabold text-ink sm:text-lg">{domaine.label}</h3>
              <LienInterne
                href={urlCategorieProgramme(domaine.id)}
                onNaviguer={onNaviguer}
                className="text-xs font-semibold text-brand hover:underline"
              >
                Comparer les {CATEGORIES_PROGRAMMES_PAR_ID[domaine.id].axes.length} axes →
              </LienInterne>
            </div>
            <p
              className={`text-xs font-bold ${
                domaine.mention.couleur === 'vert'
                  ? 'text-mention-vert'
                  : domaine.mention.couleur === 'orange'
                    ? 'text-mention-orange'
                    : 'text-mention-rouge'
              }`}
            >
              {libelleMention(domaine.mention)}
            </p>
          </div>
          <div>
            <NoteRouge noteSur20={domaine.noteSur20} />
            <Felicitations mention={domaine.mention} />
          </div>
        </div>

        <blockquote
          style={STYLO}
          className="mt-3 rounded-lg border-l-4 border-mention-rouge bg-surface-alt px-4 py-3 text-sm leading-relaxed text-mention-rouge"
        >
          {domaine.appreciation}
        </blockquote>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
        <ColonnePoints titre="Points positifs" points={domaine.positifs} positif />
        <ColonnePoints titre="Points négatifs" points={domaine.negatifs} positif={false} />
      </div>
    </section>
  )
}

/** Bulletin de notes de l'« Épreuve nationale de Balivernologie » pour un candidat. */
export function PageAppreciation({
  comparaison,
  candidatId,
  modeEvaluation,
  onChangerModeEvaluation,
  onNaviguer,
}: Props) {
  const bulletin = useMemo(
    () => construireBulletin(comparaison, candidatId, modeEvaluation),
    [comparaison, candidatId, modeEvaluation],
  )
  const candidat = useMemo(
    () => CANDIDATS.find((c) => c.id === candidatId)!,
    [candidatId],
  )
  const autresCandidats = useMemo(
    () => CANDIDATS_ECHIQUIER.filter((c) => c.id !== candidatId),
    [candidatId],
  )

  return (
    <article className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LienInterne
          href={urlClassement()}
          onNaviguer={onNaviguer}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Retour au classement</span>
        </LienInterne>
        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          <p className="text-xs text-ink-soft">
            Notation selon {modeEvaluation === 'fond' ? 'l’impact sur le fond' : 'la qualité formelle'} · classé{' '}
            {bulletin.rang}
            {bulletin.rang === 1 ? 'er' : 'e'} sur {CANDIDATS.length}
          </p>
          <div
            role="group"
            aria-label="Mode de notation : Impact sur le fond ou Qualité formelle"
            className="inline-flex flex-wrap rounded-lg border border-line bg-surface-alt p-0.5"
          >
            {(
              [
                { id: 'fond', label: 'Impact sur le fond' },
                { id: 'forme', label: 'Qualité formelle' },
              ] as const
            ).map((opt) => {
              const actif = modeEvaluation === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => onChangerModeEvaluation(opt.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
                    actif
                      ? 'bg-brand text-on-brand'
                      : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <header className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft">
          Épreuve nationale de Balivernologie · Bulletin de notes
        </p>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-3.5 shrink-0 rounded-full"
                style={{ backgroundColor: bulletin.couleurVar }}
              />
              <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
                {bulletin.nom}{' '}
                <span className="block text-sm font-semibold text-ink-soft sm:inline sm:text-base">
                  — Programme Présidentielle 2027
                </span>
              </h1>
            </div>
            <p className="mt-1 text-sm text-ink-soft">{bulletin.parti}</p>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <TamponMention noteSur100={bulletin.noteSur100} />
            <div className="text-center">
              <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                Note globale
              </div>
              <NoteRouge noteSur20={bulletin.noteSur20} grande />
              <Felicitations mention={bulletin.mention} />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <div className="min-w-0 flex-1 basis-80">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-ink-soft">
              Appréciation générale de Balivernologie
            </h2>
            <p style={STYLO} className="mt-2 text-base leading-relaxed text-mention-rouge sm:text-lg">
              {bulletin.appreciation}
            </p>
          </div>
          <TamponAdmis noteSur100={bulletin.noteSur100} />
        </div>
      </header>

      <section aria-label={`Notes par domaine sur ${NB_CATEGORIES} thèmes`} className="space-y-4">
        <h2 className="text-lg font-extrabold text-ink">Notes par domaine ({NB_CATEGORIES} thèmes)</h2>
        {bulletin.domaines.map((d) => (
          <CarteDomaine key={d.id} domaine={d} onNaviguer={onNaviguer} />
        ))}
      </section>

      <section
        aria-label={`Chiffrage budgétaire et sources du programme de ${candidat.nom}`}
        className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6"
      >
        <h2 className="mb-4 border-b border-line pb-3 text-lg font-extrabold text-ink">
          Chiffrage budgétaire et sources du programme (année pleine, euros 2026)
        </h2>
        <DetailsChiffrageCandidat candidat={candidat} niveauTitre="h3" />
      </section>

      <section
        aria-label="Autres candidats à la présidentielle 2027"
        className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
      >
        <h2 className="text-sm font-bold text-ink">Comparer les autres candidats</h2>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {autresCandidats.map((c) => (
            <LienInterne
              key={c.id}
              href={urlCandidat(c.id)}
              onNaviguer={onNaviguer}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand sm:text-sm"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: c.couleurVar }}
              />
              <span>{c.nom}</span>
            </LienInterne>
          ))}
        </div>
      </section>

      <p className="text-center text-xs text-ink-soft">
        Les notes et appréciations sont générées à partir du barème de la méthode. Elles ne constituent pas une recommandation de vote.
      </p>
    </article>
  )
}
