import { ArrowLeft, ArrowRight } from 'lucide-react'
import {
  BASELINE_VARIANTS,
  PARAMETRIC_VARIANTS,
} from '../../../../../domain/macroeconomics/sensitivity'
import { homeUrl, sourcesUrl } from '../../../../../domain/navigation/routes'
import { MACRO_WEIGHT_PROFILES } from '../../../../../domain/programs/ranking'
import { useMethodologyContainer } from '../../context/AppContainerContext'
import { formatNumber, formatPct } from '../../formatting/format'
import { InternalLink } from '../ui/InternalLink'

interface Props {
  onNavigate: (href: string) => void
}

export function MethodologyPage({ onNavigate }: Props) {
  const { getMethodology } = useMethodologyContainer()
  const {
    baseline2026: BASELINE_2026,
    distributionCalibration,
    trajectoireBase,
    sensitivitySummary,
    historicalPrecedents: HISTORICAL_PRECEDENTS,
    precedentsSectoriels: SECTORAL_PRECEDENTS,
    categoriesById: PROGRAM_CATEGORIES_BY_ID,
    categoriesCount: CATEGORIES_COUNT,
    nbCandidats,
    registreSources,
  } = getMethodology.execute()
  const {
    total: NB_SOURCES,
    verificationDate: VERIFICATION_DATE,
    labelsCategories: SOURCE_CATEGORY_LABELS,
    ordreCategories: ORDRE_CATEGORIES,
    byCategory,
  } = registreSources
  const {
    priceFactor2026Over2024: PRICE_FACTOR_2026_OVER_2024,
    cutPassthroughRange: CUT_PASSTHROUGH_RANGE,
    livingStandardGini2024: LIVING_STANDARD_GINI_2024,
    medianLivingStandard2024: MEDIAN_LIVING_STANDARD_2024,
    erfs2021CuScopeM: ERFS_2021_CU_SCOPE_M,
    centralDistributionParams: CENTRAL_DISTRIBUTION_PARAMS,
    povertyRate2024: POVERTY_RATE_2024,
    taxCutPassthrough: TAX_CUT_PASSTHROUGH,
    energyTaxPassthrough: ENERGY_TAX_PASSTHROUGH,
    taxHikePassthrough: TAX_HIKE_PASSTHROUGH,
  } = distributionCalibration
  const TRAJECTOIRE_BASE = trajectoireBase.points
  const BASE_2027 = TRAJECTOIRE_BASE[1]!
  const BASE_2028 = TRAJECTOIRE_BASE[2]!
  const BASE_2029 = TRAJECTOIRE_BASE[3]!
  const BASE_2030 = TRAJECTOIRE_BASE[4]!
  const BASE_2032 = TRAJECTOIRE_BASE[6]!
  const BASE_2035 = TRAJECTOIRE_BASE[9]!
  const CROISSANCE_MOY_BASE_27_35 = trajectoireBase.avgGrowth27_35
  const MEDIAN_NOWCAST_2026 = trajectoireBase.medianNowcast2026

  return (
    <article className="mx-auto max-w-4xl rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Méthode, validation historique et sources
          </h1>
          <p className="mt-1 text-xs text-ink-soft sm:text-sm">
            Transparence complète sur les règles de calcul identiques appliquées aux {nbCandidats} programmes (vérification : {VERIFICATION_DATE})
          </p>
        </div>
        <InternalLink
          href={homeUrl()}
          onNavigate={onNavigate}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Retour au comparateur</span>
        </InternalLink>
      </div>

      <section className="mt-6 space-y-3 text-sm leading-relaxed text-ink">
        <h2 className="text-lg font-bold">Comment fonctionne ce comparateur ?</h2>
        <p>
          <strong>1. Un point de départ commun fin novembre 2026 (récession technique) :</strong> toutes les courbes partent des comptes nationaux détaillés de l’Insee du 27 novembre 2026 (T3 révisé à −0,2 %, acquis 2026 à {formatPct(BASELINE_2026.realGrowthPct, 1, true)}, chômage BIT à {formatPct(BASELINE_2026.iloUnemploymentPct)}, taux d’épargne record à 17,9 %) et des prévisions d’automne de la Commission européenne du 17 novembre 2026 (recettes publiques {formatPct(BASELINE_2026.revenuePctGdp)} du PIB, dépenses {formatPct(BASELINE_2026.spendingPctGdp)}, déficit 2026 à <strong>{formatPct(BASELINE_2026.deficitPctGdp)}</strong> et dette fin 2026 à <strong>{formatPct(BASELINE_2026.debtPctGdp)}</strong> du PIB). Sur la trajectoire tendancielle sans réforme, la croissance suit une reprise graduelle de {formatPct(BASE_2027.realGrowth, 1, true)} en 2027 et {formatPct(BASE_2028.realGrowth, 1, true)} en 2028, puis {formatPct(BASE_2029.realGrowth)} en 2029 et {formatPct(BASE_2030.realGrowth, 2)} à partir de 2030 (soit <strong>{formatPct(CROISSANCE_MOY_BASE_27_35, 2, true)}/an</strong> en moyenne sur 2027–2035), avec un déflateur du PIB ancré dès 2029 sur la cible officielle d’inflation de la BCE (<strong>{formatPct(BASE_2029.inflation)}/an</strong>). Le déficit atteint {formatPct(BASE_2027.deficitPct)} en 2027 et {formatPct(BASE_2028.deficitPct)} en 2028, puis se creuse mécaniquement sous l’effet du refinancement progressif de la dette au taux OAT de marché (maturité 8,5 ans, dépenses primaires maintenues à leur part de PIB 2028, cohérent avec le <em>Debt Sustainability Monitor 2025</em> et le Public Finance Lab 2026) pour atteindre <strong>{formatPct(BASE_2032.deficitPct)}</strong> en 2032 et <strong>{formatPct(BASE_2035.deficitPct)}</strong> en 2035, portant la dette tendancielle à <strong>{formatPct(BASE_2032.debtPct)}</strong> du PIB en 2032 et <strong>{formatPct(BASE_2035.debtPct)}</strong> en 2035.
        </p>
        <p>
          <strong>2. Neutralité comptable stricte de la CADES (périmètre APU consolidé / SEC 2010) :</strong> la CRDS et la fraction de CSG affectées à la CADES (~19 Md€/an) figurent déjà dans les 52,2 % de recettes publiques de la trajectoire de base. Leur réaffectation vers la Sécurité sociale constitue un transfert interne entre administrations publiques : elle améliore le solde comptable propre à la branche Retraites / Sécurité sociale, mais son impact sur le solde public consolidé (APU) et la dette Maastricht vaut strictement <strong>0 Md€ dans les trois scénarios</strong> (y compris « Chiffrage crédible (hors verrous juridiques) » et « Chiffrage annoncé brut (100 %) »).
        </p>
        <p>
          <strong>2 bis. Mise à l’échelle nominale symétrique des mesures discrétionnaires :</strong> les mesures budgétaires annoncées en euros constants 2026 (recettes, dépenses primaires et coûts évités) sont indexées sur un facteur nominal tendanciel commun <span className="nombre">(PIB réel tendanciel / PIB nominal 2026) × déflateur candidat</span>, évitant toute asymétrie entre recettes et dépenses lorsque la croissance réelle s’écarte de la tendance.
        </p>
        <div className="space-y-2 rounded-xl border border-line bg-surface-alt/60 p-3.5 text-xs sm:text-sm">
          <p className="font-bold text-ink">
            3. Grille juridique à 4 paliers et architecture à 3 scénarios (strictement symétriques pour les {nbCandidats} candidats)
          </p>
          <ul className="list-disc space-y-1 pl-5 text-ink-soft">
            <li>
              <strong className="text-ink">Palier A (droit national interne — loi ordinaire / PLF) :</strong> dépenses votées et baisses d’impôts à 100 % ; économies administratives et recettes sur assiettes mobiles pondérées empiriquement (Cour des comptes, HCFP, SSB Norvège, Kleven 2020).
            </li>
            <li>
              <strong className="text-ink">Palier B (droit UE existant, institution indépendante ou règles prudentielles) :</strong> forte décote en scénario « À traités et droit constants » reflétant l’absence de contrôle direct du gouvernement (20 % pour un fléchage incitatif d’épargne compatible art. 63 TFUE et Bâle III ; 15 % pour un soutien BCE sur le marché secondaire hors crise systémique).
            </li>
            <li>
              <strong className="text-ink">Palier C (négociation européenne à majorité qualifiée / cofinancement UE) :</strong> pondération modérée documentée de 35 % à traités constants (fonds mutualisés type BEI / NextGenerationEU 2, régulation électrique négociée).
            </li>
            <li>
              <strong className="text-ink">Palier D (unanimité des 27 ou rupture unilatérale avec le droit UE) :</strong> achat primaire BCE (art. 123 TFUE), gel unilatéral du stock BCE, planchers obligatoires de bons du Trésor (art. 63 TFUE), coupe unilatérale de la contribution au budget UE, primauté nationale unilatérale sur le droit UE et sortie unilatérale du marché européen de l’électricité — <strong>strictement 0 % à traités et droit constants</strong>.
            </li>
          </ul>
          <ul className="list-disc space-y-1 border-t border-line/70 pt-2 pl-5 text-ink-soft">
            <li>
              <strong className="text-ink">Chiffrage crédible (hors verrous juridiques) — défaut du comparateur et de l’Impact sur le fond :</strong> <em>Chiffrages corrigés par l’audit et réalisme économique, sans décote juridique ni réglementaire</em> — débloque les Paliers B, C et D dans leurs plafonds techniques réels (avec amortissement naturel du stock BCE PSPP/PEPP de 597 Md€ fin oct. 2026 au rythme observé de ~60 Md€/an), tout en maintenant intégralement le réalisme économique sur le Palier A, le taux d’emprunt réaliste (60 % pour un pôle public bancaire national), les spreads de marché sur la part de dette financée sur les marchés privés (60 % si planchers domestiques activés) et la comptabilité consolidée SEC 2010.
            </li>
            <li>
              <strong className="text-ink">À traités et droit constants — référence de la Qualité formelle et crédibilité :</strong> <em>Chiffrages crédibles sous contraintes juridiques et européennes actuelles</em> — Palier A pondéré empiriquement, Palier B à 15–20 %, Palier C à 35 %, Palier D à 0 % strict, taux d’emprunt réaliste (60 %), spreads OAT symétriques et comptabilité consolidée (Maastricht).
            </li>
            <li>
              <strong className="text-ink">Chiffrage annoncé brut (100 %) — repère comparatif :</strong> <em>Montants bruts annoncés par les candidats sans correction d’audit ni décote comportementale</em> — exécution à 100 % sur tous les paliers en comptabilité consolidée SEC 2010 (sans double compte de transferts internes) et dans le respect de l’amortissement naturel du stock BCE entre 2027 et 2035.
            </li>
          </ul>
        </div>
        <p>
          <strong>4. Mécanismes macroéconomiques, investissement productif et primes de risque (spreads OAT) :</strong> en récession et sous-emploi, le multiplicateur budgétaire dépend du cycle et peut franchir le seuil critique <span className="nombre">k_crit = 1 / (τ + d)</span> établi par la littérature institutionnelle (<strong>Eyraud &amp; Weber, FMI 2013</strong> ; <strong>Blanchard &amp; Leigh, AER/FMI 2013</strong> ; <strong>DeLong &amp; Summers, 2012</strong>), provoquant une hausse initiale du ratio dette/PIB lors de coupes rapides. Les stabilisateurs automatiques sont recalés sur la semi-élasticité France de référence (~0,57–0,58 pt de solde par point de PIB réel : Commission européenne, OCDE, <strong>Public Finance Lab 2026</strong>), et la taxonomie des multiplicateurs dissocie les taxes sur la consommation (hausses calibrées vers <strong>Mésange</strong>), les baisses de TVA (effet sur l’activité atténué, <strong>Benzarti &amp; Carloni 2019</strong>), la fraude fiscale (<strong>DGFiP 2025</strong>, <strong>HCFiPS 2024</strong>) et la TTF (<strong>Capelle-Blancard 2024</strong>). Les inflexions de politique migratoire agissent symétriquement sur le PIB potentiel via la population active (élasticité 0,95 sur l’écart d’actifs vs tendance <strong>INSEE / COR</strong>, sans double retard : <strong>Ortega &amp; Peri 2014</strong>, <strong>FMI Jaumotte et al. 2016</strong>, <strong>d’Albis, Boubtane &amp; Coulibaly 2018–2019</strong>) ; en cas de restriction des flux dans les métiers pénibles non substituables, le moteur ajoute un léger frottement d’appariement sur le NAIRU et les prix de services (<strong>East et al., JOLE 2023</strong> ; <strong>Clemens, Lewis &amp; Postel, AER 2018</strong> ; précédent <strong>post-Brexit CER/OBR</strong>), tandis que les économies affichées sur l’immigration et l’AME sont pondérées à 35 % en scénarios Médian et Rupture au regard du solde budgétaire net documenté (<strong>CEPII Chojnicki, Ragot &amp; Sokhna 2022</strong> : −0,5 % à +0,05 % du PIB ; <strong>OCDE 2021</strong> ; report hospitalier AME <strong>Evin-Stefanini 2023</strong> / <strong>IRDES</strong>). Pour les plans d’investissement des {nbCandidats} programmes, la frontière issue de <strong>Pisani-Ferry &amp; Mahfouz (2023)</strong> et de la <strong>DG Trésor (2025)</strong> s’applique uniformément : rendement durable de 2 %/an net uniquement sur l’ajout net de capacité productive (40–50 % pour les plans mixtes transition/filières/EPR2, 65 % sur la FBCF civile coupée) et rendement net nul sur la pure substitution d’actifs (rénovation thermique, renouvellement de parc). Le contenu en importations plus élevé de la FBCF (<strong>32,3 % Insee</strong> contre 22–24,6 % sur la demande finale totale) est pris en compte via une IRF dédiée sur les investissements intensifs en équipements et un seuil de fuite commerciale sur surchauffe d’investissement (&gt; 1,2 % PIB, rétention 68 %) — approximation agrégée assumée en l’absence de modèle entrées-sorties désagrégé branche par branche. Enfin, la charge d’intérêts évolue dynamiquement au taux marginal OAT sur tout écart de dette (y compris les rachats de titres financiers hors déficit SEC 2010 comme Engie, ~48 Md€ en 2028) et les spreads souverains réagissent de manière symétrique (élasticités <strong>Laubach 2009</strong> et <strong>Borgy et al. 2011</strong> : 2,5 bps/pt de dette portés à 4,0 bps au-delà de 130 %, 18 bps/pt de déficit) entre un choc de déficit primaire non financé (calibré sur l’épisode britannique de 2022) et un bras de fer juridique non résolu avec la BCE ou les traités UE (jusqu’à +35 bps en scénario médian).
        </p>
        <p>
          <strong>5. Limites d’une simulation sur 10 ans :</strong> cet outil ne prédit pas les chocs internationaux imprévus (crises énergétiques, géopolitiques ou décisions monétaires mondiales). Il compare les ordres de grandeur dans un même cadre comptable exact : chaque année, le déficit consolidé affiché correspond strictement à l’écart entre dépenses totales et recettes publiques, qui s’ajoute (avec les éventuels rachats d’actions publiques hors déficit) au stock de dette Maastricht.
        </p>
        <p className="mt-3 rounded-xl border border-attention/30 bg-attention-soft/40 p-3.5 text-ink-soft">
          <strong className="text-ink">Périmètre partiel de Natacha Polony :</strong> le document de décembre 2026 annonce le programme intégralement chiffré pour janvier 2027. La simulation est donc non bouclée : les recettes CSG et IA, plusieurs coûts et la trajectoire officielle ne sont pas inventés ; les estimations externes sont signalées dans sa fiche.
        </p>
      </section>

      <section className="mt-7 border-t border-line pt-6 text-sm leading-relaxed text-ink">
        <h2 className="text-lg font-bold">Échelles de notation : des repères, pas des limites</h2>
        <p className="mt-2 text-ink-soft">
          Les notes 0 et 100 sont des repères, pas des limites. Un déficit moyen de 8 % du PIB donne 0 ; au-delà, la note devient négative. De même pour la dette : 160 % du PIB donne 0, et 60 % (critère de Maastricht) donne 100. Chaque point de déficit ou de dette supplémentaire coûte donc toujours autant, quel que soit le programme. La règle vaut pour les sept critères, les {nbCandidats} programmes, les trois scénarios et tous les horizons. Hors équilibre budgétaire et critère de Maastricht, ces repères sont des conventions de notation du comparateur.
        </p>
        <p className="mt-2 text-ink-soft">
          <strong className="text-ink">Note historique du 23/12/2026 (échelles non bornées) :</strong> les notes étaient auparavant bornées entre 0 et 100. Au-delà d’un déficit moyen de 8 % ou d’une dette de 160 % du PIB, creuser encore le déficit ne coûtait plus rien, alors que les autres critères continuaient de monter. Le passage à des échelles linéaires non bornées (ex. D. Lisnard et M. Le Pen en déficit et dette) a corrigé ce biais ; les classements actuels incluent en outre le profil par défaut « 3 piliers équilibrés » et l’analyse de sensibilité détaillée plus bas.
        </p>
        <p className="mt-2 text-ink-soft">
          <strong className="text-ink">Limites :</strong> une aide ciblée sur les ménages modestes peut relever la note même si elle est financée par la dette, car elle réduit la pauvreté simulée, et trois critères sociaux réagissent au même euro contre deux critères de finances publiques sous pondération uniforme (c’est pourquoi la pondération par défaut « 3 piliers équilibrés » ramène les 3 piliers à 1/3 chacun, tout en laissant les 4 profils sélectionnables dans le classement). La même aide financée par l’impôt sur le revenu ou la CSG reste mieux notée. Un investissement qui réduit la dette par l’activité qu’il crée est aussi récompensé. À l’horizon 2030, le coût de la dette est encore peu visible : la période 2027–2035 est la plus fiable. Constats tirés de simulations du comparateur.
        </p>
      </section>

      <section className="mt-7 border-t border-line pt-6 text-sm leading-relaxed text-ink">
        <h2 className="text-lg font-bold">Règles communes de codage des programmes</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
          <li>
            <strong className="text-ink">Périmètre délimité :</strong> une économie, une recette, une baisse ou une dépense n’est comptée que si le candidat désigne sur quoi porte l’effort (budget, dispositif, catégorie d’organismes, de bénéficiaires ou de prélèvements). Un solde global, une sphère entière ou un effet indirect sont écartés. Montants écartés, par an : M. Le Pen, 17 Md€ d’économies et environ 12 Md€ de dépenses (mesures sectorielles au-delà des 3 Md€ inscrits pour 2027) ; D. Lisnard, 15 Md€ d’économies (ses 120 Md€ de salaire net sont comptés en entier, dont environ 50 Md€ sans mesure détaillée) ; É. Philippe, 67 Md€ d’économies ; aucun pour les quatre autres candidats.
          </li>
          <li>
            <strong className="text-ink">Source exigée :</strong> pour tous les candidats, une position introuvable dans une source précise (datée, ou consultée à une date connue) est classée « Non précisée ».
          </li>
          <li>
            <strong className="text-ink">Statu quo :</strong> conserver l’existant ne crée ni bonus ni malus au titre d’une mesure ; seule l’inaction assumée face à un problème structurel documenté applique la pénalité décrite plus bas.
          </li>
          <li>
            <strong className="text-ink">Impact sur le fond :</strong> il exige une source institutionnelle ou académique, le programme ne prouvant que l’existence de la mesure ; une simple orientation est limitée à ±0,5.
          </li>
          <li>
            <strong className="text-ink">Symétrie :</strong> une même mesure reçoit les mêmes effets, dans les deux sens, quel que soit le candidat (âge de départ, assurance chômage, arrêts maladie, référendums).
          </li>
          <li>
            <strong className="text-ink">Conflit avec le droit de l’Union :</strong> lorsque le tort retenu est un conflit avec le droit de l’Union européenne (contentieux, procédure d’infraction), ce risque relève exclusivement de la <strong>Qualité formelle et crédibilité</strong> (pilier F3 à droit existant) et n’entre plus en déduction dans l’Impact sur le fond, afin de garantir l’étanchéité entre faisabilité juridique et effets économiques ou sociaux sur le fond.
          </li>
          <li>
            <strong className="text-ink">Impôts de production (règle du 23/12/2026) :</strong> une réforme d’ensemble touchant plusieurs de ces impôts compte pour ±1, une mesure visant un seul d’entre eux pour ±0,5, quel que soit le montant.
          </li>
          <li>
            <strong className="text-ink">Pouvoir d’achat, changement du 23/12/2026 :</strong> il est passé de la dimension macroéconomique à la dimension « Pouvoir d’achat &amp; résilience prix/logement » de l’Économie, pour supprimer un double compte et aligner cette note sur son intitulé. La règle s’applique à l’identique aux sept candidats ; le comparateur macroéconomique, ses graphiques et le classement à sept critères ne changent pas.
          </li>
          <li>
            <strong className="text-ink">Statut du chiffrage :</strong> une mesure est « chiffrée et financée » si un montant en euros propre à son objet principal est publié par le candidat (ou par une évaluation indépendante citée sur la fiche) et si son financement est indiqué, si elle est elle-même une recette ou une économie au rendement publié, ou si elle figure avec son montant dans un budget ou un plan publié ligne par ligne qui la finance. Un total de déficit, de dette ou d’économies sans détail ne suffit pas. Elle est « partiellement chiffrée » s’il existe un montant ou une cible chiffrée (volume, taux, durée, seuil), y compris quand seule la première étape ou un volet accessoire est chiffré, et « non chiffrée » sinon. Un montant estimé par le comparateur ne compte jamais. Un montant contredit par l’audit (« hors fourchette ») ne peut pas être « chiffré et financé » et plafonne le score de l’axe en F2. Ce statut ne pèse que sur la Qualité formelle et crédibilité.
          </li>
          <li>
            <strong className="text-ink">Montants non publiés par un candidat :</strong> ils proviennent d’une évaluation extérieure identifiée ou constituent des hypothèses du comparateur, jamais présentées comme des chiffres du candidat.
          </li>
        </ul>
        <p className="mt-2 text-ink-soft">
          <strong className="text-ink">Rangs proches à signaler :</strong> les écarts faibles entre candidats sont désormais mesurés dynamiquement par l’analyse de sensibilité présentée ci-dessous (marges d’incertitude paramétriques et changement de trajectoire tendancielle).
        </p>
        <p className="mt-2 text-ink-soft">
          <strong className="text-ink">Ajout des 8 nouveaux domaines (note historique du 23/12/2026) :</strong> Sécurité, Justice, Immigration, Famille, Société, Logement, Territoires, Affaires étrangères et diplomatie, portant le périmètre à {CATEGORIES_COUNT} domaines. Un barème de preuves a été fixé par type de mesure, puis appliqué à l’identique aux {nbCandidats} candidats : ±1 au plus pour un effet mesuré net ; ±0,5 pour un effet faible, une recommandation officielle sans effet mesuré, une étude étrangère peu transposable ou un débat entre études ; 0 sans preuve. Les choix de société et les sujets sans preuve suffisante ne reçoivent aucun effet de fond : seule leur qualité formelle et crédibilité est notée. Un axe nouveau n’est retenu que si au moins trois candidats abordent le sujet. Les fiches des domaines précédents ont été complétées avec les mesures nouvellement recensées ; un effet n’y a été ajouté que si la même mesure, ou son contraire, en recevait déjà un chez un autre candidat.
        </p>
        <p className="mt-2 text-ink-soft">
          <strong className="text-ink">Limites documentaires :</strong> le site du Rassemblement national est protégé contre la consultation automatisée ; l’annexe 2027–2031 de son programme a été lue sur une copie hébergée par un tiers ; les programmes complets de R. Glucksmann et de N. Polony sont annoncés pour janvier 2027.
        </p>
      </section>

      <section className="mt-7 border-t border-line pt-6 text-sm leading-relaxed text-ink">
        <h2 className="text-lg font-bold">Audit de crédibilité des chiffrages (23/12/2026)</h2>
        <p className="mt-2 text-ink-soft">
          Les montants des candidats et du comparateur ont été confrontés à des statistiques, des évaluations et des précédents. La même règle vaut pour les {nbCandidats} candidats :
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
          <li><strong className="text-ink">Dans la fourchette :</strong> montant inchangé, signalé « contesté » si l’annonce s’écarte de plus de 25 % et de 1 Md€ de l’estimation centrale et qu’une évaluation vérifiée le discute.</li>
          <li><strong className="text-ink">Hors fourchette, confiance haute ou moyenne :</strong> estimation centrale.</li>
          <li><strong className="text-ink">Hors fourchette, confiance basse :</strong> borne la plus proche.</li>
        </ul>
        <p className="mt-2 text-ink-soft">
          Le montant annoncé reste affiché et sert au scénario « Chiffrage annoncé brut (100 %) ». Le montant crédible le remplace en scénarios « Chiffrage crédible (hors verrous juridiques) » et « À traités et droit constants », à la place du taux d’exécution habituel (sans double décote), le palier juridique continuant de s’appliquer à traités constants.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
          <li><strong className="text-ink">J.-L. Mélenchon :</strong> exonérations au-delà de 2 SMIC 6 Md€ (au lieu de 20) ; ISF climatique 7,5 et fin du prélèvement forfaitaire 3 ; cotisations sur les dividendes 5 (au lieu de 19, la même base étant taxée par la fin de ce prélèvement) ; impôt sur le revenu à 14 tranches ramené à un solde de 5,2, chiffre annoncé par LFI (au lieu de 22), sans CSG progressive, non chiffrée faute de barème 2027 ; fraude fiscale 2 sans décote ; conscription ajoutée (11).</li>
          <li><strong className="text-ink">M. Le Pen :</strong> fraude sociale 4 ; TVA à la source 3 ; agences 2,2 ; rachats d’actions de 2027 environ 1 ; contribution à l’UE 9,5 au plus ; impôt sur la fortune financière 3,5 ; IS sur le chiffre d’affaires 4,6 ; marchés publics 2 ; prix national de l’électricité 0 en Révision des traités ; vente de logements HLM 0 dans les trois scénarios ; mesures sectorielles ajoutées (3). Les recettes d’énergie sont signalées sans être corrigées.</li>
          <li><strong className="text-ink">D. Lisnard :</strong> baisse de la CSG 33 Md€ (au lieu de 15) ; successions 9 (au lieu de 18) ; baisse des cotisations 83 (au lieu de 35, CSG 33 Md€ nets comptée à part) ; hausse de 20 % des salaires des enseignants ajoutée (10,2 nets des 2 Md€ affectés).</li>
          <li><strong className="text-ink">R. Glucksmann :</strong> retour à 62 ans 9 Md€ (au lieu de 14) ; service universel ajouté (3,5) ; CSG progressive 20 (au lieu de 15) en Médian et Révision des traités.</li>
          <li><strong className="text-ink">É. Philippe :</strong> service national ajouté (2,6 Md€) ; hausse de 20 % des salaires des enseignants ajoutée (12,2 Md€, aucun montant de financement démographique publié).</li>
          <li><strong className="text-ink">B. Retailleau :</strong> agences et contrats des opérateurs 4,9 Md€ ; seuil « zéro cotisation » 6 (au lieu de 10).</li>
          <li><strong className="text-ink">N. Polony :</strong> +250 € net porté à 52 Md€ (au lieu de 45,3), secteur public inclus, dans les trois scénarios (Insee, DGAFP) ; niches fiscales signalées.</li>
          <li><strong className="text-ink">Baisses d’impôts de production, montants inchangés :</strong> « cohérent » si l’essentiel du montant se recalcule à partir d’impôts nommés (M. Le Pen, confiance moyenne ; B. Retailleau, confiance basse), sinon « invérifiable » (D. Lisnard, environ 9 Md€ identifiés sur 40 ; É. Philippe, aucun impôt désigné). Calcul du comparateur à partir des programmes des candidats.</li>
        </ul>
        <p className="mt-2 text-ink-soft">
          <strong className="text-ink">Limites :</strong> une part importante des fourchettes repose sur le jugement ou le calcul de l’auditeur, surtout quand la confiance est basse. Les évaluations de la taxation des très hauts patrimoines divergent fortement (CAE et OFCE notamment). Des économies non démontrées comme irréalistes ne sont pas pour autant garanties. Les recettes d’énergie de M. Le Pen (13,1 Md€) sont contestées mais inchangées, les évaluations de l’audit ne s’accordant pas sur le maximum crédible (11 ou 13). Aucun plafond global sur les prélèvements qui se cumulent n’est appliqué : le plafond envisagé n’a pas été confirmé par la contre-expertise.
        </p>
      </section>

      <section className="mt-7 border-t border-line pt-6 text-sm leading-relaxed text-ink">
        <h2 className="text-lg font-bold">Module distributionnel — indicateurs 7 à 9</h2>
        <p className="mt-2 text-ink-soft">
          <strong className="text-ink">Définitions.</strong> Le niveau de vie est le revenu disponible du ménage divisé par ses unités de consommation (UC, échelle OCDE modifiée). Le <strong className="text-ink">Gini</strong> vaut 0 en cas d’égalité parfaite et 1 lorsqu’une personne détient tout le revenu. La <strong className="text-ink">pauvreté monétaire relative</strong> est l’indicateur FGT0 : part des personnes dont le niveau de vie est inférieur à 60 % du médian <em>contemporain</em>. Le <strong className="text-ink">pouvoir d’achat médian</strong> est l’indice du niveau de vie médian réel par UC déflaté par l’IPC, base 100 en 2026 ; il ne doit pas être confondu avec le RDB moyen par UC des comptes nationaux.
        </p>
        <div className="my-3 space-y-2 rounded-xl border border-line bg-surface-alt/60 p-3.5 text-xs sm:text-sm">
          <p><strong className="text-ink">Calibration observée ERFS 2024 :</strong> médian {formatNumber(MEDIAN_LIVING_STANDARD_2024, 0)} €, Gini {formatNumber(LIVING_STANDARD_GINI_2024, 3)} et pauvreté {formatNumber(POVERTY_RATE_2024, 1)} %. Les déciles, le 95e centile, les moyennes par décile et les parts de masse INSEE servent à calibrer 1 000 classes de 0,1 % de population ; les moyennes de classes sont calculées analytiquement.</p>
          <p><strong className="text-ink">Nowcast 2026 :</strong> la distribution réelle 2024 est reconduite et convertie en euros 2026 avec l’IPC 2025 (+0,9 %) puis 2026 (+2,6 %), soit un facteur {formatNumber(PRICE_FACTOR_2026_OVER_2024, 6)} et un médian de {formatNumber(MEDIAN_NOWCAST_2026, 0)} €. Ce nowcast sera rebasé lorsque ERFS 2026 sera publié ; il ne s’agit pas d’une observation ERFS 2026.</p>
          <p><strong className="text-ink">Conversion des montants en UC :</strong> les revenus sont en euros par UC, pas par personne. Le dénominateur est déduit du tableau ERFS 2021 par taille de ménage (revenu disponible moyen / niveau de vie moyen), soit environ {formatNumber(ERFS_2021_CU_SCOPE_M, 1)} M d’UC en 2021, prolongé au taux d’UC retenu. Faute de ratio UC/personne publié par centile, l’incidence suppose ce ratio constant entre classes ; les classes restent des parts de personnes.</p>
          <p className="font-mono text-[11px] leading-relaxed text-ink-soft sm:text-xs">
            Gini = 1 − 2 × aire sous la courbe de Lorenz · Pauvreté = 100 × P(Q(t,p) &lt; 0,6 × Q(t,0,5)) · PA(t) = 100 × Q(t,0,5) / Q(2026,0,5)
          </p>
        </div>
        <p className="text-ink-soft">
          <strong className="text-ink">Canaux contre la trajectoire sans réforme.</strong> Pour chaque année, le module part de la distribution 2026 et applique des écarts de niveau, sans cumuler une seconde fois les mesures annuelles : croissance réelle du PIB par UC ; ratio du PIB potentiel candidat/baseline (transmission centrale α = {formatNumber(CENTRAL_DISTRIBUTION_PARAMS.potentialPassThrough, 1)}) ; déflation par l’IPC candidat plutôt que par le déflateur du PIB ; choc énergie différencié selon les déciles (ratio bas/haut central {formatNumber(CENTRAL_DISTRIBUTION_PARAMS.energyInflationLowHighRatio, 1)}, facteur normalisé pour préserver le revenu moyen pondéré) ; choc de chômage amorti par les stabilisateurs automatiques (absorption centrale {formatNumber(CENTRAL_DISTRIBUTION_PARAMS.unemploymentShockAbsorption * 100, 0)} %) ; incidence du SMIC par quantile ; enfin mesures discrétionnaires en euros constants 2026 réparties selon les composantes INSEE et les centiles ciblés. Le facteur commun s’écrit conceptuellement :
        </p>
        <p className="my-2 rounded-lg bg-surface-alt px-3 py-2 font-mono text-[11px] text-ink-soft sm:text-xs">
          facteur = [PIBréel(base,t) / PIBréel(base,2026)] / (1 + gUC)^(t−2026) × [PIBpot(candidat,t) / PIBpot(base,t)]^α × [IPC(base,t) / IPC(candidat,t)]^(1−β)
        </p>
        <p className="text-ink-soft">
          Les paramètres centraux sont gUC = {formatNumber(CENTRAL_DISTRIBUTION_PARAMS.cuGrowth * 100, 1)} %/an (prolongation de la tendance INSEE 2010–2024, pas une projection officielle), α = 1 et β = {formatNumber(CENTRAL_DISTRIBUTION_PARAMS.priceDeviationIndexation, 1)} (les revenus suivent la baseline, pas les écarts d’inflation de politique). Le choc de chômage utilise la moyenne UE de Dolls–Fuest–Peichl (2012), pas une élasticité française estimée. La courbe SMIC utilise les élasticités de <em>revenu familial par quantile</em> de Dube (2019) ; son élasticité de pauvreté américaine à seuil absolu n’est pas transposée. La répercussion des taxes à la consommation sur les prix est décrite ci-dessous.
        </p>
        <div className="my-3 space-y-2 rounded-xl border border-line bg-surface-alt/60 p-3.5 text-xs text-ink-soft sm:text-sm">
          <p>
            <strong className="text-ink">Taxes à la consommation : part répercutée sur les prix (hypothèses du comparateur).</strong> La règle dépend du produit puis du sens du montant, à l’identique pour les {nbCandidats} programmes.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Énergie (TVA, accises, carburants) : {formatNumber(ENERGY_TAX_PASSTHROUGH * 100, 0)} %, à la hausse comme à la baisse. Études sur les remises sur les carburants de 2022 (Drolsbach, Gail et Klotz ; université Leuphana), lues en résumé seulement ; l’extension à l’électricité et aux hausses est une hypothèse.</li>
            <li>Autres taxes, à la hausse : {formatNumber(TAX_HIKE_PASSTHROUGH * 100, 0)} % (Insee Analyses n° 43, 2019).</li>
            <li>Autres taxes, à la baisse : {formatNumber(TAX_CUT_PASSTHROUGH * 100, 0)} %, soit la moitié de la hausse (Benzarti, Carloni, Harju et Kosonen, 2020, lu en résumé ; calcul du comparateur).</li>
          </ul>
          <p>
            <strong className="text-ink">Fourchette à la baisse hors énergie :</strong> de {formatNumber(CUT_PASSTHROUGH_RANGE.low * 100, 1)} % (Benzarti et Carloni, 2019, restauration en France) à {formatNumber(CUT_PASSTHROUGH_RANGE.high * 100, 0)} %. Une étude du FMI (2015, lue en résumé) trouve même une répercussion presque nulle quand un produit change de taux.
          </p>
          <p>
            <strong className="text-ink">Limite :</strong> la part d’une baisse non répercutée est gardée par les entreprises ; elle coûte à l’État sans entrer dans le revenu d’aucun ménage. Symétriquement, la part d’une hausse non répercutée ne pèse sur aucun revenu.
          </p>
          <p>
            <strong className="text-ink">Note historique du 23/12/2026 (répétition des chocs de prix) :</strong> une taxe permanente était initialement recomptée chaque année dans l’inflation ; elle ne relève ou n’abaisse désormais le niveau des prix qu’une fois (à l’identique pour tous les programmes).
          </p>
        </div>
        <p className="text-ink-soft">
          <strong className="text-ink">Classement et Impact sur le fond.</strong> Le score Global du Classement macroéconomique agrège sept critères (croissance, chômage, déficit, dette, Gini, pauvreté relative et pouvoir d’achat) selon quatre profils de pondération sélectionnables dans le classement — par défaut <strong className="text-ink">3 piliers équilibrés</strong> (1/3 activité et emploi, 1/3 finances publiques, 1/3 niveau de vie et inégalités), aux côtés de <em>Parts égales (1/7)</em>, <em>Priorité finances publiques</em> et <em>Priorité emploi et niveau de vie</em>. Gini et pauvreté sont triés du plus bas au plus haut, le pouvoir d’achat du plus haut au plus bas. Dans la section Économie, la dimension D1 (35 points) garde sa structure (45 % croissance, 30 % PIB potentiel, 25 % autres critères) ; ces 25 % se répartissent à parts égales entre six critères (croissance, chômage, déficit, dette, Gini, pauvreté relative), avec une ligne de contribution chacun. Le pouvoir d’achat médian simulé est noté dans la dimension « Pouvoir d’achat &amp; résilience prix/logement » (20 points) : 10 points pour l’indicateur, sur l’échelle du classement (indice 90 à 110), et 10 points pour les mesures. La moyenne globale des {CATEGORIES_COUNT} domaines en hérite.
        </p>
        <div className="mt-3 rounded-xl border border-line bg-surface-alt/60 p-3.5 text-xs text-ink-soft">
          <p className="font-bold text-ink">Profils de pondération du classement macroéconomique</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            {MACRO_WEIGHT_PROFILES.map((p) => (
              <li key={p.id}>
                <strong className="text-ink">{p.label} :</strong> {p.description}
              </li>
            ))}
          </ul>
        </div>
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

      <section className="mt-7 border-t border-line pt-6 text-sm leading-relaxed text-ink">
        <h2 className="text-lg font-bold">
          Robustesse et analyse de sensibilité (Chiffrage crédible, 2027–2035, 3 piliers équilibrés)
        </h2>
        <p className="mt-2 text-ink-soft">
          Pour éviter de sur-interpréter des écarts inférieurs à l’incertitude du modèle, chaque classement macroéconomique global est confronté à <strong>{BASELINE_VARIANTS.length} trajectoires tendancielles</strong> (optimiste, centrale, dégradée) et à <strong>{PARAMETRIC_VARIANTS.length} variantes paramétriques</strong> autour de la trajectoire centrale.{' '}
          {sensitivitySummary.baselineRanksIdentical
            ? 'Les rangs centraux des candidats sont identiques entre les trois trajectoires de référence.'
            : 'Certains rangs proches varient entre les trajectoires de référence ou les variantes paramétriques (voir la colonne Plage de rangs).'}
        </p>
        <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-surface-alt/40 p-3">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line text-ink-soft">
                <th className="py-1.5 pr-3 font-semibold">Candidat</th>
                <th className="px-2 py-1.5 text-right font-semibold">Optimiste</th>
                <th className="px-2 py-1.5 text-right font-semibold">Centrale</th>
                <th className="px-2 py-1.5 text-right font-semibold">Dégradée</th>
                <th className="px-2 py-1.5 text-right font-semibold">Fourchette paramétrique</th>
                <th className="pl-2 py-1.5 text-right font-semibold">Plage de rangs</th>
              </tr>
            </thead>
            <tbody>
              {sensitivitySummary.rows.map((row) => (
                <tr key={row.id} className="border-b border-line/60 last:border-b-0">
                  <th scope="row" className="py-1.5 pr-3 font-semibold text-ink whitespace-nowrap">
                    {row.name}
                    {row.closeToPrevious ? (
                      <span className="ml-1.5 text-[10px] font-normal text-ink-soft">
                        (écart dans la marge, groupe {row.uncertaintyGroup})
                      </span>
                    ) : null}
                  </th>
                  <td className="nombre px-2 py-1.5 text-right whitespace-nowrap">
                    {formatNumber(row.baselineScores.optimiste, 1)} (#{row.baselineRanks.optimiste})
                  </td>
                  <td className="nombre px-2 py-1.5 text-right font-semibold text-ink whitespace-nowrap">
                    {formatNumber(row.baselineScores.centrale, 1)} (#{row.baselineRanks.centrale})
                  </td>
                  <td className="nombre px-2 py-1.5 text-right whitespace-nowrap">
                    {formatNumber(row.baselineScores.degradee, 1)} (#{row.baselineRanks.degradee})
                  </td>
                  <td className="nombre px-2 py-1.5 text-right whitespace-nowrap">
                    [{formatNumber(row.parametricMin, 1)} – {formatNumber(row.parametricMax, 1)}]
                  </td>
                  <td className="nombre pl-2 py-1.5 text-right whitespace-nowrap">
                    {row.minRank === row.maxRank
                      ? `${row.minRank === 1 ? '1er' : `${row.minRank}e`}`
                      : `${row.minRank === 1 ? '1er' : `${row.minRank}e`} – ${row.maxRank}e`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 text-xs text-ink-soft sm:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface-alt/60 p-3">
            <p className="font-bold text-ink">Les {BASELINE_VARIANTS.length} trajectoires tendancielles</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {BASELINE_VARIANTS.map((v) => (
                <li key={v.id}>
                  <strong className="text-ink">{v.label} :</strong> {v.description}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-surface-alt/60 p-3">
            <p className="font-bold text-ink">Les {PARAMETRIC_VARIANTS.length} variantes paramétriques</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {PARAMETRIC_VARIANTS.map((v) => (
                <li key={v.id}>
                  <strong className="text-ink">{v.label} :</strong> {v.description}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-7 border-t border-line pt-6">
        <h2 className="text-lg font-bold text-ink">
          Évaluation des {CATEGORIES_COUNT} secteurs : étanchéité entre Impact sur le fond et Qualité formelle et crédibilité
        </h2>
        <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
          <p>
            <strong>1. Deux périmètres étanches sur 100 :</strong> chaque programme est noté sur{' '}
            <strong>l’Impact sur le fond (/100)</strong> (indicateur principal par défaut, simulé sur chiffrages crédibles audités sans décote juridique ni capacitaire) et sur la{' '}
            <strong>Qualité formelle et crédibilité (/100)</strong> (toujours évaluée à traités et droit constants, selon trois piliers :{' '}
            <strong>F1 Complétude et précision sur 35 pts</strong>,{' '}
            <strong>F2 Rigueur et crédibilité du chiffrage sur 35 pts</strong> avec plafonds d’audit à 0,0 si hors fourchette à confiance haute, 0,15 si hors fourchette à confiance moyenne/basse et 0,50 si contesté, et{' '}
            <strong>F3 Réalisme et faisabilité juridique et opérationnelle sur 30 pts</strong> calculé sur les seuls axes documentés avec garde-fou sous 3 axes et intégrant les conflits au droit de l’Union européenne).
          </p>
          <p>
            <strong>2. Cohérence macroéconomique, socle tendanciel et pénalité d’inaction :</strong> pour les 4 secteurs macroéconomiques (Économie, Emploi, Retraite, Finances publiques), la dimension macro (D1, et D2 en Finances publiques) est alimentée directement par les trajectoires simulées 2026–2035 ; en Économie, la moitié de la dimension « Pouvoir d’achat &amp; résilience prix/logement » l’est aussi. Pour les dimensions structurelles et les {CATEGORIES_COUNT - 4} secteurs non macroéconomiques, chaque dimension part d’un socle tendanciel de <strong>50 %</strong>. Afin de garantir une étanchéité complète entre fond et forme : un <strong>livret thématique ou chiffrage non encore publié</strong> reste strictement neutre sur le fond (socle conservé à <strong>50 %</strong>) et n’est sanctionné que dans la <strong>Qualité formelle et crédibilité (F1 / F2)</strong> ; une <strong>pénalité d’inaction</strong> (−10 %, socle ramené à <strong>40 %</strong>) exige la preuve d’une solution documentée au bénéfice net établi (0 dimension concernée actuellement). Propriété mécanique à garder à l’esprit : dans une grille centrée sur un socle neutre à 50 %, un programme disposant déjà de nombreux livrets détaillés peut mécaniquement s’éloigner plus nettement de 50 % (à la hausse comme à la baisse) qu’un programme encore parcellaire, dont les dimensions non publiées demeurent ancrées à 50 % sur le fond et sont distinguées dans la Qualité formelle et crédibilité.
          </p>
          <p>
            <strong>3. Symétrie stricte et controverses académiques en Fond :</strong> sur l’Impact sur le fond, les effets positifs et négatifs sont traités à poids strictement symétrique (zéro décote juridique ou capacitaire, zéro pénalité de conflit au droit de l’UE — ces contraintes étant exclusivement mesurées dans la Qualité formelle et crédibilité). Toute mesure classée en <em>débat académique</em> reste bornée à ±0,5 et expose explicitement les deux thèses sourcées.
          </p>
        </div>
      </section>

      <section className="mt-7 border-t border-line pt-6">
        <h2 className="text-lg font-bold text-ink">
          Calibration sur {SECTORAL_PRECEDENTS.length} précédents historiques sectoriels
        </h2>
        <p className="mt-1 text-xs text-ink-soft sm:text-sm">
          Les annotations d’impact sur le fond dans les {CATEGORIES_COUNT} domaines s’appuient sur {SECTORAL_PRECEDENTS.length} précédents historiques et études causales documentés.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SECTORAL_PRECEDENTS.map((p) => (
            <article
              key={p.id}
              className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-ink">
                  {p.title}
                </h3>
                <span className="shrink-0 text-[10px] font-semibold text-brand">
                  {PROGRAM_CATEGORIES_BY_ID[p.categoryId].shortLabel} · {p.period}
                </span>
              </div>
              <p className="mt-1 text-ink-soft">
                <strong className="text-ink">Choc :</strong> {p.shock}
              </p>
              <p className="mt-1 text-ink-soft">
                <strong className="text-ink">Effet observé :</strong> {p.mechanism}
              </p>
              <p className="mt-1 font-medium text-brand">{p.lesson}</p>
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
          {HISTORICAL_PRECEDENTS.map((p) => (
            <article
              key={p.id}
              className="rounded-lg border border-line bg-surface-alt/60 p-3 text-xs"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-ink">
                  {p.title}
                </h3>
                <span className="nombre shrink-0 text-ink-soft">{p.period}</span>
              </div>
              <p className="mt-1 text-ink-soft">
                <strong className="text-ink">Choc :</strong> {p.shock}
              </p>
              <p className="mt-1 text-ink-soft">
                <strong className="text-ink">Effet reproduit :</strong> {p.mechanism}
              </p>
              <p className="mt-1 font-medium text-brand">{p.lesson}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-7 border-t border-line pt-6">
        <h2 className="text-lg font-bold text-ink">
          Registre complet des sources ({NB_SOURCES} références)
        </h2>
        <p className="mt-1 text-xs text-ink-soft sm:text-sm">
          L’ensemble des {NB_SOURCES} sources vérifiées (programmes des {nbCandidats} candidats, rapports institutionnels et études académiques) est regroupé sur une page dédiée pour faciliter la consultation.
        </p>
        <ul className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          {ORDRE_CATEGORIES.map((cat) => {
            const list = byCategory.get(cat) ?? []
            if (list.length === 0) return null
            return (
              <li
                key={cat}
                className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-alt/60 px-3 py-2"
              >
                <InternalLink
                  href={`${sourcesUrl()}#cat-${cat}`}
                  onNavigate={onNavigate}
                  className="font-semibold text-ink hover:text-brand hover:underline"
                >
                  {SOURCE_CATEGORY_LABELS[cat]}
                </InternalLink>
                <span className="nombre shrink-0 font-bold text-brand">{list.length}</span>
              </li>
            )
          })}
        </ul>
        <div className="mt-4">
          <InternalLink
            href={sourcesUrl()}
            onNavigate={onNavigate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-on-brand transition-opacity hover:opacity-90"
          >
            <span>Consulter le registre complet des {NB_SOURCES} sources</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </InternalLink>
        </div>
      </section>
    </article>
  )
}
