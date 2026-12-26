import { ArrowLeft } from 'lucide-react'
import { CANDIDATS } from '../../data/candidats'
import { CATEGORIES_SOURCES_LABELS, DATE_VERIFICATION, SOURCES } from '../../data/sources'
import type { CategorieSource, SourceReference } from '../../model/types'
import { urlAccueil, urlMethode } from '../../seo/routes'
import { IconeLienExterne } from '../ui/IconeLienExterne'
import { LienInterne } from '../ui/LienInterne'

export const ORDRE_CATEGORIES_SOURCES: readonly CategorieSource[] = [
  'programme',
  'institution',
  'institution-sectorielle',
  'academique-sectoriel',
  'academique-macro-dette',
  'academique-distribution',
  'academique-salaire-emploi',
  'academique-fiscalite-patrimoine',
  'academique-retraites',
  'academique-prix-marches',
]

interface Props {
  onNaviguer: (href: string) => void
}

export function PageSources({ onNaviguer }: Props) {
  const toutesSources = Object.values(SOURCES)
  const parCategorie = new Map<CategorieSource, SourceReference[]>()
  for (const cat of ORDRE_CATEGORIES_SOURCES) parCategorie.set(cat, [])
  for (const src of toutesSources) {
    parCategorie.get(src.categorie)?.push(src)
  }

  return (
    <article className="mx-auto max-w-4xl rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Registre complet des sources — Présidentielle 2027
          </h1>
          <p className="mt-1 text-xs text-ink-soft sm:text-sm">
            {toutesSources.length} références vérifiées (programmes des {CANDIDATS.length} candidats, institutions et littérature académique) — mise à jour : {DATE_VERIFICATION}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LienInterne
            href={urlMethode()}
            onNaviguer={onNaviguer}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Méthode</span>
          </LienInterne>
          <LienInterne
            href={urlAccueil()}
            onNaviguer={onNaviguer}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
          >
            <span>Comparateur</span>
          </LienInterne>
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
          {ORDRE_CATEGORIES_SOURCES.map((cat) => {
            const count = parCategorie.get(cat)?.length ?? 0
            if (count === 0) return null
            return (
              <li key={cat}>
                <a
                  href={`#cat-${cat}`}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 font-semibold text-brand hover:bg-brand-soft"
                >
                  <span>{CATEGORIES_SOURCES_LABELS[cat]}</span>
                  <span className="nombre text-ink-soft">({count})</span>
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-6 space-y-6">
        {ORDRE_CATEGORIES_SOURCES.map((cat) => {
          const liste = parCategorie.get(cat) ?? []
          if (liste.length === 0) return null
          return (
            <section key={cat} id={`cat-${cat}`} className="scroll-mt-4">
              <h2 className="border-b border-line pb-1.5 text-base font-bold text-brand">
                {CATEGORIES_SOURCES_LABELS[cat]}{' '}
                <span className="nombre text-xs font-semibold text-ink-soft">
                  ({liste.length})
                </span>
              </h2>
              <ul className="mt-2 space-y-1.5 text-xs">
                {liste.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-start justify-between gap-3 border-b border-line/40 pb-1.5"
                  >
                    <div>
                      <span className="font-semibold text-ink">{s.auteur}</span>
                      {' — '}
                      <span className="text-ink-soft">{s.titre}</span>{' '}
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
                      <IconeLienExterne className="h-3 w-3" />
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
