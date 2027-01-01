import { useRef } from 'react'
import { BookOpen, Columns3, Compass, Info, LineChart, Lock, Moon, Scale, Sun, Trophy } from 'lucide-react'
import { useAppContainer } from '../../context/AppContainerContext'
import type { ExecutionScenario } from '../../../../../domain/shared/types'
import type { EvaluationMode } from '../../../../../domain/programs/types'
import { homeUrl, rankingUrl, comparatorUrl, methodologyUrl, myCandidateUrl } from '../../../../../domain/navigation/routes'
import type { AppView } from '../../hooks/useComparatorController'
import type { Theme } from '../../hooks/useTheme'
import { useRovingFocus } from '../../hooks/useRovingFocus'
import { InternalLink } from '../ui/InternalLink'

interface Props {
  view: AppView
  onNavigate: (href: string) => void
  scenario: ExecutionScenario
  scenarioLocked: boolean
  evaluationMode?: EvaluationMode
  hideInPrint?: boolean
  onChangeScenario: (s: ExecutionScenario) => void
  theme: Theme
  onToggleTheme: () => void
}

const EXPLICATION_VERROUILLEE_FOND =
  'Impact sur le fond : chiffrage crédible hors verrous juridiques (hypothèse fixe pour isoler les effets de fond de la faisabilité juridique).'

const EXPLICATION_VERROUILLEE_FORME =
  'Qualité formelle et crédibilité : réalisme juridique et opérationnel évalué à droit existant.'

export function Header({
  view,
  onNavigate,
  scenario,
  scenarioLocked,
  evaluationMode = 'fond',
  hideInPrint = false,
  onChangeScenario,
  theme,
  onToggleTheme,
}: Props) {
  const { repositories } = useAppContainer()
  const { executionScenarios: EXECUTION_SCENARIOS, scenarioMeta: SCENARIO_META } =
    repositories.macro.getMacroContext().modelParameters
  const libelleTheme = theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'
  const scenarioIndex = EXECUTION_SCENARIOS.findIndex((opt) => opt.id === scenario)
  const disabledScenarioIndices = scenarioLocked
    ? EXECUTION_SCENARIOS.map((_, index) => index).filter(
        (index) => EXECUTION_SCENARIOS[index]?.id !== scenario,
      )
    : []
  const scenarioGroupRef = useRef<HTMLDivElement>(null)
  const scenarioRoving = useRovingFocus<HTMLDivElement>({
    containerRef: scenarioGroupRef,
    count: EXECUTION_SCENARIOS.length,
    activeIndex: scenarioIndex,
    onSelect: (index) => {
      const option = EXECUTION_SCENARIOS[index]
      if (option) onChangeScenario(option.id)
    },
    orientation: 'both',
    disabledIndices: disabledScenarioIndices,
  })

  return (
    <header className={`bg-entete text-white shadow-sm${hideInPrint ? ' print:hidden' : ''}`}>
      <div className="mx-auto max-w-[1920px] px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <Scale aria-hidden="true" className="mt-0.5 h-7 w-7 shrink-0 text-white/90" />
            <div className="min-w-0">
              <InternalLink
                href={homeUrl()}
                onNavigate={onNavigate}
                className="block text-lg font-extrabold leading-tight text-white hover:underline sm:text-2xl"
              >
                Comparateur de programmes — Présidentielle 2027
              </InternalLink>
              <p className="mt-0.5 text-xs text-white/85 sm:text-sm">
                Programmes par thème et impact économique estimé sur 10 ans (2026–2035) par rapport à la tendance actuelle
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <InternalLink
              href={methodologyUrl()}
              onNavigate={onNavigate}
              aria-current={view === 'methode' ? 'page' : undefined}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                view === 'methode'
                  ? 'bg-white text-[#17212e] shadow-xs'
                  : 'bg-white/12 text-white hover:bg-white/22'
              }`}
            >
              <BookOpen aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Méthode et sources</span>
              <span className="sm:hidden">Méthode</span>
            </InternalLink>
            <button
              type="button"
              onClick={onToggleTheme}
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
                href: homeUrl(),
                label: 'Comparateur de programmes',
                icon: Columns3,
              },
              {
                id: 'comparateur',
                href: comparatorUrl(),
                label: 'Comparateur macro-économique',
                icon: LineChart,
              },
              {
                id: 'classement',
                href: rankingUrl(),
                label: 'Classement',
                icon: Trophy,
              },
              {
                id: 'mon-candidat',
                href: myCandidateUrl(),
                label: 'Qui veut être mon président ?',
                icon: Compass,
              },
            ] as const
          ).map((item) => {
            const actif = view === item.id
            const Icone = item.icon
            return (
              <InternalLink
                key={item.id}
                href={item.href}
                aria-current={actif ? 'page' : undefined}
                onNavigate={onNavigate}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  actif
                    ? 'bg-white text-[#17212e] shadow-xs'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icone aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </InternalLink>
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
              {!scenarioLocked && (
                <span
                  role="img"
                  title={SCENARIO_META[scenario].tooltip}
                  aria-label={SCENARIO_META[scenario].tooltip}
                  className="inline-flex cursor-help items-center text-white/75 hover:text-white"
                >
                  <Info aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-white/95 sm:text-sm" aria-live="polite">
              {scenarioLocked
                ? evaluationMode === 'forme'
                  ? EXPLICATION_VERROUILLEE_FORME
                  : EXPLICATION_VERROUILLEE_FOND
                : SCENARIO_META[scenario].legend}
            </p>
          </div>

          <div
            ref={scenarioGroupRef}
            role="radiogroup"
            aria-label="Hypothèse d’exécution des programmes"
            className="mt-2.5 inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-black/20 p-1 lg:mt-0 lg:shrink-0"
          >
            {EXECUTION_SCENARIOS.map((opt, index) => {
              const actif = scenario === opt.id
              const desactive = scenarioLocked && !actif
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={actif}
                  tabIndex={index === scenarioRoving.tabbableIndex ? 0 : -1}
                  data-roving-index={index}
                  disabled={desactive}
                  title={
                    desactive
                      ? evaluationMode === 'forme'
                        ? 'Hypothèse imposée en mode Qualité formelle et crédibilité'
                        : 'Hypothèse imposée en mode Impact sur le fond'
                      : `${opt.legend} — ${opt.tooltip}`
                  }
                  onClick={() => onChangeScenario(opt.id)}
                  onKeyDown={(event) => scenarioRoving.handleKeyDown(event, index)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    actif
                      ? 'bg-white text-[#17212e] shadow-xs'
                      : desactive
                        ? 'text-white/40'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {scenarioLocked && actif && <Lock aria-hidden="true" className="h-3.5 w-3.5" />}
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
