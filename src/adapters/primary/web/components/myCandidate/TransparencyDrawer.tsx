import { ChevronDown, ChevronUp } from 'lucide-react'
import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import { useId, useMemo, useState } from 'react'
import { useAppContainer, useMyCandidateContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'
import { seriesBackgroundClass } from '../../formatting/seriesColors'
import { isValidHttpUrl } from '../../../../../domain/shared/urlValidation'
import {
  CANDIDATE_STABILIZATION_THRESHOLD,
  type SocietyChoiceProposal,
  type SocietyChoiceResponses,
} from '../../../../../domain/myCandidate/societyChoices'
import type { MyCandidateResult } from '../../../../../domain/myCandidate/orchestration'
import { programCategoryUrl } from '../../../../../domain/navigation/routes'
import { InternalLink } from '../ui/InternalLink'

interface Props {
  result: MyCandidateResult
  societyProposals: readonly SocietyChoiceProposal[]
  societyResponses: SocietyChoiceResponses
  onNavigate: (href: string) => void
  initiallyOpen?: boolean
}

export { isValidHttpUrl }

export function TransparencyDrawer({
  result,
  societyProposals,
  societyResponses,
  onNavigate,
  initiallyOpen = false,
}: Props) {
  const { repositories } = useAppContainer()
  const { generateSocietyDraw } = useMyCandidateContainer()
  const CANDIDATS_PAR_ID = useMemo(
    () => new Map(repositories.candidates.listCandidates().map((c) => [c.id, c])),
    [repositories.candidates],
  )
  const PROGRAM_CATEGORIES_BY_ID = repositories.programs.getCategoriesById()
  const {
    domainCount: SOCIETY_CHOICE_DOMAINS_COUNT,
    proposalsPerDomainCount: PROPOSALS_PER_DOMAIN_COUNT,
    nbTotalPropositions: TOTAL_SOCIETY_PROPOSALS_COUNT,
    likertOptions: LIKERT_OPTIONS,
  } = generateSocietyDraw.getDrawMetadata()

  const titreId = useId()
  const panneauId = useId()
  const [ouvert, setOuvert] = useState(initiallyOpen)
  const diag = result.diagnosis

  const propositionsRepondues = societyProposals.filter((p) =>
    generateSocietyDraw.isActiveResponse(societyResponses[p.id]),
  )

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <h2 id={titreId} className="text-sm font-bold text-ink">
          Transparence du calcul, hypothèses &amp; limites
        </h2>
        <button
          type="button"
          aria-expanded={ouvert}
          aria-controls={panneauId}
          aria-label={
            ouvert
              ? 'Masquer la transparence du calcul'
              : 'Afficher la transparence du calcul'
          }
          onClick={() => setOuvert((v) => !v)}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-soft hover:bg-neutre-soft hover:text-ink"
        >
          {ouvert ? (
            <ChevronUp aria-hidden="true" className="h-4 w-4" />
          ) : (
            <ChevronDown aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
      </div>

      <div
        id={panneauId}
        hidden={!ouvert}
        className="mt-3 space-y-4 border-t border-line pt-3 text-xs text-ink-soft"
      >
          {/* Paramètres fiscaux détectés */}
          <div>
            <h3 className="font-bold text-ink">1. Paramètres socio-fiscaux retenus (socle 2026)</h3>
            <ul className="mt-1.5 space-y-1">
              <li>
                • Parts fiscales : <strong className="nombre text-ink">{formatNumber(diag.taxShares, 1)}</strong>
                {diag.boxTActive && ' (incluant la case T parent isolé, plafonnée à 4 262 €)'}
                {diag.boxLActive && ' (incluant la case L CGI art. 195-1-a, plafonnée à 1 079 €)'}
                {!diag.boxTActive && !diag.boxLActive && ' (plafond standard 1 807 € par demi-part)'}
              </li>
              <li>
                • Unités de consommation (OCDE modifiée) :{' '}
                <strong className="nombre text-ink">{formatNumber(diag.consumptionUnits, 1)} UC</strong>
              </li>
              <li>
                • IR de référence estimé (revenus 2025) :{' '}
                <strong className="nombre text-ink">{formatNumber(diag.referenceIncomeTax, 0)} €</strong>
              </li>
              <li>
                • Revenu disponible reconstitué :{' '}
                <strong className="nombre text-ink">{formatNumber(diag.disposableIncome2026, 0)} €</strong>{' '}
                (soit <strong className="nombre text-ink">{formatNumber(diag.livingStandardPerCu2026, 0)} €/UC</strong>,{' '}
                <strong className="nombre text-ink">D{diag.decile}</strong>)
              </li>
            </ul>
          </div>

          {/* Formules Piliers A/B/C */}
          <div>
            <h3 className="font-bold text-ink">2. Formules des trois piliers (zéro boîte noire)</h3>
            <ul className="mt-1.5 space-y-1">
              <li>
                • <strong>Pilier A — 18 priorités ordonnées</strong> : somme pondérée décroissante{' '}
                <span className="nombre">wₖ = (19 − k) / 171</span> (de{' '}
                <span className="nombre">10,5 %</span> pour #1 à{' '}
                <span className="nombre">0,6 %</span> pour #18, Top 5 ={' '}
                <span className="nombre">46,8 %</span>) des notes exactes d’impact sur le fond.
                Aucune normalisation min-max inter-candidats.
              </li>
              <li>
                • <strong>Pilier B — Impact foyer</strong> : partition mathématique disjointe entre
                Couche 1 (macro, prix, énergie, chômage, SMIC), Couche 2A (mesures micro-simulées
                directes) et Couche 2B (flux distributionnels résiduels filtrés par éligibilité).
                Conversion bornée dans <span className="nombre">[0, 100]</span> :{' '}
                <span className="nombre">50 + 50 × tanh(Δ% / 10)</span> (pente{' '}
                <span className="nombre">5 pts / %</span> autour de{' '}
                <span className="nombre">0 %</span>, sans écraser les autres piliers sur les
                profils extrêmes).
              </li>
              <li>
                • <strong>Pilier C — Vos souhaits &amp; choix</strong> :{' '}
                <span className="nombre">{TOTAL_SOCIETY_PROPOSALS_COUNT}</span> propositions réelles
                tirées au hasard (1 par candidat dans chacun des{' '}
                <span className="nombre">{SOCIETY_CHOICE_DOMAINS_COUNT}</span> domaines, soit{' '}
                <span className="nombre">{PROPOSALS_PER_DOMAIN_COUNT}</span> propositions par
                domaine et <span className="nombre">{SOCIETY_CHOICE_DOMAINS_COUNT}</span> propositions
                par candidat), anonymisées et reformulées à la première personne. Barème Likert :{' '}
                <span className="nombre">100</span> (Totalement d’accord),{' '}
                <span className="nombre">75</span> (Plutôt d’accord),{' '}
                <span className="nombre">25</span> (Plutôt pas d’accord),{' '}
                <span className="nombre">0</span> (Pas du tout d’accord), « Pas d’avis » exclu.
                Plancher de stabilisation bayésienne à{' '}
                <span className="nombre">{CANDIDATE_STABILIZATION_THRESHOLD}</span> avis exprimés par
                candidat (complément à <span className="nombre">50</span> en deçà).
              </li>
              <li>
                • <strong>Confidentialité</strong> : calcul 100 % local dans votre navigateur avec
                mémorisation dans le stockage local (effaçable via « Recommencer ») — aucun envoi
                réseau et aucune donnée personnelle dans l’URL.
              </li>
            </ul>
          </div>

          {/* Effet miroir a posteriori du Pilier C */}
          {propositionsRepondues.length > 0 && (
            <div>
              <h3 className="font-bold text-ink">
                3. Effet miroir — Origine réelle des propositions évaluées (
                {propositionsRepondues.length})
              </h3>
              <p className="mt-1 text-[11px]">
                Révélation a posteriori : pour chaque proposition sur laquelle vous avez exprimé un
                avis, voici le candidat auteur de la mesure et le libellé sourcé d’origine.
              </p>
              <div className="mt-2 space-y-2.5">
                {propositionsRepondues.map((prop) => {
                  const repUser = societyResponses[prop.id]
                  if (!repUser || repUser === 'pas_d_avis') return null
                  const labelUser = LIKERT_OPTIONS.find((o) => o.id === repUser)?.label ?? repUser
                  const score = generateSocietyDraw.likertAgreementScore(repUser)
                  const cand = CANDIDATS_PAR_ID.get(prop.candidateId)
                  const cat = PROGRAM_CATEGORIES_BY_ID[prop.domain]
                  return (
                    <div
                      key={prop.id}
                      className="rounded-lg border border-line bg-surface-alt p-2.5 text-[11px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {cand && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2 py-0.5 font-bold text-ink">
                              <span
                                aria-hidden="true"
                                className={`inline-block h-2 w-2 rounded-full ${seriesBackgroundClass(cand.id)}`}
                              />
                              <span>{cand.name}</span>
                            </span>
                          )}
                          <span className="font-semibold text-ink-soft">
                            {cat?.shortLabel ?? prop.domain}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <InternalLink
                            href={programCategoryUrl(prop.domain)}
                            onNavigate={onNavigate}
                            className="font-semibold text-brand hover:underline"
                          >
                            Voir {cat?.shortLabel ?? prop.domain}
                          </InternalLink>
                          {isValidHttpUrl(prop.sourceUrl) && (
                            <a
                              href={prop.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                            >
                              <span>Source</span>
                              <ExternalLinkIcon className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                      <p className="mt-1.5 text-ink">« {prop.statement} »</p>
                      <p className="mt-1 text-ink-soft">
                        Votre réponse : <strong className="text-ink">{labelUser}</strong>
                        {score !== null && (
                          <span className="nombre"> ({score}/100)</span>
                        )}
                      </p>
                      <p className="mt-1 text-ink-soft">
                        Mesure d’origine : <span className="text-ink">{prop.originalMeasure}</span>
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
    </section>
  )
}
