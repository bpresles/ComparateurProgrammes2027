import { ChevronDown, ChevronUp } from 'lucide-react'
import { IconeLienExterne } from '../ui/IconeLienExterne'
import { useId, useState } from 'react'
import { CANDIDATS } from '../../data/candidats'
import {
  NB_DOMAINES_CHOIX_SOCIETE,
  NB_PROPOSITIONS_PAR_DOMAINE,
  NB_TOTAL_PROPOSITIONS_SOCIETE,
  OPTIONS_LIKERT,
} from '../../data/choixSociete'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques/categories'
import { fmtNombre } from '../../lib/format'
import {
  estReponseActive,
  scoreAccordLikert,
  SEUIL_STABILISATION_CANDIDAT,
  type PropositionChoixSociete,
  type ReponsesChoixSociete,
} from '../../model/choixSociete'
import type { ResultatMonCandidat } from '../../model/monCandidat'
import { urlCategorieProgramme } from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'

interface Props {
  resultat: ResultatMonCandidat
  propositionsSociete: readonly PropositionChoixSociete[]
  reponsesSociete: ReponsesChoixSociete
  onNaviguer: (href: string) => void
  ouvertInitial?: boolean
}

const CANDIDATS_PAR_ID = new Map(CANDIDATS.map((c) => [c.id, c]))

export function estUrlHttpValide(url: string | undefined): url is string {
  if (!url) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function TiroirTransparence({
  resultat,
  propositionsSociete,
  reponsesSociete,
  onNaviguer,
  ouvertInitial = false,
}: Props) {
  const titreId = useId()
  const [ouvert, setOuvert] = useState(ouvertInitial)
  const diag = resultat.diagnostic

  const propositionsRepondues = propositionsSociete.filter((p) =>
    estReponseActive(reponsesSociete[p.id]),
  )

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <button
        type="button"
        aria-expanded={ouvert}
        onClick={() => setOuvert((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <h2 id={titreId} className="text-sm font-bold text-ink">
          Transparence du calcul, hypothèses &amp; limites
        </h2>
        {ouvert ? (
          <ChevronUp aria-hidden="true" className="h-4 w-4 text-ink-soft" />
        ) : (
          <ChevronDown aria-hidden="true" className="h-4 w-4 text-ink-soft" />
        )}
      </button>

      {ouvert && (
        <div className="mt-3 space-y-4 border-t border-line pt-3 text-xs text-ink-soft">
          {/* Paramètres fiscaux détectés */}
          <div>
            <h3 className="font-bold text-ink">1. Paramètres socio-fiscaux retenus (socle 2026)</h3>
            <ul className="mt-1.5 space-y-1">
              <li>
                • Parts fiscales : <strong className="nombre text-ink">{fmtNombre(diag.partsFiscales, 1)}</strong>
                {diag.caseTActive && ' (incluant la case T parent isolé, plafonnée à 4 262 €)'}
                {diag.caseLActive && ' (incluant la case L CGI art. 195-1-a, plafonnée à 1 079 €)'}
                {!diag.caseTActive && !diag.caseLActive && ' (plafond standard 1 807 € par demi-part)'}
              </li>
              <li>
                • Unités de consommation (OCDE modifiée) :{' '}
                <strong className="nombre text-ink">{fmtNombre(diag.unitesConsommation, 1)} UC</strong>
              </li>
              <li>
                • IR de référence estimé (revenus 2025) :{' '}
                <strong className="nombre text-ink">{fmtNombre(diag.irReference, 0)} €</strong>
              </li>
              <li>
                • Revenu disponible reconstitué :{' '}
                <strong className="nombre text-ink">{fmtNombre(diag.revenuDisponible2026, 0)} €</strong>{' '}
                (soit <strong className="nombre text-ink">{fmtNombre(diag.niveauVieParUc2026, 0)} €/UC</strong>,{' '}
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
                <span className="nombre">{NB_TOTAL_PROPOSITIONS_SOCIETE}</span> propositions réelles
                tirées au hasard (1 par candidat dans chacun des{' '}
                <span className="nombre">{NB_DOMAINES_CHOIX_SOCIETE}</span> domaines, soit{' '}
                <span className="nombre">{NB_PROPOSITIONS_PAR_DOMAINE}</span> propositions par
                domaine et <span className="nombre">{NB_DOMAINES_CHOIX_SOCIETE}</span> propositions
                par candidat), anonymisées et reformulées à la première personne. Barème Likert :{' '}
                <span className="nombre">100</span> (Totalement d’accord),{' '}
                <span className="nombre">75</span> (Plutôt d’accord),{' '}
                <span className="nombre">25</span> (Plutôt pas d’accord),{' '}
                <span className="nombre">0</span> (Pas du tout d’accord), « Pas d’avis » exclu.
                Plancher de stabilisation bayésienne à{' '}
                <span className="nombre">{SEUIL_STABILISATION_CANDIDAT}</span> avis exprimés par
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
                  const repUser = reponsesSociete[prop.id]
                  if (!repUser || repUser === 'pas_d_avis') return null
                  const labelUser = OPTIONS_LIKERT.find((o) => o.id === repUser)?.label ?? repUser
                  const score = scoreAccordLikert(repUser)
                  const cand = CANDIDATS_PAR_ID.get(prop.candidatId)
                  const cat = CATEGORIES_PROGRAMMES_PAR_ID[prop.domaine]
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
                                className="inline-block h-2 w-2 rounded-full"
                                style={{ backgroundColor: cand.couleurVar }}
                              />
                              <span>{cand.nom}</span>
                            </span>
                          )}
                          <span className="font-semibold text-ink-soft">
                            {cat?.labelCourt ?? prop.domaine}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <LienInterne
                            href={urlCategorieProgramme(prop.domaine)}
                            onNaviguer={onNaviguer}
                            className="font-semibold text-brand hover:underline"
                          >
                            Voir {cat?.labelCourt ?? prop.domaine}
                          </LienInterne>
                          {estUrlHttpValide(prop.sourceUrl) && (
                            <a
                              href={prop.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                            >
                              <span>Source</span>
                              <IconeLienExterne className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                      <p className="mt-1.5 text-ink">« {prop.affirmation} »</p>
                      <p className="mt-1 text-ink-soft">
                        Votre réponse : <strong className="text-ink">{labelUser}</strong>
                        {score !== null && (
                          <span className="nombre"> ({score}/100)</span>
                        )}
                      </p>
                      <p className="mt-1 text-ink-soft">
                        Mesure d’origine : <span className="text-ink">{prop.mesureOriginale}</span>
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
