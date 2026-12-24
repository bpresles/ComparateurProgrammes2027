import { ChevronDown, ChevronUp } from 'lucide-react'
import { useId, useState } from 'react'
import { CANDIDATS } from '../../data/candidats'
import { OPTIONS_LIKERT, SITUATIONS_CHOIX_SOCIETE } from '../../data/choixSociete'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques/categories'
import { fmtNombre } from '../../lib/format'
import {
  calculerNoteFondAffirmation,
  estReponseActive,
  valeurOrientationLikert,
  type ReponsesChoixSociete,
} from '../../model/choixSociete'
import { calculerComparaisonCachee, type ResultatMonCandidat } from '../../model/monCandidat'
import { urlCategorieProgramme } from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'

interface Props {
  resultat: ResultatMonCandidat
  reponsesSociete: ReponsesChoixSociete
  onNaviguer: (href: string) => void
}

export function TiroirTransparence({ resultat, reponsesSociete, onNaviguer }: Props) {
  const titreId = useId()
  const [ouvert, setOuvert] = useState(false)
  const diag = resultat.diagnostic

  const situationsRepondues = SITUATIONS_CHOIX_SOCIETE.filter((s) =>
    estReponseActive(reponsesSociete[s.id]),
  )
  const comparaison = ouvert ? calculerComparaisonCachee(resultat.scenario) : null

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
                Conversion absolue : <span className="nombre">50 + 5 × Δ%</span> (calée sur la pente
                pouvoir d’achat).
              </li>
              <li>
                • <strong>Pilier C — Vos souhaits &amp; choix</strong> : échelle de Likert à 5
                niveaux combinant les notes d’<strong>Impact sur le fond</strong> des dimensions
                associées (poids 1 pour Totalement / Pas du tout, 0,5 pour Plutôt) et les{' '}
                <strong>orientations de société</strong> par distance de Manhattan normalisée sur
                [0, 100]. Les réponses « Pas d’avis » sont exclues.
              </li>
              <li>
                • <strong>Confidentialité</strong> : calcul 100 % local dans votre navigateur avec
                mémorisation dans le stockage local (effaçable via « Recommencer ») — aucun envoi
                réseau et aucune donnée personnelle dans l’URL.
              </li>
            </ul>
          </div>

          {/* Effet miroir a posteriori du Pilier C */}
          {situationsRepondues.length > 0 && comparaison && (
            <div>
              <h3 className="font-bold text-ink">
                3. Effet miroir — Positions &amp; notes des 7 candidats sur vos réponses ({situationsRepondues.length})
              </h3>
              <p className="mt-1 text-[11px]">
                Révélation a posteriori : pour chaque souhait de fond, la note sur 100 reflète
                l’impact évalué des programmes sur les dimensions concernées ; pour chaque question
                d’orientation, la mention reflète la proximité entre votre avis et le programme.
              </p>
              <div className="mt-2 space-y-2.5">
                {situationsRepondues.map((sit) => {
                  const repUser = reponsesSociete[sit.id]
                  if (!repUser || repUser === 'pas_d_avis') return null
                  const labelUser = OPTIONS_LIKERT.find((o) => o.id === repUser)?.label ?? repUser
                  return (
                    <div
                      key={sit.id}
                      className="rounded-lg border border-line bg-surface-alt p-2.5 text-[11px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-ink">{sit.titre}</span>
                        <LienInterne
                          href={urlCategorieProgramme(sit.domaine)}
                          onNaviguer={onNaviguer}
                          className="font-semibold text-brand hover:underline"
                        >
                          Voir {CATEGORIES_PROGRAMMES_PAR_ID[sit.domaine]?.labelCourt}
                        </LienInterne>
                      </div>
                      <p className="mt-0.5 text-ink">
                        Votre réponse : <strong>{labelUser}</strong>
                      </p>

                      {sit.source === 'fond' ? (
                        <ul className="mt-1.5 flex flex-wrap gap-1.5">
                          {CANDIDATS.map((cand) => {
                            const note = calculerNoteFondAffirmation(
                              sit.domaine,
                              sit.dimensionIds,
                              cand.id,
                              comparaison,
                            )
                            return (
                              <li
                                key={cand.id}
                                className="nombre rounded border border-line bg-surface px-1.5 py-0.5 font-medium text-ink"
                              >
                                {cand.nomFamille} : {fmtNombre(note, 0)}/100
                              </li>
                            )
                          })}
                        </ul>
                      ) : (
                        <ul className="mt-1.5 flex flex-wrap gap-1.5">
                          {CANDIDATS.map((cand) => {
                            const u = valeurOrientationLikert(repUser) ?? 0
                            const pos = sit.positions[cand.id]
                            const dist = Math.abs(u - pos)
                            const estProche = dist < 0.26
                            const estInterm = !estProche && dist <= 0.76
                            const accord = estProche
                              ? 'border-mention-vert/50 text-mention-vert'
                              : 'border-line text-ink-soft'
                            return (
                              <li
                                key={cand.id}
                                className={`rounded border bg-surface px-1.5 py-0.5 font-medium ${accord}`}
                              >
                                {cand.nomFamille} :{' '}
                                {estProche ? 'proche' : estInterm ? 'interm.' : 'opposé'}
                              </li>
                            )
                          })}
                        </ul>
                      )}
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
