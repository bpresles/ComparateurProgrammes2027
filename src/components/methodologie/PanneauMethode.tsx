import { useEffect } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { PRECEDENTS_HISTORIQUES } from '../../data/precedentsHistoriques'
import { PRECEDENTS_SECTORIELS } from '../../data/precedentsSectoriels'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques'
import { CATEGORIES_SOURCES_LABELS, DATE_VERIFICATION, SOURCES } from '../../data/sources'
import type { CategorieSource, SourceReference } from '../../model/types'

const ORDRE_CATEGORIES: readonly CategorieSource[] = [
  'programme',
  'institution',
  'institution-sectorielle',
  'academique-sectoriel',
  'academique-macro-dette',
  'academique-salaire-emploi',
  'academique-fiscalite-patrimoine',
  'academique-retraites',
  'academique-prix-marches',
]

export function PanneauMethode({
  ouverte,
  onFermer,
}: {
  ouverte: boolean
  onFermer: () => void
}) {
  useEffect(() => {
    if (!ouverte) return
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [ouverte, onFermer])

  if (!ouverte) return null

  const parCategorie = new Map<CategorieSource, SourceReference[]>()
  for (const cat of ORDRE_CATEGORIES) parCategorie.set(cat, [])
  for (const src of Object.values(SOURCES)) {
    parCategorie.get(src.categorie)?.push(src)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-methode-sources"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer()
      }}
    >
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-xl sm:p-7">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 id="titre-methode-sources" className="text-xl font-extrabold text-ink">
              Méthode, validation et sources
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              Transparence complète sur les règles de calcul identiques appliquées aux 6 programmes (vérification : {DATE_VERIFICATION})
            </p>
          </div>
          <button
            type="button"
            onClick={onFermer}
            aria-label="Fermer le panneau méthode et sources"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-neutre-soft hover:text-ink"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <section className="mt-5 space-y-3 text-sm leading-relaxed text-ink">
          <h3 className="text-base font-bold">Comment fonctionne ce comparateur ?</h3>
          <p>
            <strong>1. Un point de départ commun fin novembre 2026 (récession technique) :</strong> toutes les courbes partent des comptes nationaux détaillés de l’Insee du 27 novembre 2026 (T3 révisé à −0,2 %, acquis 2026 à +0,1 %, chômage 8,2 %, épargne record 17,9 %), des prévisions d’automne de la Commission européenne et du PLF 2027 (recettes publiques 52,2 % du PIB, dépenses 57,6 %, déficit 5,4 % et dette 119,8 %). Sans réforme, la sortie de récession reste très graduelle (+0,4 % en 2027, +0,7 % en 2028 puis autour de 1,1 % à moyen terme), portant la dette tendancielle vers 139,7 % en 2035.
          </p>
          <p>
            <strong>2. « Scénario médian » contre « Programme à 100 % » :</strong> le scénario « Programme à 100 % » applique intégralement toutes les mesures budgétaires, réformes et leviers annoncés. Le « Scénario médian », sélectionné par défaut, applique les mêmes règles réalistes à tous les candidats : les hausses de dépenses votées et les baisses d’impôts coûtent 100 %, tandis que les économies administratives, les hausses d’impôts sur assiettes mobiles et les leviers dépendant d’un accord européen, monétaire ou constitutionnel sont pondérés selon les taux empiriques (Cour des comptes, HCFP, précédents européens ; pour les leviers monétaires : gel BCE 50 %, primaire 60 %, circuit du Trésor et CADES à 100 %, conformément au simulateur de référence).
          </p>
          <p>
            <strong>3. Comment les indicateurs réagissent entre eux :</strong> l’effet d’une relance comme d’une cure d’économies dépend de la conjoncture de départ : en situation de récession et de sous-emploi, des coupes rapides de dépenses pèsent plus fortement sur l’activité, l’emploi et les rentrées fiscales, ce qui peut faire temporairement monter la dette rapportée au PIB avant un éventuel redressement. Les investissements productifs (montant en charge progressivement, jusqu’à 10 ans pour les plans sectoriels lourds) soutiennent l’activité et accumulent un capital durable qui rapporte 2 % de PIB par an net de dépréciation ; symétriquement, réduire l’investissement public pèse sur le potentiel de croissance futur. Chaque euro de PIB supplémentaire génère 35 centimes de recettes publiques. Les baisses d’impôts sur les entreprises ou le capital produisent des effets d’offre plus progressifs et modérés, calibrés sur les évaluations ex post françaises et internationales, tandis que les réformes des retraites, du travail et des filières modifient la trajectoire du chômage BIT.
          </p>
          <p>
            <strong>4. Limites d’une simulation sur 10 ans :</strong> cet outil ne prédit pas les chocs internationaux imprévus (crises énergétiques, géopolitiques ou décisions monétaires mondiales). Il compare les ordres de grandeur dans un même cadre comptable exact : chaque année, le déficit affiché correspond strictement à l’écart entre dépenses totales et recettes publiques, qui s’ajoute (avec les éventuels rachats d’actions publiques hors déficit, comme Engie en 2028) au stock de dette.
          </p>
        </section>

        <section className="mt-7 border-t border-line pt-5">
          <h3 className="text-base font-bold text-ink">
            Évaluation des 10 secteurs : Impact sur le fond vs Qualité formelle
          </h3>
          <div className="mt-2 space-y-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
            <p>
              <strong>1. Deux indicateurs dissociés sur 100 :</strong> chaque programme est noté sur{' '}
              <strong>l’Impact sur le fond (/100)</strong> (indicateur principal par défaut) et sur la{' '}
              <strong>Qualité formelle (/100)</strong> (indicateur secondaire toujours visible : précision F1 sur 40 pts, chiffrage F2 sur 30 pts et faisabilité F3 sur 30 pts).
            </p>
            <p>
              <strong>2. Cohérence macroéconomique et socle tendanciel :</strong> pour les 4 secteurs macroéconomiques (Économie, Emploi, Retraite, Finances publiques), la dimension macro (D1, et D2 en Finances publiques) est alimentée directement par les trajectoires simulées 2026–2035. Pour les dimensions structurelles et les 6 secteurs non macroéconomiques, chaque dimension part d’un socle tendanciel de <strong>50 %</strong>, ramené à <strong>40 %</strong> par une légère pénalité d’inaction (−10 %) lorsqu’aucun axe rattaché n’est documenté, puis ajusté via une saturation douce bornée strictement dans (0, max).
            </p>
            <p>
              <strong>3. Réalisation et controverses académiques :</strong> en scénario médian, les effets positifs sont pondérés par la faisabilité juridique et capacitaire tandis que les effets négatifs ou d’inertie conservent leur plein poids. Toute mesure classée en <em>débat académique</em> reste bornée à ±0,5 et expose explicitement les deux thèses sourcées.
            </p>
          </div>
        </section>

        <section className="mt-7 border-t border-line pt-5">
          <h3 className="text-base font-bold text-ink">
            Calibration sur {PRECEDENTS_SECTORIELS.length} précédents historiques sectoriels
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            Les annotations d’impact sur le fond dans les 10 domaines s’appuient sur {PRECEDENTS_SECTORIELS.length} précédents historiques et études causales documentés.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PRECEDENTS_SECTORIELS.map((p) => (
              <article
                key={p.id}
                className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-bold text-ink">
                    {p.id} — {p.titre}
                  </h4>
                  <span className="shrink-0 text-[10px] font-semibold text-brand">
                    {CATEGORIES_PROGRAMMES_PAR_ID[p.categorieId].labelCourt} · {p.periode}
                  </span>
                </div>
                <p className="mt-1 text-ink-soft">
                  <strong className="text-ink">Choc :</strong> {p.choc}
                </p>
                <p className="mt-1 text-ink-soft">
                  <strong className="text-ink">Effet observé :</strong> {p.mecanisme}
                </p>
                <p className="mt-1 font-medium text-brand">{p.enseignement}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-7 border-t border-line pt-5">
          <h3 className="text-base font-bold text-ink">
            Calibration sur 11 précédents historiques et propriétés de référence
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            Avant de simuler les programmes 2027, le moteur est testé automatiquement sur 11 épisodes économiques et propriétés empiriques documentées.
          </p>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PRECEDENTS_HISTORIQUES.map((p) => (
              <article
                key={p.id}
                className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-bold text-ink">
                    {p.id} — {p.titre}
                  </h4>
                  <span className="nombre shrink-0 text-ink-soft">{p.periode}</span>
                </div>
                <p className="mt-1 text-ink-soft">
                  <strong className="text-ink">Choc :</strong> {p.choc}
                </p>
                <p className="mt-1 text-ink-soft">
                  <strong className="text-ink">Effet reproduit :</strong> {p.mecanisme}
                </p>
                <p className="mt-1 font-medium text-brand">{p.enseignement}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-7 border-t border-line pt-5">
          <h3 className="text-base font-bold text-ink">Registre complet des sources</h3>
          <div className="mt-3 space-y-5">
            {ORDRE_CATEGORIES.map((cat) => {
              const liste = parCategorie.get(cat) ?? []
              if (liste.length === 0) return null
              return (
                <div key={cat}>
                  <h4 className="text-sm font-bold text-brand">
                    {CATEGORIES_SOURCES_LABELS[cat]}
                  </h4>
                  <ul className="mt-1.5 space-y-1.5 text-xs">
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
                        </div>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand underline underline-offset-2 hover:opacity-80"
                        >
                          <span>Source</span>
                          <ExternalLink aria-hidden="true" className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
