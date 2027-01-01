import { useState, useSyncExternalStore } from 'react'
import { useAppContainer } from '../../context/AppContainerContext'
import { AlertTriangle, ChevronDown, ChevronUp, FileText, Scale, X } from 'lucide-react'
import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import { formatNumber, scoreBarWidth } from '../../formatting/format'
import { seriesBackgroundClass, seriesFillClass } from '../../formatting/seriesColors'
import type {
  CategoryEvaluation,
  EvaluationMode,
  SubstanceEvidenceLevel,
} from '../../../../../domain/programs/types'
import type { CandidateId } from '../../../../../domain/shared/types'
import { candidateUrl } from '../../../../../domain/navigation/routes'
import { InternalLink } from '../ui/InternalLink'
import { OutOfBoundsLabel } from '../ui/OutOfBoundsLabel'
import { PrecedentBadges } from './PrecedentBadges'
import { ProgressBar } from '../ui/ProgressBar'

interface Props {
  evaluation: CategoryEvaluation
  evaluationMode: EvaluationMode
  columnIndex: number
  columnCount: number
  onReplaceCandidate: (index: number, nouveauId: CandidateId) => void
  onRemoveColumn: (index: number) => void
  onOpenProfile: (id: CandidateId) => void
  onNavigate: (href: string) => void
}

const BADGE_PREUVE: Record<SubstanceEvidenceLevel, { label: string; cssClass: string }> = {
  'consensus-empirique': {
    label: 'Consensus empirique',
    cssClass: 'bg-info-soft text-info',
  },
  'evaluation-institutionnelle': {
    label: 'Éval. institutionnelle',
    cssClass: 'bg-brand-soft text-brand',
  },
  'debat-academique': {
    label: 'Débat académique',
    cssClass: 'bg-attention-soft text-attention',
  },
}

function formatAmplitude(amplitude: number): string {
  if (amplitude === 0) return '0'
  return `${amplitude > 0 ? '+' : '−'}${Math.abs(amplitude)}`
}

export function CategoryScoreCard({
  evaluation,
  evaluationMode,
  columnIndex,
  columnCount,
  onReplaceCandidate,
  onRemoveColumn,
  onOpenProfile,
  onNavigate,
}: Props) {
  const { repositories } = useAppContainer()
  const CANDIDATES_SPECTRUM = repositories.candidates.listCandidatesSpectrum()
  const PROGRAM_CATEGORIES_BY_ID = repositories.programs.getCategoriesById()
  const [detailOuvert, setDetailOuvert] = useState(false)
  const estClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const candidat = CANDIDATES_SPECTRUM.find((c) => c.id === evaluation.candidateId)!
  const noteFond = formatNumber(evaluation.substanceEvaluation.exactSum, 1)
  const noteFormelle = formatNumber(evaluation.formalEvaluation.exactSum, 1)
  const estModeFond = evaluationMode === 'fond'
  const scoreActifExact = estModeFond
    ? evaluation.substanceEvaluation.exactSum
    : evaluation.formalEvaluation.exactSum
  const largeurBarre = scoreBarWidth(scoreActifExact)
  const nbInactions = evaluation.substanceEvaluation.dimensions.filter(
    (d) => d.inactionPenaltyApplied,
  ).length

  return (
    <div className="relative flex h-full flex-col justify-between rounded-xl border border-line bg-surface p-3.5 shadow-xs">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              aria-hidden="true"
              className={`inline-block h-3 w-3 shrink-0 rounded-full ${seriesBackgroundClass(candidat.id)}`}
            />
            {estClient ? (
              <>
                <label htmlFor={`select-colonne-${columnIndex}`} className="sr-only">
                  Candidat de la colonne {columnIndex + 1}
                </label>
                <select
                  id={`select-colonne-${columnIndex}`}
                  value={candidat.id}
                  onChange={(e) => onReplaceCandidate(columnIndex, e.target.value as CandidateId)}
                  className="min-w-0 flex-1 truncate rounded-md border border-line bg-surface-alt px-2 py-1 text-sm font-bold text-ink focus:border-brand"
                >
                  {CANDIDATES_SPECTRUM.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.party})
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <span className="min-w-0 flex-1 truncate rounded-md border border-line bg-surface-alt px-2 py-1 text-sm font-bold text-ink">
                {candidat.name}
              </span>
            )}
          </div>

          {columnCount > 1 && (
            <button
              type="button"
              onClick={() => onRemoveColumn(columnIndex)}
              aria-label={`Retirer ${candidat.name} de la comparaison`}
              title={`Retirer ${candidat.name}`}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line text-ink-soft transition-colors hover:bg-neutre-soft hover:text-ink"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-ink-soft">
          <span className="truncate">{candidat.party}</span>
          <div className="flex shrink-0 items-center gap-2">
            <InternalLink
              href={candidateUrl(candidat.id)}
              onNavigate={onNavigate}
              className="font-semibold text-brand hover:underline"
            >
              Bulletin
            </InternalLink>
            <span aria-hidden="true" className="text-line">·</span>
            <button
              type="button"
              onClick={() => onOpenProfile(candidat.id)}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand hover:underline"
            >
              <FileText aria-hidden="true" className="h-3 w-3" />
              <span>Fiche chiffrée</span>
            </button>
          </div>
        </div>

        {/* Deux notes côte à côte : Impact sur le fond (primaire par défaut) + Qualité formelle et crédibilité (secondaire) */}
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
              Qualité formelle et crédibilité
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
            {evaluation.ratios.documentedAxes}/{PROGRAM_CATEGORIES_BY_ID[evaluation.categoryId].axes.length} axes · {evaluation.ratios.costedAxes} chiffrés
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

        <ProgressBar
          className="mt-1.5"
          heightClass="h-2"
          aria-hidden="true"
          segments={[{ fillWidthPct: largeurBarre, fillClass: seriesFillClass(candidat.id) }]}
        />
      </div>

      <div className="mt-3 border-t border-line/70 pt-2">
        <button
          type="button"
          aria-expanded={detailOuvert}
          onClick={() => setDetailOuvert((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand hover:underline"
        >
          <span>Détail fond ({evaluation.substanceEvaluation.dimensions.length} dim.) &amp; forme (3 piliers)</span>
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
                <span>Impact sur le fond ({evaluation.substanceEvaluation.dimensions.length} dimensions)</span>
                <span className="nombre">
                  {formatNumber(evaluation.substanceEvaluation.exactSum, 1)} / 100
                </span>
              </div>

              {evaluation.substanceEvaluation.dimensions.map((dim) => (
                <div
                  key={dim.dimensionId}
                  className="rounded-lg border border-line/80 bg-surface-alt/70 p-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-ink">
                      {dim.code} — {dim.label}
                    </span>
                    <span className="nombre shrink-0 font-bold text-brand">
                      {formatNumber(dim.score, 1)} / {dim.max}
                    </span>
                  </div>
                  <OutOfBoundsLabel note={dim.score} max={dim.max} />
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
                    {dim.empiricalAnchor}
                  </p>

                  {dim.inactionPenaltyApplied && (
                    <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-attention-soft px-2 py-0.5 text-[10px] font-semibold text-attention">
                      <AlertTriangle aria-hidden="true" className="h-3 w-3 shrink-0" />
                      <span>Pénalité d’inaction (−10 %) : statu quo assumé</span>
                    </div>
                  )}
                  {!dim.inactionPenaltyApplied && dim.coverageStatus === 'non-publie' && (
                    <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-neutre-soft px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                      <span>
                        {dim.macroDetail
                          ? 'Aucune mesure publiée : la part des mesures est neutre (50 %), sanctionnée en Qualité formelle et crédibilité'
                          : 'Volet non encore publié — neutre sur le fond (50 %), sanctionné en Qualité formelle et crédibilité'}
                      </span>
                    </div>
                  )}

                  {dim.macroDetail && dim.macroDetail.length > 0 && (
                    <ul className="mt-2 space-y-1 border-t border-line/60 pt-1.5">
                      {dim.macroDetail.map((crit) => (
                        <li key={crit.id} className="text-[11px] leading-snug">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="font-semibold text-ink">{crit.label}</span>
                            <span className="nombre shrink-0 font-semibold text-ink">
                              {formatNumber(crit.score, 2)}/{crit.max}
                            </span>
                          </div>
                          <OutOfBoundsLabel note={crit.score} max={crit.max} />
                          <p className="text-ink-soft">{crit.detail}</p>
                        </li>
                      ))}
                    </ul>
                  )}

                  {dim.appliedImpacts.length > 0 && (
                    <ul className="mt-2 space-y-1.5 border-t border-line/60 pt-1.5">
                      {dim.appliedImpacts.map((imp, idx) => {
                        const badge = BADGE_PREUVE[imp.evidenceLevel]
                        return (
                          <li
                            key={`${dim.dimensionId}-${imp.axisId}-${idx}`}
                            className="rounded border border-line/50 bg-surface p-1.5 text-[11px] leading-snug"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="font-semibold text-ink">{imp.measureTitle}</span>
                              <span className="nombre rounded bg-surface-alt px-1.5 py-0.5 text-[10px] font-bold text-ink">
                                {formatAmplitude(imp.amplitude)} (eff.{' '}
                                {formatNumber(imp.weightedContribution, 2)})
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              <span
                                className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${badge.cssClass}`}
                              >
                                {badge.label}
                              </span>
                              <PrecedentBadges ids={imp.precedentIds} className="bg-surface-alt px-1.5 py-0.5" />
                            </div>
                            {imp.label && <p className="mt-1 font-semibold text-ink">{imp.label}</p>}
                            <p className="mt-1 text-ink-soft">{imp.justification}</p>
                            {imp.mitigatedBy && (
                              <p className="mt-1 text-ink-soft">
                                <strong className="text-ink">Atténué par :</strong> {imp.mitigatedBy}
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
                                    {imp.theses.favorableThesis}
                                  </span>
                                </div>
                                <div className="pl-4 text-ink-soft">
                                  <strong className="text-ink">Risque / critique :</strong>{' '}
                                  {imp.theses.riskOrCritique}
                                </div>
                              </div>
                            )}
                            {imp.refs.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {imp.refs.map((refId) => {
                                  const s = repositories.sources.getSource(refId)
                                  return (
                                    <a
                                      key={refId}
                                      href={s.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title={`${s.author} — ${s.title}`}
                                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-brand underline underline-offset-2 hover:opacity-80"
                                    >
                                      <span>{(s.author.split('/')[0] ?? '').trim()}</span>
                                      <ExternalLinkIcon className="h-2.5 w-2.5" />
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

            {/* Piliers de qualité formelle et crédibilité */}
            <div className="space-y-1.5 border-t border-line pt-2">
              <div className="flex items-baseline justify-between text-[11px] font-bold uppercase tracking-wide text-ink-soft">
                <span>Qualité formelle et crédibilité (3 piliers)</span>
                <span className="nombre">
                  {formatNumber(evaluation.formalEvaluation.exactSum, 1)} / 100
                </span>
              </div>

              {evaluation.formalEvaluation.pillars.map((pilier) => (
                <div
                  key={pilier.id}
                  className="rounded-lg border border-line/70 bg-surface-alt/50 p-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {pilier.id} — {pilier.title}
                    </span>
                    <span className="nombre shrink-0 font-bold text-ink">
                      {formatNumber(pilier.score, 1)} / {pilier.max}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
                    {pilier.description}
                  </p>
                  {pilier.id === 'F2' &&
                    (evaluation.ratios.outOfRangeAxes > 0 || evaluation.ratios.disputedAxes > 0) && (
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {evaluation.ratios.outOfRangeAxes > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-attention-soft px-2 py-0.5 text-[10px] font-semibold text-attention">
                            {evaluation.ratios.outOfRangeAxes === 1
                              ? '1 axe hors fourchette d’audit'
                              : `${evaluation.ratios.outOfRangeAxes} axes hors fourchette d’audit`}
                          </span>
                        )}
                        {evaluation.ratios.disputedAxes - evaluation.ratios.outOfRangeAxes > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-neutre-soft px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                            {evaluation.ratios.disputedAxes - evaluation.ratios.outOfRangeAxes === 1
                              ? '1 axe contesté par l’audit'
                              : `${evaluation.ratios.disputedAxes - evaluation.ratios.outOfRangeAxes} axes contestés par l’audit`}
                          </span>
                        )}
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
