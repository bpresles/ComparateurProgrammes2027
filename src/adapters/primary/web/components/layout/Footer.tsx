import { useAppContainer } from '../../context/AppContainerContext'
import { PARENT_SITE_URL } from '../../../../../domain/publication/siteConstants'
import {
  candidateUrl,
  programCategoryUrl,
  rankingUrl,
  domainRankingUrl,
  comparatorUrl,
  legalNoticeUrl,
  methodologyUrl,
  myCandidateUrl,
  sourcesUrl,
} from '../../../../../domain/navigation/routes'
import { InternalLink } from '../ui/InternalLink'

export const NEUTRALITY_NOTICE =
  'Comparateur indépendant et neutre, sans affiliation partisane. Outil d’information et de simulation pédagogique, pas une prévision officielle.'

export function Footer({
  onNavigate,
  hideInPrint = false,
}: {
  onNavigate: (href: string) => void
  hideInPrint?: boolean
}) {
  const { repositories } = useAppContainer()
  const CANDIDATES = repositories.candidates.listCandidates()
  const PROGRAM_CATEGORIES = repositories.programs.listCategories()
  const CATEGORIES_COUNT = repositories.programs.getCategoryMetadata().categoriesCount
  return (
    <footer className={`mt-10 border-t border-line bg-surface${hideInPrint ? ' print:hidden' : ''}`}>
      <div className="mx-auto max-w-[1920px] space-y-5 px-4 py-6 text-sm text-ink-soft sm:px-6">
        <div className="space-y-2">
          <p className="font-semibold text-ink">{NEUTRALITY_NOTICE}</p>
          <p>
            Toutes les trajectoires sont calculées dynamiquement dans votre navigateur sur la base de règles identiques pour les {CANDIDATES.length} programmes (ordre alphabétique strict). Aucune donnée personnelle n’est collectée et aucune ressource externe n’est chargée.{' '}
            <InternalLink
              href={methodologyUrl()}
              onNavigate={onNavigate}
              className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              Consulter la méthode et les sources complètes
            </InternalLink>
            {' · '}
            <InternalLink
              href={legalNoticeUrl()}
              onNavigate={onNavigate}
              className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              Mentions légales
            </InternalLink>
            .
          </p>
        </div>

        <nav
          aria-label="Plan du site"
          className="grid grid-cols-1 gap-4 border-t border-line/70 pt-4 text-xs sm:grid-cols-3"
        >
          <div>
            <p className="font-bold uppercase tracking-wide text-ink">{CATEGORIES_COUNT} thèmes comparés</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              {PROGRAM_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <InternalLink
                    href={programCategoryUrl(cat.id)}
                    onNavigate={onNavigate}
                    className="text-ink-soft hover:text-brand hover:underline"
                  >
                    {cat.label}
                  </InternalLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wide text-ink">Bulletins des {CANDIDATES.length} candidats</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              {CANDIDATES.map((c) => (
                <li key={c.id}>
                  <InternalLink
                    href={candidateUrl(c.id)}
                    onNavigate={onNavigate}
                    className="text-ink-soft hover:text-brand hover:underline"
                  >
                    {c.name}
                  </InternalLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wide text-ink">Outils &amp; classements</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              <li>
                <InternalLink
                  href={myCandidateUrl()}
                  onNavigate={onNavigate}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Qui veut être mon président ?
                </InternalLink>
              </li>
              <li>
                <InternalLink
                  href={comparatorUrl()}
                  onNavigate={onNavigate}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Simulateur macro 2026–2035
                </InternalLink>
              </li>
              <li>
                <InternalLink
                  href={rankingUrl()}
                  onNavigate={onNavigate}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Classement général
                </InternalLink>
              </li>
              <li>
                <InternalLink
                  href={domainRankingUrl('economie')}
                  onNavigate={onNavigate}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Classement Économie
                </InternalLink>
              </li>
              <li>
                <InternalLink
                  href={domainRankingUrl('finances_publiques')}
                  onNavigate={onNavigate}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Classement Finances publiques
                </InternalLink>
              </li>
              <li>
                <InternalLink
                  href={methodologyUrl()}
                  onNavigate={onNavigate}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Méthode &amp; sources
                </InternalLink>
              </li>
              <li>
                <InternalLink
                  href={sourcesUrl()}
                  onNavigate={onNavigate}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Registre des sources
                </InternalLink>
              </li>
              <li>
                <InternalLink
                  href={legalNoticeUrl()}
                  onNavigate={onNavigate}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Mentions légales
                </InternalLink>
              </li>
            </ul>
          </div>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs text-ink-soft">
          <p>
            Projet publié par{' '}
            <a
              href={`${PARENT_SITE_URL}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              Balivernologie
            </a>
            .
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-ink">Données ouvertes &amp; IA :</span>
            <a href="/llms.txt" className="hover:text-brand hover:underline">
              llms.txt
            </a>
            <a href="/llms-full.txt" className="hover:text-brand hover:underline">
              llms-full.txt
            </a>
            <a href="/data/comparateur-2027.json" className="hover:text-brand hover:underline">
              comparateur-2027.json
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
