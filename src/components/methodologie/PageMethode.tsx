import { ArrowLeft, ExternalLink } from 'lucide-react'
import { SOCLE_2026 } from '../../data/baseline'
import { CANDIDATS } from '../../data/candidats'
import {
  FACTEUR_PRIX_2026_SUR_2024,
  GINI_NIVEAU_VIE_2024,
  NIVEAU_VIE_MEDIAN_2024,
  NB_UC_CHAMP_ERFS_2021_M,
  PARAMETRES_DISTRIBUTION_CENTRAUX,
  TAUX_PAUVRETE_2024,
} from '../../data/distribution'
import { PRECEDENTS_HISTORIQUES } from '../../data/precedentsHistoriques'
import { PRECEDENTS_SECTORIELS } from '../../data/precedentsSectoriels'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques'
import { CATEGORIES_SOURCES_LABELS, DATE_VERIFICATION, SOURCES } from '../../data/sources'
import { fmtNombre, fmtPct } from '../../lib/format'
import { medianReelNowcast2026 } from '../../model/distribution'
import { calculerTrajectoireBase } from '../../model/moteur'
import type { CategorieSource, SourceReference } from '../../model/types'
import { urlAccueil } from '../../seo/routes'
import { LienInterne } from '../ui/LienInterne'

const TRAJECTOIRE_BASE = calculerTrajectoireBase()
const BASE_2026 = TRAJECTOIRE_BASE[0]
const BASE_2027 = TRAJECTOIRE_BASE[1]
const BASE_2028 = TRAJECTOIRE_BASE[2]
const BASE_2029 = TRAJECTOIRE_BASE[3]
const BASE_2030 = TRAJECTOIRE_BASE[4]
const BASE_2032 = TRAJECTOIRE_BASE[6]
const BASE_2035 = TRAJECTOIRE_BASE[9]
const CROISSANCE_MOY_BASE_27_35 =
  (Math.pow(BASE_2035.pibReel / BASE_2026.pibReel, 1 / 9) - 1) * 100
const MEDIAN_NOWCAST_2026 = medianReelNowcast2026()

const ORDRE_CATEGORIES: readonly CategorieSource[] = [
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

export function PageMethode({ onNaviguer }: Props) {
  const parCategorie = new Map<CategorieSource, SourceReference[]>()
  for (const cat of ORDRE_CATEGORIES) parCategorie.set(cat, [])
  for (const src of Object.values(SOURCES)) {
    parCategorie.get(src.categorie)?.push(src)
  }

  return (
    <article className="mx-auto max-w-4xl rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Méthode, validation historique et sources
          </h1>
          <p className="mt-1 text-xs text-ink-soft sm:text-sm">
            Transparence complète sur les règles de calcul identiques appliquées aux {CANDIDATS.length} programmes (vérification : {DATE_VERIFICATION})
          </p>
        </div>
        <LienInterne
          href={urlAccueil()}
          onNaviguer={onNaviguer}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Retour au comparateur</span>
        </LienInterne>
      </div>

      <section className="mt-6 space-y-3 text-sm leading-relaxed text-ink">
        <h2 className="text-lg font-bold">Comment fonctionne ce comparateur ?</h2>
        <p>
          <strong>1. Un point de départ commun fin novembre 2026 (récession technique) :</strong> toutes les courbes partent des comptes nationaux détaillés de l’Insee du 27 novembre 2026 (T3 révisé à −0,2 %, acquis 2026 à {fmtPct(SOCLE_2026.croissanceReellePct, 1, true)}, chômage BIT à {fmtPct(SOCLE_2026.chomageBitPct)}, taux d’épargne record à 17,9 %) et des prévisions d’automne de la Commission européenne du 17 novembre 2026 (recettes publiques {fmtPct(SOCLE_2026.recettesPctPib)} du PIB, dépenses {fmtPct(SOCLE_2026.depensesPctPib)}, déficit 2026 à <strong>{fmtPct(SOCLE_2026.deficitPctPib)}</strong> et dette fin 2026 à <strong>{fmtPct(SOCLE_2026.dettePctPib)}</strong> du PIB). Sur la trajectoire tendancielle sans réforme, la croissance suit une reprise graduelle de {fmtPct(BASE_2027.croissanceReelle, 1, true)} en 2027 et {fmtPct(BASE_2028.croissanceReelle, 1, true)} en 2028, puis {fmtPct(BASE_2029.croissanceReelle)} en 2029 et {fmtPct(BASE_2030.croissanceReelle, 2)} à partir de 2030 (soit <strong>{fmtPct(CROISSANCE_MOY_BASE_27_35, 2, true)}/an</strong> en moyenne sur 2027–2035), avec un déflateur du PIB ancré dès 2029 sur la cible officielle d’inflation de la BCE (<strong>{fmtPct(BASE_2029.inflation)}/an</strong>). Le déficit atteint {fmtPct(BASE_2027.deficitPct)} en 2027 et {fmtPct(BASE_2028.deficitPct)} en 2028, puis se creuse mécaniquement sous l’effet du refinancement progressif de la dette au taux OAT de marché (maturité 8,5 ans, dépenses primaires maintenues à leur part de PIB 2028, cohérent avec le <em>Debt Sustainability Monitor 2025</em> et le Public Finance Lab 2026) pour atteindre <strong>{fmtPct(BASE_2032.deficitPct)}</strong> en 2032 et <strong>{fmtPct(BASE_2035.deficitPct)}</strong> en 2035, portant la dette tendancielle à <strong>{fmtPct(BASE_2032.dettePct)}</strong> du PIB en 2032 et <strong>{fmtPct(BASE_2035.dettePct)}</strong> en 2035.
        </p>
        <p>
          <strong>2. Neutralité comptable stricte de la CADES (périmètre APU consolidé / SEC 2010) :</strong> la CRDS et la fraction de CSG affectées à la CADES (~19 Md€/an) figurent déjà dans les 52,2 % de recettes publiques de la trajectoire de base. Leur réaffectation vers la Sécurité sociale constitue un transfert interne entre administrations publiques : elle améliore le solde comptable propre à la branche Retraites / Sécurité sociale, mais son impact sur le solde public consolidé (APU) et la dette Maastricht vaut strictement <strong>0 Md€ dans les trois scénarios</strong> (y compris « Rupture / Révision des traités » et « Programme à 100 % »).
        </p>
        <div className="space-y-2 rounded-xl border border-line bg-surface-alt/60 p-3.5 text-xs sm:text-sm">
          <p className="font-bold text-ink">
            3. Grille juridique à 4 paliers et architecture à 3 scénarios (strictement symétriques pour les {CANDIDATS.length} candidats)
          </p>
          <ul className="list-disc space-y-1 pl-5 text-ink-soft">
            <li>
              <strong className="text-ink">Palier A (droit national interne — loi ordinaire / PLF) :</strong> dépenses votées et baisses d’impôts à 100 % ; économies administratives et recettes sur assiettes mobiles pondérées empiriquement (Cour des comptes, HCFP, SSB Norvège, Kleven 2020).
            </li>
            <li>
              <strong className="text-ink">Palier B (droit UE existant, institution indépendante ou règles prudentielles) :</strong> forte décote en scénario médian reflétant l’absence de contrôle direct du gouvernement (20 % pour un fléchage incitatif d’épargne compatible art. 63 TFUE et Bâle III ; 15 % pour un soutien BCE sur le marché secondaire hors crise systémique).
            </li>
            <li>
              <strong className="text-ink">Palier C (négociation européenne à majorité qualifiée / cofinancement UE) :</strong> pondération modérée documentée de 35 % en scénario médian (fonds mutualisés type BEI / NextGenerationEU 2, régulation électrique négociée).
            </li>
            <li>
              <strong className="text-ink">Palier D (unanimité des 27 ou rupture unilatérale avec le droit UE) :</strong> achat primaire BCE (art. 123 TFUE), gel unilatéral du stock BCE, planchers obligatoires de bons du Trésor (art. 63 TFUE), coupe unilatérale de la contribution au budget UE, primauté nationale unilatérale sur le droit UE et sortie unilatérale du marché européen de l’électricité — <strong>strictement 0 % en Scénario médian</strong>.
            </li>
          </ul>
          <ul className="list-disc space-y-1 border-t border-line/70 pt-2 pl-5 text-ink-soft">
            <li>
              <strong className="text-ink">Scénario médian (par défaut) :</strong> <em>À traités européens constants, réalisme économique et comptabilité consolidée (Maastricht)</em> — Palier A pondéré empiriquement, Palier B à 15–20 %, Palier C à 35 %, Palier D à 0 % strict, taux d’emprunt réaliste sur les enveloppes de prêts publics (60 % pour un pôle public bancaire national, calibré entre les prêts NGEU / Funcas et la capacité d’origination CDC/Bpifrance).
            </li>
            <li>
              <strong className="text-ink">Rupture / Révision des traités :</strong> <em>Leviers européens et monétaires débloqués, réalisme économique maintenu</em> — isole l’effet du déblocage des Paliers B, C et D (avec amortissement naturel du stock BCE PSPP/PEPP de 597 Md€ fin oct. 2026 au rythme observé de ~60 Md€/an), tout en maintenant intégralement le réalisme économique sur le Palier A, le taux d’emprunt réaliste (60 %), les spreads de marché sur la part de dette financée sur les marchés privés (60 % si planchers domestiques activés, la détention non-résidente atteignant ~53 % selon la Banque de France) et la comptabilité consolidée SEC 2010.
            </li>
            <li>
              <strong className="text-ink">Programme à 100 % :</strong> <em>Exécution intégrale des mesures annoncées, en comptabilité consolidée (Maastricht)</em> — exécution à 100 % sur tous les paliers sans décote comportementale, en comptabilité consolidée SEC 2010 (sans double compte de transferts internes) et dans le respect de l’amortissement naturel du stock BCE entre 2027 et 2035.
            </li>
          </ul>
        </div>
        <p>
          <strong>4. Mécanismes macroéconomiques, investissement productif et primes de risque (spreads OAT) :</strong> en récession et sous-emploi, le multiplicateur budgétaire dépend du cycle et peut franchir le seuil critique <span className="nombre">k_crit = 1 / (τ + d)</span> établi par la littérature institutionnelle (<strong>Eyraud &amp; Weber, FMI 2013</strong> ; <strong>Blanchard &amp; Leigh, AER/FMI 2013</strong> ; <strong>DeLong &amp; Summers, 2012</strong>), provoquant une hausse initiale du ratio dette/PIB lors de coupes rapides. Les stabilisateurs automatiques sont recalés sur la semi-élasticité France de référence (~0,57–0,58 pt de solde par point de PIB réel : Commission européenne, OCDE, <strong>Public Finance Lab 2026</strong>), et la taxonomie des multiplicateurs dissocie les taxes sur la consommation (hausses calibrées vers <strong>Mésange</strong>), les baisses de TVA (transmission asymétrique aux prix, <strong>Benzarti &amp; Carloni 2019</strong>), la fraude fiscale (<strong>DGFiP 2025</strong>, <strong>HCFiPS 2024</strong>) et la TTF (<strong>Capelle-Blancard 2024</strong>). Les inflexions de politique migratoire agissent symétriquement sur le PIB potentiel via la population active (élasticité 0,95 sur l’écart d’actifs vs tendance <strong>INSEE / COR</strong>, sans double retard : <strong>Ortega &amp; Peri 2014</strong>, <strong>FMI Jaumotte et al. 2016</strong>, <strong>d’Albis, Boubtane &amp; Coulibaly 2018–2019</strong>) ; en cas de restriction des flux dans les métiers pénibles non substituables, le moteur ajoute un léger frottement d’appariement sur le NAIRU et les prix de services (<strong>East et al., JOLE 2023</strong> ; <strong>Clemens, Lewis &amp; Postel, AER 2018</strong> ; précédent <strong>post-Brexit CER/OBR</strong>), tandis que les économies affichées sur l’immigration et l’AME sont pondérées à 35 % en scénarios Médian et Rupture au regard du solde budgétaire net documenté (<strong>CEPII Chojnicki, Ragot &amp; Sokhna 2022</strong> : −0,5 % à +0,05 % du PIB ; <strong>OCDE 2021</strong> ; report hospitalier AME <strong>Evin-Stefanini 2023</strong> / <strong>IRDES</strong>). Pour les plans d’investissement des {CANDIDATS.length} programmes, la frontière issue de <strong>Pisani-Ferry &amp; Mahfouz (2023)</strong> et de la <strong>DG Trésor (2025)</strong> s’applique uniformément : rendement durable de 2 %/an net uniquement sur l’ajout net de capacité productive (40–50 % pour les plans mixtes transition/filières/EPR2, 65 % sur la FBCF civile coupée) et rendement net nul sur la pure substitution d’actifs (rénovation thermique, renouvellement de parc). Le contenu en importations plus élevé de la FBCF (<strong>32,3 % Insee</strong> contre 22–24,6 % sur la demande finale totale) est pris en compte via une IRF dédiée sur les investissements intensifs en équipements et un seuil de fuite commerciale sur surchauffe d’investissement (&gt; 1,2 % PIB, rétention 68 %) — approximation agrégée assumée en l’absence de modèle entrées-sorties désagrégé branche par branche. Enfin, la charge d’intérêts évolue dynamiquement au taux marginal OAT sur tout écart de dette (y compris les rachats de titres financiers hors déficit SEC 2010 comme Engie, ~48 Md€ en 2028) et les spreads souverains réagissent de manière symétrique (élasticités <strong>Laubach 2009</strong> et <strong>Borgy et al. 2011</strong> : 2,5 bps/pt de dette portés à 4,0 bps au-delà de 130 %, 18 bps/pt de déficit) entre un choc de déficit primaire non financé (calibré sur l’épisode britannique de 2022) et un bras de fer juridique non résolu avec la BCE ou les traités UE (jusqu’à +35 bps en scénario médian).
        </p>
        <p>
          <strong>5. Limites d’une simulation sur 10 ans :</strong> cet outil ne prédit pas les chocs internationaux imprévus (crises énergétiques, géopolitiques ou décisions monétaires mondiales). Il compare les ordres de grandeur dans un même cadre comptable exact : chaque année, le déficit consolidé affiché correspond strictement à l’écart entre dépenses totales et recettes publiques, qui s’ajoute (avec les éventuels rachats d’actions publiques hors déficit) au stock de dette Maastricht.
        </p>
        <p className="mt-3 rounded-xl border border-attention/30 bg-attention-soft/40 p-3.5 text-ink-soft">
          <strong className="text-ink">Périmètre partiel de Natacha Polony :</strong> le document de décembre 2026 annonce le programme intégralement chiffré pour janvier 2027. La simulation est donc non bouclée : les recettes CSG et IA, plusieurs coûts et la trajectoire officielle ne sont pas inventés ; les estimations externes sont signalées dans sa fiche.
        </p>
      </section>

      <section className="mt-7 border-t border-line pt-6 text-sm leading-relaxed text-ink">
        <h2 className="text-lg font-bold">Module distributionnel — indicateurs 7 à 9</h2>
        <p className="mt-2 text-ink-soft">
          <strong className="text-ink">Définitions.</strong> Le niveau de vie est le revenu disponible du ménage divisé par ses unités de consommation (UC, échelle OCDE modifiée). Le <strong className="text-ink">Gini</strong> vaut 0 en cas d’égalité parfaite et 1 lorsqu’une personne détient tout le revenu. La <strong className="text-ink">pauvreté monétaire relative</strong> est l’indicateur FGT0 : part des personnes dont le niveau de vie est inférieur à 60 % du médian <em>contemporain</em>. Le <strong className="text-ink">pouvoir d’achat médian</strong> est l’indice du niveau de vie médian réel par UC déflaté par l’IPC, base 100 en 2026 ; il ne doit pas être confondu avec le RDB moyen par UC des comptes nationaux.
        </p>
        <div className="my-3 space-y-2 rounded-xl border border-line bg-surface-alt/60 p-3.5 text-xs sm:text-sm">
          <p><strong className="text-ink">Calibration observée ERFS 2024 :</strong> médian {fmtNombre(NIVEAU_VIE_MEDIAN_2024, 0)} €, Gini {fmtNombre(GINI_NIVEAU_VIE_2024, 3)} et pauvreté {fmtNombre(TAUX_PAUVRETE_2024, 1)} %. Les déciles, le 95e centile, les moyennes par décile et les parts de masse INSEE servent à calibrer 1 000 classes de 0,1 % de population ; les moyennes de classes sont calculées analytiquement.</p>
          <p><strong className="text-ink">Nowcast 2026 :</strong> la distribution réelle 2024 est reconduite et convertie en euros 2026 avec l’IPC 2025 (+0,9 %) puis 2026 (+2,6 %), soit un facteur {fmtNombre(FACTEUR_PRIX_2026_SUR_2024, 6)} et un médian de {fmtNombre(MEDIAN_NOWCAST_2026, 0)} €. Ce nowcast sera rebasé lorsque ERFS 2026 sera publié ; il ne s’agit pas d’une observation ERFS 2026.</p>
          <p><strong className="text-ink">Conversion des montants en UC :</strong> les revenus sont en euros par UC, pas par personne. Le dénominateur est déduit du tableau ERFS 2021 par taille de ménage (revenu disponible moyen / niveau de vie moyen), soit environ {fmtNombre(NB_UC_CHAMP_ERFS_2021_M, 1)} M d’UC en 2021, prolongé au taux d’UC retenu. Faute de ratio UC/personne publié par centile, l’incidence suppose ce ratio constant entre classes ; les classes restent des parts de personnes.</p>
          <p className="font-mono text-[11px] leading-relaxed text-ink-soft sm:text-xs">
            Gini = 1 − 2 × aire sous la courbe de Lorenz · Pauvreté = 100 × P(Q(t,p) &lt; 0,6 × Q(t,0,5)) · PA(t) = 100 × Q(t,0,5) / Q(2026,0,5)
          </p>
        </div>
        <p className="text-ink-soft">
          <strong className="text-ink">Canaux contre la trajectoire sans réforme.</strong> Pour chaque année, le module part de la distribution 2026 et applique des écarts de niveau, sans cumuler une seconde fois les mesures annuelles : croissance réelle du PIB par UC ; ratio du PIB potentiel candidat/baseline (transmission centrale α = {fmtNombre(PARAMETRES_DISTRIBUTION_CENTRAUX.passThroughPotentiel, 1)}) ; déflation par l’IPC candidat plutôt que par le déflateur du PIB ; choc énergie différencié selon les déciles (ratio bas/haut central {fmtNombre(PARAMETRES_DISTRIBUTION_CENTRAUX.ratioInflationEnergieBasHaut, 1)}, facteur normalisé pour préserver le revenu moyen pondéré) ; choc de chômage amorti par les stabilisateurs automatiques (absorption centrale {fmtNombre(PARAMETRES_DISTRIBUTION_CENTRAUX.absorptionChocChomage * 100, 0)} %) ; incidence du SMIC par quantile ; enfin mesures discrétionnaires en euros constants 2026 réparties selon les composantes INSEE et les centiles ciblés. Le facteur commun s’écrit conceptuellement :
        </p>
        <p className="my-2 rounded-lg bg-surface-alt px-3 py-2 font-mono text-[11px] text-ink-soft sm:text-xs">
          facteur = [PIBréel(base,t) / PIBréel(base,2026)] / (1 + gUC)^(t−2026) × [PIBpot(candidat,t) / PIBpot(base,t)]^α × [IPC(base,t) / IPC(candidat,t)]^(1−β)
        </p>
        <p className="text-ink-soft">
          Les paramètres centraux sont gUC = {fmtNombre(PARAMETRES_DISTRIBUTION_CENTRAUX.croissanceUc * 100, 1)} %/an (prolongation de la tendance INSEE 2010–2024, pas une projection officielle), α = 1 et β = {fmtNombre(PARAMETRES_DISTRIBUTION_CENTRAUX.indexationDeviationPrix, 1)} (les revenus suivent la baseline, pas les écarts d’inflation de politique). Le choc de chômage utilise la moyenne UE de Dolls–Fuest–Peichl (2012), pas une élasticité française estimée. La courbe SMIC utilise les élasticités de <em>revenu familial par quantile</em> de Dube (2019) ; son élasticité de pauvreté américaine à seuil absolu n’est pas transposée. Pour la TVA, la transmission retenue est celle des consommateurs à long terme de Benzarti–Carloni (13,6 %), et non 50 %.
        </p>
        <p className="text-ink-soft">
          <strong className="text-ink">Classement et Impact sur le fond.</strong> Le score Global du Classement combine désormais sept critères à parts égales : croissance, chômage, déficit, dette, Gini, pauvreté relative et pouvoir d’achat. Gini et pauvreté sont triés du plus bas au plus haut, le pouvoir d’achat du plus haut au plus bas. Dans la section Économie, la dimension D1 conserve sa structure (45 % croissance, 30 % PIB potentiel, 25 % score global) et affiche une ligne de contribution pour chacun des sept critères ; la moyenne globale des dix domaines en hérite.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <article className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs">
            <h3 className="font-bold text-ink">Précédent — consolidations OCDE</h3>
            <p className="mt-1 text-ink-soft">Ball et al. (2013) associent une consolidation moyenne d’environ 1 % du PIB à +0,1 point de Gini à 1 an et +0,9 point à 8 ans ; Agnello–Sousa (2012) trouve aussi une hausse des inégalités, surtout avec des coupes de dépenses. Ce sont des validations de direction, pas des coefficients mécaniquement appliqués à chaque programme.</p>
          </article>
          <article className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs">
            <h3 className="font-bold text-ink">Précédent — énergie France 2022</h3>
            <p className="mt-1 text-ink-soft">L’Insee mesure un choc de dépenses liées à l’inflation plus de deux fois plus grand pour les 10 % modestes que pour les 10 % aisés, avec une absorption par le système socio-fiscal. Ce résultat motive la sensibilité différenciée ; le ratio 2,5 reste une hypothèse centrale, pas une estimation causale française.</p>
          </article>
          <article className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs">
            <h3 className="font-bold text-ink">Précédent — Covid 2020</h3>
            <p className="mt-1 text-ink-soft">L’Insee souligne que les mesures de soutien ont contenu la pauvreté malgré la crise, tout en alertant sur les ruptures de collecte et de mesure en 2020. Le module ne transforme pas ce précédent en une élasticité universelle.</p>
          </article>
          <article className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs">
            <h3 className="font-bold text-ink">Précédent — SMIC et bas de distribution</h3>
            <p className="mt-1 text-ink-soft">Dube (2019) documente des gains de revenu familial dans le bas de la distribution ; Cengiz et al. (2019, QJE) étudient séparément l’emploi des bas salaires sur 138 hausses. Les deux résultats ne sont ni confondus ni présentés comme une méta-analyse.</p>
          </article>
        </div>
        <p className="mt-3 text-xs text-ink-soft sm:text-sm">
          <strong className="text-ink">Limites explicites.</strong> Il s’agit d’un module statistique simplifié de quantiles, pas d’une microsimulation EUROMOD ni d’un modèle d’équilibre général avec ménages hétérogènes. Il ne reconstitue pas les barèmes individuels, les comportements de travail, les compositions de ménage ou les revenus non monétaires. La conversion des flux suppose un ratio UC/personne constant entre classes et les migrations n’ont pas d’incidence distributive fine modélisée. Les services publics de fonctionnement et cotisations patronales n’ont pas de transfert monétaire direct inventé : leurs canaux macro restent actifs, mais leur incidence ménage directe est une limite. Les élasticités SMIC de Dube étant des effets de forme réduite sur le revenu familial, leur combinaison avec le canal NAIRU du moteur peut surestimer légèrement la réponse d’emploi : ce chevauchement potentiel est une limite explicite. Les transferts sont plafonnés à zéro, les classes sont reclassées sur une distribution unique et les résultats sont des estimations conditionnelles aux hypothèses. Une inflation uniforme laisse le Gini et la pauvreté relative inchangés ; une baisse du taux relatif ne signifie donc pas nécessairement une baisse de la pauvreté absolue. Les méta-analyses et études citées éclairent les mécanismes et les ordres de grandeur, mais ne valident pas chaque paramètre comme un effet causal français précis.
        </p>
      </section>

      <section className="mt-7 border-t border-line pt-6">
        <h2 className="text-lg font-bold text-ink">
          Évaluation des 10 secteurs : étanchéité entre Impact sur le fond et Qualité formelle
        </h2>
        <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
          <p>
            <strong>1. Deux indicateurs dissociés sur 100 :</strong> chaque programme est noté sur{' '}
            <strong>l’Impact sur le fond (/100)</strong> (indicateur principal par défaut) et sur la{' '}
            <strong>Qualité formelle (/100)</strong> (indicateur secondaire toujours visible : précision F1 sur 40 pts, chiffrage F2 sur 30 pts et faisabilité F3 sur 30 pts, toujours évaluée à programme 100 %).
          </p>
          <p>
            <strong>2. Cohérence macroéconomique, socle tendanciel et pénalité d’inaction :</strong> pour les 4 secteurs macroéconomiques (Économie, Emploi, Retraite, Finances publiques), la dimension macro (D1, et D2 en Finances publiques) est alimentée directement par les trajectoires simulées 2026–2035. Pour les dimensions structurelles et les 6 secteurs non macroéconomiques, chaque dimension part d’un socle tendanciel de <strong>50 %</strong>. Afin de garantir une étanchéité complète entre fond et forme : un <strong>livret thématique ou chiffrage non encore publié</strong> reste strictement neutre sur le fond (socle conservé à <strong>50 %</strong>) et n’est sanctionné que dans la <strong>Qualité formelle (F1 / F2)</strong> ; seule une <strong>inaction ou un statu quo assumé</strong> face à un problème structurel documenté déclenche la pénalité de −10 % (socle ramené à <strong>40 %</strong>) sur l’Impact sur le fond. Propriété mécanique à garder à l’esprit : dans une grille centrée sur un socle neutre à 50 %, un programme disposant déjà de nombreux livrets détaillés peut mécaniquement s’éloigner plus nettement de 50 % (à la hausse comme à la baisse) qu’un programme encore parcellaire, dont les dimensions non publiées demeurent ancrées à 50 % sur le fond et sont distinguées dans la Qualité formelle.
          </p>
          <p>
            <strong>3. Réalisation et controverses académiques :</strong> en scénario médian, les effets positifs sont pondérés par la faisabilité juridique et capacitaire tandis que les effets négatifs ou d’inertie conservent leur plein poids ; en scénario « Rupture / Révision des traités », les verrous juridiques européens sont levés tout en maintenant les contraintes capacitaires. Toute mesure classée en <em>débat académique</em> reste bornée à ±0,5 et expose explicitement les deux thèses sourcées.
          </p>
        </div>
      </section>

      <section className="mt-7 border-t border-line pt-6">
        <h2 className="text-lg font-bold text-ink">
          Calibration sur {PRECEDENTS_SECTORIELS.length} précédents historiques sectoriels
        </h2>
        <p className="mt-1 text-xs text-ink-soft sm:text-sm">
          Les annotations d’impact sur le fond dans les 10 domaines s’appuient sur {PRECEDENTS_SECTORIELS.length} précédents historiques et études causales documentés.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PRECEDENTS_SECTORIELS.map((p) => (
            <article
              key={p.id}
              className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-ink">
                  {p.id} — {p.titre}
                </h3>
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

      <section className="mt-7 border-t border-line pt-6">
        <h2 className="text-lg font-bold text-ink">
          Calibration sur 11 précédents historiques et propriétés de référence
        </h2>
        <p className="mt-1 text-xs text-ink-soft sm:text-sm">
          Avant de simuler les programmes 2027, le moteur est testé automatiquement sur 11 épisodes économiques et propriétés empiriques documentées.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PRECEDENTS_HISTORIQUES.map((p) => (
            <article
              key={p.id}
              className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-ink">
                  {p.id} — {p.titre}
                </h3>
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

      <section className="mt-7 border-t border-line pt-6">
        <h2 className="text-lg font-bold text-ink">Registre complet des sources</h2>
        <div className="mt-3 space-y-5">
          {ORDRE_CATEGORIES.map((cat) => {
            const liste = parCategorie.get(cat) ?? []
            if (liste.length === 0) return null
            return (
              <div key={cat}>
                <h3 className="text-sm font-bold text-brand">
                  {CATEGORIES_SOURCES_LABELS[cat]}
                </h3>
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
    </article>
  )
}
