# ADR 0001 — Frontières de couches, budgets de bundle et décisions P0/P1

- Statut : accepté
- Date : 2026-12-28

## Contexte

L’application combine un cœur de calcul pur (moteur macro, distribution, notation, Pilier C), une interface React pré-rendue (57 pages statiques) et des points d’entrée Vercel (Serverless/Edge). Pour rester maintenable et rapide au premier chargement, les frontières entre couches et les tailles de bundle doivent être explicites et vérifiées automatiquement.

## Décisions

### Vraies frontières

- `src/domain/` : pur (pas de DOM/Node/env/React, pas d’I/O ni d’aléa). Seuls des caches déterministes de formateurs (`Intl.NumberFormat`) sont admis.
- `src/application/` : use cases + ports, dépend uniquement de `domain`. Un port n’est pas enveloppé dans une façade 1:1 : `ThemePort` et `MyCandidateDraftStoragePort` sont injectés directement dans les hooks/conteneurs.
- `src/adapters/primary/` et `src/adapters/secondary/` : ne s’importent pas mutuellement, n’importent jamais `composition/`.
- `src/composition/` : racines d’assemblage par runtime. `container.ts` est une fabrique commune sans import navigateur/Node, recevant tous les adaptateurs variables en paramètres ; `browser.ts` (léger) et `ssr.ts` (complet) la réutilisent.
- Les transitions d’état des contrôleurs sont des réducteurs purs dans `domain` (`navigation/comparatorController.ts`, `myCandidate/controller.ts`) ; les hooks React ne font qu’adapter.
- `src/architecture.test.ts` (AST + graphe d’imports runtime) interdit : dépendances inverses, cycles de modules y compris intra-couche, globaux navigateur/Node/env dans domain/application, fuites entre bundles (client, serverless, edge), extensions `.js` manquantes côté Vercel, incohérences de slugs.

### Budgets de bundle

- JS initial de la page d’accueil : **≤ 250 Ko gzip**.
- Isolation des bundles vérifiée par test : le client principal n’embarque ni `proposalDictionary.json`, ni `domain/ingestion/`, ni `domain/monitoring/` ; serverless/edge n’embarquent ni `static/data/`, ni `aiExports`, ni `programs/`, `myCandidate/`, `ingestion/`, `monitoring/`.
- Le découpage par route et les sous-compositions paresseuses (`lazyViews.ts`, `myCandidate.ts`, `methodology.ts`) préservent cette budget ; le dictionnaire Pilier C n’est chargé qu’à l’ouverture de « Mon candidat ».

### Décisions P0/P1 marquantes

- Modales accessibles (`ModalDialog`, `useModalDialog`, `useRovingFocus`) et navigation clavier.
- Validation canonique du foyer (`validateHouseholdInput`) et brouillon persisté aux étapes 1–4.
- API Open Graph : jeton invalide → 302 vers l’image de repli ; en-têtes CSP/HSTS et CI.
- `SimulateComparison` partage moteur et distribution ; `simulateProgramFromBaseline` évite les recalculs.
- Découpage du bundle par route (bundle initial ≈ 191 Ko gzip) et fabrique paresseuse `DataTable`.

## Conséquences

- Toute nouvelle dépendance croisée entre couches ou ajout au bundle initial échoue les tests d’architecture ; la correction consiste à injecter un port ou reporter le chargement dans une sous-composition paresseuse.
- Le budget de 250 Ko gzip est vérifié à la construction ; un dépassement doit être traité par découpage plutôt que par relèvement du seuil.
