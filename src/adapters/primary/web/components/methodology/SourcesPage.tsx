import { ArrowLeft } from 'lucide-react'
import { homeUrl, methodologyUrl } from '../../../../../domain/navigation/routes'
import { useMethodologyContainer } from '../../context/AppContainerContext'
import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import { InternalLink } from '../ui/InternalLink'

interface Props {
  onNavigate: (href: string) => void
}

export function SourcesPage({ onNavigate: onNaviguer }: Props) {
  const { getSourceRegistry: consulterRegistreSources } = useMethodologyContainer()
  const {
    total,
    nbCandidats,
    verificationDate: dateVerification,
    labelsCategories: SOURCE_CATEGORY_LABELS,
    ordreCategories: SOURCE_CATEGORY_ORDER,
    byCategory: parCategorie,
  } = consulterRegistreSources.execute()

  return (
    <article className="mx-auto max-w-4xl rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Registre complet des sources — Présidentielle 2027
          </h1>
          <p className="mt-1 text-xs text-ink-soft sm:text-sm">
            {total} références vérifiées (programmes des {nbCandidats} candidats, institutions et littérature académique) — mise à jour : {dateVerification}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <InternalLink
            href={methodologyUrl()}
            onNavigate={onNaviguer}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Méthode</span>
          </InternalLink>
          <InternalLink
            href={homeUrl()}
            onNavigate={onNaviguer}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
          >
            <span>Comparateur</span>
          </InternalLink>
        </div>
      </div>

      <nav
        aria-label="Catégories de sources"
        className="mt-5 rounded-xl border border-line bg-surface-alt/60 p-3.5"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
          Sommaire par catégorie
        </p>
        <ul className="mt-2 flex flex-wrap gap-2 text-xs">
          {SOURCE_CATEGORY_ORDER.map((cat) => {
            const count = parCategorie.get(cat)?.length ?? 0
            if (count === 0) return null
            return (
              <li key={cat}>
                <a
                  href={`#cat-${cat}`}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 font-semibold text-brand hover:bg-brand-soft"
                >
                  <span>{SOURCE_CATEGORY_LABELS[cat]}</span>
                  <span className="nombre text-ink-soft">({count})</span>
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-6 space-y-6">
        {SOURCE_CATEGORY_ORDER.map((cat) => {
          const list = parCategorie.get(cat) ?? []
          if (list.length === 0) return null
          return (
            <section key={cat} id={`cat-${cat}`} className="scroll-mt-4">
              <h2 className="border-b border-line pb-1.5 text-base font-bold text-brand">
                {SOURCE_CATEGORY_LABELS[cat]}{' '}
                <span className="nombre text-xs font-semibold text-ink-soft">
                  ({list.length})
                </span>
              </h2>
              <ul className="mt-2 space-y-1.5 text-xs">
                {list.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-start justify-between gap-3 border-b border-line/40 pb-1.5"
                  >
                    <div>
                      <span className="font-semibold text-ink">{s.author}</span>
                      {' — '}
                      <span className="text-ink-soft">{s.title}</span>{' '}
                      <span className="text-ink-soft">({s.date})</span>
                      {s.precision && (
                        <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
                          {s.precision}
                        </p>
                      )}
                    </div>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand underline underline-offset-2 hover:opacity-80"
                    >
                      <span>Source</span>
                      <ExternalLinkIcon className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </article>
  )
}
