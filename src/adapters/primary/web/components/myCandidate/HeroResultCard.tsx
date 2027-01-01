import { AlertTriangle, ArrowRight } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { useAppContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'
import type { MyCandidateRankingRow, MyCandidateResult } from '../../../../../domain/myCandidate/orchestration'
import type { CandidateId } from '../../../../../domain/shared/types'
import { seriesBackgroundClass } from '../../formatting/seriesColors'
import { candidateUrl, programCategoryUrl } from '../../../../../domain/navigation/routes'
import { DEFAULT_SCENARIO } from '../../../../../domain/navigation/navigationState'
import { useRovingFocus } from '../../hooks/useRovingFocus'
import { InternalLink } from '../ui/InternalLink'
import { AnonymousShareButton } from './AnonymousShareButton'

/**
 * Permet de basculer la sélection de 2 candidats parmi les 3 du podium :
 * #1+#2 -> clic #3 -> #1+#3 ; décocher #1 puis cliquer #3 -> #2+#3.
 */
export function togglePodiumSelection(
  selection: readonly CandidateId[],
  id: CandidateId,
): CandidateId[] {
  if (selection.includes(id)) return selection.filter((x) => x !== id)
  if (selection.length < 2) return [...selection, id]
  return [selection[0]!, id]
}

interface Props {
  result: MyCandidateResult
  onNavigate: (href: string) => void
  initialPodiumIndex?: 0 | 1 | 2
  onSelectCandidate?: (id: CandidateId) => void
}

function formatEuroRange(bas: number, haut: number): string {
  const f = (v: number) => `${v >= 0 ? '+' : ''}${formatNumber(v, 0)} €`
  return `${f(bas)} à ${f(haut)} / an`
}

const SURTITRES_PODIUM: Readonly<Record<0 | 1 | 2, string>> = {
  0: 'Candidat le plus favorable à votre profil et vos priorités',
  1: '2ème candidat le plus favorable à votre profil et vos priorités',
  2: '3ème candidat le plus favorable à votre profil et vos priorités',
}

export function HeroResultCard({
  result,
  onNavigate,
  initialPodiumIndex = 0,
  onSelectCandidate,
}: Props) {
  const { repositories } = useAppContainer()
  const PROGRAM_CATEGORIES_BY_ID = repositories.programs.getCategoriesById()
  const titreId = useId()
  const tabsBaseId = useId()
  const top3 = result.ranking.slice(0, 3)
  const cleTop3 = top3.map((c) => c.candidateId).join(',')
  const [indexPodiumActif, setIndexPodiumActif] = useState<0 | 1 | 2>(initialPodiumIndex)
  const [selectionCompare, setSelectionCompare] = useState<CandidateId[]>(() =>
    top3.slice(0, 2).map((c) => c.candidateId),
  )
  const [prevCleTop3, setPrevCleTop3] = useState(cleTop3)
  if (prevCleTop3 !== cleTop3) {
    setPrevCleTop3(cleTop3)
    setIndexPodiumActif(0)
    setSelectionCompare(top3.slice(0, 2).map((c) => c.candidateId))
  }

  const leader = result.ranking[0]
  const indexValide: 0 | 1 | 2 = top3[indexPodiumActif] ? indexPodiumActif : 0
  const tabId = (index: 0 | 1 | 2) => `${tabsBaseId}-tab-${index}`
  const panelId = `${tabsBaseId}-panel`
  const selectionnerMarche = (idx: 0 | 1 | 2, cand: MyCandidateRankingRow) => {
    setIndexPodiumActif(idx)
    onSelectCandidate?.(cand.candidateId)
  }
  const tabsRef = useRef<HTMLDivElement>(null)
  const tabs = useRovingFocus<HTMLDivElement>({
    containerRef: tabsRef,
    count: top3.length,
    activeIndex: indexValide,
    onSelect: (index) => {
      const cand = top3[index]
      if (cand) selectionnerMarche(index as 0 | 1 | 2, cand)
    },
    orientation: 'horizontal',
  })
  if (!leader) return null

  const candidatActif = top3[indexValide] ?? leader

  const badgeLeader =
    result.sensitivity.gapLevel === 'tres-serre'
      ? { label: `Très serré (+${formatNumber(result.sensitivity.top2Gap, 1)} pt)`, cls: 'bg-attention-soft text-attention' }
      : result.sensitivity.gapLevel === 'serre'
        ? { label: `Serré (+${formatNumber(result.sensitivity.top2Gap, 1)} pt)`, cls: 'bg-info-soft text-info' }
        : { label: `Avance nette (+${formatNumber(result.sensitivity.top2Gap, 1)} pt)`, cls: 'bg-brand-soft text-brand' }

  const suivant = result.ranking[indexValide + 1]
  const ecartVsSuivant = suivant ? Math.max(0, candidatActif.scoreGlobal - suivant.scoreGlobal) : null
  const retardVsLeader = Math.max(0, leader.scoreGlobal - candidatActif.scoreGlobal)

  const topPrio = [...candidatActif.priorityDetails.slice(0, 5)]
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
  const mesurePhare = candidatActif.householdImpact.microDetails[0]
  const hrefCompare =
    selectionCompare.length === 2
      ? `${programCategoryUrl('economie')}?compare=${selectionCompare[0]},${selectionCompare[1]}${
          result.scenario !== DEFAULT_SCENARIO ? `&scenario=${result.scenario}` : ''
        }`
      : programCategoryUrl('economie')
  const nomSel0 =
    top3.find((c) => c.candidateId === selectionCompare[0])?.lastName ?? ''
  const nomSel1 =
    top3.find((c) => c.candidateId === selectionCompare[1])?.lastName ?? ''

  const renderStep = (
    cand: MyCandidateRankingRow | undefined,
    idx: 0 | 1 | 2,
    hauteurClasse: string,
    tailleTitre: string,
    tailleScore: string,
    tailleSocle: string,
    paddingCarte: string,
  ) => {
    if (!cand) return <div className="flex flex-col" />
    const estActif = indexValide === idx
    return (
      <button
        type="button"
        role="tab"
        id={tabId(idx)}
        aria-selected={estActif}
        aria-controls={panelId}
        tabIndex={idx === tabs.tabbableIndex ? 0 : -1}
        data-roving-index={idx}
        onClick={() => selectionnerMarche(idx, cand)}
        onKeyDown={(event) => tabs.handleKeyDown(event, idx)}
        className="group flex w-full cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <div
          className={`w-full rounded-t-xl text-center transition-colors ${paddingCarte} ${
            estActif
              ? 'border-2 border-b-0 border-brand bg-brand-soft/40'
              : 'border border-b-0 border-line bg-surface-alt group-hover:border-brand/60'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${seriesBackgroundClass(cand.candidateId)}`}
            />
            <span className={`truncate text-ink ${tailleTitre}`}>{cand.name}</span>
          </div>
          <p className="mt-0.5 hidden truncate text-[11px] text-ink-soft sm:block">
            {cand.party}
          </p>
          <p
            className={`nombre mt-1 ${tailleScore} ${
              estActif ? 'text-brand' : 'text-ink'
            }`}
          >
            {formatNumber(cand.scoreGlobal, 1)}
            <span> %</span>
          </p>
          {cand.partialScope && (
            <span className="mt-1 inline-flex items-center gap-1 rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
              Périmètre partiel
            </span>
          )}
        </div>
        <div
          className={`flex w-full items-center justify-center rounded-b-lg transition-colors ${hauteurClasse} ${
            estActif
              ? 'bg-brand text-on-brand'
              : 'border border-line bg-neutre-soft text-ink-soft group-hover:border-brand/60'
          }`}
        >
          <span className={`nombre font-extrabold ${tailleSocle}`}>{idx + 1}</span>
        </div>
      </button>
    )
  }

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-brand/30 bg-surface p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide text-brand">
          {SURTITRES_PODIUM[indexValide]}
        </p>
        {indexValide === 0 ? (
          <span className={`nombre rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeLeader.cls}`}>
            {badgeLeader.label}
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {ecartVsSuivant !== null && (
              <span className="nombre rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-bold text-info">
                Avance de +{formatNumber(ecartVsSuivant, 1)} pt
              </span>
            )}
            <span className="nombre rounded-full bg-neutre-soft px-2.5 py-0.5 text-xs font-bold text-ink-soft">
              −{formatNumber(retardVsLeader, 1)} pt vs #1
            </span>
          </div>
        )}
      </div>

      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={tabId(indexValide)}
        tabIndex={0}
        className="focus:outline-none"
      >
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 rounded-full ${seriesBackgroundClass(candidatActif.candidateId)}`}
            />
            <h2 id={titreId} className="text-xl font-extrabold text-ink sm:text-2xl">
              {candidatActif.name}
            </h2>
            <span className="text-sm font-medium text-ink-soft">({candidatActif.party})</span>
          </div>

          <p className="nombre mt-1.5 text-xs text-ink-soft sm:text-sm">
            Impact foyer :{' '}
            <strong className="text-ink">{formatNumber(candidatActif.householdScore, 1)} %</strong>
            {' · '}Priorités (18 domaines) :{' '}
            <strong className="text-ink">{formatNumber(candidatActif.priorityScore, 1)} %</strong>
            {candidatActif.societyScore !== null && (
              <>
                {' · '}Choix de société :{' '}
                <strong className="text-ink">{formatNumber(candidatActif.societyScore, 1)} %</strong>
              </>
            )}
          </p>

          {candidatActif.partialScope && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-attention-soft px-2.5 py-1 text-xs font-semibold text-attention">
              <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>Périmètre partiel (financement non publié)</span>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-brand/20 bg-brand-soft/60 px-4 py-2 text-right">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
            Score global
          </span>
          <span className="nombre text-2xl font-extrabold text-brand sm:text-3xl">
            {formatNumber(candidatActif.scoreGlobal, 1)}
          </span>
          <span className="nombre text-2xl font-extrabold text-brand sm:text-3xl"> %</span>
        </div>
      </div>

      {/* 3 raisons sourcées */}
      <ul className="mt-4 space-y-1.5 rounded-lg bg-surface-alt p-3 text-xs text-ink sm:text-sm">
        <li>
          •{' '}
          <strong className="nombre">
            {formatEuroRange(
              candidatActif.householdImpact.lowerBound,
              candidatActif.householdImpact.upperBound,
            )}
          </strong>{' '}
          estimés en {result.horizon} (
          <span className="nombre">
            {candidatActif.householdImpact.deltaPct >= 0 ? '+' : ''}
            {formatNumber(candidatActif.householdImpact.deltaPct, 1)} %
          </span>
          )
        </li>
        {topPrio.length > 0 && (
          <li>
            • Meilleures notes sur vos priorités :{' '}
            {topPrio
              .map((d) => {
                const label = PROGRAM_CATEGORIES_BY_ID[d.categoryId]?.label ?? d.categoryId
                return `${label} (${formatNumber(d.score, 0)}/100)`
              })
              .join(' et ')}
          </li>
        )}
        {mesurePhare ? (
          <li>
            • Mesure directe ciblée : <strong>{mesurePhare.label}</strong>
          </li>
        ) : (
          <li>
            • Effet principal via les canaux macroéconomiques, prix et transferts du programme.
          </li>
        )}
      </ul>
      </div>

      {/* Podium visuel olympique interactif en 3 marches : 2e | 1er | 3e */}
      <div
        ref={tabsRef}
        role="tablist"
        aria-label="Podium des trois premiers candidats"
        className="mt-5 grid grid-cols-3 items-end gap-2 sm:gap-4"
      >
        {renderStep(
          top3[1],
          1,
          'h-11 sm:h-14',
          'text-xs font-bold sm:text-base',
          'text-base font-bold sm:text-xl',
          'text-lg sm:text-2xl',
          'p-2.5 sm:p-3.5',
        )}
        {renderStep(
          top3[0],
          0,
          'h-16 sm:h-20',
          'text-sm font-extrabold sm:text-lg',
          'text-xl font-extrabold sm:text-3xl',
          'text-2xl sm:text-3xl',
          'p-3 sm:p-4',
        )}
        {renderStep(
          top3[2],
          2,
          'h-7 sm:h-9',
          'text-xs font-bold sm:text-sm',
          'text-sm font-bold sm:text-lg',
          'text-sm sm:text-lg',
          'p-2 sm:p-3',
        )}
      </div>

      {/* CTAs : sélecteur 2 candidats du podium + Bulletin + Partage anonyme */}
      <div className="mt-4 space-y-3 border-t border-line pt-4">
        {top3.length >= 2 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-soft">
              Comparer 2 candidats du podium :
            </span>
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Choisir 2 candidats du podium à comparer"
            >
              {top3.map((cand) => {
                const estSelectionne = selectionCompare.includes(cand.candidateId)
                return (
                  <button
                    key={cand.candidateId}
                    type="button"
                    aria-pressed={estSelectionne}
                    onClick={() =>
                      setSelectionCompare((prev) => togglePodiumSelection(prev, cand.candidateId))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      estSelectionne
                        ? 'border-brand bg-brand text-on-brand'
                        : 'border-line bg-surface-alt text-ink hover:border-brand/60'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/50 ${seriesBackgroundClass(cand.candidateId)}`}
                    />
                    <span className="nombre">#{cand.rank}</span>
                    <span>{cand.lastName}</span>
                  </button>
                )
              })}
            </div>

            {selectionCompare.length === 2 ? (
              <InternalLink
                href={hrefCompare}
                onNavigate={onNavigate}
                rel={hrefCompare.includes('?') ? 'nofollow' : undefined}
                aria-label={`Comparer ${nomSel0} et ${nomSel1} sur Économie`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-on-brand transition-opacity hover:opacity-90"
              >
                <span>Comparer</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </InternalLink>
            ) : (
              <span className="inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-on-brand opacity-45"
                >
                  <span>Comparer</span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <span className="text-[11px] text-ink-soft">Sélectionnez 2 candidats</span>
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <InternalLink
            href={candidateUrl(candidatActif.candidateId)}
            onNavigate={onNavigate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-bold text-ink hover:border-brand/60 hover:bg-brand-soft/60"
          >
            <span>Bulletin de {candidatActif.lastName}</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </InternalLink>
        </div>
      </div>

      <div className="mt-3">
        <AnonymousShareButton result={result} />
      </div>
    </section>
  )
}
