# Modélisation distributionnelle 2026–2035

## 1. Statut et indicateurs

Ce module est un **module statistique simplifié de quantiles**, intégré au comparateur macroéconomique. Il produit des estimations conditionnelles pour les sept programmes et la trajectoire « Sans réforme ». Il ne s’agit ni de prévisions officielles, ni d’une microsimulation EUROMOD, ni d’un modèle d’équilibre général avec ménages hétérogènes. Pour Natacha Polony, les estimations portent sur un périmètre partiel et non bouclé, en attendant le programme intégralement chiffré annoncé pour janvier 2027.

Trois indicateurs sont affichés chaque année :

1. **Gini du niveau de vie** (`giniNiveauVie`), entre 0 et 1. Le niveau de vie est le revenu disponible du ménage divisé par ses unités de consommation (UC), selon l’échelle OCDE modifiée.
2. **Pauvreté monétaire relative** (`tauxPauvrete`), en pourcentage de personnes. Il s’agit de FGT0 au seuil de **60 % du niveau de vie médian contemporain**, donc un seuil mobile et non un seuil absolu figé.
3. **Pouvoir d’achat médian** (`pouvoirAchatMedian`), indice base 100 en 2026 du niveau de vie médian réel par UC déflaté par l’IPC. Ce n’est pas le RDB moyen par UC des comptes nationaux. Le champ technique `niveauVieMedianReel` conserve le montant en euros constants 2026.

Les prix à la consommation (`inflationConso`, `indicePrixConso`) sont distincts du déflateur du PIB utilisé par le moteur macroéconomique.

## 2. Données primaires et calibration

### 2.1 Observations INSEE

| Donnée | Valeur utilisée | Source primaire |
|---|---:|---|
| Médian du niveau de vie 2024 | 26 740 € | [Insee Première n° 2117](https://www.insee.fr/fr/statistiques/9019316) |
| Gini 2024 | 0,302 | même source et [indicateurs d’inégalités](https://www.insee.fr/fr/statistiques/2491918) |
| Pauvreté relative 2024 | 15,4 % | [Insee Première n° 2117](https://www.insee.fr/fr/statistiques/9019316) |
| Seuils D1–D9 et C95 | 13 970 ; 17 700 ; 20 980 ; 23 880 ; 26 740 ; 29 880 ; 33 680 ; 38 780 ; 48 580 ; C95 61 220 € | [Distribution des niveaux de vie](https://www.insee.fr/fr/statistiques/2416808) |
| Moyennes D1–D10 | 9 960 ; 15 890 ; 19 400 ; 22 430 ; 25 310 ; 28 290 ; 31 670 ; 36 040 ; 43 010 ; 76 970 € | [Niveau de vie moyen par décile](https://www.insee.fr/fr/statistiques/2417897) |
| Parts de masse | S20 8,4 % ; S40 21,9 % ; S50 30,1 % ; S80 61,2 % ; S90 75,1 % | [Indicateurs d’inégalités](https://www.insee.fr/fr/statistiques/2491918) |
| Composition par décile | salaires, pensions, prestations, patrimoine et prélèvements 2021 | [Décomposition du niveau de vie](https://www.insee.fr/fr/statistiques/7941377) |
| RDB et UC | définition du RDB par UC et tendance du nombre d’UC | [Revenu disponible brut et pouvoir d’achat](https://www.insee.fr/fr/statistiques/8612564?sommaire=8612596) |

Le champ ERFS est la France métropolitaine, les personnes vivant en logement ordinaire, dans un ménage dont le revenu déclaré est positif ou nul et dont la personne de référence n’est pas étudiante. Les ruptures de série ERFS, notamment en 2020, interdisent une interprétation naïve de toutes les variations historiques.

### 2.2 Nombre d’UC utilisé pour convertir les Md€

Les revenus de la distribution sont exprimés en **euros par UC**, et non en euros par personne. Le dénominateur ne doit donc pas être la population de 63,8 M de personnes.

Le tableau INSEE ERFS 2021 [T05 — ménages selon leur taille](https://www.insee.fr/fr/statistiques/fichier/7766287/irsocerfs2021_t05.xlsx) donne, pour chaque taille de ménage, le nombre de ménages, le revenu disponible moyen du ménage et le niveau de vie moyen des individus. Pour chaque ligne :

\[
UC_{\text{taille}}=\frac{\text{revenu disponible moyen du ménage}}{\text{niveau de vie moyen des individus}}.
\]

La somme pondérée par les nombres de ménages donne **44,1148 M d’UC** en 2021. Ce total est une déduction documentée du tableau, pas un total UC publié directement par l’Insee. Il est prolongé au taux central de croissance des UC de 0,6 %/an. Les classes restent des parts égales de personnes ; faute de ratio UC/personne publié par centile, le module suppose ce ratio constant entre classes pour l’incidence des flux. Cette approximation est une limite explicite, pas une observation.

### 2.3 Courbe de quantiles

La distribution initiale comprend 1 000 classes de 0,1 % de population. Pour les déciles 1 à 9, la fonction quantile bornée est :

\[
Q(p)=a+(b-a)u^{1/\gamma},\qquad
r=\frac{\text{moyenne}-a}{b-a},\qquad
\gamma=\frac{r}{1-r}.
\]

Le dernier décile utilise une lognormale décalée calibrée sur D9, C95 et la moyenne D10. Les moyennes de classes sont calculées analytiquement. Les bornes analytiques sont conservées pour les tests de calibration, mais **ne sont plus triées indépendamment des revenus pendant les simulations**.

Pour les indicateurs simulés, les classes sont reclassées après les chocs et une seule fonction \(Q(p)\) est interpolée linéairement entre leurs moyennes. Si \(\mu=\int_0^1Q(p)\,dp\) :

\[
Gini=\frac{2\int_0^1pQ(p)\,dp}{\mu}-1,
\qquad
Pauvreté=100\int_0^1\mathbf{1}\{Q(p)<0,6Q(0,5)\}\,dp,
\qquad
PA_t=100\frac{Q_t(0,5)}{Q_{2026}(0,5)}.
\]

Cette unification évite qu’un Gini et une médiane décrivent deux distributions différentes après un transfert ciblé. Les tests vérifient aussi l’invariance à une multiplication de tous les revenus par une constante : Gini et pauvreté relative ne changent pas.

### 2.4 Nowcast 2026

En attendant ERFS 2026, la distribution réelle 2024 est reconduite et convertie en euros 2026 avec l’IPC 2025 (+0,9 %) et 2026 (+2,6 %) :

\[
1,009\times1,026=1,035234.
\]

Le médian nowcast est d’environ **27 682 €**. Il sera rebasé lors de la publication d’ERFS 2026. Ce point de départ n’est pas présenté comme une observation 2026.

## 3. Canaux annuels contre la baseline

Les mesures sont des **niveaux annuels contrefactuels** en Md€ constants 2026. Elles ne sont pas cumulées une seconde fois d’une année sur l’autre. Cela vaut pour les prix : le choc d’une taxe à la consommation est un niveau, et seule sa variation par rapport à l’année précédente s’ajoute à l’inflation et à l’indice énergie (correction du 23/12/2026 : il était auparavant recompté chaque année).

### 3.1 Facteur commun

\[
F_t=
\frac{Y^{réel}_{base,t}/Y^{réel}_{base,2026}}{(1+g_{UC})^{t-2026}}
\times
\left(\frac{Y^{*}_{candidat,t}}{Y^{*}_{base,t}}\right)^\alpha
\times
\left(\frac{IPC_{base,t}}{IPC_{candidat,t}}\right)^{1-\beta}.
\]

Paramètres centraux : \(g_{UC}=0,6\%\), \(\alpha=1\), \(\beta=0\). Le taux d’UC prolonge la tendance INSEE 2010–2024 ; ce n’est pas une projection officielle. \(\beta=0\) signifie que les revenus nominaux suivent la baseline et que l’écart d’IPC de politique est intégralement répercuté sur le revenu réel.

Le revenu commun suit le PIB réel de la baseline par UC et le PIB **potentiel** relatif du candidat. Une relance purement demande n’augmente donc les revenus ménages que par le canal chômage, sauf effet potentiel documenté séparément.

### 3.2 Énergie

Les sensibilités sont interpolées continûment entre déciles, avec un ratio bas/haut central de 2,5. Le facteur différentiel de la classe \(i\) est normalisé :

\[
E_i(c)=
\frac{c^{-(s(q_i)-1)}}
{\sum_j w_j c^{-(s(q_j)-1)}},
\]

où \(w_j\) sont les poids de revenu initiaux des classes, utilisés comme proxy des poids de consommation. Ainsi, le canal commun d’IPC porte le choc moyen et \(E_i\) ne fait que le répartir : une baisse ou une hausse du prix de l’énergie ne crée pas de variation artificielle du revenu moyen pondéré. Le ratio 2,5 est une hypothèse centrale motivée par le choc INSEE 2022, pas une élasticité causale estimée.

### 3.3 Chômage

La variation de chômage candidat/baseline est convertie en perte ou gain de masse salariale, alloué selon les montants d’allocations chômage par quantile et amorti à 47 % (moyenne UE de Dolls–Fuest–Peichl). Le choc est déflaté par le même ratio de prix que les autres revenus et pondéré par les facteurs énergie, puis normalisé pour conserver sa masse nette avant le plancher à zéro.

La source des 47 % est **Dolls, Fuest & Peichl, “Automatic Stabilizers and Economic Crisis: US vs. Europe”, Journal of Public Economics 96(3–4), 279–294 (2012), DOI `10.1016/j.jpubeco.2011.11.001`**. Il s’agit d’une moyenne EUROMOD pour l’UE, pas d’une élasticité française estimée.

### 3.4 SMIC

\[
 y_i \leftarrow y_i\exp(\varepsilon(q_i)\Delta\ln SMIC).
\]

La courbe privilégiée est celle des **élasticités de revenu familial par quantile** de Dube (2019), avec interpolation linéaire et effet nul au-delà du 40e centile. L’élasticité de pauvreté américaine de Dube repose sur un seuil absolu et n’est pas transposée au seuil relatif français. Cengiz et al. (2019) est utilisé comme précédent distinct sur l’emploi des bas salaires, pas comme source de cette courbe de revenu.

Dube estime un effet de **forme réduite** sur le revenu familial, qui inclut les réponses d’emploi. Le moteur macro applique par ailleurs une faible hausse du NAIRU au SMIC (+0,08 point pour +10 %). Faute de ventilation causale permettant de les soustraire proprement, ces deux canaux peuvent se chevaucher et surestimer légèrement la réponse d’emploi ; les effets distributeurs du SMIC sont donc particulièrement indicatifs.

### 3.5 Mesures directes et ciblage

Pour un flux signé \(A\) et une incidence \(c_i\) issue des composantes INSEE :

\[
\Delta y_i=A\frac{c_i}{UC_t\,\overline{c}}.
\]

Les poids sont interpolés continûment entre déciles et normalisés sur le ciblage. Les classes sont ensuite reclassées. Un ciblage sans poids retourne un flux nul plutôt qu’une erreur de calcul. Un garde-fou refuse qu’une même mesure soit comptée simultanément en revenu ménage et en choc de prix sans ventilation explicite.

Règles principales :

- transfers ménages : minima sociaux, logement, prestations familiales et prime d’activité ; exceptions chômage et familles selon les libellés ;
- pensions : pensions, avec ciblage des hautes pensions lorsque le libellé le justifie ;
- impôts sur le travail : salaires pour les baisses ciblées bas/moyens salaires et heures supplémentaires ; prélèvement global pour les autres mesures, limite documentée ;
- capital : IR/patrimoine ou revenus du patrimoine, avec top 10 % ou top 1 % selon successions, IFF/ISF, CEPIC, dividendes et rachats financiers ;
- économies immigration : prestations sociales, part monétaire centrale de 50 % faute de ventilation espèces/nature, avec sensibilité possible de 0 à 100 % ;
- taxes à la consommation : répercussion sur les prix selon le produit puis le **sens** du montant (jamais l’étiquette de la mesure), **hypothèses** du comparateur : énergie 90 % à la hausse comme à la baisse ; autres taxes 80 % à la hausse et 40 % à la baisse (80 % ÷ 2). Fourchette à la baisse hors énergie : 13,6 % à 100 %. La part non répercutée est gardée par les entreprises : elle n’entre dans aucun revenu (et la part d’une hausse non répercutée ne pèse sur personne), faute de ventilation sourcée. Les mesures sur le kérosène et les niches fossiles sont traitées comme énergie pour le taux, sans incidence différenciée par décile ;
- investissement, aides aux entreprises, impôts de production, services publics de fonctionnement et cotisations patronales : **pas de transfert monétaire direct inventé**. Leurs canaux macro restent actifs, mais leur incidence ménage directe n’est pas modélisée faute de ventilation sourcée.

### Barèmes détaillés affichés

La fiche d’un candidat qui a publié un barème détaillé (aujourd’hui Mélenchon : impôt sur le revenu à 14 tranches de l’amendement n° 141 au PLF 2027 du 10/12/2026, et CSG à 14 tranches du simulateur « Nouveau Front Populaire » de 2024, faute de CSG chiffrée plus récente) l’affiche à titre d’information (`src/data/baremes.ts`). Ce barème n’entre ni dans les montants retenus, ni dans le ciblage distributif, ni dans les notes. Le même affichage s’applique à tout candidat qui publierait le sien.

## 4. Intégration au Classement et à l’Impact sur le fond

Le Classement macro compte désormais **sept critères à parts égales** : croissance, chômage, déficit, dette, Gini, pauvreté relative et pouvoir d’achat. Les sens sont :

- plus haut = meilleur : croissance, pouvoir d’achat, score global ;
- plus bas = meilleur : chômage, déficit, dette, Gini, pauvreté.

Sur l’horizon 2027–2035, la croissance est annualisée, le chômage, le déficit, le Gini et la pauvreté sont des moyennes annuelles, la dette et le pouvoir d’achat sont lus en 2035. Sur un horizon année, les niveaux sont lus à cette année et la croissance est annualisée depuis 2026.

Les échelles absolues de notation sont affichées dans le code et dans le détail : croissance −1 à +2,5 %/an ; chômage 11,5 à 4,5 % ; déficit 8 à 0 % du PIB ; dette 160 à 60 % du PIB ; Gini 0,45 à 0,20 ; pauvreté 25 à 5 % ; pouvoir d’achat indice 90 à 110. Les trois dernières sont des **conventions de notation**, pas des seuils optimaux estimés.

**Échelles non bornées (changement du 23/12/2026).** Les repères donnent la pente, ils ne bornent rien : la note est l’interpolation linéaire entre les deux, et peut être négative ou dépasser 100. Il en va de même du PIB potentiel et de l’évolution du chômage dans l’Impact sur le fond. Motif : avec des notes bornées, tout déficit au-delà de 8 % (ou toute dette au-delà de 160 % du PIB) était gratuit, alors que les autres critères continuaient de monter. Seul l’affichage des barres est borné.

Limites : un transfert ciblé sur les ménages modestes, financé par la dette, peut encore relever la note, car la pauvreté, le Gini et le pouvoir d’achat réagissent au même euro contre deux critères de finances publiques ; la version financée par l’impôt sur le revenu ou la CSG reste mieux notée, et les poids égaux sont conservés. Un investissement qui réduit la dette est aussi récompensé. À l’horizon 2030, le coût de la dette est encore peu visible.

Dans la section **Économie → Impact sur le fond → D1** (35 points), la structure historique est conservée :

\[
45\%\times score_{croissance}
+30\%\times score_{PIB\ potentiel}
+25\%\times score_{6\ autres\ critères}.
\]

Les 25 % se répartissent à parts égales entre croissance, chômage, déficit, dette, Gini et pauvreté relative. Chacun possède une ligne propre, avec sa valeur, son score et son poids, et la somme des lignes est exactement égale à la note D1.

Depuis le 23/12/2026, le **pouvoir d’achat médian** est noté dans la dimension **D3 « Pouvoir d’achat & résilience prix/logement »** (20 points) et non plus dans D1 : 10 points viennent de son sous-score (échelle 90 → 110, la même que le classement) et 10 points des mesures documentées (socle 50 %, saturation, pénalité d’inaction, coefficients de réalisation). Le changement supprime un double compte et aligne la note sur son intitulé ; il s’applique à l’identique aux sept candidats. Les graphiques, tableaux, indicateurs et le classement macro à sept critères sont inchangés.

## 5. Preuves, précédents et limites de interprétation

- **Consolidations** : Ball, Furceri, Leigh & Loungani (IMF WP 13/151, 2013) associent une consolidation moyenne d’environ 1 % du PIB à +0,1 **point** de Gini à 1 an et +0,9 point à 8 ans. Ce n’est pas une méta-analyse et ce n’est pas un coefficient appliqué mécaniquement aux programmes. Agnello–Sousa (Banque de France WP 382, 2012) trouve également une hausse des inégalités lors des consolidations, surtout par les dépenses.
- **Inflation et inégalités** : Chletsos–Sintos, *Economic Systems* 47(4), 101146 (2023), DOI `10.1016/j.ecosys.2023.101146`, est une méta-analyse de 1 767 estimations dans 124 études. Elle éclaire la direction et l’hétérogénéité des effets, sans valider un coefficient français unique. Erosa–Ventura (2002) fournit un mécanisme théorique de taxe inflationniste régressive.
- **Énergie France 2022** : [Insee, France portrait social 2023](https://www.insee.fr/fr/statistiques/7666911) mesure un choc de dépenses liées à l’inflation plus de deux fois plus grand pour les 10 % modestes que pour les 10 % aisés, avec une absorption partielle par le système socio-fiscal.
- **Covid 2020** : [Insee Analyses n° 77](https://www.insee.fr/fr/statistiques/6542073) documente le rôle des soutiens et les difficultés de mesure pendant la crise. Il ne fournit pas une élasticité universelle.
- **SMIC** : Dube, *AEJ: Applied Economics* 11(4), 268–304 (2019), DOI `10.1257/app.20170085` ; Cengiz, Dube, Lindner & Zipperer, *QJE* 134(3), 1405–1454 (2019), DOI `10.1093/qje/qjz014` (138 hausses, étude événementielle et non méta-analyse).
- **Répercussion des taxes à la consommation** (niveaux de vérification au 23/12/2026) :
  - Benzarti–Carloni, *AEJ: Economic Policy* 11(1), 38–63 (2019), DOI `10.1257/pol.20170504` : 13,6 % pour les consommateurs à long terme dans la restauration ; borne basse de la fourchette (non revérifié).
  - [Benzarti, Carloni, Harju & Kosonen, JPE 128(12), 2020](https://econpapers.repec.org/RePEc:ucp:jpolec:doi:10.1086/710558) : prix deux fois plus sensibles aux hausses qu’aux baisses de TVA (résumé de l’article lu).
  - [Insee Analyses n° 43, 2019](https://www.insee.fr/fr/statistiques/3713290) : 80 % retenus pour une hausse, sensibilité 50–80 % (lu).
  - [Benedek et al., FMI WP 15/214](https://www.imf.org/en/publications/wp/issues/2016/12/31/estimating-vat-pass-through-43322/index.md) : presque 0 pour les reclassements de taux, argument contraire (résumé).
  - Carburants, remises de 2022 : [Drolsbach et al.](https://archiv.ub.uni-marburg.de/ubfind/Record/urn:nbn:de:hebis:04-es2024-0746), complète ou davantage (résumé) ; [Leuphana](https://pubdata.leuphana.de/bitstreams/10618bbb-2749-4c10-a04b-60055d3efde0/download), 87–91 % (résumé, lien avec ce fichier à confirmer).
  - Non trouvé : estimation française d’une hausse de TICPE, estimation pour l’accise sur l’électricité.
- **Méthodes** : Lerman–Yitzhaki (1985) pour la décomposition du Gini par source, Foster–Greer–Thorbecke (1984) pour FGT, et la [documentation EUROMOD](https://euromod-web.jrc.ec.europa.eu/resources/model-documentation) comme référence de microsimulation à ne pas confondre avec ce module.

Limites principales : pas de barèmes individuels ni de comportements de travail ; pas de composition fine des ménages ou des migrants ; ratio UC/personne constant entre classes ; mélange des parts de composition 2021 et des moyennes 2024 ; parts INSEE arrondies dont la somme varie de 99,8 à 100,8 % ; revenu commun fondé sur le potentiel plutôt que sur toute la demande ; incidence directe non modélisée pour plusieurs dépenses publiques et cotisations patronales ; plancher des revenus à zéro en cas de choc extrême, qui peut tronquer un flux ; pauvreté relative mobile qui peut baisser alors que la pauvreté absolue augmente. Les résultats doivent donc être lus comme des **ordres de grandeur conditionnels**, pas comme des mesures réalisées.

## 6. Vérifications automatiques

`src/model/distribution.test.ts` couvre :

- calibration Gini/pauvreté/médian, déciles, C95 et parts de masse ;
- allers-retours de la fonction normale et dénominateur UC ;
- invariance d’échelle et seuil mobile ;
- reclassement après transferts ciblés, énergie, chômage et SMIC ;
- conservation d’un flux de 10 Md€ en unités UC et absence de cumul entre appels ;
- signes des transferts, du chômage et du SMIC ;
- conservation du revenu moyen pondéré lors d’un choc énergie ;
- refus d’un double compte revenu/prix ;
- programme vide strictement équivalent à la baseline sur les quatre champs ;
- valeurs finies dans les trois scénarios et directions redistribution/consolidation.

Commandes de référence : `bun run typecheck`, `bun run lint`, `bun test`, `bun run build`.

---

## Addendum méthodologique (01/01/2027)

1. **Mise à l’échelle nominale symétrique des mesures discrétionnaires (`publicFinancesBlock.ts`)** : les recettes nouvelles directes, les dépenses primaires et les coûts évités en euros constants 2026 utilisent désormais le même facteur nominal tendanciel `trendNominalFactor = (baselinePoint.realGdp / baseline2026.nominalGdpBn) * deflateur`, garantissant qu’un paquet équilibré `+X / +X` en euros constants reste strictement neutre sur le solde primaire avant rétroactions induites.
2. **Pondération du classement macroéconomique global (`ranking.ts`)** : quatre profils sont sélectionnables dans l’interface, avec **`equilibre-3-piliers`** par défaut (`1/3` activité-emploi, `1/3` finances publiques, `1/3` niveau de vie-inégalités), aux côtés de `parts-egales` (`1/7` chacun), `finances-publiques` (`30 %` déficit, `30 %` dette) et `emploi-niveau-vie` (`25 %` chômage, `20 %` pauvreté, `20 %` pouvoir d’achat, `15 %` Gini).
3. **Module pur d’analyse de sensibilité (`sensitivity.ts`)** : évalue systématiquement 3 trajectoires tendancielles (`optimiste`, `centrale`, `degradee`) et 7 variantes paramétriques (`multiplicateurs-bas`, `multiplicateurs-hauts`, `migration-prudente`, `prets-hors-apu-bas`, `prets-hors-apu-haut`, `distribution-alpha-bas` avec `potentialPassThrough = 0,50`, et `taxes-conso-baisse-faible` avec `taxCutPassthrough = 0,15`), et regroupe les programmes dont l’écart tombe dans la marge d’incertitude.
