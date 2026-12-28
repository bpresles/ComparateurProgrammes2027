# Comparateur de programmes — Présidentielle 2027 (2026–2035)

Application web pédagogique et indépendante permettant de comparer l’impact macroéconomique, budgétaire et distributionnel de **7 programmes économiques de l’élection présidentielle de 2027** sur 10 ans (`2026–2035`), face à une trajectoire tendancielle « Sans réforme ».

## Fonctionnalités principales

- **Neuf indicateurs (2026–2035)** : croissance du PIB réel (`%/an`), taux de chômage BIT (`%`), recettes publiques (`% PIB`), dépenses publiques (`% PIB`), déficit public (`% PIB`, convention positive avec repère européen à `3 %` et identité exacte `Déficit = Dépenses − Recettes`), dette publique (`% PIB`), indice de Gini du niveau de vie (`0–1`), pauvreté monétaire relative sous `60 %` du médian mobile (`%`) et pouvoir d’achat du niveau de vie médian réel par UC (`base 100 en 2026`). Les trois derniers sont produits par un module distributionnel simplifié documenté dans [`docs/modelisation-distribution.md`](docs/modelisation-distribution.md), et non par une microsimulation EUROMOD.
- **Sept candidats (ordre alphabétique strict)** : Raphaël Glucksmann, Marine Le Pen, David Lisnard, Jean-Luc Mélenchon, Édouard Philippe, Natacha Polony, Bruno Retailleau — plus la trajectoire de référence « Sans réforme ». Les programmes ont été vérifiés au 23/12/2026. La simulation de Natacha Polony est explicitement partielle : son programme intégralement chiffré est annoncé pour janvier 2027, comme le programme complet de Raphaël Glucksmann.
- **Bascule en 1 clic entre trois scénarios symétriques** (grille juridique à 4 paliers A/B/C/D) :
  - **Scénario médian** *(par défaut)* : à traités européens constants, réalisme économique et comptabilité consolidée (Maastricht) — Palier A pondéré empiriquement, Palier B à 15–20 %, Palier C à 35 %, Palier D strictement à 0 %, transferts internes APU neutres (0 Md€).
  - **Rupture / Révision des traités** : leviers européens et monétaires (Paliers B/C/D) débloqués dans leurs plafonds techniques réels (amortissement naturel du stock BCE), tout en maintenant le réalisme économique sur le Palier A et la comptabilité consolidée.
  - **Programme à 100 %** : exécution intégrale des mesures annoncées sur tous les paliers, en comptabilité consolidée (Maastricht).
- **Socle commun fin novembre 2026 (Insee 27/11/2026 / Commission européenne 17/11/2026 / PLF 2027)** : PIB 2025 `2 991,1 Md€`, récession technique fin 2026 (T3 révisé à `−0,2 %`, acquis `+0,1 %`, chômage BIT `8,2 %`, épargne `17,9 %` ; recettes `52,2 %`, dépenses `57,7 %`, déficit `5,5 %` et dette fin 2026 `119,2 %` du PIB). Sans réforme, reprise graduelle de `+0,6 %` en 2027 et `+1,4 %` en 2028 puis `1,0 %` en 2029 et `1,05 %` dès 2030 (soit `+1,03 %/an` en moyenne sur 2027–2035), déflateur ancré sur la cible officielle de la BCE (`2,0 %/an` dès 2029), déficit à `5,4 %` en 2027 et `5,7 %` en 2028, qui se creuse ensuite mécaniquement sous l’effet du refinancement progressif de la dette au taux OAT de marché (`6,5 %` en 2032, `6,9 %` en 2035 ; cohérent avec le *Debt Sustainability Monitor 2025* et le *Public Finance Lab 2026*), portant la dette tendancielle à `133,0 %` en 2032 et `141,2 %` en 2035. Stabilisateurs automatiques recalés sur ~`0,57` pt de solde par pt de PIB, multiplicateurs dépendants du cycle (`Blanchard & Leigh`, `Eyraud & Weber`, `Ramey`, `Mésange`, `Benzarti & Carloni`), canal symétrique de population active migratoire et d’appariement sectoriel (`CEPII Chojnicki-Ragot-Sokhna`, `OCDE`, `d’Albis et al.`, `Ortega & Peri`, `FMI Jaumotte et al.`, `East et al. 2023`, `Clemens et al. 2018`, `INSEE/COR`), rendement durable du capital productif `2 %/an` net (hors pure substitution, `Pisani-Ferry & Mahfouz 2023` / `DG Trésor 2025`), hystérèse en récession profonde (`DeLong & Summers`, `FMI 2023`) et paradoxe du labeur (`Eggertsson et al. 2014`).
- **Interface épurée et accessible** : zéro jargon macroéconomique et zéro curseur sur l’écran principal ; survol synchronisé sur les 9 graphiques SVG, tableau comparatif (`2027`, `2030`, `2032`, `2035`), page dédiée **Classement** (critères `Global` à 7 sous-scores, `Croissance`, `Chômage`, `Déficit public`, `Dette publique`, `Gini`, `Pauvreté relative`, `Pouvoir d’achat` sur `2027–2035` ou par année clé, avec intégration dans l’Impact sur le fond Économie), page **Programmes** (comparatif côte à côte de 1 à 7 candidats sur 18 catégories × 6 à 16 axes sourcés avec notation objective sur 100 en 4 piliers), export CSV, fiches synthétiques par candidat, mode clair/sombre et panneau secondaire « Méthode et sources ».

### Classement et Impact sur le fond

Le score **Global** du Classement macro combine à parts égales les 7 critères (croissance, chômage, déficit, dette, Gini, pauvreté relative et pouvoir d’achat). Des vues dédiées permettent de classer chaque indicateur séparément. Dans **Économie → Impact sur le fond → D1** (35 points), la structure 45 % croissance / 30 % PIB potentiel / 25 % autres critères est conservée ; ces 25 % se répartissent à parts égales entre six critères (sans le pouvoir d’achat), chacun avec sa ligne de contribution. La dimension **D3 « Pouvoir d’achat & résilience prix/logement »** (20 points) réserve 10 points au pouvoir d’achat médian simulé et 10 points aux mesures. Ce changement du 23/12/2026 supprime un double compte et aligne la note sur son intitulé ; il s’applique à l’identique aux sept candidats, sans modifier le comparateur macro ni le classement à 7 critères. Les échelles Gini (0,45 → 0,20), pauvreté (25 % → 5 %) et pouvoir d’achat (indice 90 → 110) sont des conventions de notation affichées, pas des optima estimés.

Les notes 0 et 100 de chaque critère sont des repères, pas des limites (changement du 23/12/2026) : au-delà, la note devient négative ou dépasse 100, pour que chaque point de déficit ou de dette coûte toujours autant. Un transfert ciblé sur les ménages modestes financé par la dette peut néanmoins relever la note (pauvreté simulée réduite) ; financé par l’impôt sur le revenu ou la CSG, il est mieux noté.

### Règles communes de codage

Seuls les montants à périmètre délimité sont simulés ; un solde global ou un effet indirect est écarté. Une position introuvable dans une source précise et datée (au besoin par sa date de consultation) est classée « Non précisée » pour tous. Le statu quo ne crée pas d’impact, une simple orientation est limitée à ±0,5 et tout impact sur le fond exige une source externe au programme. Une même mesure reçoit les mêmes effets chez tous les candidats, et un montant non publié par un candidat n’est jamais présenté comme le sien. Détail et limites documentaires : page « Méthode et sources ».

### Audit de crédibilité des chiffrages

Montants vérifiés le 23/12/2026, avec la même règle pour les sept candidats : dans la fourchette plausible, inchangé (signalé s’il est contesté) ; hors fourchette, estimation centrale (confiance haute ou moyenne) ou borne la plus proche (confiance basse). L’annonce reste affichée et sert au « Programme à 100 % » ; le montant crédible s’applique en Médian et en Révision des traités. Une part des fourchettes relève du jugement ; les recettes d’énergie de M. Le Pen sont contestées sans être corrigées. En scénario médian, les rangs 5 (B. Retailleau, 43,0 sur 100) et 6 (M. Le Pen, 42,0) ne sont séparés que d’un point. Tableau complet, sources et contre-expertise : [`docs/audit-chiffrages.md`](docs/audit-chiffrages.md).

### Avertissement distributionnel

Le point 2026 des indicateurs 7 à 9 est un **nowcast** : la distribution ERFS 2024 est reconduite et convertie en euros 2026 avec l’IPC 2025 (+0,9 %) et 2026 (+2,6 %), en attendant ERFS 2026. Les trajectoires sont des estimations conditionnelles à des hypothèses explicites (croissance des UC, transmission du PIB potentiel, ciblage des mesures, stabilisateurs automatiques et incidence du SMIC), pas des prévisions officielles. La pauvreté est relative à un seuil mobile : une inflation uniforme ne change ni le Gini ni ce taux, et une baisse de la pauvreté relative ne prouve pas une baisse de la pauvreté absolue.

## Commandes

```bash
bun install          # Installer les dépendances
bun run dev          # Lancer le serveur de développement Vite
bun run typecheck    # Vérification TypeScript stricte
bun run lint         # Vérification ESLint
bun test             # Suite de tests (invariants, comparateur, 11 précédents H1–H11, veille, format)
bun run build        # Compilation production (dist/)
bun run preview      # Prévisualisation du build de production
bun run registry:export <dossier-données> # Republier le registre des mesures (public/registre/)
bun run proposals:sync # Synchroniser le dictionnaire Pilier C (proposalDictionary.json)
bun run watch          # Vérifier si les sites / PDFs des 7 candidats ont évolué
bun run watch:update   # Mettre à jour veille/snapshots.json après intégration des nouveautés
bun run indexnow       # Soumettre les URLs canoniques à IndexNow (clé via INDEXNOW_KEY)
```

### Variables d’environnement

- `SITE_URL` / `VITE_SITE_URL` : URL canonique du site (défaut `DEFAULT_SITE_URL` dans `src/domain/publication/siteConstants.ts`, sans slash final).
- `INDEXNOW_KEY` : clé IndexNow (défaut : clé publiée dans `public/<clé>.txt`).
- `REGISTRE_DIR` : dossier source pour `bun run registry:export` (sinon 1er argument CLI).

## Veille automatique des programmes

Le workflow GitHub Actions `.github/workflows/watch-programs.yml` s’exécute automatiquement deux fois par semaine (lundi et jeudi à 07h00 UTC, et à la demande via *Run workflow*) :

- `veille/sources.json` recense les sitemaps, pages programmes et PDFs des 7 candidats (officiels, ou signalés « non officiel » dans leur libellé).
- Les sources d’un même site sont consultées l’une après l’autre, avec 60 secondes de pause (environ 20 minutes par passage) ; après une réponse 403 ou 429, les suivantes de ce site ne sont pas interrogées.
- `scripts/watch-programs.ts` compare chaque source à l’empreinte versionnée dans `veille/snapshots.json` (en filtrant le bruit dynamique HTML).
- Dès qu’un vrai changement est détecté (nouvelle page, PDF modifié, texte mis à jour ou source devenue inaccessible), le workflow ouvre (ou met à jour sans doublon) une **GitHub Issue** labellisée `veille-programmes` contenant les diffs détaillés et la checklist d’intégration.
- Une fois les mesures vérifiées et intégrées dans `src/adapters/secondary/static/data/`, exécutez `bun run watch:update` pour rafraîchir `veille/snapshots.json`.

## Registre des mesures

Depuis chaque fiche thématique, les mesures recensées sont consultables avec leur citation et leur source. Les données sont des fichiers JSON publiés dans `public/registre/` et chargés à la demande.

Pour les republier après complément du recensement : `bun run registry:export <dossier>` (ou variable `REGISTRE_DIR`). Le dossier contient `registre/<candidat>.json` et `axes/affectation-finale.json` ; chaque mesure doit y être affectée à un axe existant ou écartée avec motif (`hors:…`).

**Taux de couverture** : part des fiches décrivant une proposition (hors « Non précisé ») qui sont accompagnées d’au moins une mesure recensée. Le recensement n’est pas exhaustif et le nombre de mesures n’est pas comparable d’un candidat à l’autre.

## Architecture

Le projet suit une **architecture hexagonale (Ports & Adapters)** avec séparation stricte des couches, garantie automatiquement par `eslint.config.js` (`no-restricted-imports`) et `src/architecture.test.ts` :

- `src/domain/` : cœur métier pur (zéro dépendance externe, zéro DOM/Node/env, zéro I/O, zéro aléa). Seuls des caches déterministes de formateurs (`Intl.NumberFormat`) sont autorisés ; aucun état mutable partagé entre requêtes ou utilisateurs.
  - `shared/` : types transverses, contrats de données injectables, indexation et formatage pur.
  - `macroeconomics/` : moteur macroéconomique, distribution ERFS, barèmes, comparateur, validation H1–H11 et export CSV.
  - `programs/` : notation objective sur 100, évaluation fond/forme, classements et bulletins candidats.
  - `registry/` : logique du registre des mesures et préparation des exports.
  - `myCandidate/` : diagnostic fiscal foyer, impact ménage, services publics, Pilier C, orchestration 3 piliers et validation du brouillon.
  - `sharing/` : catalogue léger, codec de token `/p/<token>`, carte anonyme et page HTML Open Graph.
  - `navigation/` : slugs, routes canoniques, état URL et négociation Markdown RFC 9110.
  - `publication/` : constantes de site, métadonnées SEO/JSON-LD, exports IA (`llms*.txt`, Markdown, JSON) et pré-rendu.
  - `ingestion/` & `monitoring/` : reformulation hors ligne des propositions, IndexNow, politique par hôte et analyse de sitemaps/HTML/PDF.
- `src/application/` : cas d’usage et ports (`ports/` et `use-cases/`), dépendant uniquement de `src/domain/`. Les ports sont consommés sans façade : `ThemePort` et `MyCandidateDraftStoragePort` sont injectés directement dans les hooks/conteneurs.
- `src/adapters/primary/web/` : adaptateur primaire React (`App.tsx`, contexte de conteneurs, hooks contrôleurs fins, composants UI dont les fallbacks de chargement paresseux `LazyViewFallback`, formatage UI).
- `src/adapters/secondary/` : adaptateurs secondaires implémentant les ports (`static/` dont les référentiels et `static/data/`, `http/`, `browser/`, `server/`).
- `src/composition/` : racines d’assemblage par runtime. `container.ts` est une fabrique commune sans import navigateur/Node qui reçoit tous les adaptateurs variables en paramètres ; `browser.ts` (léger, catalogue + sources résumées, dépôt complet chargé à la demande par `lazyViews.ts`), `ssr.ts` (synchrone, dépôts complets), `testHelper.ts` la réutilisent. Sous-compositions paresseuses : `myCandidate.ts`, `methodology.ts` (réutilise le dépôt de sources du conteneur de base). Autres racines : `serverlessPodium.ts`, `serverlessOgPodium.ts`, `edge.ts`, `cli.ts`.
- Contrôleurs d’interface : les transitions d’état sont des réducteurs purs sans React (`src/domain/navigation/comparatorController.ts`, `src/domain/myCandidate/controller.ts`) testés par table ; les hooks React (`useComparatorController`, `useMyCandidateController`) ne font qu’adapter le DOM et les ports.
- `api/`, `middleware.ts`, `scripts/` : points d’entrée minces Vercel Serverless, Vercel Edge et CLI.

### Accessibilité

- Lien d’évitement « Aller au contenu principal », repères `header`/`main`/`footer` et titres hiérarchisés.
- Modales (`ModalDialog`) : focus initial, piège clavier (`Tab`/`Shift+Tab`), fermeture par `Échap`, restitution du focus au déclencheur.
- Groupes de radios (scénarios, priorités) et onglets (podium) : navigation aux flèches via `useRovingFocus`.
- Fallbacks de chargement paresseux : `role="status"` pour « Chargement… », `role="alert"` + bouton « Réessayer » en cas d’échec.
- Vérification automatisée Playwright + axe (violations `serious`/`critical` bloquantes) sur les parcours clés.

## Déploiement et sécurité

- **En-têtes HTTP** (`vercel.json`) : CSP en **enforcing** (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`) et HSTS `max-age=31536000; includeSubDomains` (`includeSubDomains` activé après vérification NXDOMAIN des sous-domaines de l’hôte ; `preload` non activé : l’hôte est un sous-domaine de `balivernologie.info` et `hstspreload.org` refuse les sous-domaines (`domain.is_subdomain`), seul le domaine enregistré `balivernologie.info` peut être soumis, hors périmètre de ce dépôt). Aucun `unsafe-inline` n’est nécessaire : les styles proviennent exclusivement des feuilles externes (`/assets/*`, `/podium.css`) et la mutation CSSOM en JavaScript reste autorisée par `style-src 'self'` ; `font-src data:` et `img-src data:` couvrent les petites polices inlinées par Vite et le SVG `data:` du `mask-image` CSS. Les scripts (thème dans `public/theme.js`, application) sont tous externes et servis par l’origine.
- **Limitation de débit** des fonctions Open Graph via le SDK Vercel Firewall (`@vercel/firewall`). Créer dans Vercel (**Firewall → Configure → + New Rule**, condition `@vercel/firewall`, action Rate Limit → `429`, puis **Publish**) deux règles d’au plus 60 requêtes par minute et par IP :
  - ID `og-podium-rate-limit` vérifiée par `/api/og-podium` (et `/og/podium/:token/card.png`) ;
  - ID `podium-page-rate-limit` vérifiée par `/api/podium` (et `/p/:token`, `/qui-veut-etre-mon-president/:token`).
  Hors Vercel (`VERCEL!=1`) ou si une règle est absente/indisponible, la vérification échoue ouverte (rendu servi normalement). Les réponses limitées sont `429` avec `Retry-After: 60` et `Cache-Control: no-store`.

## Indépendance et sources

Outil pédagogique indépendant, sans affiliation à aucun parti ni candidat. Aucune ressource externe ni traceur n’est chargé (polices auto-hébergées, calculs 100 % locaux dans le navigateur).
