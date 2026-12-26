import { CANDIDATS } from '../../data/candidats'
import { CATEGORIES_PROGRAMMES, NB_CATEGORIES } from '../../data/programmesThematiques'
import { PARENT_SITE_URL } from '../../seo/config'
import {
  urlCandidat,
  urlCategorieProgramme,
  urlClassement,
  urlClassementDomaine,
  urlComparateur,
  urlMentionsLegales,
  urlMethode,
  urlMonCandidat,
  urlSources,
} from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'

export const MENTION_NEUTRALITE =
  'Comparateur indépendant et neutre, sans affiliation partisane. Outil d’information et de simulation pédagogique, pas une prévision officielle.'

export function PiedDePage({
  onNaviguer,
}: {
  onNaviguer: (href: string) => void
}) {
  return (
    <footer className="mt-10 border-t border-line bg-surface">
      <div className="mx-auto max-w-[1920px] space-y-5 px-4 py-6 text-sm text-ink-soft sm:px-6">
        <div className="space-y-2">
          <p className="font-semibold text-ink">{MENTION_NEUTRALITE}</p>
          <p>
            Toutes les trajectoires sont calculées dynamiquement dans votre navigateur sur la base de règles identiques pour les {CANDIDATS.length} programmes (ordre alphabétique strict). Aucune donnée personnelle n’est collectée et aucune ressource externe n’est chargée.{' '}
            <LienInterne
              href={urlMethode()}
              onNaviguer={onNaviguer}
              className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              Consulter la méthode et les sources complètes
            </LienInterne>
            {' · '}
            <LienInterne
              href={urlMentionsLegales()}
              onNaviguer={onNaviguer}
              className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              Mentions légales
            </LienInterne>
            .
          </p>
        </div>

        <nav
          aria-label="Plan du site"
          className="grid grid-cols-1 gap-4 border-t border-line/70 pt-4 text-xs sm:grid-cols-3"
        >
          <div>
            <p className="font-bold uppercase tracking-wide text-ink">{NB_CATEGORIES} thèmes comparés</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              {CATEGORIES_PROGRAMMES.map((cat) => (
                <li key={cat.id}>
                  <LienInterne
                    href={urlCategorieProgramme(cat.id)}
                    onNaviguer={onNaviguer}
                    className="text-ink-soft hover:text-brand hover:underline"
                  >
                    {cat.label}
                  </LienInterne>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wide text-ink">Bulletins des {CANDIDATS.length} candidats</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              {CANDIDATS.map((c) => (
                <li key={c.id}>
                  <LienInterne
                    href={urlCandidat(c.id)}
                    onNaviguer={onNaviguer}
                    className="text-ink-soft hover:text-brand hover:underline"
                  >
                    {c.nom}
                  </LienInterne>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wide text-ink">Outils &amp; classements</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              <li>
                <LienInterne
                  href={urlMonCandidat()}
                  onNaviguer={onNaviguer}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Qui veut être mon président ?
                </LienInterne>
              </li>
              <li>
                <LienInterne
                  href={urlComparateur()}
                  onNaviguer={onNaviguer}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Simulateur macro 2026–2035
                </LienInterne>
              </li>
              <li>
                <LienInterne
                  href={urlClassement()}
                  onNaviguer={onNaviguer}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Classement général
                </LienInterne>
              </li>
              <li>
                <LienInterne
                  href={urlClassementDomaine('economie')}
                  onNaviguer={onNaviguer}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Classement Économie
                </LienInterne>
              </li>
              <li>
                <LienInterne
                  href={urlClassementDomaine('finances_publiques')}
                  onNaviguer={onNaviguer}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Classement Finances publiques
                </LienInterne>
              </li>
              <li>
                <LienInterne
                  href={urlMethode()}
                  onNaviguer={onNaviguer}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Méthode &amp; sources
                </LienInterne>
              </li>
              <li>
                <LienInterne
                  href={urlSources()}
                  onNaviguer={onNaviguer}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Registre des sources
                </LienInterne>
              </li>
              <li>
                <LienInterne
                  href={urlMentionsLegales()}
                  onNaviguer={onNaviguer}
                  className="text-ink-soft hover:text-brand hover:underline"
                >
                  Mentions légales
                </LienInterne>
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
