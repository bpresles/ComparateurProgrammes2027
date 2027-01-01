# Audit de crédibilité des chiffrages (23/12/2026)

Md€ constants 2026 par an, sauf mention contraire. La colonne « retenu » est en valeur absolue.

## Règle, identique pour les sept candidats

| situation | montant retenu |
|---|---|
| dans la fourchette plausible | inchangé ; signalé « contesté » si l’annonce s’écarte de plus de 25 % et de 1 Md€ du central et qu’une évaluation vérifiée la discute |
| hors fourchette, confiance haute ou moyenne | estimation centrale |
| hors fourchette, confiance basse | borne la plus proche |

- Le montant annoncé reste affiché et sert au « Programme à 100 % ». Le montant crédible s’applique en Médian et en Révision des traités, à la place du taux d’exécution générique ; le palier juridique continue de s’appliquer.
- Les erreurs et oublis du comparateur, y compris ses propres hypothèses hors fourchette et une erreur de comptabilité publique (vente de logements HLM), sont corrigés dans les trois scénarios.
- Un montant contredit n’est plus noté « chiffré et financé » en Qualité formelle.

## Cas particuliers

- **Recettes d’énergie (M. Le Pen)** : le premier audit fixe le maximum crédible à 11 Md€, la contre-expertise à 13. Le montant n’est pas corrigé (13,1 retenus) ; il est signalé comme contesté avec la fourchette 0,5 à 13.
- **Cotisations sur les dividendes (J.-L. Mélenchon)** : hypothèse du comparateur, ramenée à 5 (estimation centrale et non borne haute) dans les trois scénarios, la même base étant taxée par la fin du prélèvement forfaitaire (confiance basse). Le taux d’exécution habituel s’applique ensuite (3,9 retenus en Médian).
- **Impôt sur le revenu à 14 tranches (J.-L. Mélenchon)** : les 22 Md€ du comparateur ne correspondaient pas au barème. LFI annonçait 5,2 Md€ (amendement I-1648, version d’octobre 2025, mêmes taux). Deux lignes : baisses -6,6 (centiles 40 à 90) et hausses +11,8 (à partir du 91e), calées sur ce solde par calcul de l’auditeur. Solde de 5,2 en Programme à 100 %, environ 3,5 en Médian et Révision des traités (baisses comptées en entier, hausses à 86 %). La CSG progressive n’est pas chiffrée, faute de barème 2027.
- **Taxe sur les transferts d’argent (M. Le Pen)** : en Révision des traités, 1,65 retenus pour un haut de 1,2 (confiance moyenne). Cet écart n’a pas été arbitré et n’est ni corrigé ni signalé.
- **Retraites (B. Retailleau)** : 20,6 retenus pour un haut de 20, écart jugé non établi par l’audit.

## Catégories du modèle (M. Le Pen, montants inchangés)

- `rn-autoroutes` : d’impôt de production à revenu du capital repris par l’État (aucun effet sur les coûts des entreprises ni sur le revenu des ménages ; taux d’exécution 0,78 au lieu de 0,86).
- `rn-ue-tabac` : n’est plus codée en contrôle fiscal (taux 0,82 au lieu de 0,45 en Révision des traités), sans effet sur les prix en France.
- `rn-hlm` (0 Md€, sans effet), `rn-prix-electricite` (aide aux producteurs, faute de mécanisme publié) et `rn-recettes-diverses` (panier de prélèvements sans nature dominante) sont inchangées : aucune catégorie existante ne les décrit mieux.
- L’IS à cinq tranches annoncé le 25/11/2026 n’est pas chiffré et n’entre pas dans la simulation.

## Salaires des enseignants : oubli du comparateur (trois scénarios)

Base commune : 20 % × 61 Md€ (Cour des comptes, LFI 2024, charges incluses) = 12,2 Md€, montée sur cinq ans, `evaluation-externe`. Seul un financement démographique chiffré par le candidat est déduit.

- N. Polony : 12,2 Md€ (déjà compté).
- É. Philippe (`phil-enseignants`) : 12,2 Md€, aucun montant de financement publié.
- D. Lisnard (`lisn-enseignants`) : 10,2 Md€, soit 12,2 moins les 2 Md€ affectés.
- B. Retailleau : rien d’ajouté. 852 800 enseignants (DEPP) × 135 à 300 € nets × 12 = 1,4 à 3,1 Md€ nets, soit 2,6 à 5,8 Md€ charges comprises (rapport 12,2 / 6,4) ; le gage publié (plus de 3 Md€) est dans cet intervalle, la répartition des hausses n’étant pas publiée.
- R. Glucksmann (6 Md€ inclus dans les services), J.-L. Mélenchon (point d’indice compté) et M. Le Pen (aucun taux) : inchangés.

## Contre-expertise des montants ajoutés (23/12/2026)

Les montants sont des calculs : aucune évaluation officielle du coût de l’AAH au seuil de pauvreté ou au SMIC n’a été trouvée. Seuil de référence : 60 % du niveau de vie médian (Insee), 1 337 € par mois en 2024.

- **AAH (M. Le Pen)** : la composante AAH (0,95 Md€ annoncés) est isolée ; le reste des prestations passe de 14,85 à 13,9 Md€. Montant crédible de 5,2 (3,1 / 5,2 / 6,5, confiance moyenne) en Médian et Révision des traités : 1,48 M × (1 337 − 1 041,59) € × 12. Le « Programme à 100 % » garde 0,95. Avec un seuil à 50 %, l’écart ne serait plus significatif.
- **AAH au SMIC (J.-L. Mélenchon)** : oubli du comparateur, ajouté dans les trois scénarios, 1,48 M × (1 700 − 1 041,59) € × 12 = 11,7 Md€ de 2027 (11,5 de 2026), départ en 2028, à revoir avec le chiffrage complet attendu au 1er trimestre 2027. Pensions d’invalidité non chiffrées.
- La différence de traitement entre ces deux mesures suit la règle : montant annoncé contredit (deux scénarios) contre oubli du comparateur (trois scénarios).
- **20 000 places de prison (D. Lisnard)** : 0,7 Md€ (borne basse : investissement sur dix ans à 200 000 € par place et fonctionnement), trois scénarios. M. Le Pen (1 Md€ déjà compté) et É. Philippe (inclus dans 3 Md€) : inchangés.
- **Revenu familial (B. Retailleau)** : aucun effet sur la simulation ni sur les notes, signalement seul. La bonification du 3e enfant vaut environ 3 Md€ et non 1,5 (Insee, recensement 2023 : 1,26 M de familles × 2 880 €, puis exclusion de 17,8 % sans parent en emploi). Le coût net de l’ensemble reste indéterminable, signe compris.

## Contre-expertise des recalculs « autres candidats » (23/12/2026)

Calculs statiques du comparateur, en Md€ par an ; les effectifs publics, le retour d’impôt d’environ 10 % et les taux patronaux sont des hypothèses. Validation humaine requise avant diffusion.

- **CSG (R. Glucksmann)** : 17,1 à 17,3 (privé) + 5,0 (public, 5 M d’EQTP) = 22,3 brut, soit 20 net. Les 15 annoncés restent en « Programme à 100 % » ; 20 en Médian et Révision des traités. Ciblage des ménages : `centileMax` de 0,6 à 0,87.
- **Zéro cotisation (B. Retailleau)** : assiette de 2,45 / 11,31 % = 22 Md€ ; coût net 3,7 / 4,6 / 6,0. Confiance basse, borne la plus proche : 6. « Programme à 100 % » : 10. `phil-heures-sup` (1,3 / 3,2 / 5,5 sur la même assiette) reste à 5.
- **Cotisations (D. Lisnard)** : l’enveloppe est comptée, 120 − 36,5 (CSG brute, 33 nets) = 83 dans les trois scénarios, au lieu de 35. Environ 50 Md€ (et non 70) ne correspondaient à aucune mesure détaillée ; ils sont désormais comptés.
- **+250 € (N. Polony)** : 45,3 (privé) + 12,7 (public) = 58 brut, 52 après retour d’impôt, dans les trois scénarios, confiance basse.
- **Impôts de production** : « cohérent » si l’essentiel du montant se recalcule à partir d’impôts nommés, sinon « invérifiable ». M. Le Pen et B. Retailleau : cohérent ; D. Lisnard (environ 9 identifiés sur 40) et É. Philippe : invérifiable. Montants inchangés.
- **CVAE et octroi de mer** : aucune correction.

## Rangs proches

En scénario médian, moins d’un point sépare R. Glucksmann (48,1 sur 100) et N. Polony (47,5), 2e et 3e du classement macro global, comme É. Philippe (43,6) et B. Retailleau (43,2), 4e et 5e.

## Limites

- Une grande part des fourchettes relève du calcul ou du jugement de l’auditeur, surtout en confiance basse. Chaque fiche ci-dessous sépare les deux.
- Les évaluations de la taxation des très hauts patrimoines divergent fortement (CAE, OFCE, commission des finances du Sénat).
- Une économie « non démontrée comme irréaliste » n’est pas pour autant garantie.
- Certaines lignes sont des agrégats ; des mesures ont été séparées pour n’ajuster que la part concernée.
- Test de cohérence « finances publiques » : le classement macro est comparé aux seules dimensions simulées de la note (déficit et dette).

## Tableau des mesures auditées

« Annoncé » : montant du candidat ou, à défaut, du comparateur. « Retenu » : montant effectif en année pleine dans le modèle en Médian, après audit. « Verdict » et « confiance » : ceux de l’audit initial, sauf les lignes reprises par la contre-expertise des recalculs « autres candidats ».

| mesure | candidat | annoncé | retenu | fourchette | verdict | confiance | traitement | sources |
|---|---|---|---|---|---|---|---|---|
| `ret-chom-solid` | B. Retailleau | 30 Md€ (chômage 14, compte social 10, RIA 2, arrêts 4) | 25,5 | 7,5 / 16,5 / 30 | écart non établi (effectif dans la fourchette) | basse | signalé, contesté | [CAE, note n°90](https://cae-eco.fr/static/pdf/CAE090_Assurance-chomage_260414.pdf) ; [Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026) ; [DREES, dépenses de santé édition 2025](https://www.drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2025%20-%20Les%20indemnit%C3%A9s%20journali%C3%A8res.pdf) |
| `ret-cotis` | B. Retailleau | 15 | 15 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `ret-etat-col` | B. Retailleau | 98,7 Md€ par an en 2032 (euros 2026) | 63,2 | 33 / 57,5 / 87,2 | écart non établi (effectif dans la fourchette) | basse | montant crédible en Médian et traités | [Cour des comptes, note structurelle masse salariale](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf) ; [Sénat, commission d’enquête n°807](https://www.senat.fr/rap/r24-807-1/r24-807-122.html) ; [Public Sénat (position de la rapporteure)](https://www.publicsenat.fr/actualites/parlementaire/tous-ceux-qui-annoncent-des-milliards-deuros-deconomies-en-parlant-des-agences-mentent-un-peu-aux-francais-pointe-la-senatrice-christine-lavarde) ; [Fipeco](https://www.fipeco.fr/pdf/CotisEPSP.pdf) |
| `ret-fraude-fisc` | B. Retailleau | 4,3 Md€ | 1,9 | 1,5 / 2,5 / 4 | cohérent | moyenne | signalé, contesté | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [Commission européenne / CASE](https://case-research.eu/app/uploads/2025/12/vat-gap-in-europe-KP0125054ENN-1.pdf) |
| `ret-fraude-soc` | B. Retailleau | 8 Md€ (fraude 4, gestion 4) | 4 | 2 / 3,5 / 5 | cohérent | moyenne | signalé, contesté | [HCFiPS](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf) |
| `ret-immig-prestations` | B. Retailleau | 10 Md€ | 3,5 | 2 / 3,5 / 5 | cohérent | basse | signalé, contesté | [Institut Montaigne](https://www.institutmontaigne.org/presidentielle-2022/legislatives-2022/les-republicains/instaurer-un-minimum-de-5-ans-sur-le-territoire-pour-toucher-les-prestations-sociales-financees-en-dehors-des-cotisations-salariales-2) ; [fiche 9](https://www.avecretailleau.fr/api/media/file/20261011_Fiches_presse_comptes_publics_mise_en_page%20%281%29.pdf) |
| `ret-impots-prod` | B. Retailleau | 15 | 15 | 11,9 / 13,8 / 15,8 | cohérent | basse | inchangé | aucune source ouverte |
| `ret-menages` | B. Retailleau | 21 | 21 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `ret-regalien` | B. Retailleau | 8 | 8 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `ret-retraites` | B. Retailleau | 24,2 Md€ | 20,6 | 9 / 14 / 20 | écart non établi (effectif dans la fourchette) | basse | signalé, contesté | [Cour des comptes, situation des retraites](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf) |
| `ret-zero-cotis` | B. Retailleau | 10 | 6 | 3,7 / 4,6 / 6 | surestimé | basse | montant crédible en Médian et traités | [BOSS](https://boss.gouv.fr/portail/accueil/exonerations/exonerations-heures-supplementai.html) ; [CCSS](https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf) |
| `lisn-accise-elec` | D. Lisnard | 5 | 5 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `lisn-aides-ent` | D. Lisnard | 40 Md€ | 30 | 8 / 21 / 32 | écart non établi (effectif dans la fourchette) | basse | signalé, contesté | [IGF, revue de dépenses](https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2024/2023-M-105-03_Rapport_Aides_aux_entreprises.pdf) ; [Fondation iFRAP](https://www.ifrap.org/la-revue/la-verite-sur-les-aides-aux-entreprises) ; [HCSP 2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-07-16%20-%20Rapport%20Aides%20aux%20entreprises/HCSP-2026-RAPPORT-AIDES-ENTREPRISES.pdf) |
| `lisn-capitalisation` | D. Lisnard | 30 | 27 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `lisn-contrib-locale` | D. Lisnard | 7 Md€ | 6 | 5 / 9 / 21,8 | invérifiable (possiblement sous-estimé) | basse | inchangé | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) |
| `lisn-cotis` | D. Lisnard | 35 | 83 | n.d. | sous-estimé | basse | corrigé (3 scénarios) | [Lisnard, programme](https://www.unenouvelleenergie.fr/questions/que-ferait-david-lisnard-des-200-milliards-d-economies/) |
| `lisn-etat` | D. Lisnard | 73 Md€ (part modélisée de 200) ; 450 000 postes | 47,5 | 20 / 40 / 63 | écart non établi (effectif dans la fourchette) | basse | signalé, contesté | [Cour des comptes, note structurelle masse salariale](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf) ; [Sénat, commission d’enquête n°807](https://www.senat.fr/rap/r24-807-1/r24-807-122.html) ; [Public Sénat (position de la rapporteure)](https://www.publicsenat.fr/actualites/parlementaire/tous-ceux-qui-annoncent-des-milliards-deuros-deconomies-en-parlant-des-agences-mentent-un-peu-aux-francais-pointe-la-senatrice-christine-lavarde) ; [Fipeco](https://www.fipeco.fr/pdf/CotisEPSP.pdf) |
| `lisn-fraude` | D. Lisnard | 12 Md€ | 6 | 2,5 / 4 / 6 | écart non établi (effectif dans la fourchette) | basse | signalé, contesté | [HCFiPS](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf) |
| `lisn-immig` | D. Lisnard | 10 Md€ | 3,5 | 1 / 3 / 6 | cohérent | basse | signalé, contesté | [Institut Montaigne](https://www.institutmontaigne.org/presidentielle-2022/legislatives-2022/les-republicains/instaurer-un-minimum-de-5-ans-sur-le-territoire-pour-toucher-les-prestations-sociales-financees-en-dehors-des-cotisations-salariales-2) |
| `lisn-impots-prod` | D. Lisnard | 40 | 40 | n.d. | invérifiable | basse | inchangé | [Lisnard, programme](https://www.unenouvelleenergie.fr/questions/que-ferait-david-lisnard-des-200-milliards-d-economies/) |
| `lisn-ir-menages` | D. Lisnard | 15 | 33 | 31 / 33 / 36,5 | sous-estime | moyenne | corrigé (3 scénarios) | [CCSS](https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf) ; [Lisnard (parti Nouvelle Énergie)](https://www.unenouvelleenergie.fr/a-lyon-le-souffle-de-lespoir-15-000-francais-reunis-autour-de-david-lisnard/) |
| `lisn-regalien` | D. Lisnard | 15 | 15 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `lisn-retraites` | D. Lisnard | 26 Md€ | 22,1 | 14 / 20 / 28 | cohérent | moyenne | signalé, contesté | [Cour des comptes, situation des retraites](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf) |
| `lisn-successions` | D. Lisnard | 18 | 9 | 8,5 / 9 / 13,5 | surestime | moyenne | corrigé (3 scénarios) | [FIPECO](https://www.fipeco.fr/fiche/Les-imp%C3%B4ts-sur-le-patrimoine-des-m%C3%A9nages) ; [Cour des comptes 2024, annexe 7](https://www.ccomptes.fr/sites/default/files/2024-09/20240925-Droits-de-succession--_1.pdf) |
| `lisn-transferts` | D. Lisnard | 24 Md€ | 20,4 | 6 / 13 / 24 | écart non établi (effectif dans la fourchette) | basse | signalé, contesté | [CAE, note n°90](https://cae-eco.fr/static/pdf/CAE090_Assurance-chomage_260414.pdf) ; [Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026) ; [DREES, dépenses de santé édition 2025](https://www.drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2025%20-%20Les%20indemnit%C3%A9s%20journali%C3%A8res.pdf) |
| `ABSENT-lfi-conscription` | J.-L. Mélenchon |  | 11 | 11 / 18 / 20 | sous-estime | basse | corrigé (3 scénarios) | [Institut Montaigne](https://www.institutmontaigne.org/presidentielle-2022/jean-luc-melenchon/mettre-en-place-une-conscription-citoyenne-de-9-mois-remuneree-au-smic-pour-les-moins-de-25-ans/) ; [Cour des comptes](https://www.vie-publique.fr/files/rapport/pdf/295374.pdf) ; [L'Avenir en commun (livre LFI)](https://melenchon2027.fr/programme/livre/) |
| `lfi-an1-capital` | J.-L. Mélenchon | ISF climatique 10 Md€ (9,9) | 7,5 | 4 / 7,5 / 15 | compatible | basse | montant crédible en Médian et traités | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) |
| `lfi-an1-pfu` | J.-L. Mélenchon | fin du PFU 9 Md€ (8,9) | 3 | -3 / 3 / 6,5 | surestimé | moyenne | montant crédible en Médian et traités | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [IPP, note 46](https://www.ipp.eu/wp-content/uploads/2019/10/n46-notesIPP-octobre2019.pdf) |
| `lfi-an1-cvae-is` | J.-L. Mélenchon | CVAE 3 + barème IS 3 = 6 (5,9) | 5,1 | 4 / 5,5 / 7 | cohérent | moyenne | inchangé | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) |
| `lfi-an1-fraude` | J.-L. Mélenchon | 2 Md€ (1,97) | 2 | 1 / 2 / 3,5 | sous-estimé | moyenne | annonce confirmée, décote retirée | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [Commission européenne / CASE](https://case-research.eu/app/uploads/2025/12/vat-gap-in-europe-KP0125054ENN-1.pdf) |
| `lfi-an1-holdings-succ` | J.-L. Mélenchon | 20 + 15 = 35 Md€ (34,5) | 28,3 | 12 / 25 / 40 | cohérent (très incertain) | basse | signalé, contesté | [CAE, note 69](https://cae-eco.fr/static/pdf/cae-note069.pdf) ; [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [OFCE, document de travail 6-2026](https://www.ofce.fr/wp/2026/6/v0/OFCEWP2026-6.pdf) ; [Sénat, commission des finances, PPL impôt plancher (l24-689)](https://www.senat.fr/rap/l24-689/l24-689_mono.html) ; [Conseil constitutionnel 2012-654 DC, cons. 33](https://www.conseil-constitutionnel.fr/decision/2012/2012654DC.htm) ; [Blandhol (Norvège, document de travail, modèle)](https://cblandhol.github.io/JMP/blandhol_JMP.pdf) ; [Programme L'Avenir en commun (candidat)](https://melenchon2027.fr/programme/livre/) |
| `lfi-an1-multinat` | J.-L. Mélenchon | universelle 5 + GAFAM 3,9 + superprofits 5 = 13,9 (13,7) | 10,7 | 3 / 8 / 14 | cohérent | basse | signalé, contesté | [EU Tax Observatory](https://www.taxobservatory.eu/wp-content/uploads/2021/06/TaxObservatory_Report_Tax_Deficit_June2021.pdf) ; [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [CB News (amendements sénatoriaux)](https://www.cbnews.fr/digital/plf-2027-les-senateurs-veulent-alourdir-taxation-geants-du-numerique) |
| `lfi-an1-niches` | J.-L. Mélenchon | 22 Md€ (21,7) | 17,8 | 7 / 18 / 32 | cohérent | basse | inchangé | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [Comité Guillaume (IGF), rapport 2011](https://www.vie-publique.fr/files/rapport/pdf/114000528.pdf) ; [FIPECO, liste PLF 2027 (think tank)](https://fipeco.fr/pdf/Niches2026.pdf) |
| `lfi-an1-rachats-crypto` | J.-L. Mélenchon | 2,5 + 1 = 3,5 Md€ | 2,7 | 0,4 / 1,2 / 2,5 | surestimé | basse | inchangé | [IDEP ; Assemblée nationale](https://www.assemblee-nationale.fr/dyn/opendata/RINFANR5L17B3189.html) |
| `lfi-an1-ttf` | J.-L. Mélenchon | +5 Md€ (4,9) | 2,5 | 1 / 2,2 / 4 | cohérent | moyenne | signalé, contesté | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [Cour des comptes via liberta.press (presse)](https://liberta.press/2026/09/25/taxe-transactions-financieres-cour-comptes/) |
| `lfi-ap-dividendes` | J.-L. Mélenchon | 19 Md€ (18,7) | 3,9 | 0 / 5 / 10 | surestimé | basse | corrigé à 5 (3 scénarios), taux d’exécution habituel | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [IPP, note 46](https://www.ipp.eu/wp-content/uploads/2019/10/n46-notesIPP-octobre2019.pdf) |
| `lfi-ap-exo-hautes` | J.-L. Mélenchon | 20 Md€ (19,7) | 5,1 | 4,5 / 6 / 7 | surestimé | haute | corrigé (3 scénarios) | [Groupe LFI, amendement n°1240 au PLFSS 2027](https://www.assemblee-nationale.fr/dyn/17/amendements/3211/AN/1240) ; [Cour des comptes, RALFSS 2025, graphique 16](https://www.ccomptes.fr/sites/default/files/2025-05/20250526-RALFSS-2025-Maitriser-dynamique-allegements-generaux-de-cotisations-sociales.pdf) ; [calcul de l'auditeur : formule officielle + déciles Insee 20](https://entreprendre.service-public.gouv.fr/vosdroits/F24542) |
| `lfi-ap-ir-gains` | J.-L. Mélenchon | baisses du barème à 14 tranches | -6,6 | solde IR : -4 / 3 / 6 | calé sur l’annonce de LFI | basse | corrigé (3 scénarios) | [Amendement I-1648](https://www.assemblee-nationale.fr/dyn/17/amendements/1906A/AN/1648) ; [Amendement n° 141](https://www.assemblee-nationale.fr/dyn/17/amendements/3609/AN/141) |
| `lfi-ap-ir-csg` | J.-L. Mélenchon | hausses du barème à 14 tranches (solde annoncé 5,2 Md€) | 10,1 | solde IR : -4 / 3 / 6 | calé sur l’annonce de LFI | basse | corrigé (3 scénarios), contesté ; CSG non chiffrée | [Amendement I-1648](https://www.assemblee-nationale.fr/dyn/17/amendements/1906A/AN/1648) ; [Amendement n° 141](https://www.assemblee-nationale.fr/dyn/17/amendements/3609/AN/141) |
| `lfi-ap-mutuelles` | J.-L. Mélenchon | 23 Md€ (22,7) | 19,3 | 20 / 23 / 45 | cohérent | basse | inchangé | [DREES, rapport 2026 sur les organismes complémentaires](https://drees.solidarites-sante.gouv.fr/publications-communique-de-presse-documents-de-reference/rapports/261210-rapport-2026-organismes-complementaires) ; [DREES](https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/Les%20d%C3%A9penses%20de%20sant%C3%A9%20en%202025_0.pdf) |
| `lfi-cades` | J.-L. Mélenchon | 19 Md€ | 0 | 0 / 0 / 0 | cohérent | haute | inchangé | aucune source ouverte |
| `lfi-conso-an1` | J.-L. Mélenchon | 17 | 38,6 | 20 / 22 / 25 | sous-estime | basse | inchangé | [Assemblée nationale](https://www.assemblee-nationale.fr/dyn/docs/RAPPANR5L15B0273-tIII-a26.raw) |
| `lfi-conso-ap` | J.-L. Mélenchon | 16 | 15,8 | 20 / 28 / 34 | coherent | basse | signalé, contesté | [HCAAM / DREES](https://www.strategie-plan.gouv.fr/files/files/Publications/2021%20SP/2022-01-14%20-%20HCAAM%20-%20Quatre%20sc%C3%A9narios%20polaires%20d%27%C3%A9volution%20de%20l%27articulation/rapport_hcaam-_quatre_scenarios_articulation_amo-amc_-_janvier_2022_0.pdf) |
| `lfi-pole-bancaire` | J.-L. Mélenchon | 100 | 0 | n.d. | inverifiable | basse | inchangé | [BEI](https://www.eib.org/press/all/2026-024-powering-europe-eib-group-invests-a-record-eur100-billion-to-support-shared-prosperity-security-and-european-values) ; [Banque de France](https://www.banque-france.fr/fr/statistiques/credit/financement-des-entreprises-2026-10) |
| `lfi-regul` | J.-L. Mélenchon | 2,15 Md€ (2,1) | 1,8 | 0 / 1,2 / 2,5 | invérifiable | basse | inchangé | aucune source ouverte |
| `lfi-ret-an1` | J.-L. Mélenchon | 9 | 8,9 | 8,4 / 9 / 10 | coherent | moyenne | inchangé | [Cour des comptes 02/2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf) |
| `lfi-ret-ap` | J.-L. Mélenchon | 42 | 41,4 | 45 / 60 / 85 | inverifiable | basse | inchangé | [Cour des comptes 02/2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf) |
| `lfi-transf-an1` | J.-L. Mélenchon | 9.5 | 23,2 | n.d. | inverifiable | basse | inchangé | [Institut Montaigne (2022, à 1063 €)](https://www.institutmontaigne.org/presidentielle-2022/jean-luc-melenchon/financer-lautonomie-des-jeunes-detaches-du-foyer-fiscal-parental-grace-a-la-garantie-dautonomie/) ; [HCFEA 2026](https://hcfea.gouv.fr/sites/hcfea/files/2026-10/Fiche%202%20-%20PF-AL-IR%20VF.pdf) |
| `lfi-transf-ap` | J.-L. Mélenchon | 27 | 26,6 | n.d. | inverifiable | basse | inchangé | [DREES 2026](https://drees.solidarites-sante.gouv.fr/publications-communique-de-presse/etudes-et-resultats/260506-non-recours-au-rsa-fin-2021) |
| `ABSENT-rn-sectorielles` | M. Le Pen | 15 | 3 | 3 / 3 / 15 | sous-estime | moyenne | corrigé (3 scénarios) | [RN, contre-budget 2027](https://back.deputes-rn.fr/wp-content/uploads/2026/10/GRN_CONTRE_BUDGET_2027_DOSSIER.pdf) |
| `rn-agences-etat` | M. Le Pen | 29,07 Md€ (2031) | 14,5 | 7 / 13,7 / 19,9 | surestimé sur la seule ligne agences | moyenne | montant crédible en Médian et traités | [Sénat, commission d’enquête n°807](https://www.senat.fr/rap/r24-807-1/r24-807-122.html) ; [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-aides-entreprises` | M. Le Pen | 2,68 Md€ | 2 | 1,8 / 2,3 / 2,7 | cohérent | basse | inchangé | [RN contre-budget](https://back.deputes-rn.fr/wp-content/uploads/2026/10/GRN-CONTRE-BUDGET-2027-DOSSIER.pdf) |
| `rn-aides-logement` | M. Le Pen | 1 Md€ | 0,8 | 0,3 / 0,6 / 1 | invérifiable | basse | inchangé | aucune source ouverte |
| `rn-autoroutes` | M. Le Pen | 4,4 Md€ dès 2028 | 3,4 | 0 / 1,5 / 4 | surestimé | basse | inchangé | [ART](https://www.autorite-transports.fr/actualites/aeroports-et-autoroutes-en-2025-les-trafics-et-les-chiffres-daffaires-progressent-les-resultats-nets-reculent/) |
| `rn-capitalisation` | M. Le Pen | 12 | 10,8 | n.d. | inverifiable | basse | inchangé | [RN, Euronews](https://fr.euronews.com/2026/11/17/dose-de-capitalisation-depart-de-60-a-62-ans-marine-le-pen-devoile-sa-reforme-des-retraite) |
| `rn-cartels` | M. Le Pen | 5,8 Md€ | 2 | 0 / 0,5 / 2 | invérifiable | basse | montant crédible en Médian et traités | [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) ; [contribution française OCDE (non ouverte)](https://one.oecd.org/document/DAF/COMP/WD%282026%2974/fr/pdf) |
| `rn-chomage` | M. Le Pen | 1,05 Md€ | 0,9 | 0,3 / 0,8 / 1,2 | cohérent | basse | inchangé | [Unédic](https://www.unedic.org/publications/etude-dimpact-de-la-reduction-de-la-duree-de-droit-post-rupture-conventionnelle) |
| `rn-collectivites-fonct` | M. Le Pen | 11,4 Md€ (2031) | 7,4 | 3 / 6 / 9 | cohérent (après décote) | basse | signalé, contesté | [Cour des comptes, note structurelle masse salariale](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf) |
| `rn-concurrence` | M. Le Pen | 1,2 Md€/an | 0,5 | 0 / 0,4 / 1 | invérifiable | basse | inchangé | [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-contrib-ue` | M. Le Pen | 14,3 Md€ (2031) | 0 (traités : 9,5) | 0 / 2 / 9 | surestimé en rupture (cohérent en médian) | haute | montant crédible en Médian et traités | [Sénat, note PSR-UE](https://www.senat.fr/fileadmin/cru-1794931274/Europe_et_international/Europe/Notes/Note_d_actualites_PSR-UEplf2027.pdf) ; [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-droits-prestations` | M. Le Pen | 14.85 | 14,8 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `rn-energie-recettes` | M. Le Pen | 15,26 Md€ (CEE 8, biogaz 0,25, TURPE 2, EDF 3,7, redevance 0,8, éolien 0,2…) | 13,1 | 1 / 8 / 11 (contre-expertise : 0,5 / 5 / 13, retenue pour le signalement) | surestimé | basse | signalé, contesté | [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) ; [Economie Matin (communiqué EDF)](https://www.economiematin.fr/edf-acompte-dividende-etat-exercice-2026-500-millions) ; [Cour des comptes](https://www.ccomptes.fr/sites/default/files/2024-09/20240917-Certificats-economie-energie_0.pdf) |
| `rn-fraude-soc` | M. Le Pen | 14,67 Md€ | 4 | 2 / 4 / 7 | surestimé | moyenne | montant crédible en Médian et traités | [HCFiPS](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf) ; [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-fraude-tva` | M. Le Pen | 15,5 (18 en 2031 avant retrait facturation électronique) | 3 | 0,5 / 3 / 6 | surestimé | moyenne | montant crédible en Médian et traités | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) ; [Commission européenne / CASE](https://case-research.eu/app/uploads/2025/12/vat-gap-in-europe-KP0125054ENN-1.pdf) |
| `rn-hlm` | M. Le Pen | 0,83 Md€ | 0 | 0 / 0 / 0 | surestimé | haute | corrigé (3 scénarios) | [Sénat r18-338](https://www.senat.fr/rap/r18-338/r18-33810.html) |
| `rn-iff` | M. Le Pen | 5 Md€ nets de l'IFI | 3,5 | -1 / 1,5 / 3,5 | surestimé | basse | montant crédible en Médian et traités | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [Livret IA du groupe RN (candidat, antérieur à 2027)](https://back.deputes-rn.fr/wp-content/uploads/2025/02/WEB_GRN_LIVRET_IA.pdf) |
| `rn-immig-asile` | M. Le Pen | 1,7 Md€ | 0,2 (traités : 0,6) | 0 / 0,5 / 1 | invérifiable | basse | inchangé | aucune source ouverte |
| `rn-immig-national` | M. Le Pen | 4,3 Md€ | 1,5 | 0,8 / 2 / 3 | cohérent | basse | inchangé | [RN](https://back.deputes-rn.fr/wp-content/uploads/2026/10/GRN-CONTRE-BUDGET-2027-DOSSIER.pdf) |
| `rn-immig-pref-ue` | M. Le Pen | 18,1 Md€ (2031) | 0 (traités : 6,3) | 2 / 6 / 9 | surestimé | basse | signalé, contesté | [Institut Montaigne](https://www.institutmontaigne.org/presidentielle-2022/legislatives-2022/les-republicains/instaurer-un-minimum-de-5-ans-sur-le-territoire-pour-toucher-les-prestations-sociales-financees-en-dehors-des-cotisations-salariales-2) ; [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-impots-prod` | M. Le Pen | 19.2 | 19,2 | 18,6 / 19,6 / 20,6 | cohérent | moyenne | inchangé | aucune source ouverte |
| `rn-is-ca` | M. Le Pen | 3,75 Md€ (2027) à 7,5 | 4,6 | 0 / 2 / 4,6 | surestimé | basse | montant crédible en Médian et traités | [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) ; [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) |
| `rn-prix-electricite` | M. Le Pen | 9,34 Md€ (2031) ; 5,6 en 2027 | 0 | 0 / 0 / 2 | invérifiable | haute | montant crédible en Médian et traités | [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-rachats-actions` | M. Le Pen | 11,35 (2027) + 0,75 superdividendes ; 0,34 ensuite | 0,3 | 0,3 / 1 / 3 | surestimé | moyenne | montant crédible en Médian et traités | [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) ; [Bersingéco](https://img1.wsimg.com/blobby/go/65161c13-9a53-4a2b-b14f-eb8b783e98e3/downloads/a704fe07-0739-401f-8639-b56097dd6b31/Bersing%C3%A9co%20-%20Contre_budget_RN%20-%206%20octobre%2026.pdf) |
| `rn-recettes-diverses` | M. Le Pen | 2,57 Md€ | 2,2 | 0,5 / 1,5 / 2,5 | invérifiable | basse | inchangé | aucune source ouverte |
| `rn-renovation` | M. Le Pen | 2,03 Md€ | 1,7 | 1 / 2 / 2,5 | cohérent | basse | inchangé | [fiches Retailleau](https://www.avecretailleau.fr/api/media/file/20261011_Fiches_presse_comptes_publics_mise_en_page%20%281%29.pdf) |
| `rn-retraites` | M. Le Pen | 9.5 | 9,5 | 9,5 / 13 / 18,6 | sous-estime | basse | signalé, contesté | [RN via Public Sénat](https://www.publicsenat.fr/actualites/politique/presidentielle-2027-que-contient-la-reforme-des-retraites-presentee-par-marine-le-pen) ; [Institut de l'Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) ; [Cour des comptes 02/2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf) |
| `rn-sante-efficience` | M. Le Pen | 24,61 Md€ (2031) | 12,3 | 5 / 9 / 14 | écart non établi (effectif dans la fourchette) | basse | signalé, contesté | [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-taxe-embauche` | M. Le Pen | 1 Md€ | 0,8 | 0,2 / 0,6 / 1 | invérifiable | basse | inchangé | [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-taxe-transferts` | M. Le Pen | 1,92 Md€ | 0 (traités : 1,7) | 0,2 / 0,6 / 1,2 | surestimé | moyenne | inchangé | [Banque de France](https://www.banque-france.fr/system/files/2026-07/BDP2025_web.pdf) |
| `rn-ticpe` | M. Le Pen | 3.9 | 3,9 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `rn-tva-energie` | M. Le Pen | 12.2 | 12,2 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `rn-tva-pnc` | M. Le Pen | 3.5 | 3,5 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `rn-ue-douanes` | M. Le Pen | 2,2 Md€ | 0 (traités : 2,2) | n.d. | invérifiable | basse | inchangé | [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf) |
| `rn-ue-tabac` | M. Le Pen | 3 Md€ | 0 (traités : 2,5) | n.d. | invérifiable | basse | inchangé | aucune source ouverte |
| `polony-creches-fonctionnement` | N. Polony | 3.36 | 3,4 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `polony-enseignants` | N. Polony | 12.2 | 12,2 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `polony-niches` | N. Polony | 30 Md€ | 24,6 | 7 / 18 / 32 | surestimé | basse | signalé, contesté | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [Comité Guillaume (IGF), rapport 2011](https://www.vie-publique.fr/files/rapport/pdf/114000528.pdf) ; [FIPECO, liste PLF 2027 (think tank)](https://fipeco.fr/pdf/Niches2026.pdf) |
| `polony-patrimoine` | N. Polony | 5 Md€ | 4,1 | 2 / 4 / 6 | cohérent | basse | inchangé | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) |
| `polony-salaires-250` | N. Polony | 45.3 | 52 | n.d. | sous-estimé | basse | corrigé (3 scénarios) ; financement non chiffré signalé | [Polony, projet](https://www.npolony.fr/projet/mesures) ; [CCSS oct. 2026, tableau 6](https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf) |
| `ABSENT-gluck-service` | R. Glucksmann |  | 3,5 | 1,8 / 3,5 / 19 | sous-estime | basse | corrigé (3 scénarios) | [Cour des comptes](https://www.vie-publique.fr/files/rapport/pdf/295374.pdf) ; [Sénat (rapporteur spécial)](https://www.senat.fr/rap/r22-406/r22-406_mono.html) ; [franceinfo](https://www.franceinfo.fr/replay-radio/8h30-fauvelle-dely/plan-de-trump-pour-l-ukraine-retour-du-service-militaire-et-desunion-de-la-gauche-le-8-30-franceinfo-de-raphael-glucksmann_7606847.html) |
| `gluck-aides-ent` | R. Glucksmann | 12 Md€ | 9 | 3 / 8 / 12 | cohérent | basse | signalé, contesté | [IGF, revue de dépenses](https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2024/2023-M-105-03_Rapport_Aides_aux_entreprises.pdf) ; [HCSP 2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-07-16%20-%20Rapport%20Aides%20aux%20entreprises/HCSP-2026-RAPPORT-AIDES-ENTREPRISES.pdf) |
| `gluck-cepic` | R. Glucksmann | 50 Md€, une seule fois | 39 | 15 / 32 / 50 | cohérent (très incertain) | basse | signalé, contesté | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) ; [OFCE, document de travail 6-2026](https://www.ofce.fr/wp/2026/6/v0/OFCEWP2026-6.pdf) ; [Sénat, commission des finances, PPL impôt plancher (l24-689)](https://www.senat.fr/rap/l24-689/l24-689_mono.html) ; [Conseil constitutionnel 2012-654 DC, cons. 34](https://www.conseil-constitutionnel.fr/decision/2012/2012654DC.htm) ; [CAE, Focus 118 (Suède/France)](https://cae-eco.fr/static/pdf/Focus_118_emigration_fiscale_250725_v2.pdf) ; [Blandhol (Norvège, document de travail, modèle)](https://cblandhol.github.io/JMP/blandhol_JMP.pdf) ; [Livret 100 jours (candidat)](https://glucks2027.fr/wp-content/uploads/2026/11/livret_100_jours_revolution_ecologique_accessible.pdf) |
| `gluck-csg` | R. Glucksmann | 15 | 20 | 18 / 20 / 22,3 | sous-estimé | moyenne | montant crédible en Médian et traités ; ciblage 0,87 | [Simulateur Glucksmann](https://monsalaire.glucks2027.fr/) ; [Insee](https://www.insee.fr/fr/statistiques/9087193) ; [DGAFP](https://www.fonction-publique.gouv.fr/files/files/publications/vue-rapport-annuel/2026/ra_2026_remu_niveaux.pdf) |
| `gluck-ecolo-kerosene-intl` | R. Glucksmann | 2,5 Md€ (palier C) | 0,7 (traités : 2) | 1,5 / 2,5 / 5 | cohérent | moyenne | inchangé | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) |
| `gluck-ecolo-national` | R. Glucksmann | 3,5 Md€ | 2,9 | 1,5 / 3 / 4 | cohérent | moyenne | inchangé | [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) |
| `gluck-emprunt-ue` | R. Glucksmann | 15 | 0 | 0 / 5 / 10 | inverifiable | basse | inchangé | aucune source ouverte |
| `gluck-heritages` | R. Glucksmann | 15 Md€ | 12,3 | 5 / 8 / 13 | surestimé | basse | signalé, contesté | [CAE, note 69](https://cae-eco.fr/static/pdf/cae-note069.pdf) ; [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf) |
| `gluck-inv-pub` | R. Glucksmann | 25 | 25 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `gluck-retraites` | R. Glucksmann | 14 | 9 | 8,4 / 9 / 10 | surestime | moyenne | corrigé (3 scénarios) | [Cour des comptes 02/2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf) |
| `gluck-superprofits` | R. Glucksmann | 8 Md€ (comparateur), palier C | 2,2 (traités : 6,2) | 3 / 8 / 12 | invérifiable | basse | inchangé | [Livret 100 jours (candidat)](https://glucks2027.fr/wp-content/uploads/2026/11/livret_100_jours_revolution_ecologique_accessible.pdf) |
| `ABSENT-phil-service-national` | É. Philippe |  | 2,6 | 1,3 / 2,6 / 19 | sous-estime | basse | corrigé (3 scénarios) | [Cour des comptes](https://www.vie-publique.fr/files/rapport/pdf/295374.pdf) ; [Sénat (rapporteur spécial)](https://www.senat.fr/rap/r22-406/r22-406_mono.html) ; [programme Philippe](https://www.edouardphilippe.fr/programme/defense) |
| `phil-aides-ent` | É. Philippe | 50 Md€ | 37,5 | 10 / 24 / 38 | écart non établi (effectif dans la fourchette) ; haut de fourchette | basse | signalé, contesté | [IGF, revue de dépenses](https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2024/2023-M-105-03_Rapport_Aides_aux_entreprises.pdf) ; [Fondation iFRAP](https://www.ifrap.org/la-revue/la-verite-sur-les-aides-aux-entreprises) ; [HCSP 2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-07-16%20-%20Rapport%20Aides%20aux%20entreprises/HCSP-2026-RAPPORT-AIDES-ENTREPRISES.pdf) |
| `phil-chomage` | É. Philippe | 10 Md€ | 8,5 | 4 / 7 / 10 | cohérent | basse | signalé, contesté | [CAE, note n°90](https://cae-eco.fr/static/pdf/CAE090_Assurance-chomage_260414.pdf) ; [Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026) ; [DREES, dépenses de santé édition 2025](https://www.drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2025%20-%20Les%20indemnit%C3%A9s%20journali%C3%A8res.pdf) |
| `phil-fonc` | É. Philippe | 15 Md€ ; 250 000 postes | 9,8 | 6 / 9 / 13 | cohérent (après décote) | moyenne | signalé, contesté | [Cour des comptes, note structurelle masse salariale](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf) ; [Sénat, commission d’enquête n°807](https://www.senat.fr/rap/r24-807-1/r24-807-122.html) ; [Fipeco](https://www.fipeco.fr/pdf/CotisEPSP.pdf) |
| `phil-heures-sup` | É. Philippe | 5 | 5 | 4 / 6 / 9 | inverifiable | basse | inchangé | [CPO via Daf-Mag](https://www.daf-mag.fr/Thematique/reglementation-1243/fiscalite-2115/Breves/heures-supplementaires-fin-exonerations-fiscales-485593.htm) |
| `phil-impots-prod` | É. Philippe | 50 | 50 | n.d. | invérifiable | basse | inchangé | [Philippe, programme](https://www.edouardphilippe.fr/programme/entreprises) |
| `phil-regalien` | É. Philippe | 3 | 3 | n.d. | inverifiable | basse | inchangé | aucune source ouverte |
| `phil-retraites` | É. Philippe | 30 Md€ « à terme » (65 ans, 45 annuités) | 25,5 | 14 / 25 / 35 | écart non établi (effectif dans la fourchette) | basse | inchangé | [Cour des comptes, situation des retraites](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf) |

## Contre-expertise des recoupements

Une seconde lecture a estimé le total crédible des mesures qui portent sur une même assiette. Un plafond global de 65 Md€ sur les prélèvements de J.-L. Mélenchon avait été envisagé : il n’est **pas confirmé** (borne haute d’environ 63 Md€ pour le patrimoine et le capital hors impôt sur le revenu et CSG, d’environ 80 Md€ en les incluant). Aucun plafond n’est appliqué. La colonne « modèle » ci-dessous donne les montants d’avant les corrections.

| candidat / ensemble | modèle | bas | central | haut | assiette commune | confiance |
|---|---|---|---|---|---|---|
| Mélenchon | 78,8 | 20 | 47 | 81,5 | environ la moitié du total annoncé (PFU, dividendes, ISF, plancher) ; jugement | basse |
| Glucksmann-recurrent | 14,5 | 5 | 12 | 23 | < 10 % (jugement) | basse |
| Glucksmann-unique | 39 | 15 | 30 | 50 | < 10 % | basse |
| Le Pen, énergie | 13,1 | 0,5 | 5 | 13 | ≈ 1/3 | basse |
| Le Pen, fortune et entreprises | 10 | 0,3 | 5,3 | 10,8 | ≈ 0 | très basse |
| Polony | 28,7 | 10 | 19 | 38 | < 15 % (jugement) | basse |
| Philippe, économies | 47,3 | 19 | 33 | 52 | < 5 % | très basse |
| Retailleau, économies | 68,2 | 22 | 43 | 65 | < 5 % entre lignes ; agences/effectifs recouvrement interne à la ligne | très basse |
| Lisnard, économies | 83,5 | 25 | 55 | 86 | ≈ 5 % (agences qui versent des aides) ; jugement | très basse |

Les bornes viennent en majorité du jugement, surtout pour les économies, l’impôt sur le revenu et la CSG, l’IS sur le chiffre d’affaires et l’impôt sur la fortune financière. La somme des bornes hautes par bloc n’est pas un scénario joint. Aucune évaluation indépendante du budget 2027 de La France insoumise n’a été trouvée.

### Sources de la contre-expertise
- `pfu_base` Cour des comptes (2026) : « les produits du PFU ont représenté 0,6 % du PIB et rapporté 7,5 Md€ au titre de l’impôt sur le revenu, et 10,1 Md€ de prélèvements sociaux » https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Fiscalite-du-patrimoine_0.pdf
- `rcm` DGFiP Statistiques n°41 : « 53 Md€ à 70 Md€ en un an (+ 32,1 %) » https://www.impots.gouv.fr/sites/default/files/media/9_statistiques/0_etudes_et_stats/0_publications/dgfip_statistiques/2025/num41_11/dgfip_stat_41.pdf
- `ipp_div` IPP note n°46 : « baisse de 40 % des dividendes déclarés » https://www.ipp.eu/wp-content/uploads/2019/10/n46-notesIPP-octobre2019.pdf
- `cae_pfu` CAE Focus 147 (2026) : « serait négatif (-0,7 Md€) » http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf
- `cae_floor` CAE Focus 147 (2026) : « d’assiette de 70 % en réaction à la taxe » http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf
- `cae_isf` CAE Focus 147 (2026) : « ISF théorique : 7,9 Md€ » http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf
- `cae_exil` CAE Focus 118 (2025) : « entre 0,02 et 0,23 % des hauts patrimoines français » https://cae-eco.fr/static/pdf/Focus_118_emigration_fiscale_250725_v2.pdf
- `cae_succ` CAE note 69 (2021) : « Assiette 2, Barème 2 (19) » https://cae-eco.fr/static/pdf/cae-note069.pdf
- `sen_20` Sénat rapport n°689 (estimation Zucman citée) : « environ 20 milliards d’euros, avec une marge d’erreur de 5 milliards d’euros » https://www.senat.fr/rap/l24-689/l24-6891.pdf
- `sen_2` Sénat rapport n°689 (majorité sénatoriale, avis défavorable) : « représenter que 2 à 3 milliards d’euros » https://www.senat.fr/rap/l24-689/l24-6891.pdf
- `crest` Bach, Bozio, Guillouzouic, Malgouyres (CREST WP 2025-11) : « Personal taxes remain progressive until the top 0.1% » https://crest.science/RePEc/wpstorage/2025-11.pdf
- `pib` iFRAP (think tank libéral), reprenant le cadrage PLF de fin de gestion 2026 : « PIB 2026 de 3 051,4 » https://www.ifrap.org/budget-et-fiscalite/2026-un-deficit-public-55-du-pib
- `idep_crit` Institut de l’Entreprise (think tank patronal), 2026 : « ne rapporte que si l’on supprime les » https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf
- `cee` Cour des comptes, CEE (2024) : « l’ordre de 6 Md€ par an en moyenne pour les années 2022 et 2023 » https://www.ccomptes.fr/sites/default/files/2024-09/20240917-Certificats-economie-energie_0.pdf
- `edf` Economie Matin (presse), communiqué EDF du 10/12/2026 : « EDF versera 500 millions d’euros de dividende à l’État pour 2026 » https://www.economiematin.fr/edf-acompte-dividende-etat-exercice-2026-500-millions
- `niches` Sénat, reprenant le rapport Guillaume (IGF, 2011) : « environ 13 milliards d'euros sur 40 milliards seraient peu » https://www.senat.fr/
- `df` FIPECO (2026) : « 105,6 Md€ en 2025 » https://www.fipeco.fr/
- `rgpp` Inspections générales, bilan de la RGPP (2012) : « 11,9 Mds€. Par ailleurs, les suppressions d’emplois » https://www.vie-publique.fr/files/rapport/pdf/297428.pdf
- `agences` Sénat, commission d’enquête agences (2025) : « financements publics pour les opérateurs était de 80,6 milliards » https://www.senat.fr/rap/r24-807-1/r24-807-122.html
- `lavarde` Public Sénat (2025), rapporteure de la commission d’enquête : « Ce n’est pas la coquille qui fait le coût de l’action publique » https://www.publicsenat.fr/actualites/parlementaire/tous-ceux-qui-annoncent-des-milliards-deuros-deconomies-en-parlant-des-agences-mentent-un-peu-aux-francais-pointe-la-senatrice-christine-lavarde
- `masse` Cour des comptes, masse salariale publique (2026) : « 17,4 Md€ d’économies sur la masse salariale publique » https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf
- `igf` IGF, aides aux entreprises (2024) : « environ 88 milliards d’euros » https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2024/2023-M-105-03_Rapport_Aides_aux_entreprises.pdf


## Fiches par mesure

### `ret-chom-solid` — B. Retailleau

**Ce qui vient des sources**

- Assiette ou repère : Unédic : dépenses totales 46,6 Md€ (2026) ; IJ maladie 12,1 Md€ (DREES 2024) ; le « 45 Md€ d’allocations » de Retailleau n’est pas retrouvé tel quel ([Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026)) — « Les dépenses totales de l’Unédic augmenteraient, passant de 46,6 Md€ en 2026 à 48,5 Md€ en 2028 »
- [CAE, note n°90](https://cae-eco.fr/static/pdf/CAE090_Assurance-chomage_260414.pdf), 04/2026 : « pour un euro économisé du fait de la réduction de la durée, les changements de comportements permettent d’espérer 50 centimes d’économies supplémentaires »
- [Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026), 10/2026 : « Les dépenses totales de l’Unédic augmenteraient, passant de 46,6 Md€ en 2026 à 48,5 Md€ en 2028 »
- [DREES, dépenses de santé édition 2025](https://www.drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2025%20-%20Les%20indemnit%C3%A9s%20journali%C3%A8res.pdf), 2025 : « au titre de la maladie (soit 12,1 milliards d’euros) »
- Précédent, [Allemagne, depuis Hartz 2005 (part conjoncturelle non isolée)](https://bundesbank.de/resource/blob/707502/d94ae2b416a2b52439989a85607b1925/472B63F073F071307366337C94F8C870/2015-04-evolution-data.pdf) : prévu — ; constaté dépenses publiques liées au marché du travail de 4 % à 2,5 % du PIB
- Précédent, [Suède 1994-1998](https://www.econ.ku.dk/Kalender/seminarerepru/epru04032011/UMB_FiscalConsol__2_.pdf) : prévu programme de 7,5 % du PIB (dépenses et recettes) ; constaté transferts aux ménages 34,6 Md SEK et subventions 8,1 Md SEK sur 125,5

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 7,5 / 16,5 / 30. Effectif 25,5 sous la borne haute (30) ; central 16,5 issu surtout de le calcul de l’auditeur.

### `ret-cotis` — B. Retailleau

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Coût = annonce.

### `ret-etat-col` — B. Retailleau

**Ce qui vient des sources**

- Assiette ou repère : FPE hors justice, intérieur, armées, recherche : 220 000 départs d’ici 2032 ; 50 % de non-remplacement tous versants = 18,2 Md€ ([Cour des comptes 2026](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf)) — « à une assiette de départs prévisibles estimée à 220 000 emplois »
- [Cour des comptes, note structurelle masse salariale](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf), 21/09/2026 : « à une assiette de départs prévisibles estimée à 220 000 emplois »
- [Sénat, commission d’enquête n°807](https://www.senat.fr/rap/r24-807-1/r24-807-122.html), 01/07/2025 : « une réduction de 8 % des coûts de personnel et de fonctionnement - volontariste, mais atteignable sur une période de plusieurs années - réduirait leur coût de 2,2 milliards d'euros »
- [Public Sénat (position de la rapporteure)](https://www.publicsenat.fr/actualites/parlementaire/tous-ceux-qui-annoncent-des-milliards-deuros-deconomies-en-parlant-des-agences-mentent-un-peu-aux-francais-pointe-la-senatrice-christine-lavarde), 03/07/2025 : « « 540 millions d’euros d’économies » possibles sur le fonctionnement, « une vision très volontariste » »
- [Fipeco](https://www.fipeco.fr/pdf/CotisEPSP.pdf), 2026 : « Ces cotisations des employeurs sont égales à 78,3 % (en 2025) du traitement brut »
- Précédent, [RGPP 2007-2012](https://www.fonction-publique.gouv.fr/files/files/ArchivePortailFP/www.fonction-publique.gouv.fr/files/files/publications/hors_collections/20120925-rapport-bilan-RGPP_sans-annexes.pdf) : prévu 15 Md€ (12,3 à fin 2012) ; constaté 11,9 Md€ bruts à fin 2012, ≈3 % de la dépense État+opérateurs ; coûts induits non suivis
- Précédent, [Baisse de la DGF 2014-2018 puis contrats de Cahors](https://www.senat.fr/rap/r21-806/r21-8066.html) : prévu 13,14 Md€ de baisse de dotation ; constaté effet surtout sur l’investissement ; Cahors jugé d’impact plus modéré, non quantifié
- Précédent, [Royaume-Uni 2010-2014, effectifs civils](https://www.nao.org.uk/wp-content/uploads/2015/06/Central-government-staff-costs-Summary.pdf) : prévu environ -23 % visés ; constaté -18 % (492 000 à 405 000), 2,29 Md£ économisés
- Précédent, [Suède 1994-1998](https://www.econ.ku.dk/Kalender/seminarerepru/epru04032011/UMB_FiscalConsol__2_.pdf) : prévu programme de 7,5 % du PIB (dépenses et recettes) ; constaté transferts aux ménages 34,6 Md SEK et subventions 8,1 Md SEK sur 125,5

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 33 / 57,5 / 87,2. Central 58, haut 87 ; effectif 64 à 11 % du central. Les précédents (Royaume-Uni, Suède) excluent de juger le total irréaliste.
- Remarques : Catégorie : formation, énergies subventionnées, MaPrimeRénov’, dépenses fiscales des associations ne sont pas de la consommation publique. L’État ne peut imposer les effectifs territoriaux.

### `ret-fraude-fisc` — B. Retailleau

**Ce qui vient des sources**

- Assiette ou repère : écart de conformité TVA France : 12,1 Md€ (2023), 16,5 (2024, estimation rapide) ; fraude, erreurs et défaillances comprises ([Commission européenne / CASE](https://case-research.eu/app/uploads/2025/12/vat-gap-in-europe-KP0125054ENN-1.pdf)) — « VAT compliance gap (EUR m) 12 823 13 056 8 093 10 670 12 121 16 451 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « rendement compris entre 1,35 et 3,8 Md€. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1,5 / 2,5 / 4. La décote 0,45 suffit.

### `ret-fraude-soc` — B. Retailleau

**Ce qui vient des sources**

- Assiette ou repère : fraude sociale estimée ≈14 Md€ (2025), 680 M€ recouvrés ([HCFiPS 01/2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf)) — « de 14 Md€, contre 13 Md€ lors de l’évalua »
- [HCFiPS](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf), 13/01/2026 : « le recouvrement est toujours limité. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 2 / 3,5 / 5. La décote suffit ; la fraude à 4 Md€ suppose de multiplier par six le recouvré.

### `ret-immig-prestations` — B. Retailleau

**Ce qui vient des sources**

- Assiette ou repère : AME 1,2 Md€ de crédits ; 5 ans de séjour : 2,8 Md€ (Montaigne cité par le candidat) ([fiche 9](https://www.avecretailleau.fr/api/media/file/20261011_Fiches_presse_comptes_publics_mise_en_page%20%281%29.pdf)) — « Cinq ans de séjour et de travail pour les prestations »
- [Institut Montaigne](https://www.institutmontaigne.org/presidentielle-2022/legislatives-2022/les-republicains/instaurer-un-minimum-de-5-ans-sur-le-territoire-pour-toucher-les-prestations-sociales-financees-en-dehors-des-cotisations-salariales-2), 2022 : « l’économie potentiellement générée par cette mesure s’établirait à 2,1 Md€ sur les allocations familiales et les aides au logement »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 2 / 3,5 / 5. La décote suffit ; la source principale (OID) est un observatoire militant.

### `ret-impots-prod` — B. Retailleau

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Idem.

### `ret-menages` — B. Retailleau

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Non recoupé.

### `ret-regalien` — B. Retailleau

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Non rouvert.

### `ret-retraites` — B. Retailleau

**Ce qui vient des sources**

- Assiette ou repère : dépenses retraites 388,4 Md€ (2023) ([Cour des comptes 2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf)) — « les dépenses du système de retraites se sont établies à 388,4 Md€ »
- [Cour des comptes, situation des retraites](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf), 02/2025 : « Son recul d’un an (65 ans au lieu de 64) rapporterait jusqu’à 8,4 Md€ en 2035 [...] un recul rapporterait jusqu’à 17,7 Md€ »
- Précédent, [Réforme 2010 (60→62 ans)](https://drees.solidarites-sante.gouv.fr/sites/default/files/2020-08/cp_dd6.pdf) : prévu 14 Md€ d’économies de pensions ; constaté report : +1,2 à 1,5 Md€ invalidité et +0,6 Md€ minima sociaux (≈15 % de fuite)

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 9 / 14 / 20. 20,6 à la borne haute ; Agirc-Arrco et régimes spéciaux non vérifiables.
- Remarques : Vérifier le double compte gestion avec ret-fraude-soc.

### `ret-zero-cotis` — B. Retailleau

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Masse des heures au-delà de 1623 h non établie.

### `lisn-accise-elec` — D. Lisnard

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Non recoupé.

### `lisn-aides-ent` — D. Lisnard

**Ce qui vient des sources**

- Assiette ou repère : 82 Md€ d’aides ciblées (2023) ; 187 Md€ avec exonérations générales et TVA réduite ([HCSP 2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-07-16%20-%20Rapport%20Aides%20aux%20entreprises/HCSP-2026-RAPPORT-AIDES-ENTREPRISES.pdf)) — « Ce premier périmètre, estimé à 82 milliards selon notre lecture des données du budget exécuté en 2023 »
- [IGF, revue de dépenses](https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2024/2023-M-105-03_Rapport_Aides_aux_entreprises.pdf), 2024 : « La mission a travaillé sur un périmètre restreint d’aides (environ 23 Md€) »
- [Fondation iFRAP](https://www.ifrap.org/la-revue/la-verite-sur-les-aides-aux-entreprises), 09/2024 : « Supprimer les aides aux entreprises signifierait tout simplement alourdir les prélèvements obligatoires des entreprises de 120 milliards »
- Précédent, [Canada 1995, revue des programmes](https://www.budget.canada.ca/archives/budget95/binb/budget1995-eng.pdf) : prévu subventions aux entreprises -60 % (3,8 à 1,5 Md$ en 1997-98) ; constaté montant PRÉVU au budget ; réalisé non vérifié
- Précédent, [Suède 1994-1998](https://www.econ.ku.dk/Kalender/seminarerepru/epru04032011/UMB_FiscalConsol__2_.pdf) : prévu programme de 7,5 % du PIB (dépenses et recettes) ; constaté transferts aux ménages 34,6 Md SEK et subventions 8,1 Md SEK sur 125,5

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 8 / 21 / 32. 30 est sous la borne haute.

### `lisn-capitalisation` — D. Lisnard

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. 3 points de cotisation (CCSS : point déplafonné 10,7 au RG) ≈ 30-32.

### `lisn-contrib-locale` — D. Lisnard

**Ce qui vient des sources**

- Assiette ou repère : TH résidences principales : 21,8 Md€ ; 20 % les plus aisés : 9,3 ([CAE](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf)) — « Rendement net ≈ 21,8 Md€ »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Même logique mais en restreignant l’assiette aux déciles 9–10 »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 5 / 9 / 21,8. Barème non publié. Un impôt 'universel' peut aller du niveau TH 20 % aisés (9,3) à la TH complète (21,8) ; 7 (effectif 6) est plutôt bas.

### `lisn-cotis` — D. Lisnard

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Barème non publié.

### `lisn-etat` — D. Lisnard

**Ce qui vient des sources**

- Assiette ou repère : FPE hors justice, intérieur, armées, recherche : 220 000 départs d’ici 2032 ; 50 % de non-remplacement tous versants = 18,2 Md€ ([Cour des comptes 2026](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf)) — « à une assiette de départs prévisibles estimée à 220 000 emplois »
- [Cour des comptes, note structurelle masse salariale](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf), 21/09/2026 : « à une assiette de départs prévisibles estimée à 220 000 emplois »
- [Sénat, commission d’enquête n°807](https://www.senat.fr/rap/r24-807-1/r24-807-122.html), 01/07/2025 : « une réduction de 8 % des coûts de personnel et de fonctionnement - volontariste, mais atteignable sur une période de plusieurs années - réduirait leur coût de 2,2 milliards d'euros »
- [Public Sénat (position de la rapporteure)](https://www.publicsenat.fr/actualites/parlementaire/tous-ceux-qui-annoncent-des-milliards-deuros-deconomies-en-parlant-des-agences-mentent-un-peu-aux-francais-pointe-la-senatrice-christine-lavarde), 03/07/2025 : « « 540 millions d’euros d’économies » possibles sur le fonctionnement, « une vision très volontariste » »
- [Fipeco](https://www.fipeco.fr/pdf/CotisEPSP.pdf), 2026 : « Ces cotisations des employeurs sont égales à 78,3 % (en 2025) du traitement brut »
- Précédent, [RGPP 2007-2012](https://www.fonction-publique.gouv.fr/files/files/ArchivePortailFP/www.fonction-publique.gouv.fr/files/files/publications/hors_collections/20120925-rapport-bilan-RGPP_sans-annexes.pdf) : prévu 15 Md€ (12,3 à fin 2012) ; constaté 11,9 Md€ bruts à fin 2012, ≈3 % de la dépense État+opérateurs ; coûts induits non suivis
- Précédent, [Royaume-Uni 2010-2014, effectifs civils](https://www.nao.org.uk/wp-content/uploads/2015/06/Central-government-staff-costs-Summary.pdf) : prévu environ -23 % visés ; constaté -18 % (492 000 à 405 000), 2,29 Md£ économisés
- Précédent, [Suède 1994-1998](https://www.econ.ku.dk/Kalender/seminarerepru/epru04032011/UMB_FiscalConsol__2_.pdf) : prévu programme de 7,5 % du PIB (dépenses et recettes) ; constaté transferts aux ménages 34,6 Md SEK et subventions 8,1 Md SEK sur 125,5

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 20 / 40 / 63. Effectif 47,5 à 19 % du central ; ventilation 30/28/15 reconstituée (hypothèse).

### `lisn-fraude` — D. Lisnard

**Ce qui vient des sources**

- Assiette ou repère : fraude sociale estimée ≈14 Md€ (2025), 680 M€ recouvrés ([HCFiPS 01/2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf)) — « de 14 Md€, contre 13 Md€ lors de l’évalua »
- [HCFiPS](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf), 13/01/2026 : « le recouvrement est toujours limité. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 2,5 / 4 / 6. 6 reste sous le haut.

### `lisn-immig` — D. Lisnard

**Ce qui vient des sources**

- [Institut Montaigne](https://www.institutmontaigne.org/presidentielle-2022/legislatives-2022/les-republicains/instaurer-un-minimum-de-5-ans-sur-le-territoire-pour-toucher-les-prestations-sociales-financees-en-dehors-des-cotisations-salariales-2), 2022 : « l’économie potentiellement générée par cette mesure s’établirait à 2,1 Md€ sur les allocations familiales et les aides au logement »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1 / 3 / 6. Décote suffisante.

### `lisn-impots-prod` — D. Lisnard

**Ce qui vient des sources**

- [Lisnard, programme](https://www.unenouvelleenergie.fr/questions/que-ferait-david-lisnard-des-200-milliards-d-economies/), 2026 : « 60 % rendus aux actifs en pouvoir d’achat net, soit 120 milliards, 20 % en baisse des impôts de production, soit 40 milliards »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Coût = annonce ; net d'IS plus faible d'environ 15-20 % (non vérifié), sous le seuil.

### `lisn-ir-menages` — D. Lisnard

**Ce qui vient des sources**

- Assiette ou repère : 1 point de CSG activité = 12,16 Md€ (2027) ; CSG totale 18,42 Md€/point ([CCSS oct. 2026, tableau 6](https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf)) — « Activité 11 760 12 030 11 740 12 160 »
- [CCSS](https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf), 10/2026 : « Activité 11 760 12 030 11 740 12 160 »
- [Lisnard (parti Nouvelle Énergie)](https://www.unenouvelleenergie.fr/a-lyon-le-souffle-de-lespoir-15-000-francais-reunis-autour-de-david-lisnard/), 13/12/2026 : « Une baisse de trois points de la CSG sur les revenus du travail, de 9,2 % à 6,2 %, pour augmenter directement le salaire net. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 31 / 33 / 36,5. 1) 3 points x 12 160 M€ = 36,5 Md€ brut (vérifié). 2) Retour d'IR lié à la part déductible : environ -3 (hypothèse non vérifiée), d'où 33. Même le brut le plus bas (2,6 points = 31,6) reste > 2 fois le modèle. La ligne à 15 inclut aussi des allègements aux ménages.
- Remarques : La note du modèle dit déjà 'probablement inférieur à son coût'.

### `lisn-regalien` — D. Lisnard

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. 0,5 point de PIB.

### `lisn-retraites` — D. Lisnard

**Ce qui vient des sources**

- Assiette ou repère : dépenses retraites 388,4 Md€ (2023) ([Cour des comptes 2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf)) — « les dépenses du système de retraites se sont établies à 388,4 Md€ »
- [Cour des comptes, situation des retraites](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf), 02/2025 : « Son recul d’un an (65 ans au lieu de 64) rapporterait jusqu’à 8,4 Md€ en 2035 [...] un recul rapporterait jusqu’à 17,7 Md€ »
- Précédent, [Réforme 2010 (60→62 ans)](https://drees.solidarites-sante.gouv.fr/sites/default/files/2020-08/cp_dd6.pdf) : prévu 14 Md€ d’économies de pensions ; constaté report : +1,2 à 1,5 Md€ invalidité et +0,6 Md€ minima sociaux (≈15 % de fuite)

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 14 / 20 / 28. 65 ans 8,4 + 43,5 ans ≈3 + sous-indexation des hautes pensions cumulée 5-12.

### `lisn-successions` — D. Lisnard

**Ce qui vient des sources**

- Assiette ou repère : 7,1 Md€ sur 13,4 Md€ de droits de succession en 2018 (53 %) ([Cour des comptes 2024, annexe 7](https://www.ccomptes.fr/sites/default/files/2024-09/20240925-Droits-de-succession--_1.pdf)) — « Le montant des droits de succession acquitté par les héritiers en ligne directe, soit les enfants de la personne décédée, est de 7,1 Md€ »
- [FIPECO](https://www.fipeco.fr/fiche/Les-imp%C3%B4ts-sur-le-patrimoine-des-m%C3%A9nages), 2026 : « ont rapporté 21,1 Md€ en 2025, dont 16,1 Md€ pour les droits de successions et 5,0 Md€ »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 8,5 / 9 / 13,5. 16,1 x (7,1/13,4) = 8,5 Md€ (2025), ~9 en 2027. Haut : 8,5 + la totalité des donations (5,0), borne maximale. 18 dépasse ce maximum.
- Remarques : Coût surestimé, défavorable au candidat.

### `lisn-transferts` — D. Lisnard

**Ce qui vient des sources**

- Assiette ou repère : Unédic : dépenses totales 46,6 Md€ (2026) ; IJ maladie 12,1 Md€ (DREES 2024) ; le « 45 Md€ d’allocations » de Retailleau n’est pas retrouvé tel quel ([Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026)) — « Les dépenses totales de l’Unédic augmenteraient, passant de 46,6 Md€ en 2026 à 48,5 Md€ en 2028 »
- [CAE, note n°90](https://cae-eco.fr/static/pdf/CAE090_Assurance-chomage_260414.pdf), 04/2026 : « pour un euro économisé du fait de la réduction de la durée, les changements de comportements permettent d’espérer 50 centimes d’économies supplémentaires »
- [Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026), 10/2026 : « Les dépenses totales de l’Unédic augmenteraient, passant de 46,6 Md€ en 2026 à 48,5 Md€ en 2028 »
- [DREES, dépenses de santé édition 2025](https://www.drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2025%20-%20Les%20indemnit%C3%A9s%20journali%C3%A8res.pdf), 2025 : « au titre de la maladie (soit 12,1 milliards d’euros) »
- Précédent, [Allemagne, depuis Hartz 2005 (part conjoncturelle non isolée)](https://bundesbank.de/resource/blob/707502/d94ae2b416a2b52439989a85607b1925/472B63F073F071307366337C94F8C870/2015-04-evolution-data.pdf) : prévu — ; constaté dépenses publiques liées au marché du travail de 4 % à 2,5 % du PIB
- Précédent, [Suède 1994-1998](https://www.econ.ku.dk/Kalender/seminarerepru/epru04032011/UMB_FiscalConsol__2_.pdf) : prévu programme de 7,5 % du PIB (dépenses et recettes) ; constaté transferts aux ménages 34,6 Md SEK et subventions 8,1 Md SEK sur 125,5

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 6 / 13 / 24. Invérifiable faute de paramètres.

### `ABSENT-lfi-conscription` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : neuf mois, SMIC revalorisé (annonce du candidat) ([L'Avenir en commun (livre LFI)](https://melenchon2027.fr/programme/livre/)) — « rémunéré au SMIC revalorisé pendant neuf mois »
- [Institut Montaigne](https://www.institutmontaigne.org/presidentielle-2022/jean-luc-melenchon/mettre-en-place-une-conscription-citoyenne-de-9-mois-remuneree-au-smic-pour-les-moins-de-25-ans/), 2022 : « pour un scénario médian de 19 Md€ »
- [Institut Montaigne (rémunérations)](https://www.institutmontaigne.org/presidentielle-2022/jean-luc-melenchon/mettre-en-place-une-conscription-citoyenne-de-9-mois-remuneree-au-smic-pour-les-moins-de-25-ans/), 2022
- [Cour des comptes](https://www.vie-publique.fr/files/rapport/pdf/295374.pdf), 09/2024 : « La Cour estime quant à elle, en première analyse, les coûts de fonctionnement du SNU entre 3,5 et 5 milliards d’euros. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 11 / 18 / 20. Calcul : 680 000 conscrits x 9/12 = 510 000 équivalents-années ; soldes 10,8 + encadrement, formation, vie courante 6,5-8 = 17-19. Bas : coûts bruts annoncés par la campagne 2022 (11,4 ; 7,4 net), repris par la page IM. SNU = plancher seulement.
- Remarques : Le livre chargé localement provient du corpus existant (aucune requête vers melenchon2027.fr).

### `lfi-an1-capital` et `lfi-an1-pfu` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : ≈37 Md€ de dividendes déclarés par les ménages (2022) ([France Stratégie 2023](https://www.strategie-plan.gouv.fr/files/files/Publications/Rapport/fs-2023-rapport-isf-quatrieme_rapport_complet_17octobre_2.pdf)) — « pour un total estimé de 37 milliards d’euros en 2022 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Rendement brut (borne basse) qui ne tient pas compte d’une réduction de l’assiette en réaction à l’impôt. »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « ISF théorique : 7,9 Md€ ; gain additionnel net de l’IFI : 5,6 Md€. Analyse statique. »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Dans l’hypothèse où l’assiette taxable reviendrait à son niveau de 2017 (pré-PFU), le rendement serait négatif (-0,7 Md€). »
- [Conseil constitutionnel 2012-654 DC, cons. 33](https://www.conseil-constitutionnel.fr/decision/2012/2012654DC.htm), 09/08/2012 : « sans l'assortir d'un dispositif de plafonnement ou produisant des effets équivalents »
- [CAE, Focus 118 (Suède/France)](https://cae-eco.fr/static/pdf/Focus_118_emigration_fiscale_250725_v2.pdf), 07/2025 : « une expatriation supplémentaire à long terme comprise entre 0,02 et »
- Précédent, [Barémisation des dividendes 2013](https://www.ipp.eu/wp-content/uploads/2019/10/n46-notesIPP-octobre2019.pdf) : prévu +0,4 Md€ ; constaté -0,9 Md€
- Précédent, [ISF→IFI 2018](https://www.strategie-plan.gouv.fr/files/files/Publications/Rapport/fs-2023-rapport-isf-quatrieme_rapport_complet_17octobre_2.pdf) : prévu perte pérenne ; constaté ISF 2017 : 4,2 Md€ ; perte estimée 4,5 Md€ en 2022

**Ce qui relève du calcul ou du jugement de l’auditeur**

- ISF climatique, fourchette 4 / 7,5 / 15 (confiance basse) : barème 2027 non publié ; 10 annoncés restent plausibles.
- Fin du PFU, fourchette -3 / 3 / 6,5 (confiance moyenne) : environ 9,5 si personne ne réagit (l’annonce de 9 est alors exacte), 3,4 si l’assiette baisse de 20 %, -2,6 de 40 % (comme en 2013). Les 3,2 du CAE ne sont pas un plafond : ils actualisent un coût de 2018 sur une assiette plus petite.
- Remarques : ISF renforcé : pas de plafonnement précisé dans les textes LFI lus, or le CC l'exige à barème élevé.

### `lfi-an1-cvae-is` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : IS au taux normal : bénéfices 253,75 Md€ (2024) ([CAE](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf)) — « bénéfices soumis au taux normal de 25 % en 2024, soit 253,75 Md€ »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « En retenant l’élasticité la plus haute ε=1, le rendement est de 11,9 Md€ »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 4 / 5,5 / 7. Montants modestes au regard de l'assiette.

### `lfi-an1-fraude` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : écart de conformité TVA France : 12,1 Md€ (2023), 16,5 (2024, estimation rapide) ; fraude, erreurs et défaillances comprises ([Commission européenne / CASE](https://case-research.eu/app/uploads/2025/12/vat-gap-in-europe-KP0125054ENN-1.pdf)) — « VAT compliance gap (EUR m) 12 823 13 056 8 093 10 670 12 121 16 451 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « rendement compris entre 1,35 et 3,8 Md€. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1 / 2 / 3,5. L'annonce est déjà prudente ; lui appliquer 0,45 est une double décote.

### `lfi-an1-holdings-succ` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : DMTG successions 16,1 Md€ 2025 (résumé de recherche, non ouvert) ; 15 Md€ tous DMTG dans la simulation CAE 2021 ([CAE note 69](https://cae-eco.fr/static/pdf/cae-note069.pdf)) — « Dans le système actuel, les recettes sont de 15 milliards d'euros. »
- [CAE, note 69](https://cae-eco.fr/static/pdf/cae-note069.pdf), 12/2021 : « engendrerait des droits supplémentaires de l’ordre de 19 milliards d’euros. »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Rendement brut de 18 Md€ issu du simulateur du World Inequality Lab, ramené à 5,5 Md€ en supposant une perte d’assiette de 70 % en réaction à la taxe. »
- [OFCE, document de travail 6-2026](https://www.ofce.fr/wp/2026/6/v0/OFCEWP2026-6.pdf), 05/2026 : « on ne peut réellement départager les chiffres avancés par les uns ou les autres (15 à 20 milliards d’une part, 5 milliards d’autre part) »
- [Sénat, commission des finances, PPL impôt plancher (l24-689)](https://www.senat.fr/rap/l24-689/l24-689_mono.html), 2025 : « celui-ci n'atteindrait plus que 2 ou 3 milliards d'euros. »
- [Conseil constitutionnel 2012-654 DC, cons. 33](https://www.conseil-constitutionnel.fr/decision/2012/2012654DC.htm), 09/08/2012 : « sans l'assortir d'un dispositif de plafonnement ou produisant des effets équivalents »
- [Blandhol (Norvège, document de travail, modèle)](https://cblandhol.github.io/JMP/blandhol_JMP.pdf), 2025 : « long-run wealth tax revenue falls by more than »
- [Programme L'Avenir en commun (candidat)](https://melenchon2027.fr/programme/livre/), 2026 : « Introduire une garantie d’impôt de 2 % sur le patrimoine des centimillionaires, dite « taxe Zucman », et rétablir une exit tax renforcée »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 12 / 25 / 40. Taxe >100 M€ (plancher différentiel + exit tax, sans plafonnement mentionné) : bas 3 (IS imputé), haut 20 (Zucman/OFCE), central 11 (milieu). Successions : bas 9, haut 20 (CAE 9 à 19 + héritage maximal), central 14. Total 12/25/40 ; effectif 28,3 : écart 12 %, non significatif.
- Remarques : 

### `lfi-an1-multinat` — J.-L. Mélenchon

**Ce qui vient des sources**

- [EU Tax Observatory](https://www.taxobservatory.eu/wp-content/uploads/2021/06/TaxObservatory_Report_Tax_Deficit_June2021.pdf), 06/2021 : « France 4.3 16.0 26.1 39.2 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Hypothèse : maintien constant des comportements d’optimisation fiscale en l’absence de réforme. »
- [CB News (amendements sénatoriaux)](https://www.cbnews.fr/digital/plf-2027-les-senateurs-veulent-alourdir-taxation-geants-du-numerique), 2026 : « le dispositif pourrait générer entre 3,5 et 4 milliards d'euros de recettes »
- Précédent, [Contribution sur la rente inframarginale 2023](https://www.senat.fr/rap/r23-685/r23-685_mono.html) : prévu 12,3 Md€ (LFI 2023) ; constaté environ 0,6 Md€ (valeur vue en résumé de recherche, non revérifiée dans le texte)

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 3 / 8 / 14. Écart central ≈25 % (limite du seuil). Superprofits permanents à 5 Md€ fragile ; universelle à 5 Md€ prudente face à l'Observatoire fiscal ; GAFAM +3,9 = hypothèse haute.

### `lfi-an1-niches` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : 459 dépenses fiscales ; ≈92 Md€ (105,6 à méthode constante) ([FIPECO (think tank F. Ecalle)](https://fipeco.fr/pdf/Niches2026.pdf)) — « le montant des dépenses fiscales, qui était de 75,3 Md€ en 2017, a dépassé les 100 Md€ en 2024 pour atteindre 105,6 Md€ en 2025 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Rendement brut : 18 Md€. (Pas d’intégration d’effets de comportement). »
- [Comité Guillaume (IGF), rapport 2011](https://www.vie-publique.fr/files/rapport/pdf/114000528.pdf), 06/2011 : « 19 % des mesures évaluées sont considérées comme inefficaces »
- [FIPECO, liste PLF 2027 (think tank)](https://fipeco.fr/pdf/Niches2026.pdf), 29/10/2026 : « On compte 20 niches fiscales d’un coût supérieur à 1,0 Md€ »
- Précédent, [Rabot 2011-2012](https://www.senat.fr/rap/r11-064/r11-0645.html) : prévu plan sur deux ans ; constaté 6,7 Md€ sur les dispositifs évalués par le rapport Guillaume

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 7 / 18 / 32. Méthode identique aux deux (aucune liste) : bas = rabot 2011-2012 réalisé (6,7) ; central = part inefficace (19 % de 105,6 ≈ 20, moins réactions) ; haut = en plus un quart des dispositifs peu efficients (47 %). 22 (effectif 17,8) conforme au central.
- Remarques : Transposition d'une évaluation de 2011. Principales niches PLF 2027 (CIR 7,3 ; domicile 7,1 ; pensions 5,3 ; restauration 4,8 ; travaux 4,7 ; Dutreil 3,8 ; épargne salariale 3,1) : 36 Md€ politiquement lourds.

### `lfi-an1-rachats-crypto` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : 34,8 Md€ de rachats du CAC 40 en 2025 ; taxes actuelles 532 M€ ([IDEP ; Assemblée nationale](https://www.assemblee-nationale.fr/dyn/opendata/RINFANR5L17B3189.html)) — « Sur la seule année 2025, le rendement de ces taxes s’établit à 532 millions d’euros »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,4 / 1,2 / 2,5. 2,5 Md€ de plus = ×5 le produit actuel. Aucun rendement publié pour les crypto-actifs : invérifiable.

### `lfi-an1-ttf` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : TTF 2,53 Md€ en 2025 ([Cour des comptes via liberta.press (presse)](https://liberta.press/2026/09/25/taxe-transactions-financieres-cour-comptes/)) — « 2,53 milliards d’euros collectés en 2025 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Chiffrage supposant une application internationale de la taxe, limitant les possibilités de contournement. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1 / 2,2 / 4. La décote 0,5 suffit ; pas de décote additionnelle.

### `lfi-ap-dividendes` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : ≈37 Md€ de dividendes déclarés par les ménages (2022) ([France Stratégie 2023](https://www.strategie-plan.gouv.fr/files/files/Publications/Rapport/fs-2023-rapport-isf-quatrieme_rapport_complet_17octobre_2.pdf)) — « pour un total estimé de 37 milliards d’euros en 2022 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Dans l’hypothèse où l’assiette taxable reviendrait à son niveau de 2017 (pré-PFU), le rendement serait négatif (-0,7 Md€). »
- [IPP, note 46](https://www.ipp.eu/wp-content/uploads/2019/10/n46-notesIPP-octobre2019.pdf), 10/2019 : « La réforme de 2013 prévoyait des recettes fiscales de 400 millions d’euros, alors qu’après prise en compte des réponses comportementales observées, elle a conduit à des pertes de recettes [...] de 900 millions d’euros. »
- Précédent, [Barémisation des dividendes 2013](https://www.ipp.eu/wp-content/uploads/2019/10/n46-notesIPP-octobre2019.pdf) : prévu +0,4 Md€ ; constaté -0,9 Md€

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 5 / 10. 19 Md€ supposent ≈50 % de prélèvement supplémentaire sur la totalité des dividendes des ménages (déjà imposés à 31,4 %), sans réaction, et après suppression du PFU comptée ailleurs.
- Retenu : 5 (central), la fin du prélèvement forfaitaire frappant la même assiette.
- Remarques : Montant du comparateur. Taux marginaux cumulés (IR 14 tranches + ce prélèvement) potentiellement >100 %.

### `lfi-ap-exo-hautes` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : RGDU : 3,2 % du salaire en moyenne entre 2 et 3 SMIC ; ≈156-175 Md€ de masse salariale → ≈5-5,5 Md€ ([calcul de l'auditeur : formule officielle + déciles Insee 2025 (D7=2 850 €, D9=4 441 €), 16-18 M EQTP supposés](https://entreprendre.service-public.gouv.fr/vosdroits/F24542)) — « L’allègement de cotisations ne s’applique plus à partir d’une rémunération égale à 3 Smic . »
- [Groupe LFI, amendement n°1240 au PLFSS 2027](https://www.assemblee-nationale.fr/dyn/17/amendements/3211/AN/1240), 16/10/2026 : « Cette mesure permettra immédiatement de retrouver 6 milliards d’euros de recettes pour la Sécurité sociale. »
- [Cour des comptes, RALFSS 2025, graphique 16](https://www.ccomptes.fr/sites/default/files/2025-05/20250526-RALFSS-2025-Maitriser-dynamique-allegements-generaux-de-cotisations-sociales.pdf), 05/2025 : « il devient résiduel au-delà de 2,5 Smic (moins de 0,2 Md€ par tranche de dixième de Smic). »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 4,5 / 6 / 7. Le propre chiffrage LFI d'octobre 2026 est de 6 Md€ ; la Cour situe l'ancien barème, plus généreux, à ≈8 Md€ au-dessus de 2 SMIC ; calcul RGDU : ≈5 Md€.
- Remarques : 20 Md€ = montant du comparateur. Avant effets sur l'emploi et l'IS.

### `lfi-ap-ir-gains` et `lfi-ap-ir-csg` — J.-L. Mélenchon

**Ce qui vient des sources**

- [Amendement I-1648](https://www.assemblee-nationale.fr/dyn/17/amendements/1906A/AN/1648), 10/2025 : rendement annoncé de 5,2 Md€ (simulateur LexImpact de l’Assemblée).
- [Amendement n° 141](https://www.assemblee-nationale.fr/dyn/17/amendements/3609/AN/141), 10/12/2026 : mêmes taux, « plusieurs milliards d'euros de recettes supplémentaires », aucune CSG dans le dispositif.
- [Institut Montaigne (2022, IR seul, taux marginal de 65 %)](https://www.institutmontaigne.org/presidentielle-2022/jean-luc-melenchon/rendre-limpot-sur-le-revenu-plus-progressif-avec-un-bareme-a-14-tranches/), 2022 : « le rendement de l’impôt sur le revenu serait majoré d’environ 4,7 Md€ par an »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Solde IR, fourchette (bas / central / haut) : -4 / 3 / 6. Recalcul sur les données DGFiP : 3,8 sans réaction.
- Répartition : -6,6 de baisses et +11,8 de hausses, calées sur les 5,2 annoncés.
- CSG progressive : non chiffrée, aucun barème 2027.

### `lfi-ap-mutuelles` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : prestations des complémentaires 43,4 Md€ (2025), dont 33,5 en CSBM ([DREES](https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/Les%20d%C3%A9penses%20de%20sant%C3%A9%20en%202025_0.pdf)) — « les dépenses de santé prises en charge par les OC s’élèvent à 43,4 milliards d’euros »
- [DREES, rapport 2026 sur les organismes complémentaires](https://drees.solidarites-sante.gouv.fr/publications-communique-de-presse-documents-de-reference/rapports/261210-rapport-2026-organismes-complementaires), 10/12/2026 : « Les organismes complémentaires ont collecté 48,7 Md€ de cotisations en santé (hors taxes) en 2025 »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 20 / 23 / 45. Recette plausible comme transfert partiel. MAIS la dépense en face (16 Md€ avec 100 000 soignants + 10) ne couvre pas 43 Md€ de prestations : si '100 % Sécu' complet, coût sous-estimé d'environ 20 Md€ (à auditer côté dépenses).
- Remarques : Le taux 0,85 sur la recette, 1,0 sur la dépense, est asymétrique pour un simple transfert.

### `lfi-cades` — J.-L. Mélenchon

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 0 / 0. Transfert interne APU, neutralisé à juste titre.

### `lfi-conso-an1` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : 1 point = environ 2,1 Md€ (2017) ([Assemblée nationale](https://www.assemblee-nationale.fr/dyn/docs/RAPPANR5L15B0273-tIII-a26.raw)) — « toutes fonctions publiques confondues, un coût annuel brut »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 20 / 22 / 25. 10 x 2,1 = 21, actualisé ~22 (calcul propre) contre 17 ; au niveau du bloc +14 %, sous le seuil.
- Remarques : Brut employeur, même convention que polony-enseignants.

### `lfi-conso-ap` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : remboursements +18,8 Md€ ([HCAAM 2022](https://www.strategie-plan.gouv.fr/files/files/Publications/2021%20SP/2022-01-14%20-%20HCAAM%20-%20Quatre%20sc%C3%A9narios%20polaires%20d%27%C3%A9volution%20de%20l%27articulation/rapport_hcaam-_quatre_scenarios_articulation_amo-amc_-_janvier_2022_0.pdf)) — « Une telle augmentation représenterait, à comportements de recours des patients et d’offre in- changés, un coût de 18,8 Md € »
- [HCAAM / DREES](https://www.strategie-plan.gouv.fr/files/files/Publications/2021%20SP/2022-01-14%20-%20HCAAM%20-%20Quatre%20sc%C3%A9narios%20polaires%20d%27%C3%A9volution%20de%20l%27articulation/rapport_hcaam-_quatre_scenarios_articulation_amo-amc_-_janvier_2022_0.pdf), 01/2022 : « mais un coût total pour les finances publiques de 22,5 milliards d’euros »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 20 / 28 / 34. HCAAM 22,5 (~28 en € 2026, actualisation propre) + 100 000 soignants (~6, non vérifié), à comparer aux blocs conso-ap + part Sécu de transf-ap (26-28).

### `lfi-pole-bancaire` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : financements aux SNF 2229,5 Md€, +3,9 % (~+85 Md€/an), dont crédit bancaire 1451 Md€ (~+52) ([Banque de France](https://www.banque-france.fr/fr/statistiques/credit/financement-des-entreprises-2026-10))
- [BEI](https://www.eib.org/press/all/2026-024-powering-europe-eib-group-invests-a-record-eur100-billion-to-support-shared-prosperity-security-and-european-values), 2026 : « record €100 billion in annual financing »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Signal non retenu : source Banque de France non enregistrable (403) ; central issu d'un calcul propre.
- Remarques : Effet économique (bénéfice) et non coût ; plan pluriannuel publié des 4 filières : 60,9 Md€ tous financeurs.

### `lfi-regul` — J.-L. Mélenchon

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 1,2 / 2,5. Dépend d'un nombre de régularisations et de salaires non publiés ; écart <1 Md€.

### `lfi-ret-an1` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : 4,2 Md€ de dépenses par année d'âge (5,8 avec cotisations perdues), 2035, € 2024 ([Cour des comptes 02/2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf)) — « L’avancée d’un an de cet âge (63 ans au lieu de 64) représenterait une dépense supplémentaire pour le système des retraites de 5,8 Md€ en 2035. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 8,4 / 9 / 10. Même calcul : 9.
- Remarques : moteur.ts : retraitesDeltaAge alimente le PIB potentiel (thetaRet 0,35 % par an), la friction de chômage et les recettes induites sur le PIB. Le coût saisi doit donc être la dépense de pensions seule : ni cotisations ni autres recettes.

### `lfi-ret-ap` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : 4,2 Md€/an d'âge (5,8 avec cotisations) ([Cour des comptes 02/2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf)) — « L’avancée d’un an de cet âge (63 ans au lieu de 64) représenterait une dépense supplémentaire pour le système des retraites de 5,8 Md€ en 2035. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 45 / 60 / 85. Âge seul : 4 ans x 4,2 = 17 (vérifié) ; 40 annuités et minimum SMIC sans évaluation enregistrée. Aucun écart établi (repère Montaigne 2022 non enregistré).
- Remarques : Légèrement sous-estimé probable.

### `lfi-transf-an1` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : 63,3 % des 18-25 ans autonomes fiscalement (2022) ([HCFEA 2026](https://hcfea.gouv.fr/sites/hcfea/files/2026-10/Fiche%202%20-%20PF-AL-IR%20VF.pdf)) — « En 2022, 63,3 % des jeunes de 18 à 25 ans sont autonomes fiscalement »
- [Institut Montaigne (2022, à 1063 €)](https://www.institutmontaigne.org/presidentielle-2022/jean-luc-melenchon/financer-lautonomie-des-jeunes-detaches-du-foyer-fiscal-parental-grace-a-la-garantie-dautonomie/), 2022

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Signal non retenu : une seule source (Institut Montaigne), pas de seconde évaluation.
- Remarques : Plausible exprimé pour la seule garantie ; effectif_median = bloc entier.

### `lfi-transf-ap` — J.-L. Mélenchon

**Ce qui vient des sources**

- Assiette ou repère : 560 000 foyers non recourants au RSA ; 940 000 recourants (T4 2021, champ) ([DREES 2026](https://drees.solidarites-sante.gouv.fr/publications-communique-de-presse/etudes-et-resultats/260506-non-recours-au-rsa-fin-2021))

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Signal non retenu : aucune évaluation indépendante au seuil de 60 %.
- Remarques : Faire chiffrer par microsimulation.

### `ABSENT-rn-sectorielles` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : 3 Md€ (2027) dans le contre-budget ([RN, contre-budget 2027](https://back.deputes-rn.fr/wp-content/uploads/2026/10/GRN_CONTRE_BUDGET_2027_DOSSIER.pdf)) — « Mesures sectorielles du programme présidentiel 3,000 »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 3 / 3 / 15. Dépense inscrite par le candidat. 3 Md€ vérifiés ; 15 en 2031 (note du modèle) non retrouvé dans les textes enregistrés.

### `rn-agences-etat` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : financements publics des opérateurs 77,0 Md€ (PLF 2025), dont personnel hors enseignement 14 Md€ ([Sénat 2025](https://www.senat.fr/rap/r24-807-1/r24-807-122.html)) — « le total des financements publics pour les opérateurs était de 80,6 milliards d’euros en loi de finances pour 2024 mais n’était plus que de 77,0 milliards d’euros »
- [Sénat, commission d’enquête n°807](https://www.senat.fr/rap/r24-807-1/r24-807-122.html), 01/07/2025 : « une réduction de 8 % des coûts de personnel et de fonctionnement - volontariste, mais atteignable sur une période de plusieurs années - réduirait leur coût de 2,2 milliards d'euros »
- [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « Suppression ou réinternalisation d’agences 10,1 B Suppose des suppressions de missions »
- Précédent, [RGPP 2007-2012](https://www.fonction-publique.gouv.fr/files/files/ArchivePortailFP/www.fonction-publique.gouv.fr/files/files/publications/hors_collections/20120925-rapport-bilan-RGPP_sans-annexes.pdf) : prévu 15 Md€ (12,3 à fin 2012) ; constaté 11,9 Md€ bruts à fin 2012, ≈3 % de la dépense État+opérateurs ; coûts induits non suivis

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 7 / 13,7 / 19,9. Ligne agences : 10,1 annoncés, 6,6 retenus, contre 2,2 (haut 4,9). Le reste repose sur le calcul de l’auditeur : non établi.
- Remarques : L’exonération de TF des bailleurs sociaux est une dépense fiscale/transfert local, pas de la consommation publique.

### `rn-aides-entreprises` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : compensation carbone 0,8 ; apprentissage 1,6 ; France Compétences 0,27 Md€ (annexe 2027) ([RN contre-budget](https://back.deputes-rn.fr/wp-content/uploads/2026/10/GRN-CONTRE-BUDGET-2027-DOSSIER.pdf)) — « Suppression des coûts indirects du carbone pour les activités électro-intensives exposées à la concurrence internationale »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1,8 / 2,3 / 2,7. Lignes budgétaires identifiables.

### `rn-aides-logement` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,3 / 0,6 / 1. Écart inférieur à 1 Md€.

### `rn-autoroutes` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : CA concessionnaires 13 Md€, dividendes 3,8 Md€ (2025) ([ART](https://www.autorite-transports.fr/actualites/aeroports-et-autoroutes-en-2025-les-trafics-et-les-chiffres-daffaires-progressent-les-resultats-nets-reculent/)) — « les dividendes versés diminuent de près de 15 %, à 3,8 milliards d’euros. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 1,5 / 4. Avant l'échéance des concessions (2031-2036, date non vérifiée en source ouverte), il faut racheter : indemnité et intérêts non chiffrés absorbent l'essentiel.

### `rn-capitalisation` — M. Le Pen

**Ce qui vient des sources**

- [RN, Euronews](https://fr.euronews.com/2026/11/17/dose-de-capitalisation-depart-de-60-a-62-ans-marine-le-pen-devoile-sa-reforme-des-retraite), 2026 : « un flux minimum de 12 milliards d'euros par an, versé à un fonds de capitalisation »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Réorientation de 1 % logement, FNAL, formation : dépenses financées non retirées ; non recoupé.

### `rn-cartels` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : commande publique recensée 233,3 Md€ (2024) ([contribution française OCDE (non ouverte)](https://one.oecd.org/document/DAF/COMP/WD%282026%2974/fr/pdf))
- [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « Cartels des marchés publics 5,8 B Rendement non chiffrable ex ante »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 0,5 / 2. Supposerait un surprix évitable de 2,5 % sur toute la commande publique, dès 2031, sans évaluation.

### `rn-chomage` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : ruptures conventionnelles ([Unédic](https://www.unedic.org/publications/etude-dimpact-de-la-reduction-de-la-duree-de-droit-post-rupture-conventionnelle)) — « Estimation des effets financiers et de leur montée en charge »
- [Unédic](https://www.unedic.org/publications/etude-dimpact-de-la-reduction-de-la-duree-de-droit-post-rupture-conventionnelle), 2026 : « < 5 M€ - 50 M€ - 500 M€ - 830 M€ »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,3 / 0,8 / 1,2. Ordre de grandeur plausible.

### `rn-collectivites-fonct` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : FPT : 1 607 h = 54 000 agents, 1,5 Md€ ; retour aux effectifs de 2014 = -140 000 ([Cour des comptes 2026](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf)) — « soit 54 000 agents, pour une économie de 1,5 Md€ en 2032. »
- [Cour des comptes, note structurelle masse salariale](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf), 21/09/2026 : « à une assiette de départs prévisibles estimée à 220 000 emplois »
- Précédent, [Baisse de la DGF 2014-2018 puis contrats de Cahors](https://www.senat.fr/rap/r21-806/r21-8066.html) : prévu 13,14 Md€ de baisse de dotation ; constaté effet surtout sur l’investissement ; Cahors jugé d’impact plus modéré, non quantifié

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 3 / 6 / 9. Effectifs et temps de travail 3-5, subventions et compétences 2-4. Libre administration : rien n’est automatique sans baisse de dotations.

### `rn-concurrence` — M. Le Pen

**Ce qui vient des sources**

- [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « amendes de concurrence, contributions des banques et des plateformes numériques »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 0,4 / 1. Amendes non pilotables ; écart <1 Md€.

### `rn-contrib-ue` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : PSR-UE 30,9 Md€ (2027) ; solde net comptable -9,5 Md€ (2025) ; retours 16,4 Md€ ([Sénat, note PSR-UE PLF 2027](https://www.senat.fr/fileadmin/cru-1794931274/Europe_et_international/Europe/Notes/Note_d_actualites_PSR-UEplf2027.pdf)) — « le solde net de la France est estimé à - 9,5 milliards d’euros »
- [Sénat, note PSR-UE](https://www.senat.fr/fileadmin/cru-1794931274/Europe_et_international/Europe/Notes/Note_d_actualites_PSR-UEplf2027.pdf), 2026 : « La négociation d’un rabais risquerait de se retourner contre la France »
- [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « davantage que la contribution nette de la France, de l’ordre de 9 Mds€ »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 2 / 9. 14,3 retenus en rupture contre un solde net comptable de 9,5 Md€.

### `rn-droits-prestations` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. IdE juge le permis gratuit sous-évalué ; pas de chiffrage tiers par ligne.

### `rn-energie-recettes` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : CEE ≈6 Md€/an (2022-2023) ([Cour des comptes](https://www.ccomptes.fr/sites/default/files/2024-09/20240917-Certificats-economie-energie_0.pdf)) — « Alors que le coût du dispositif des CEE atteint près de 6 Md€ par an sur 2022-2023 »
- [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « La rebudgétisation des certificats d’économie d’énergie (8,0 Mds€) et des certificats de production de biogaz (1,3 Md€) ne rapporte que si l’on supprime les programmes qu’ils financent »
- [Economie Matin (communiqué EDF)](https://www.economiematin.fr/edf-acompte-dividende-etat-exercice-2026-500-millions), 12/2026 : « verser 500 millions d’euros à l’État »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1 / 8 / 11 (contre-expertise : 0,5 / 5 / 13, retenue pour le signalement). CEE convertis en prélèvement budgétaire : ≈6 (0-8). TURPE : baisse de tarif réseau, pas une recette publique (0). EDF : +3,7 pour un dividende total de 0,5-1 Md€ et un prix national baissé : ≈1. Autres ≈1.
- Remarques : La CEE rebudgétisée est en fait un nouveau prélèvement ; contradictoire avec la promesse de baisse des prix.

### `rn-fraude-soc` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : fraude sociale estimée ≈14 Md€ (2025), 680 M€ recouvrés ([HCFiPS 01/2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf)) — « de 14 Md€, contre 13 Md€ lors de l’évalua »
- [HCFiPS](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-01-13%20-%20HCFiPS%20-%20note%20annuelle%20fraude%20sociale/HCFIPS%20-%20Synth%C3%A8se%20Fraude%20sociale%202025%20-%20Version%20finalis%C3%A9e_0.pdf), 13/01/2026 : « le recouvrement est toujours limité. »
- [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « Lutte contre les dépenses indues 9,5 B Rendement des contrôles non garanti »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 2 / 4 / 7. 14,67 annoncés contre 14 Md€ de fraude sociale TOTALE estimée et 0,68 recouvré ; haut 7 = moitié de l’estimation (hypothèse) ; effectif 7,3. Réserve : les « indus » incluent des erreurs, hors fraude.
- Remarques : Recoupe rn-sante (carte Vitale, indus).

### `rn-fraude-tva` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : écart de conformité TVA France : 12,1 Md€ (2023), 16,5 (2024, estimation rapide) ; fraude, erreurs et défaillances comprises ([Commission européenne / CASE](https://case-research.eu/app/uploads/2025/12/vat-gap-in-europe-KP0125054ENN-1.pdf)) — « VAT compliance gap (EUR m) 12 823 13 056 8 093 10 670 12 121 16 451 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Chiffrage conventionnel : hypothèse d’une hausse de 0,5 Md€ des montants de TVA redressés »
- [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « Le RN attend donc de cette seule mesure une fois et demie la totalité de la TVA qui échapperait »
- Précédent, [Italie, split payment 2015 (marchés publics)](https://www.finanze.gov.it/export/sites/finanze/.galleries/Documenti/Varie/Corte-dei-conti-2015-14-settembre-ore-19.38-3.pdf) : prévu +0,99 Md€/an ; constaté ≈+1 Md€ net (préliminaire 8 mois 2015)

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,5 / 3 / 6. 18 + 2,5 de facturation électronique dépasseraient l'écart total de TVA. La décote 0,45 reste insuffisante.
- Remarques : La DGFiP estime le manque à gagner à 6–10 Md€ (cité par le CAE).

### `rn-hlm` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : HLM hors APU ([Sénat r18-338](https://www.senat.fr/rap/r18-338/r18-33810.html)) — « En France, les HLM sont effectivement classés en dehors des administrations publiques. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 0 / 0. Le produit de vente revient aux bailleurs (hors APU) : 0 au sens de Maastricht. De plus non pérenne mais codé permanent.
- Remarques : Écart <1 Md€ : sous le seuil, mais erreur de principe.

### `rn-iff` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : ISF théorique complet 7,9 Md€ ; IFI 2,3 ([CAE](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf)) — « ISF théorique : 7,9 Md€ ; gain additionnel net de l’IFI : 5,6 Md€. Analyse statique. »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « ISF théorique : 7,9 Md€ ; gain additionnel net de l’IFI : 5,6 Md€. Analyse statique. »
- [Livret IA du groupe RN (candidat, antérieur à 2027)](https://back.deputes-rn.fr/wp-content/uploads/2025/02/WEB_GRN_LIVRET_IA.pdf), 02/2025 : « Son barème serait le même que celui de »
- Précédent, [ISF→IFI 2018](https://www.strategie-plan.gouv.fr/files/files/Publications/Rapport/fs-2023-rapport-isf-quatrieme_rapport_complet_17octobre_2.pdf) : prévu perte pérenne ; constaté ISF 2017 : 4,2 Md€ ; perte estimée 4,5 Md€ en 2022

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : -1 / 1,5 / 3,5. Barème de l'IFI, résidence principale et actifs professionnels exonérés, taux réduit de moitié (entreprises non stratégiques FR/UE), exonération des secteurs stratégiques ; l'IFI (2,3) disparaît. Rétablir tout l'ISF ne rapporte que 5,6 (CAE) : 5 nets paraissent hors d'atteinte. Central = jugement.
- Remarques : Aucun plancher, exit tax ni plafonnement mentionnés dans les textes RN lus. Barème et modulations tirés d'un livret de 02/2025 (URL reconstituée du nom de fichier) ; non repris dans le contre-budget d'octobre 2026, qui confirme seulement 5 Md€ et, sur la page de campagne, l'exclusion de l'immobilier et des biens professionnels.

### `rn-immig-asile` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 0,5 / 1. Écart inférieur à 1 Md€.

### `rn-immig-national` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : AME→AMU 1,1 ; visa soins 1,0 ; étudiants 1,1 (annexe 2027) ([RN](https://back.deputes-rn.fr/wp-content/uploads/2026/10/GRN-CONTRE-BUDGET-2027-DOSSIER.pdf)) — « Remplacement de l'AME par l'AMU »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,8 / 2 / 3. Décote suffisante.

### `rn-immig-pref-ue` — M. Le Pen

**Ce qui vient des sources**

- [Institut Montaigne](https://www.institutmontaigne.org/presidentielle-2022/legislatives-2022/les-republicains/instaurer-un-minimum-de-5-ans-sur-le-territoire-pour-toucher-les-prestations-sociales-financees-en-dehors-des-cotisations-salariales-2), 2022 : « l’économie potentiellement générée par cette mesure s’établirait à 2,1 Md€ sur les allocations familiales et les aides au logement »
- [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « se heurtent quant à elles au principe constitutionnel d’égalité »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 2 / 6 / 9. 0 en médian (cohérent). Rupture : 6,3 (cohérent) ; « 100 % » : 18,1 très au-dessus. La condition de 5 ans travaillés est plus stricte que le champ Montaigne.

### `rn-impots-prod` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Coût = annonce ; retour d'IS non vérifié.

### `rn-is-ca` — M. Le Pen

**Ce qui vient des sources**

- [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « IS assis sur le chiffre d’affaires 7,5 B Assiette nouvelle, conventions fiscales »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Chiffrage s’appuie sur l’écart moyen de taxation observé »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 2 / 4,6. Les conventions fiscales priment sur la loi interne ; le rendement unilatéral est très incertain.

### `rn-prix-electricite` — M. Le Pen

**Ce qui vient des sources**

- [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « Le prix national de l’électricité est comptabilisé comme une baisse de dépenses de 9,3 Mds€ sans mécanisme explicité. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 0 / 2. Cohérent en médian (palier D). En rupture/100 %, 7 à 9,3 Md€ sont retenus sans mécanisme.
- Remarques : Catégorie inadaptée : régulation de prix, pas une aide supprimée.

### `rn-rachats-actions` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : 34,8 Md€ de rachats CAC 40 en 2025 ([IDEP (Lettre Vernimmen)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf)) — « Les sociétés du CAC 40 ont racheté 34,8 Mds€ de leurs propres titres en 2025. »
- [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « Le rendement affiché suppose donc de prélever le tiers de ces montants sans aucune réaction des entreprises la première année »
- [Bersingéco](https://img1.wsimg.com/blobby/go/65161c13-9a53-4a2b-b14f-eb8b783e98e3/downloads/a704fe07-0739-401f-8639-b56097dd6b31/Bersing%C3%A9co%20-%20Contre_budget_RN%20-%206%20octobre%2026.pdf), 06/10/2026 : « Aucune entreprise ne rachèterait ses actions dans de telles conditions. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,3 / 1 / 3. Effectif 2027 (12,1×0,78=9,4 Md€) contre central ≈1 Md€ l'année 1. En régime permanent (0,27) : cohérent.
- Remarques : profil[0]=35,6 ; recette ponctuelle.

### `rn-recettes-diverses` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,5 / 1,5 / 2,5. Rapatriés fiscaux 0,9 et récupérations d'aides non documentés, en partie ponctuels.

### `rn-renovation` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : MaPrimeRénov’ ; Retailleau y prend 2 Md€ ([fiches Retailleau](https://www.avecretailleau.fr/api/media/file/20261011_Fiches_presse_comptes_publics_mise_en_page%20%281%29.pdf)) — « Transition : MaPrimeRénov’ 2,0 »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1 / 2 / 2,5. Ligne budgétaire réelle.

### `rn-retraites` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : 4,2 Md€ de dépenses par année d'âge (5,8 avec cotisations perdues), 2035, € 2024 ([Cour des comptes 02/2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf)) — « L’avancée d’un an de cet âge (63 ans au lieu de 64) représenterait une dépense supplémentaire pour le système des retraites de 5,8 Md€ en 2035. »
- [RN via Public Sénat](https://www.publicsenat.fr/actualites/politique/presidentielle-2027-que-contient-la-reforme-des-retraites-presentee-par-marine-le-pen), 17/11/2026 : « Le coût brut de la réforme est évalué par le RN à 18,6 milliards d’euros en 2032. »
- [RN via Public Sénat](https://www.publicsenat.fr/actualites/politique/presidentielle-2027-que-contient-la-reforme-des-retraites-presentee-par-marine-le-pen), 17/11/2026 : « 5,8 milliards d’euros grâce au plancher de 160 trimestres et 2,7 milliards grâce au renforcement de la décote »
- [Institut de l'Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 10/2026 : « chiffrage largement sous-évalué selon de nombreux »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 9,5 / 13 / 18,6. Calcul propre. 1) Même méthode que l'abrogation : âge moyen supposé 61 (entre 60 et 62) => 3 années x 4,2 = 12,6. 2) Recoupement : brut RN 18,6 moins la moitié des compensations de règles (8,5/2), non démontrées => 14. Central 13 ; bas = RN net (9,5), haut = brut.
- Remarques : moteur.ts : retraitesDeltaAge alimente le PIB potentiel (thetaRet 0,35 % par an), la friction de chômage et les recettes induites sur le PIB. Le coût saisi doit donc être la dépense de pensions seule : ni cotisations ni autres recettes. Le delta d'âge du moteur (-1,2) est un plancher identique à l'abrogation.

### `rn-sante-efficience` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : dépenses indues et coûts hospitaliers non détaillés ([Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf)) — « Aucune mesure détaillée »
- [Institut de l’Entreprise](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « Coûts hospitaliers et parcours 8,3 B Aucune mesure détaillée »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 5 / 9 / 14. Lignes non détaillées ; ampleur non réfutée par une source chiffrée.

### `rn-taxe-embauche` — M. Le Pen

**Ce qui vient des sources**

- [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « La taxe de 1 000 € par an sur l’embauche d’un salarié extra-européen est comptée comme une recette de 1 Md€, sans aucune perte d’emploi. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,2 / 0,6 / 1. Suppose ≈1 million de salariés taxés ; effectif non vérifié ; risque d'égalité de traitement UE. Écart <1 Md€.

### `rn-taxe-transferts` — M. Le Pen

**Ce qui vient des sources**

- Assiette ou repère : envois de fonds bruts sortants 17,9 Md€ (2025), toutes destinations ([Banque de France](https://www.banque-france.fr/system/files/2026-07/BDP2025_web.pdf)) — « dont envois de fonds des travailleurs 345 17 914 - 17 569 »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0,2 / 0,6 / 1,2. 14 % × ≈13,7 Md€ suppose zéro contournement. Médian déjà à 0 (palier D) ; concerne le seul scénario 100 %.

### `rn-ticpe` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. IdE : 3,9 sur toute la période, déjà appliqué.

### `rn-tva-energie` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Institut Montaigne 2022 ~10-11 (non ouvert) ; IdE retient 12,2 ; sensible au prix du pétrole.

### `rn-tva-pnc` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Liste des 100 produits non chiffrée par un tiers ; IdE retient 3,5.

### `rn-ue-douanes` — M. Le Pen

**Ce qui vient des sources**

- [Institut de l'Entreprise (think tank d'entreprises)](https://www.institut-entreprise.fr/wp-content/uploads/2026/10/Analyse-primaire-contre-budget-RN-Note-de-contexte-IDEP.pdf), 06/10/2026 : « Baisse unilatérale de la contribution (13,1), droits de douane, fiscalité du tabac »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Droits nets français non vérifiés ; 0 en médian.

### `rn-ue-tabac` — M. Le Pen

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Aucune évaluation ouverte ; 0 en médian.
- Remarques : sousType 'fraude' applique 0,45 à une harmonisation fiscale.

### `polony-creches-fonctionnement` — N. Polony

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Non rouvert.

### `polony-enseignants` — N. Polony

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Assiette Cour des comptes reprise du modèle (non rouverte).

### `polony-niches` — N. Polony

**Ce qui vient des sources**

- Assiette ou repère : 459 dépenses fiscales ; ≈92 Md€ (105,6 à méthode constante) ([FIPECO (think tank F. Ecalle)](https://fipeco.fr/pdf/Niches2026.pdf)) — « le montant des dépenses fiscales, qui était de 75,3 Md€ en 2017, a dépassé les 100 Md€ en 2024 pour atteindre 105,6 Md€ en 2025 »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Rendement brut : 18 Md€. (Pas d’intégration d’effets de comportement). »
- [Comité Guillaume (IGF), rapport 2011](https://www.vie-publique.fr/files/rapport/pdf/114000528.pdf), 06/2011 : « 19 % des mesures évaluées sont considérées comme inefficaces »
- [FIPECO, liste PLF 2027 (think tank)](https://fipeco.fr/pdf/Niches2026.pdf), 29/10/2026 : « On compte 20 niches fiscales d’un coût supérieur à 1,0 Md€ »
- Précédent, [Rabot 2011-2012](https://www.senat.fr/rap/r11-064/r11-0645.html) : prévu plan sur deux ans ; constaté 6,7 Md€ sur les dispositifs évalués par le rapport Guillaume

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 7 / 18 / 32. Méthode identique aux deux (aucune liste) : bas = rabot 2011-2012 réalisé (6,7) ; central = part inefficace (19 % de 105,6 ≈ 20, moins réactions) ; haut = en plus un quart des dispositifs peu efficients (47 %). 30 contre central 18 (+27 % en effectif) ; reste sous le haut.
- Remarques : Transposition d'une évaluation de 2011. Principales niches PLF 2027 (CIR 7,3 ; domicile 7,1 ; pensions 5,3 ; restauration 4,8 ; travaux 4,7 ; Dutreil 3,8 ; épargne salariale 3,1) : 36 Md€ politiquement lourds.

### `polony-patrimoine` — N. Polony

**Ce qui vient des sources**

- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Rendement brut de 18 Md€ issu du simulateur du World Inequality Lab, ramené à 5,5 Md€ en supposant une perte d’assiette de 70 % en réaction à la taxe. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 2 / 4 / 6. Dans l'ordre de grandeur des leviers CAE ; barème non publié.

### `polony-salaires-250` — N. Polony

**Ce qui vient des sources**

- Assiette ou repère : 1 point de CSG activité = 12,16 Md€ (2027) ; CSG totale 18,42 Md€/point ([CCSS oct. 2026, tableau 6](https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf)) — « Activité 11 760 12 030 11 740 12 160 »
- [Polony, projet](https://www.npolony.fr/projet/mesures), 2026 : « par un basculement d’une partie des cotisations sociales salariales et patronales vers une CSG à assiette élargie »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Plancher net privé seulement. Le candidat annonce un financement par bascule vers CSG élargie (non chiffrée) : le modèle compte un coût non financé. À l'inverse le secteur public est omis (ordre de +10 Md€, hypothèse non vérifiée).
- Remarques : Problème de classement : transfert financé traité en baisse d'impôt sèche.

### `ABSENT-gluck-service` — R. Glucksmann

**Ce qui vient des sources**

- Assiette ou repère : service universel obligatoire, civique possible ; 10 mois (defense.ts) ([franceinfo](https://www.franceinfo.fr/replay-radio/8h30-fauvelle-dely/plan-de-trump-pour-l-ukraine-retour-du-service-militaire-et-desunion-de-la-gauche-le-8-30-franceinfo-de-raphael-glucksmann_7606847.html)) — « un service universel »
- [Cour des comptes](https://www.vie-publique.fr/files/rapport/pdf/295374.pdf), 09/2024 : « La Cour estime quant à elle, en première analyse, les coûts de fonctionnement du SNU entre 3,5 et 5 milliards d’euros. »
- [Sénat (rapporteur spécial)](https://www.senat.fr/rap/r22-406/r22-406_mono.html), 2023 : « on obtient un coût total de 1,75 milliard d'euros »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1,8 / 3,5 / 19. 803 000 x 10/12 = 670 000 équivalents-années ; indemnité non publiée. Plancher retenu : SNU Cour 3,5 (dispositif bien plus court).

### `gluck-aides-ent` — R. Glucksmann

**Ce qui vient des sources**

- Assiette ou repère : 82 Md€ d’aides ciblées (2023) ; 187 Md€ avec exonérations générales et TVA réduite ([HCSP 2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-07-16%20-%20Rapport%20Aides%20aux%20entreprises/HCSP-2026-RAPPORT-AIDES-ENTREPRISES.pdf)) — « Ce premier périmètre, estimé à 82 milliards selon notre lecture des données du budget exécuté en 2023 »
- [IGF, revue de dépenses](https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2024/2023-M-105-03_Rapport_Aides_aux_entreprises.pdf), 2024 : « La mission a travaillé sur un périmètre restreint d’aides (environ 23 Md€) »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 3 / 8 / 12. Dans le haut de la fourchette IGF (3-10) : la décote de 0,75 suffit.

### `gluck-cepic` — R. Glucksmann

**Ce qui vient des sources**

- Assiette ou repère : 500 plus grandes fortunes : 1 228 Md€ (2024, Challenges) ([Sénat l24-689](https://www.senat.fr/rap/l24-689/l24-689_mono.html)) — « le patrimoine des 500 personnes les plus aisés, selon Challenges , serait en 2024 de 1 228 milliards »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Rendement brut de 18 Md€ issu du simulateur du World Inequality Lab, ramené à 5,5 Md€ en supposant une perte d’assiette de 70 % en réaction à la taxe. »
- [OFCE, document de travail 6-2026](https://www.ofce.fr/wp/2026/6/v0/OFCEWP2026-6.pdf), 05/2026 : « on ne peut réellement départager les chiffres avancés par les uns ou les autres (15 à 20 milliards d’une part, 5 milliards d’autre part) »
- [Sénat, commission des finances, PPL impôt plancher (l24-689)](https://www.senat.fr/rap/l24-689/l24-689_mono.html), 2025 : « celui-ci n'atteindrait plus que 2 ou 3 milliards d'euros. »
- [Conseil constitutionnel 2012-654 DC, cons. 34](https://www.conseil-constitutionnel.fr/decision/2012/2012654DC.htm), 09/08/2012 : « la création d'une contribution exceptionnelle sur la fortune exigible au titre de la seule année 2012 »
- [CAE, Focus 118 (Suède/France)](https://cae-eco.fr/static/pdf/Focus_118_emigration_fiscale_250725_v2.pdf), 07/2025 : « une expatriation supplémentaire à long terme comprise entre 0,02 et »
- [Blandhol (Norvège, document de travail, modèle)](https://cblandhol.github.io/JMP/blandhol_JMP.pdf), 2025 : « long-run wealth tax revenue falls by more than »
- [Livret 100 jours (candidat)](https://glucks2027.fr/wp-content/uploads/2026/11/livret_100_jours_revolution_ecologique_accessible.pdf), 09/11/2026 : « nous financerons par une recette exceptionnelle, une seule année »
- Précédent, [ISF→IFI 2018](https://www.strategie-plan.gouv.fr/files/files/Publications/Rapport/fs-2023-rapport-isf-quatrieme_rapport_complet_17octobre_2.pdf) : prévu perte pérenne ; constaté ISF 2017 : 4,2 Md€ ; perte estimée 4,5 Md€ en 2022

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 15 / 32 / 50. Aucune évaluation directe de la CEPIC. Haut : méthode Zucman sans érosion notable (20±5 à 2 % ⇒ ≈50 à 5 %). Bas : érosion CAE 70 % (≈15). Central = milieu, sans choisir un camp. Érosion moindre qu'en annuel : assiette constatée à une date, peu de temps pour réagir ou partir ; mais aucune date de référence publiée, donc anticipation possible. Écart 39 contre 32 : 18 %, non significatif.
- Remarques : Risque de censure (résultat 0) non inclus : le précédent 2012 portait sur un taux ≤1,8 % net de l'ISF. Ni plafonnement, ni exit tax, ni plancher dans le livret.

### `gluck-csg` — R. Glucksmann

**Ce qui vient des sources**

- Assiette ou repère : 1 point de CSG activité = 12,16 Md€ (2027) ; CSG totale 18,42 Md€/point ([CCSS oct. 2026, tableau 6](https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf)) — « Activité 11 760 12 030 11 740 12 160 »
- [Glucksmann, franceinfo](https://www.franceinfo.fr/replay-radio/le-vrai-du-faux/augmenter-les-salaires-en-taxant-les-plus-gros-heritages-la-proposition-de-raphael-glucksmann-est-elle-realiste_8076284.html), 2026 : « Ça nous permettra de récupérer 15 milliards d'euros que nous transfèrerons directement sur la fiche de paie »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Barème non disponible ; équivaut à ~1,2 point d'activité.

### `gluck-ecolo-kerosene-intl` — R. Glucksmann

**Ce qui vient des sources**

- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « À noter que l’incertitude de ce chiffrage est élevée. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1,5 / 2,5 / 5. Fourchette hors contrainte juridique ; à palier C égal (0,9 contre 0,72), aucun écart.

### `gluck-ecolo-national` — R. Glucksmann

**Ce qui vient des sources**

- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Résultat : 3,5 Md€ si aligné sur le taux aviation de loisir, et jusqu’à 6,1 Md€ si aligné avec le taux de l’essence. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1,5 / 3 / 4. Le kérosène des vols intérieurs seul est faible ; le total tient avec billets et autres niches.
- Remarques : Détail de la mesure à vérifier.

### `gluck-emprunt-ue` — R. Glucksmann

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 0 / 5 / 10. Palier C à 35 % ≈ 5 Md€/an ; la décote suffit.
- Remarques : NGEU France non rouvert.

### `gluck-heritages` — R. Glucksmann

**Ce qui vient des sources**

- Assiette ou repère : DMTG ≈15 Md€ (base CAE) ([CAE note 69](https://cae-eco.fr/static/pdf/cae-note069.pdf)) — « Dans le système actuel, les recettes sont de 15 milliards d'euros. »
- [CAE, note 69](https://cae-eco.fr/static/pdf/cae-note069.pdf), 12/2021 : « les droits supplémentaires seraient de l’ordre de 9 milliards d’euros. »
- [CAE, Focus 147, annexe D3/D4](http://cae-eco.fr/static/pdf/Focus_147_Synthese_Fipu_261008.pdf), 08/10/2026 : « Le CPO estime à 1,3 Md€ la réduction de dépense fiscale résultant du passage de l’exonération Dutreil de 75 % à 50 %. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 5 / 8 / 13. Une réforme d'assiette portant sur toutes les successions vaut ≈9 Md€ ; limitée à >2 M€ + plus-values latentes (aucun chiffrage connu du CAE en 2021), central 8.
- Remarques : Base CAE ancienne (2021) ; les DMTG ont augmenté depuis, d'où la confiance basse.

### `gluck-inv-pub` — R. Glucksmann

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Coût = enveloppe annoncée ; répartition nationale/UE hypothétique.

### `gluck-retraites` — R. Glucksmann

**Ce qui vient des sources**

- Assiette ou repère : 4,2 Md€ de dépenses par année d'âge (5,8 avec cotisations perdues), 2035, € 2024 ([Cour des comptes 02/2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf)) — « L’avancée d’un an de cet âge (63 ans au lieu de 64) représenterait une dépense supplémentaire pour le système des retraites de 5,8 Md€ en 2035. »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 8,4 / 9 / 10. 2 années (64->62) x 4,2 = 8,4 Md€2024, ~9 €2026. Valeur commune avec LFI. Pénibilité non chiffrée pour les deux.
- Remarques : moteur.ts : retraitesDeltaAge alimente le PIB potentiel (thetaRet 0,35 % par an), la friction de chômage et les recettes induites sur le PIB. Le coût saisi doit donc être la dépense de pensions seule : ni cotisations ni autres recettes.

### `gluck-superprofits` — R. Glucksmann

**Ce qui vient des sources**

- [Livret 100 jours (candidat)](https://glucks2027.fr/wp-content/uploads/2026/11/livret_100_jours_revolution_ecologique_accessible.pdf), 09/11/2026 : « nous défendrons la création d’une taxe sur les superprofits »
- Précédent, [Contribution sur la rente inframarginale 2023](https://www.senat.fr/rap/r23-685/r23-685_mono.html) : prévu 12,3 Md€ (LFI 2023) ; constaté environ 0,6 Md€ (valeur vue en résumé de recherche, non revérifiée dans le texte)

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 3 / 8 / 12. Fourchette hors contrainte juridique ; à palier C égal (central 8×0,35=2,8 contre 2,18), aucun écart significatif.
- Remarques : Le livret vise les superprofits pétroliers et gaziers au niveau européen, sans montant ni affectataire : les 8 Md€ sont une hypothèse du comparateur, plutôt élevée ; libellé 'multinationales' à vérifier.

### `ABSENT-phil-service-national` — É. Philippe

**Ce qui vient des sources**

- Assiette ou repère : 600 000 jeunes/an ; durée et indemnité non publiées ([programme Philippe](https://www.edouardphilippe.fr/programme/defense)) — « 600 000 jeunes par an »
- [Cour des comptes](https://www.vie-publique.fr/files/rapport/pdf/295374.pdf), 09/2024 : « La Cour estime quant à elle, en première analyse, les coûts de fonctionnement du SNU entre 3,5 et 5 milliards d’euros. »
- [Sénat (rapporteur spécial)](https://www.senat.fr/rap/r22-406/r22-406_mono.html), 2023 : « on obtient un coût total de 1,75 milliard d'euros »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 1,3 / 2,6 / 19. Calcul : SNU Cour 3,5 Md€ x 600/800 = 2,6 (plancher retenu) ; Sénat 1,75 x 600/800 = 1,3 (séjour seul). Haut : type conscription au SMIC.

### `phil-aides-ent` — É. Philippe

**Ce qui vient des sources**

- Assiette ou repère : 82 Md€ d’aides ciblées (2023) ; 187 Md€ avec exonérations générales et TVA réduite ([HCSP 2026](https://www.strategie-plan.gouv.fr/files/files/Publications/2026/2026-07-16%20-%20Rapport%20Aides%20aux%20entreprises/HCSP-2026-RAPPORT-AIDES-ENTREPRISES.pdf)) — « Ce premier périmètre, estimé à 82 milliards selon notre lecture des données du budget exécuté en 2023 »
- [IGF, revue de dépenses](https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2024/2023-M-105-03_Rapport_Aides_aux_entreprises.pdf), 2024 : « La mission a travaillé sur un périmètre restreint d’aides (environ 23 Md€) »
- [Fondation iFRAP](https://www.ifrap.org/la-revue/la-verite-sur-les-aides-aux-entreprises), 09/2024 : « Supprimer les aides aux entreprises signifierait tout simplement alourdir les prélèvements obligatoires des entreprises de 120 milliards »
- Précédent, [Canada 1995, revue des programmes](https://www.budget.canada.ca/archives/budget95/binb/budget1995-eng.pdf) : prévu subventions aux entreprises -60 % (3,8 à 1,5 Md$ en 1997-98) ; constaté montant PRÉVU au budget ; réalisé non vérifié
- Précédent, [Suède 1994-1998](https://www.econ.ku.dk/Kalender/seminarerepru/epru04032011/UMB_FiscalConsol__2_.pdf) : prévu programme de 7,5 % du PIB (dépenses et recettes) ; constaté transferts aux ménages 34,6 Md SEK et subventions 8,1 Md SEK sur 125,5

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 10 / 24 / 38. 37,5 est à la borne haute : une ambition « canadienne » le justifierait.
- Remarques : La baisse d’impôts de production gagée est comptée à 100 %.

### `phil-chomage` — É. Philippe

**Ce qui vient des sources**

- Assiette ou repère : Unédic : dépenses totales 46,6 Md€ (2026) ; IJ maladie 12,1 Md€ (DREES 2024) ; le « 45 Md€ d’allocations » de Retailleau n’est pas retrouvé tel quel ([Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026)) — « Les dépenses totales de l’Unédic augmenteraient, passant de 46,6 Md€ en 2026 à 48,5 Md€ en 2028 »
- [CAE, note n°90](https://cae-eco.fr/static/pdf/CAE090_Assurance-chomage_260414.pdf), 04/2026 : « pour un euro économisé du fait de la réduction de la durée, les changements de comportements permettent d’espérer 50 centimes d’économies supplémentaires »
- [Unédic, prévisions financières](https://www.unedic.org/publications/previsions-financieres-de-lunedic-octobre-2026), 10/2026 : « Les dépenses totales de l’Unédic augmenteraient, passant de 46,6 Md€ en 2026 à 48,5 Md€ en 2028 »
- [DREES, dépenses de santé édition 2025](https://www.drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2025%20-%20Les%20indemnit%C3%A9s%20journali%C3%A8res.pdf), 2025 : « au titre de la maladie (soit 12,1 milliards d’euros) »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 4 / 7 / 10. 12 mois pour les moins de 50 ans et carence : 5-9 Md€ plausibles ; pas de chiffrage Unédic de la variante 12 mois.

### `phil-fonc` — É. Philippe

**Ce qui vient des sources**

- Assiette ou repère : FPE hors justice, intérieur, armées, recherche : 220 000 départs d’ici 2032 ; 50 % de non-remplacement tous versants = 18,2 Md€ ([Cour des comptes 2026](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf)) — « à une assiette de départs prévisibles estimée à 220 000 emplois »
- [Cour des comptes, note structurelle masse salariale](https://www.ccomptes.fr/sites/default/files/2026-09/20260921-note-structurelle-Masse-salariale_2.pdf), 21/09/2026 : « à une assiette de départs prévisibles estimée à 220 000 emplois »
- [Sénat, commission d’enquête n°807](https://www.senat.fr/rap/r24-807-1/r24-807-122.html), 01/07/2025 : « une réduction de 8 % des coûts de personnel et de fonctionnement - volontariste, mais atteignable sur une période de plusieurs années - réduirait leur coût de 2,2 milliards d'euros »
- [Fipeco](https://www.fipeco.fr/pdf/CotisEPSP.pdf), 2026 : « Ces cotisations des employeurs sont égales à 78,3 % (en 2025) du traitement brut »
- Précédent, [RGPP 2007-2012](https://www.fonction-publique.gouv.fr/files/files/ArchivePortailFP/www.fonction-publique.gouv.fr/files/files/publications/hors_collections/20120925-rapport-bilan-RGPP_sans-annexes.pdf) : prévu 15 Md€ (12,3 à fin 2012) ; constaté 11,9 Md€ bruts à fin 2012, ≈3 % de la dépense État+opérateurs ; coûts induits non suivis

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 6 / 9 / 13. Cour : 30 % de non-remplacement sur 7 ans = 10,9 Md€. 250 000 postes en 5 ans + ≈30 agences : 8-11 Md€. Les 15 bruts sont hauts, l’effectif retenu convient.
- Remarques : Incohérence du programme : « 1 sur 3 dans les fonctions de bureau » supposerait 750 000 départs de bureau en 5 ans, contre 220 000 départs FPE hors priorités d’ici 2032.

### `phil-heures-sup` — É. Philippe

**Ce qui vient des sources**

- Assiette ou repère : existant 5,13 Md€ ([CPO via Daf-Mag](https://www.daf-mag.fr/Thematique/reglementation-1243/fiscalite-2115/Breves/heures-supplementaires-fin-exonerations-fiscales-485593.htm))

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 4 / 6 / 9. Coût incrémental (patronal + solde) sur ~15-20 Md€ de rémunérations (hypothèse).

### `phil-impots-prod` — É. Philippe

**Ce qui vient des sources**

- [Philippe, programme](https://www.edouardphilippe.fr/programme/entreprises), 2026 : « 50 milliards d’euros d’impôts de production en moins contre 50 milliards d’euros d’aides en moins »

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Idem.

### `phil-regalien` — É. Philippe

**Ce qui vient des sources**

- Aucune source ouverte.

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : n.d.. Aucune trajectoire.

### `phil-retraites` — É. Philippe

**Ce qui vient des sources**

- Assiette ou repère : dépenses retraites 388,4 Md€ (2023) ([Cour des comptes 2025](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf)) — « les dépenses du système de retraites se sont établies à 388,4 Md€ »
- [Cour des comptes, situation des retraites](https://www.vie-publique.fr/files/rapport/pdf/297428.pdf), 02/2025 : « Son recul d’un an (65 ans au lieu de 64) rapporterait jusqu’à 8,4 Md€ en 2035 [...] un recul rapporterait jusqu’à 17,7 Md€ »
- Précédent, [Réforme 2010 (60→62 ans)](https://drees.solidarites-sante.gouv.fr/sites/default/files/2020-08/cp_dd6.pdf) : prévu 14 Md€ d’économies de pensions ; constaté report : +1,2 à 1,5 Md€ invalidité et +0,6 Md€ minima sociaux (≈15 % de fuite)

**Ce qui relève du calcul ou du jugement de l’auditeur**

- Fourchette (bas / central / haut) : 14 / 25 / 35. Risque de double compte avec l’effet d’offre de l’âge, à vérifier dans le moteur.
- Remarques : Cour : base 64 ans ; la suspension 2026 modifie le point de départ.

---

## Addendum méthodologique (01/01/2027)

1. **`rn-taxe-transferts` (M. Le Pen)** : entrée ajoutée dans `DISPUTES` avec la source Banque de France (`BDF_BDP_2025`, Balance des paiements 2025 — envois de fonds). Annonce de 1,92 Md€ ramenée à **0,6 Md€ crédible** (fourchette `0,2 / 0,6 / 1,2`, confiance `moyenne`, `verdict: 'hors-fourchette'`) en scénario *Chiffrage crédible (hors verrous juridiques)* et à **0 Md€** en scénario *À traités et droit constants* (Palier D).
2. **`lfi-conso-ap` (J.-L. Mélenchon)** : conservé en `verdict: 'conteste'` sans `credibleAmount`, car la fourchette `[20, 28, 34]` porte sur le périmètre combiné `lfi-conso-ap` (16 Md€) + part Sécurité sociale de `lfi-transf-ap` (10 Md€), soit 26 Md€ annoncés ; fixer `credibleAmount: 20` sur `lfi-conso-ap` seul créerait un double compte d’environ 4,2 Md€.
3. **`lfi-ret-ap` (J.-L. Mélenchon)** : maintenu comme hypothèse de modélisation du comparateur (`status: 'hypothese-modelisation'`, aucun écart établi contre un chiffre candidat), sans entrée `hors-fourchette`.
4. **Rattachement thématique et plafonnement F2** :
   - Tous les éléments `DISPUTES` avec `verdict !== 'annonce-confirmee'` sont désormais rattachés à leurs axes thématiques via `modelMeasures`, et aucun axe citant un montant `hors-fourchette` ne conserve le statut `chiffre-finance` (ramené à `chiffre-partiel`).
   - La note **Qualité formelle et crédibilité** adopte la pondération **35 / 35 / 30** (F1 Complétude & précision 35 pts, F2 Rigueur & crédibilité du chiffrage 35 pts, F3 Réalisme juridique & opérationnel à droit existant 30 pts) avec plafonds en F2 : `0,0` si `hors-fourchette` (confiance `haute`), `0,15` si `hors-fourchette` (confiance `moyenne` ou `basse`), et `0,50` si `conteste`.
5. **`lfi-an1-rachats` / `lfi-an1-crypto` (J.-L. Mélenchon)** : la source parlementaire **Rapport d’information n° 3189** de l’Assemblée nationale (Philippe Juvin, 23/09/2026, `AN_RAPP_3189_2026`) a été intégrée au registre des sources. Elle établit un rendement de **532 M€ en 2025** (602,4 M€ cumulés depuis mars 2024) pour les taxes sur les rachats d’actions ; `lfi-an1-rachats` est donc ajoutée dans `DISPUTES` avec `verdict: 'conteste'` (`0,4 / 1,2 / 2,5`, confiance `basse`, sans `credibleAmount`, montant simulé inchangé) et reliée à l’axe fiscalité du capital et du patrimoine (`eco-6` déjà en `chiffre-partiel` et déjà lié à `lfi-an1-pfu`, donc sans changement de note F2). `lfi-an1-crypto` (`1,0 Md€`) reste inchangée faute de rendement publié.
