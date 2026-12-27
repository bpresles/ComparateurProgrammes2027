import { useEffect } from 'react'
import { useAppContainer } from '../../context/AppContainerContext'
import { X } from 'lucide-react'
import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import { formatBn } from '../../formatting/format'
import type { CandidateId, CandidateProgram } from '../../../../../domain/shared/types'
import { candidateUrl } from '../../../../../domain/navigation/routes'
import { InternalLink } from '../ui/InternalLink'
import { DisputedAmount } from '../ui/DisputedAmount'
import { CoverageRate } from '../registry/CoverageRate'
import { TaxBracketTable } from './TaxBracketTable'

export function UnderstandProgramsSection({
  onOpenProfile: onOuvrirFiche,
  onNavigate: onNaviguer,
}: {
  onOpenProfile: (id: CandidateId) => void
  onNavigate: (href: string) => void
}) {
  const { repositories: referentiels } = useAppContainer()
  const CANDIDATES = referentiels.candidates.listCandidates()
  const CATEGORIES_COUNT = referentiels.programs.getCategoryMetadata().categoriesCount
  return (
    <section
      aria-label="Comprendre chaque programme"
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <h2 className="text-base font-bold text-ink">Comprendre chaque programme</h2>
      <p className="mt-0.5 text-sm text-ink-soft">
        Consultez le bulletin détaillé de chaque candidat sur {CATEGORIES_COUNT} thèmes ou ouvrez l’aperçu chiffré en langage clair.
      </p>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7">
        {CANDIDATES.map((c) => (
          <div
            key={c.id}
            className="flex flex-col justify-between rounded-lg border border-line bg-surface-alt/60 p-3 text-left transition-colors hover:border-brand/60"
          >
            <div>
              <div className="flex w-full items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: c.colorVar }}
                />
                <span className="font-bold text-ink">{c.name}</span>
              </div>
              <span className="mt-0.5 block text-xs text-ink-soft">{c.party}</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-2 text-xs">
              <InternalLink
                href={candidateUrl(c.id)}
                onNavigate={onNaviguer}
                className="font-semibold text-brand hover:underline"
              >
                Bulletin complet →
              </InternalLink>
              <button
                type="button"
                onClick={() => onOuvrirFiche(c.id)}
                className="font-medium text-ink-soft hover:text-brand hover:underline"
              >
                Aperçu chiffré
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function CandidateCostingDetails({
  candidate: candidat,
  headingLevel: niveauTitre = 'h3',
}: {
  candidate: CandidateProgram
  headingLevel?: 'h3' | 'h4'
}) {
  const { repositories: referentiels } = useAppContainer()
  const CATEGORY_DIRECTION = referentiels.macro.getMacroContext().modelParameters.categoryDirection
  const SOURCES = referentiels.sources.getSources()
  const Titre = niveauTitre
  const depenses = candidat.measures.filter(
    (m) => !m.internalGovTransfer && CATEGORY_DIRECTION[m.category] === 'depense',
  )
  const recettes = candidat.measures.filter(
    (m) => !m.internalGovTransfer && CATEGORY_DIRECTION[m.category] === 'recette',
  )
  const transfertsInternes = candidat.measures.filter((m) => m.internalGovTransfer)

  return (
    <div className="space-y-4">
      <div>
        <Titre className="text-sm font-bold text-ink">En bref</Titre>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink">
          {candidat.summaryPoints.map((pt, idx) => (
            <li key={idx}>{pt}</li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Titre className="text-sm font-bold text-ink">Dépenses et économies</Titre>
          <ul className="mt-2 space-y-1.5 text-xs">
            {depenses.map((m) => (
              <li
                key={m.id}
                className="flex items-baseline justify-between gap-2 rounded-md border border-line/70 bg-surface-alt/60 px-2.5 py-1.5"
              >
                <span className="text-ink">
                  {m.label}
                  {m.legalTier && m.legalTier !== 'A' && (
                    <span className="ml-1.5 inline-flex items-center rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                      Palier {m.legalTier}
                    </span>
                  )}
                  <DisputedAmount measure={m} />
                </span>
                <span className="nombre shrink-0 font-semibold text-ink">
                  {formatBn(m.fullYearAmount, { sign: true })}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Titre className="text-sm font-bold text-ink">Recettes, impôts et cotisations</Titre>
          <ul className="mt-2 space-y-1.5 text-xs">
            {recettes.map((m) => (
              <li
                key={m.id}
                className="flex items-baseline justify-between gap-2 rounded-md border border-line/70 bg-surface-alt/60 px-2.5 py-1.5"
              >
                <span className="text-ink">
                  {m.label}
                  {m.legalTier && m.legalTier !== 'A' && (
                    <span className="ml-1.5 inline-flex items-center rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                      Palier {m.legalTier}
                    </span>
                  )}
                  <DisputedAmount measure={m} />
                </span>
                <span className="nombre shrink-0 font-semibold text-ink">
                  {formatBn(m.fullYearAmount, { sign: true })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {(candidat.levers.offGovernmentInvestment ||
        candidat.levers.monetaryInterestLevers ||
        candidat.levers.equityPurchasesDebtBn ||
        candidat.levers.migrationActivePopulationM ||
        transfertsInternes.length > 0) && (
        <div className="rounded-lg border border-line bg-surface-alt p-3 text-xs">
          <Titre className="font-bold text-ink">
            Leviers hors budget direct, opérations financières et transferts internes (SEC 2010)
          </Titre>
          <ul className="mt-1 space-y-1 text-ink-soft">
            {transfertsInternes.map((t) => (
              <li key={t.id} title={t.note}>
                • {t.label} :{' '}
                <strong className="nombre text-ink">0 Md€ en solde APU consolidé</strong>{' '}
                (réallocation interne {t.internalScope ?? 'entre administrations publiques'} :{' '}
                {formatBn(t.fullYearAmount, { sign: true })}/an, neutre au sens de Maastricht dans tous les scénarios).
                {t.note && (
                  <span className="mt-0.5 block pl-2.5 text-[11px] text-ink-soft/90">
                    {t.note}
                  </span>
                )}
              </li>
            ))}
            {candidat.levers.offGovernmentInvestment && (
              <li>
                • {candidat.levers.offGovernmentInvestment.description} :{' '}
                <strong className="nombre text-ink">
                  {formatBn(candidat.levers.offGovernmentInvestment.fullYearAmount, { sign: true })}/an
                </strong>
              </li>
            )}
            {candidat.levers.monetaryInterestLevers && (
              <li>
                • {candidat.levers.monetaryInterestLevers.description} : jusqu’à{' '}
                <strong className="nombre text-ink">
                  {formatBn(candidat.levers.monetaryInterestLevers.maxFullYearAmount)}/an
                </strong>{' '}
                (plafond initial, amorti avec le stock BCE).
              </li>
            )}
            {candidat.levers.equityPurchasesDebtBn &&
              Object.entries(candidat.levers.equityPurchasesDebtBn).map(([an, md]) => (
                <li key={an}>
                  • Acquisition de titres publics en {an} (inscrite en dette hors déficit SEC 2010, portée en intérêts au taux OAT de marché) :{' '}
                  <strong className="nombre text-ink">{formatBn(md, { sign: true })}</strong>
                </li>
              ))}
            {candidat.levers.migrationActivePopulationM && (
              <li>
                • {candidat.levers.migrationActivePopulationM.description} :{' '}
                <strong className="nombre text-ink">
                  {candidat.levers.migrationActivePopulationM.targetActiveMillions >= 0 ? '+' : '−'}
                  {Math.round(
                    Math.abs(candidat.levers.migrationActivePopulationM.targetActiveMillions) *
                      1_000_000,
                  ).toLocaleString('fr-FR')}{' '}
                  actifs à horizon 2035
                </strong>
              </li>
            )}
          </ul>
        </div>
      )}

      <TaxBracketTable candidateId={candidat.id} headingLevel={niveauTitre} />

      <CoverageRate candidateId={candidat.id} />

      <div className="border-t border-line pt-3">
        <Titre className="text-sm font-bold text-ink">Sources consultées</Titre>
        <ul className="mt-2 space-y-1.5 text-xs">
          {candidat.primaryRefs.map((refId) => {
            const s = SOURCES[refId]
            return (
              <li key={s.id} className="flex items-start justify-between gap-2">
                <span className="text-ink-soft">
                  <strong className="text-ink">{s.author}</strong> — {s.title} ({s.date})
                </span>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand underline underline-offset-2 hover:opacity-80"
                >
                  <span>Lien</span>
                  <ExternalLinkIcon className="h-3 w-3" />
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export function CandidateProfileModal({
  candidateId: candidatId,
  onClose: onFermer,
  onNavigate: onNaviguer,
}: {
  candidateId: CandidateId | null
  onClose: () => void
  onNavigate: (href: string) => void
}) {
  const { repositories: referentiels } = useAppContainer()
  const CANDIDATES = referentiels.candidates.listCandidates()
  const CATEGORIES_COUNT = referentiels.programs.getCategoryMetadata().categoriesCount
  const candidat = candidatId ? CANDIDATES.find((c) => c.id === candidatId) ?? null : null

  useEffect(() => {
    if (!candidat) return
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [candidat, onFermer])

  if (!candidat) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-fiche-candidat"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer()
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-4 w-4 shrink-0 rounded-full"
              style={{ backgroundColor: candidat.colorVar }}
            />
            <div>
              <h2 id="titre-fiche-candidat" className="text-lg font-extrabold text-ink">
                {candidat.name}
              </h2>
              <p className="text-xs text-ink-soft">{candidat.party} — Chiffrage année pleine (euros 2026)</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onFermer}
            aria-label="Fermer la fiche du candidat"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-neutre-soft hover:text-ink"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <CandidateCostingDetails candidate={candidat} headingLevel="h3" />
        </div>

        <div className="mt-5 flex justify-end border-t border-line pt-3">
          <InternalLink
            href={candidateUrl(candidat.id)}
            onNavigate={(href) => {
              onFermer()
              onNaviguer(href)
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-on-brand transition-opacity hover:opacity-90"
          >
            <span>Consulter le bulletin complet ({CATEGORIES_COUNT} domaines) →</span>
          </InternalLink>
        </div>
      </div>
    </div>
  )
}
