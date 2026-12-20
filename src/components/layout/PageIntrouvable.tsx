import { ArrowLeft, Columns3, LineChart, Trophy } from 'lucide-react'
import { CANDIDATS_ECHIQUIER } from '../../data/candidats'
import {
  urlAccueil,
  urlCandidat,
  urlClassement,
  urlComparateur,
  urlMethode,
} from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'

interface Props {
  onNaviguer: (href: string) => void
}

export function PageIntrouvable({ onNaviguer }: Props) {
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-line bg-surface p-6 shadow-xs sm:p-8">
      <h1 className="text-2xl font-extrabold text-ink">Page introuvable (404)</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        L’adresse demandée ne correspond à aucune rubrique du comparateur de programmes 2027. Vous pouvez rejoindre directement l’un des outils ou bulletins ci-dessous.
      </p>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <LienInterne
          href={urlAccueil()}
          onNaviguer={onNaviguer}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Accueil — Comparateur de programmes</span>
        </LienInterne>
        <LienInterne
          href={urlComparateur()}
          onNaviguer={onNaviguer}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink hover:bg-brand-soft hover:text-brand"
        >
          <LineChart aria-hidden="true" className="h-4 w-4" />
          <span>Comparateur macro-économique</span>
        </LienInterne>
        <LienInterne
          href={urlClassement()}
          onNaviguer={onNaviguer}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink hover:bg-brand-soft hover:text-brand"
        >
          <Trophy aria-hidden="true" className="h-4 w-4" />
          <span>Classement général</span>
        </LienInterne>
        <LienInterne
          href={urlMethode()}
          onNaviguer={onNaviguer}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink hover:bg-brand-soft hover:text-brand"
        >
          <Columns3 aria-hidden="true" className="h-4 w-4" />
          <span>Méthode et sources</span>
        </LienInterne>
      </div>

      <section className="mt-6 border-t border-line pt-5">
        <h2 className="text-sm font-bold text-ink">Bulletins des {CANDIDATS_ECHIQUIER.length} candidats (2027)</h2>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
          {CANDIDATS_ECHIQUIER.map((c) => (
            <LienInterne
              key={c.id}
              href={urlCandidat(c.id)}
              onNaviguer={onNaviguer}
              className="flex items-center gap-2 rounded-lg border border-line bg-surface-alt/60 px-3 py-2 text-sm font-semibold text-ink hover:border-brand hover:bg-brand-soft/40"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: c.couleurVar }}
              />
              <span className="truncate">{c.nom}</span>
            </LienInterne>
          ))}
        </div>
      </section>
    </article>
  )
}
