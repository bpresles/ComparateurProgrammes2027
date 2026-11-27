# Comparateur de programmes — Présidentielle 2027 (2026–2035)

Application web pédagogique et indépendante permettant de comparer l’impact macroéconomique et budgétaire de **6 programmes économiques de l’élection présidentielle de 2027** sur 10 ans (`2026–2035`), face à une trajectoire tendancielle « Sans réforme ».

## Fonctionnalités principales

- **Six indicateurs obligatoires (2026–2035)** : croissance du PIB réel (`%/an`), taux de chômage BIT (`%`), recettes publiques (`% PIB`), dépenses publiques (`% PIB`), déficit public (`% PIB`, convention positive avec repère européen à `3 %` et identité exacte `Déficit = Dépenses − Recettes`) et dette publique (`% PIB`).
- **Six candidats (ordre alphabétique strict)** : Raphaël Glucksmann, Marine Le Pen, David Lisnard, Jean-Luc Mélenchon, Édouard Philippe, Bruno Retailleau — plus la trajectoire de référence « Sans réforme ».
- **Bascule en 1 clic entre deux scénarios** :
  - **Scénario médian** *(par défaut)* : règles réalistes symétriques pour tous les candidats (hausses de dépenses et baisses d’impôts comptées à 100 % ; économies administratives, hausses d’impôts sur assiettes mobiles et leviers européens/BCE/constitutionnels pondérés selon les taux empiriques, avec leviers monétaires partiels et CADES alignés sur le simulateur de référence).
  - **Programme à 100 %** : exécution intégrale des mesures et leviers annoncés.
- **Socle commun fin novembre 2026 (Insee 27/11/2026 / Commission européenne / PLF 2027)** : PIB 2025 `2 991,1 Md€`, récession technique fin 2026 (acquis `+0,1 %`, `0,45 %` en 2027, `0,75 %` en 2028 puis reprise graduelle vers `~1,05–1,15 %`), inflation `1,5 %/an`, recettes `52,2 %`, dépenses `57,6 %`, déficit `5,4 %`, dette fin 2026 `119,8 %` (`139,7 %` en 2035 sans réforme), chômage `8,2 %` (montant vers `8,4–8,5 %` en 2027–2028), multiplicateurs dépendants du cycle (`Blanchard & Leigh`, `Ramey`), rendement durable du capital productif `2 %/an` net, hystérèse en récession profonde (`DeLong & Summers`, `FMI 2023`) et paradoxe du labeur (`Eggertsson et al. 2014`).
- **Interface épurée et accessible** : zéro jargon macroéconomique et zéro curseur sur l’écran principal ; survol synchronisé sur les 6 graphiques SVG, tableau comparatif (`2027`, `2030`, `2032`, `2035`), page dédiée **Classement** (critères `Global`, `Croissance`, `Chômage`, `Déficit public`, `Dette publique` sur `2027–2035` ou par année clé), page **Programmes** (comparatif côte à côte de 1 à 6 candidats sur 10 catégories × 15 axes sourcés avec notation objective sur 100 en 4 piliers), export CSV, fiches synthétiques par candidat, mode clair/sombre et panneau secondaire « Méthode et sources ».

## Commandes

```bash
bun install          # Installer les dépendances
bun run dev          # Lancer le serveur de développement Vite
bun run typecheck    # Vérification TypeScript stricte
bun run lint         # Vérification ESLint
bun test             # Suite de tests (invariants, comparateur, 11 précédents H1–H11, veille, format)
bun run build        # Compilation production (dist/)
bun run preview      # Prévisualisation du build de production
bun run veille       # Vérifier si les sites / PDFs des 6 candidats ont évolué
bun run veille:update # Mettre à jour veille/snapshots.json après intégration des nouveautés
```

## Veille automatique des programmes

Le workflow GitHub Actions `.github/workflows/veille-programmes.yml` s’exécute automatiquement deux fois par semaine (lundi et jeudi à 07h00 UTC, et à la demande via *Run workflow*) :

- `veille/sources.json` recense les sitemaps, pages programmes et PDFs officiels des 6 candidats.
- `scripts/veille-programmes.ts` compare chaque source à l’empreinte versionnée dans `veille/snapshots.json` (en filtrant le bruit dynamique HTML).
- Dès qu’un vrai changement est détecté (nouvelle page, PDF modifié, texte mis à jour ou source devenue inaccessible), le workflow ouvre (ou met à jour sans doublon) une **GitHub Issue** labellisée `veille-programmes` contenant les diffs détaillés et la checklist d’intégration.
- Une fois les mesures vérifiées et intégrées dans `src/data/`, exécutez `bun run veille:update` pour rafraîchir `veille/snapshots.json`.

## Architecture

- `src/data/` : données sourcées et paramètres du modèle (zéro logique).
  - `sources.ts` : registre bibliographique complet (programmes, institutions, littérature empirique).
  - `baseline.ts` : socle France 2026 et trajectoire tendancielle 2026–2035.
  - `parametresModele.ts` : multiplicateurs dynamiques, taux d’exécution et coefficients calibrés.
  - `candidats/` : paramétrage chiffré et sourcé des 6 programmes.
  - `programmesThematiques/` : 10 catégories × 15 axes × 6 candidats (`900` mesures sourcées et critères institutionnels).
  - `precedentsHistoriques.ts` : documentation des 11 cas de validation historique et théorique (H1–H11).
- `src/model/` : moteur macroéconomique pur (zéro DOM, zéro React).
  - `moteur.ts` : résolution dynamique offre, demande, marché du travail, finances publiques, taux souverains et dette.
  - `comparateur.ts` : calcul groupé des 6 candidats et de la trajectoire de référence.
  - `evaluationProgrammes.ts` : évaluation objective sur 100 (somme des 4 piliers sans plafonnement artificiel) par catégorie et scénario.
  - `validation.ts` : rejeu des 11 précédents H1–H11 dans le moteur exact.
  - `*.test.ts` : invariants comptables (`< 1e-9`), cohérence des scénarios et tests H1–H11.
- `src/state/`, `src/lib/`, `src/components/` : état synchronisé avec l’URL, formatage français, graphiques SVG sur mesure sans dépendance tierce et interface accessible.

## Indépendance et sources

Outil pédagogique indépendant, sans affiliation à aucun parti ni candidat. Aucune ressource externe ni traceur n’est chargé (polices auto-hébergées, calculs 100 % locaux dans le navigateur).
