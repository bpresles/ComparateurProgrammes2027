import { BookOpen, Columns3, Compass, Info, LineChart, Lock, Moon, Scale, Sun, Trophy } from 'lucide-react'
import { SCENARIOS_EXECUTION, SCENARIOS_META } from '../../data/parametresModele'
import type { ScenarioExecution } from '../../model/types'
import { urlAccueil, urlClassement, urlComparateur, urlMethode, urlMonCandidat } from '../../seo/routes'
import type { VueApplication } from '../../state/useComparateurState'
import type { Theme } from '../../state/useTheme'
import { LienInterne } from '../ui/LienInterne'

interface Props {
  vue: VueApplication
  onNaviguer: (href: string) => void
  scenario: ScenarioExecution
  /** Vrai en mode « Qualité formelle » : l'hypothèse « programme à 100 % » est imposée. */
  scenarioVerrouille: boolean
  onChangerScenario: (s: ScenarioExecution) => void
  theme: Theme
  onBasculerTheme: () => void
}

const EXPLICATION_VERROUILLEE =
  'Qualité formelle : le programme est évalué appliqué à 100 % (hypothèse imposée), car cette note juge la qualité du programme proposé et non son exécution.'

export function EnTete({
  vue,
  onNaviguer,
  scenario,
  scenarioVerrouille,
  onChangerScenario,
  theme,
  onBasculerTheme,
}: Props) {
  const libelleTheme = theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'

  return (
    <header className="bg-entete text-white shadow-sm">
      <div className="mx-auto max-w-[1920px] px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <Scale aria-hidden="true" className="mt-0.5 h-7 w-7 shrink-0 text-white/90" />
            <div className="min-w-0">
              <LienInterne
                href={urlAccueil()}
                onNaviguer={onNaviguer}
                className="block text-lg font-extrabold leading-tight text-white hover:underline sm:text-2xl"
              >
                Comparateur de programmes — Présidentielle 2027
              </LienInterne>
              <p className="mt-0.5 text-xs text-white/85 sm:text-sm">
                Programmes par thème et impact économique estimé sur 10 ans (2026–2035) par rapport à la tendance actuelle
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <LienInterne
              href={urlMethode()}
              onNaviguer={onNaviguer}
              aria-current={vue === 'methode' ? 'page' : undefined}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                vue === 'methode'
                  ? 'bg-white text-[#17212e] shadow-xs'
                  : 'bg-white/12 text-white hover:bg-white/22'
              }`}
            >
              <BookOpen aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Méthode et sources</span>
              <span className="sm:hidden">Méthode</span>
            </LienInterne>
            <button
              type="button"
              onClick={onBasculerTheme}
              aria-label={libelleTheme}
              title={libelleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/12 text-white transition-colors hover:bg-white/22"
            >
              {theme === 'dark' ? (
                <Sun aria-hidden="true" className="h-5 w-5" />
              ) : (
                <Moon aria-hidden="true" className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label="Navigation principale"
          className="mt-4 inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-black/20 p-1"
        >
          {(
            [
              {
                id: 'programmes',
                href: urlAccueil(),
                label: 'Comparateur de programmes',
                icone: Columns3,
              },
              {
                id: 'comparateur',
                href: urlComparateur(),
                label: 'Comparateur macro-économique',
                icone: LineChart,
              },
              {
                id: 'classement',
                href: urlClassement(),
                label: 'Classement',
                icone: Trophy,
              },
              {
                id: 'mon-candidat',
                href: urlMonCandidat(),
                label: 'Qui veut être mon président ?',
                icone: Compass,
              },
            ] as const
          ).map((item) => {
            const actif = vue === item.id
            const Icone = item.icone
            return (
              <LienInterne
                key={item.id}
                href={item.href}
                aria-current={actif ? 'page' : undefined}
                onNaviguer={onNaviguer}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  actif
                    ? 'bg-white text-[#17212e] shadow-xs'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icone aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </LienInterne>
            )
          })}
        </nav>

        <div
          data-nosnippet
          className="mt-4 rounded-xl bg-white/10 p-3 lg:flex lg:items-center lg:justify-between lg:gap-4"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-white/80">
                Hypothèse d’exécution
              </span>
              {!scenarioVerrouille && (
                <span
                  title={SCENARIOS_META[scenario].infobulle}
                  aria-label={SCENARIOS_META[scenario].infobulle}
                  className="inline-flex cursor-help items-center text-white/75 hover:text-white"
                >
                  <Info aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-white/95 sm:text-sm" aria-live="polite">
              {scenarioVerrouille ? EXPLICATION_VERROUILLEE : SCENARIOS_META[scenario].legende}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Hypothèse d’exécution des programmes"
            className="mt-2.5 inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-black/20 p-1 lg:mt-0 lg:shrink-0"
          >
            {SCENARIOS_EXECUTION.map((opt) => {
              const actif = scenario === opt.id
              const desactive = scenarioVerrouille && !actif
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={actif}
                  disabled={desactive}
                  title={
                    desactive
                      ? 'Hypothèse imposée en mode Qualité formelle'
                      : `${opt.legende} — ${opt.infobulle}`
                  }
                  onClick={() => onChangerScenario(opt.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    actif
                      ? 'bg-white text-[#17212e] shadow-xs'
                      : desactive
                        ? 'text-white/40'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {scenarioVerrouille && actif && <Lock aria-hidden="true" className="h-3.5 w-3.5" />}
                  <span>{opt.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}
