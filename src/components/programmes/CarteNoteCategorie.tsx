import { useState, useSyncExternalStore } from 'react'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques'
import { AlertTriangle, ChevronDown, ChevronUp, FileText, Scale, X } from 'lucide-react'
import { IconeLienExterne } from '../ui/IconeLienExterne'
import { CANDIDATS_ECHIQUIER } from '../../data/candidats'
import { SOURCES } from '../../data/sources'
import { fmtNombre, largeurBarreNote } from '../../lib/format'
import type {
  EvaluationCategorie,
  ModeEvaluation,
  NiveauPreuveFond,
} from '../../model/programmesTypes'
import type { CandidatId } from '../../model/types'
import { urlCandidat } from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'
import { MentionHorsRepere } from '../ui/MentionHorsRepere'
import { BadgesPrecedents } from './BadgesPrecedents'

interface Props {
  evaluation: EvaluationCategorie
  modeEvaluation: ModeEvaluation
  indexColonne: number
  nbColonnes: number
  onRemplacerCandidat: (index: number, nouveauId: CandidatId) => void
  onRetirerColonne: (index: number) => void
  onOuvrirFiche: (id: CandidatId) => void
  onNaviguer: (href: string) => void
}

const BADGE_PREUVE: Record<NiveauPreuveFond, { label: string; classe: string }> = {
  'consensus-empirique': {
    label: 'Consensus empirique',
    classe: 'bg-info-soft text-info',
  },
  'evaluation-institutionnelle': {
    label: 'Éval. institutionnelle',
    classe: 'bg-brand-soft text-brand',
  },
  'debat-academique': {
    label: 'Débat académique',
    classe: 'bg-attention-soft text-attention',
  },
}

function formaterAmplitude(amplitude: number): string {
  if (amplitude === 0) return '0'
  return `${amplitude > 0 ? '+' : '−'}${Math.abs(amplitude)}`
}

export function CarteNoteCategorie({
  evaluation,
  modeEvaluation,
  indexColonne,
  nbColonnes,
  onRemplacerCandidat,
  onRetirerColonne,
  onOuvrirFiche,
  onNaviguer,
}: Props) {
  const [detailOuvert, setDetailOuvert] = useState(false)
  const estClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const candidat = CANDIDATS_ECHIQUIER.find((c) => c.id === evaluation.candidatId)!
  const noteFond = fmtNombre(evaluation.evaluationFond.sommeExacte, 1)
  const noteFormelle = fmtNombre(evaluation.evaluationFormelle.sommeExacte, 1)
  const estModeFond = modeEvaluation === 'fond'
  const scoreActifExact = estModeFond
    ? evaluation.evaluationFond.sommeExacte
    : evaluation.evaluationFormelle.sommeExacte
  const largeurBarre = largeurBarreNote(scoreActifExact)
  const nbInactions = evaluation.evaluationFond.dimensions.filter(
    (d) => d.penaliteInactionAppliquee,
  ).length

  return (
    <div className="relative flex h-full flex-col justify-between rounded-xl border border-line bg-surface p-3.5 shadow-xs">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: candidat.couleurVar }}
            />
            {estClient ? (
              <>
                <label htmlFor={`select-colonne-${indexColonne}`} className="sr-only">
                  Candidat de la colonne {indexColonne + 1}
                </label>
                <select
                  id={`select-colonne-${indexColonne}`}
                  value={candidat.id}
                  onChange={(e) => onRemplacerCandidat(indexColonne, e.target.value as CandidatId)}
                  className="min-w-0 flex-1 truncate rounded-md border border-line bg-surface-alt px-2 py-1 text-sm font-bold text-ink focus:border-brand"
                >
                  {CANDIDATS_ECHIQUIER.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom} ({c.parti})
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <span className="min-w-0 flex-1 truncate rounded-md border border-line bg-surface-alt px-2 py-1 text-sm font-bold text-ink">
                {candidat.nom}
              </span>
            )}
          </div>

          {nbColonnes > 1 && (
            <button
              type="button"
              onClick={() => onRetirerColonne(indexColonne)}
              aria-label={`Retirer ${candidat.nom} de la comparaison`}
              title={`Retirer ${candidat.nom}`}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line text-ink-soft transition-colors hover:bg-neutre-soft hover:text-ink"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-ink-soft">
          <span className="truncate">{candidat.parti}</span>
          <div className="flex shrink-0 items-center gap-2">
            <LienInterne
              href={urlCandidat(candidat.id)}
              onNaviguer={onNaviguer}
              className="font-semibold text-brand hover:underline"
            >
              Bulletin
            </LienInterne>
            <span aria-hidden="true" className="text-line">·</span>
            <button
              type="button"
              onClick={() => onOuvrirFiche(candidat.id)}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand hover:underline"
            >
              <FileText aria-hidden="true" className="h-3 w-3" />
              <span>Fiche chiffrée</span>
            </button>
          </div>
        </div>

        {/* Deux notes côte à côte : Impact sur le fond (primaire par défaut) + Qualité formelle (secondaire) */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div
            className={`rounded-lg border px-2 py-1.5 ${
              estModeFond
                ? 'border-brand/60 bg-brand-soft/45'
                : 'border-line/70 bg-surface-alt/60'
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
              Impact fond
            </div>
            <div className="mt-0.5 flex items-baseline gap-1">
              <span
                className={`nombre font-extrabold ${
                  estModeFond ? 'text-xl text-ink' : 'text-base text-ink-soft'
                }`}
              >
                {noteFond}
              </span>
              <span className="nombre text-[11px] font-semibold text-ink-soft">/100</span>
            </div>
          </div>

          <div
            className={`rounded-lg border px-2 py-1.5 ${
              !estModeFond
                ? 'border-brand/60 bg-brand-soft/45'
                : 'border-line/70 bg-surface-alt/60'
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
              Qualité formelle
            </div>
            <div className="mt-0.5 flex items-baseline gap-1">
              <span
                className={`nombre font-extrabold ${
                  !estModeFond ? 'text-xl text-ink' : 'text-base text-ink-soft'
                }`}
              >
                {noteFormelle}
              </span>
              <span className="nombre text-[11px] font-semibold text-ink-soft">/100</span>
            </div>
          </div>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-ink-soft">
          <span>
            {evaluation.ratios.axesDocumentes}/{CATEGORIES_PROGRAMMES_PAR_ID[evaluation.categorieId].axes.length} axes · {evaluation.ratios.axesChiffres} chiffrés
          </span>
          {nbInactions > 0 && (
            <span
              className="inline-flex items-center gap-0.5 rounded-full bg-attention-soft px-1.5 py-0.5 text-[10px] font-semibold text-attention"
              title="Pénalité d’inaction (−10 %) appliquée aux dimensions critiques où un statu quo est assumé"
            >
              <AlertTriangle aria-hidden="true" className="h-2.5 w-2.5" />
              <span>{nbInactions} inaction</span>
            </span>
          )}
        </div>

        <div className="mt-1.5" aria-hidden="true">
          <div className="h-2 w-full overflow-hidden rounded-full bg-neutre-soft">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${largeurBarre}%`,
                backgroundColor: candidat.couleurVar,
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 border-t border-line/70 pt-2">
        <button
          type="button"
          aria-expanded={detailOuvert}
          onClick={() => setDetailOuvert((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand hover:underline"
        >
          <span>Détail fond ({evaluation.evaluationFond.dimensions.length} dim.) &amp; forme (3 piliers)</span>
          {detailOuvert ? (
            <ChevronUp aria-hidden="true" className="h-4 w-4" />
          ) : (
            <ChevronDown aria-hidden="true" className="h-4 w-4" />
          )}
        </button>

        {detailOuvert && (
          <div className="mt-2.5 space-y-3 text-xs">
            {/* Dimensions d'impact sur le fond */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between text-[11px] font-bold uppercase tracking-wide text-brand">
                <span>Impact sur le fond ({evaluation.evaluationFond.dimensions.length} dimensions)</span>
                <span className="nombre">
                  {fmtNombre(evaluation.evaluationFond.sommeExacte, 1)} / 100
                </span>
              </div>

              {evaluation.evaluationFond.dimensions.map((dim) => (
                <div
                  key={dim.dimensionId}
                  className="rounded-lg border border-line/80 bg-surface-alt/70 p-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-ink">
                      {dim.code} — {dim.libelle}
                    </span>
                    <span className="nombre shrink-0 font-bold text-brand">
                      {fmtNombre(dim.score, 1)} / {dim.max}
                    </span>
                  </div>
                  <MentionHorsRepere note={dim.score} max={dim.max} />
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
                    {dim.ancrageEmpirique}
                  </p>

                  {dim.penaliteInactionAppliquee && (
                    <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-attention-soft px-2 py-0.5 text-[10px] font-semibold text-attention">
                      <AlertTriangle aria-hidden="true" className="h-3 w-3 shrink-0" />
                      <span>Pénalité d’inaction (−10 %) : statu quo assumé</span>
                    </div>
                  )}
                  {!dim.penaliteInactionAppliquee && dim.statutCouverture === 'non-publie' && (
                    <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-neutre-soft px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                      <span>
                        {dim.detailMacro
                          ? 'Aucune mesure publiée : la part des mesures est neutre (50 %), sanctionnée en Qualité formelle'
                          : 'Volet non encore publié — neutre sur le fond (50 %), sanctionné en Qualité formelle'}
                      </span>
                    </div>
                  )}

                  {dim.detailMacro && dim.detailMacro.length > 0 && (
                    <ul className="mt-2 space-y-1 border-t border-line/60 pt-1.5">
                      {dim.detailMacro.map((crit) => (
                        <li key={crit.id} className="text-[11px] leading-snug">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="font-semibold text-ink">{crit.libelle}</span>
                            <span className="nombre shrink-0 font-semibold text-ink">
                              {fmtNombre(crit.score, 2)}/{crit.max}
                            </span>
                          </div>
                          <MentionHorsRepere note={crit.score} max={crit.max} />
                          <p className="text-ink-soft">{crit.detail}</p>
                        </li>
                      ))}
                    </ul>
                  )}

                  {dim.impactsAppliques.length > 0 && (
                    <ul className="mt-2 space-y-1.5 border-t border-line/60 pt-1.5">
                      {dim.impactsAppliques.map((imp, idx) => {
                        const badge = BADGE_PREUVE[imp.niveauPreuve]
                        return (
                          <li
                            key={`${dim.dimensionId}-${imp.axeId}-${idx}`}
                            className="rounded border border-line/50 bg-surface p-1.5 text-[11px] leading-snug"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="font-semibold text-ink">{imp.mesureTitre}</span>
                              <span className="nombre rounded bg-surface-alt px-1.5 py-0.5 text-[10px] font-bold text-ink">
                                {formaterAmplitude(imp.amplitude)} (eff.{' '}
                                {fmtNombre(imp.contributionPonderee, 2)})
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              <span
                                className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${badge.classe}`}
                              >
                                {badge.label}
                              </span>
                              <BadgesPrecedents ids={imp.precedentIds} className="bg-surface-alt px-1.5 py-0.5" />
                            </div>
                            {imp.libelle && <p className="mt-1 font-semibold text-ink">{imp.libelle}</p>}
                            <p className="mt-1 text-ink-soft">{imp.justification}</p>
                            {imp.attenuePar && (
                              <p className="mt-1 text-ink-soft">
                                <strong className="text-ink">Atténué par :</strong> {imp.attenuePar}
                              </p>
                            )}
                            {imp.theses && (
                              <div className="mt-1 space-y-0.5 rounded bg-surface-alt/80 p-1.5 text-[10px]">
                                <div className="flex items-start gap-1">
                                  <Scale
                                    aria-hidden="true"
                                    className="mt-0.5 h-3 w-3 shrink-0 text-brand"
                                  />
                                  <span>
                                    <strong className="text-ink">Thèse favorable :</strong>{' '}
                                    {imp.theses.theseFavorable}
                                  </span>
                                </div>
                                <div className="pl-4 text-ink-soft">
                                  <strong className="text-ink">Risque / critique :</strong>{' '}
                                  {imp.theses.risqueOuCritique}
                                </div>
                              </div>
                            )}
                            {imp.refs.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {imp.refs.map((refId) => {
                                  const s = SOURCES[refId]
                                  return (
                                    <a
                                      key={refId}
                                      href={s.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title={`${s.auteur} — ${s.titre}`}
                                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-brand underline underline-offset-2 hover:opacity-80"
                                    >
                                      <span>{s.auteur.split('/')[0].trim()}</span>
                                      <IconeLienExterne className="h-2.5 w-2.5" />
                                    </a>
                                  )
                                })}
                              </div>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            {/* Piliers de qualité formelle */}
            <div className="space-y-1.5 border-t border-line pt-2">
              <div className="flex items-baseline justify-between text-[11px] font-bold uppercase tracking-wide text-ink-soft">
                <span>Qualité formelle (3 piliers)</span>
                <span className="nombre">
                  {fmtNombre(evaluation.evaluationFormelle.sommeExacte, 1)} / 100
                </span>
              </div>

              {evaluation.evaluationFormelle.piliers.map((pilier) => (
                <div
                  key={pilier.id}
                  className="rounded-lg border border-line/70 bg-surface-alt/50 p-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {pilier.id} — {pilier.titre}
                    </span>
                    <span className="nombre shrink-0 font-bold text-ink">
                      {fmtNombre(pilier.score, 1)} / {pilier.max}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
                    {pilier.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
