import type { DonneesCategorieProgramme } from '../../model/programmesTypes'
import {
  MESURES_POLONY_RETRAITE,
  REFERENTIEL_POLONY_RETRAITE,
} from './polony/retraite'

/** Données sourcées et chiffrées des 7 candidats pour la catégorie Retraite (15 axes + 4 critères COR). */
export const DONNEES_RETRAITE: DonneesCategorieProgramme = {
  categorieId: 'retraite',
  mesuresParCandidat: {
    glucksmann: [
      {
        axeId: 'ret-1',
        titre: 'Abrogation de la réforme 2023 et retour à 62 ans',
        resume:
          'Abrogation du recul à 64 ans et rétablissement de l’âge légal de départ à 62 ans, en écartant le passage à 60 ans jugé trop coûteux.',
        badgeChiffre: '62 ans',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG', 'COR_RAPPORT'],
      },
      {
        axeId: 'ret-2',
        titre: 'Maintien de la durée cible à 43 annuités (modulations pénibilité)',
        resume:
          'Conservation d’une durée de référence autour de 43 annuités avec validation anticipée pour les carrières longues et pénibles.',
        badgeChiffre: '43 annuités',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'ret-3',
        titre: 'Système exclusivement par répartition solidaire',
        resume:
          'Attachement strict au régime par répartition sans étage obligatoire de capitalisation.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-RET-1', 'P-RET-2'],
            justification: 'Évite le coût de transition budgétaire d’une bascule vers la capitalisation, tout en maintenant la dépendance au ratio cotisants/retraités.',
            theses: {
              theseFavorable: 'Préserve le financement immédiat des pensions en cours sans double cotisation (Barr & Diamond, 2009).',
              risqueOuCritique: 'N’apporte pas de diversification face à la baisse démographique projetée par le COR (OCDE, 2025).',
            },
            refs: ['BARR_DIAMOND_2009', 'OCDE_PENSIONS_2025'],
          },
        ],
      },
      {
        axeId: 'ret-4',
        titre: 'Revalorisation des petites pensions pour les carrières complètes',
        resume:
          'Engagement à garantir un minimum décent pour les petites pensions dans le cadre de la réforme de justice sociale.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Soutient les petites pensions, bien que le barème exact de revalorisation reste à chiffrer.',
            refs: ['GLUCK_PROG', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-5',
        titre: 'Maintien de l’indexation des pensions sur l’inflation',
        resume:
          'Refus des désindexations pénalisant le pouvoir d’achat des retraités modestes et moyens.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            justification: 'Protège le pouvoir d’achat réel des pensions modestes et intermédiaires face aux chocs d’inflation.',
            refs: ['GLUCK_PROG', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-6',
        titre: 'Critère central d’espérance de vie en bonne santé et pénibilité',
        resume:
          'Départ anticipé effectif pour les métiers pénibles et espérance de vie réduite, financé par une contribution accrue sur les hauts revenus et carrières longues de cadres.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PROG', 'GLUCK_WIKI'],
        impactsFond: [
          {
            dimensionId: 'ret-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-RET-3'],
            justification: 'Adosse les départs anticipés à l’espérance de vie sans incapacité (DREES EVSI), limitant le déversement vers l’invalidité et le chômage.',
            refs: ['DREES_EVSI_2025', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-7',
        titre: 'Rétablissement et élargissement du dispositif carrières longues',
        resume:
          'Prise en compte complète des débuts précoces dans le retour à l’âge légal de 62 ans.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d4',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-RET-3'],
            justification: 'Corrige l’asymétrie de durée cotisée subie par les actifs entrés tôt dans la vie active (IPP).',
            refs: ['IPP_RETRAITES_2023', 'GLUCK_PROG'],
          },
        ],
      },
      {
        axeId: 'ret-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme spécifique des régimes spéciaux ou de la fonction publique.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'ret-9',
        titre: 'Financement par fiscalité du capital et des méga-héritages',
        resume:
          'Compensation du coût de l’abrogation (14 Md€/an) par les recettes patrimoniales (ISF climatique, méga-héritages) et une durée différenciée selon les hauts revenus.',
        badgeChiffre: '14 Md€/an financés',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PROG', 'COR_RAPPORT'],
      },
      {
        axeId: 'ret-10',
        titre: 'Participation accrue des plus hauts revenus et retraités aisés',
        resume:
          'Application d’une solidarité intra-générationnelle sur les carrières les mieux rémunérées plutôt que sur les salaires modestes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_WIKI'],
      },
      {
        axeId: 'ret-11',
        titre: 'Coût brut estimé à 14 Md€/an en année pleine',
        resume:
          'Évaluation externe à 14 Md€/an du retour à 62 ans et de la pénibilité, financée dans l’équilibre global du programme.',
        badgeChiffre: '+14 Md€/an',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG', 'COR_RAPPORT'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification: 'Coût modéré (+14 Md€) par rapport à un retour à 60 ans, mais financé par des recettes patrimoniales volatiles plutôt que la masse salariale.',
            theses: {
              theseFavorable: 'Préserve 43 annuités et finance le retour à 62 ans sans alourdir le coût du travail.',
              risqueOuCritique: 'L’adossement d’une dépense permanente à l’ISF climatique et aux méga-héritages expose à un risque d’érosion fiscale (COR, Kleven).',
            },
            refs: ['COR_RAPPORT', 'KLEVEN_2020'],
          },
        ],
      },
      {
        axeId: 'ret-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition chiffrée sur le cumul emploi-retraite.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'ret-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme détaillée des pensions de réversion.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'ret-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de dispositif chiffré de validation des années d’études.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'ret-15',
        titre: 'Conférence sociale avec les partenaires sociaux',
        resume:
          'Concertation avec les syndicats et le patronat pour définir les critères précis de pénibilité et de financement.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG'],
      },
    ],
    lepen: [
      {
        axeId: 'ret-1',
        titre: 'Retour progressif de l’âge légal vers 62 ans (60 ans carrières longues)',
        resume:
          'Abrogation progressive du recul à 64 ans avec rétablissement du départ à 62 ans (et dès 60 ans pour ceux ayant commencé avant 20 ans).',
        badgeChiffre: '62 ans (60 ans c. longues)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_PROG', 'COR_RAPPORT'],
      },
      {
        axeId: 'ret-2',
        titre: 'Condition de 42 annuités de cotisations (selon l’âge d’entrée)',
        resume:
          'Système progressif combinant âge de début d’activité et 42 annuités de cotisation pour obtenir le taux plein.',
        badgeChiffre: '42 annuités',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ret-3',
        titre: 'Maintien du système par répartition avec ouverture à l’épargne complémentaire',
        resume:
          'Défense du socle obligatoire par répartition, tout en ouvrant la réflexion sur des dispositifs facultatifs d’épargne retraite individuelle.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ret-4',
        titre: 'Revalorisation des petites retraites agricoles et modestes',
        resume:
          'Soutien au pouvoir d’achat des pensions les plus faibles, sans barème d’indexation garanti au niveau du SMIC.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Cible les petites retraites agricoles et modestes, sans seuil chiffré garanti.',
            refs: ['RN_PROG'],
          },
        ],
      },
      {
        axeId: 'ret-5',
        titre: 'Indexation intégrale des pensions sur l’inflation',
        resume:
          'Opposition à toute désindexation ou décalage de revalorisation des retraites face à la hausse des prix.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            justification: 'Garantit le pouvoir d’achat réel des retraités modestes et moyens face à l’inflation.',
            refs: ['RN_PROG', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-6',
        titre: 'Prise en compte renforcée des métiers pénibles',
        resume:
          'Départs anticipés facilités pour les salariés exposés à la pénibilité physique, en complément du dispositif carrières longues.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ret-7',
        titre: 'Départ dès 60 ans pour les carrières commencées avant 20 ans',
        resume:
          'Priorité donnée aux travailleurs entrés tôt dans la vie active avec 40 à 42 annuités cotisées.',
        badgeChiffre: '60 ans dès 40–42 ann.',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG', 'COR_RAPPORT'],
        impactsFond: [
          {
            dimensionId: 'ret-d4',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-RET-3'],
            justification: 'Cible directement les travailleurs manuels entrés tôt, cohérent avec les écarts d’EVSI documentés par la DREES.',
            refs: ['DREES_EVSI_2025', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme spécifique des régimes spéciaux ou de la fonction publique.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ret-9',
        titre: 'Financement renvoyé aux économies globales, natalité et fraude sociale',
        resume:
          'Refus de hausse générale des cotisations salariales ; financement invoqué via les économies du contre-budget (−140 Md€ affichés) et la lutte contre la fraude.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_CONTRE_BUDGET', 'MONTAIGNE'],
      },
      {
        axeId: 'ret-10',
        titre: 'Maintien de l’abattement fiscal de 10 % et refus de hausse CSG retraités',
        resume:
          'Opposition à la suppression de l’abattement fiscal des retraités et à toute contribution supplémentaire ciblant les pensions.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ret-11',
        titre: 'Coût net de retour vers 62 ans évalué par les instituts (~18 Md€/an)',
        resume:
          'Évalué entre 14 et plus de 30 Md€/an selon le périmètre par le COR et l’Institut Montaigne (18 Md€/an retenus pour le retour progressif 62 ans/42 annuités).',
        badgeChiffre: '+18 Md€/an (éval. ext.)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_PROG', 'COR_RAPPORT', 'MONTAIGNE'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Coût net élevé (~18 Md€/an) sans recette dédiée pérenne ; le renvoi aux économies globales contestées et à la natalité (+25 ans) creuse le déséquilibre COR.',
            attenuePar: 'mise en œuvre législative progressive subordonnée à l’état des comptes publics',
            refs: ['COR_RAPPORT', 'MONTAIGNE'],
          },
        ],
      },
      {
        axeId: 'ret-12',
        titre: 'Cumul emploi-retraite facilité et défiscalisé pour les soignants',
        resume:
          'Suppression des plafonds et allègements fiscaux sur le cumul emploi-retraite afin d’encourager la poursuite volontaire d’activité.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'ret-13',
        titre: 'Soutien à la natalité et protection des pensions de réversion',
        resume:
          'Maintien des droits familiaux de retraite et soutien aux familles françaises pour consolider le ratio démographique à long terme.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ret-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure nouvelle sur la validation gratuite des années d’études.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ret-15',
        titre: 'Pilotage par l’État et audit démographique du système',
        resume:
          'Mise en œuvre législative progressive subordonnée à l’état des comptes publics au début du quinquennat.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_CONTRE_BUDGET'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification: 'La mise en œuvre progressive, subordonnée à l’état des comptes publics, limite le risque de déséquilibre immédiat lié au coût net du retour vers 62 ans.',
            theses: {
              theseFavorable: 'Subordonner le calendrier à l’état des comptes publics évite d’aggraver le déséquilibre en période de tension budgétaire.',
              risqueOuCritique: 'Le garde-fou ne crée aucune recette et rend le calendrier de la réforme incertain.',
            },
            refs: ['RN_CONTRE_BUDGET', 'COR_RAPPORT'],
          },
        ],
      },
    ],
    lisnard: [
      {
        axeId: 'ret-1',
        titre: 'Relèvement progressif de l’âge légal à 65 ans',
        resume:
          'Passage de l’âge légal de départ de 64 à 65 ans afin d’assurer l’équilibre financier du socle par répartition.',
        badgeChiffre: '65 ans',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_SIMUL', 'COR_RAPPORT'],
        impactsFond: [
          {
            dimensionId: 'ret-d4',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-RET-3'],
            justification: 'Le passage à 65 ans sans dispositif dédié pénibilité/carrières longues expose les travailleurs manuels à un fort déversement vers l’invalidité et le chômage (DREES).',
            refs: ['DREES_EVSI_2025', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-2',
        titre: 'Allongement de la durée de cotisation à 43,5 annuités',
        resume:
          'Exigence de 43,5 années de cotisation (174 trimestres) pour bénéficier du taux plein à 65 ans.',
        badgeChiffre: '43,5 annuités',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_SIMUL'],
      },
      {
        axeId: 'ret-3',
        titre: 'Système mixte avec capitalisation obligatoire et collective',
        resume:
          'Création d’un étage obligatoire de capitalisation (3 à 4 points de cotisation / comptes individuels gérés via une agence centrale) en complément d’un socle par répartition.',
        badgeChiffre: 'Étage capitalisation oblig.',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG', 'LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: -1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-RET-2'],
            justification: 'Barr & Diamond (2009) montrent qu’une redirection obligatoire de cotisations (ici −25 Md€/an) crée un coût de transition massif annulant les économies à court/moyen terme.',
            refs: ['BARR_DIAMOND_2009', 'OCDE_PENSIONS_2025'],
          },
        ],
      },
      {
        axeId: 'ret-4',
        titre: 'Socle garanti d’au moins 1 000 €/mois à 65 ans',
        resume:
          'Garantie d’une pension minimale socle par répartition d’au moins 1 000 € mensuels complétée par la rente capitalisée.',
        badgeChiffre: 'Socle ≥ 1 000 €/mois',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE', 'LISN_SIMUL'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Garantit un plancher minimal de 1 000 €/mois à 65 ans, bien qu’inférieur au seuil de pauvreté monétaire.',
            refs: ['LISN_ECOLE_BUREAUCRATIE', 'LISN_SIMUL'],
          },
        ],
      },
      {
        axeId: 'ret-5',
        titre: 'Gel temporaire de l’indexation des pensions > 2 200 €/mois',
        resume:
          'Modération ou gel de la revalorisation des pensions supérieures à 2 200 €/mois pour financer la transition vers la capitalisation.',
        badgeChiffre: 'Seuil > 2 200 €/mois',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_SIMUL', 'LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            justification: 'Préserve les pensions < 2 200 € tout en réduisant le pouvoir d’achat des retraites moyennes-hautes pour financer la transition.',
            attenuePar: 'socle garanti d’au moins 1 000 €/mois, qui protège les petites pensions',
            theses: {
              theseFavorable: 'Fait contribuer les retraités aisés plutôt que les actifs pour absorber le coût de transition.',
              risqueOuCritique: 'Érode le taux de remplacement réel des classes moyennes retraitées en cas d’inflation persistante.',
            },
            refs: ['LISN_SIMUL', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-6',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de dispositif nouveau spécifique sur les critères de pénibilité.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ret-7',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas d’adaptation particulière pour les carrières longues dans le passage à 65 ans.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ret-8',
        titre: 'Convergence des régimes spéciaux et public/privé',
        resume:
          'Alignement des règles de calcul des pensions de la fonction publique et des régimes spéciaux sur le régime général.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ret-9',
        titre: 'Redirection d’une part des cotisations vers les comptes capitalisés',
        resume:
          'Réorientation sans hausse du taux global de cotisations : une fraction des cotisations existantes alimente l’épargne retraite capitalisée.',
        badgeChiffre: '−25 Md€ répartition',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG', 'COR_RAPPORT'],
      },
      {
        axeId: 'ret-10',
        titre: 'Maîtrise des hautes pensions pour amorcer la transition',
        resume:
          'Contribution des pensions les plus élevées via le plafonnement et la désindexation partielle au-delà de 2 200 €/mois.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_SIMUL'],
      },
      {
        axeId: 'ret-11',
        titre: 'Économies brutes (−26 Md€) face au coût de transition (−25 Md€)',
        resume:
          'Le passage à 65 ans et le gel des hautes pensions économisent 26 Md€/an à terme, mais la redirection de cotisations crée un coût de transition de −25 Md€/an pour la répartition.',
        badgeChiffre: '−26 Md€ vs −25 Md€',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_SIMUL', 'COR_RAPPORT'],
      },
      {
        axeId: 'ret-12',
        titre: 'Déblocage partiel (30 %) pour résidence principale et cumul libre',
        resume:
          'Possibilité de débloquer jusqu’à 30 % du capital retraite pour l’achat de la résidence principale et liberté de cumul emploi-retraite.',
        badgeChiffre: '30 % déblocables',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_SIMUL'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Facilite l’accession immobilière mais réduit d’autant la rente viagère disponible au moment de la retraite.',
            attenuePar: 'socle garanti d’au moins 1 000 €/mois',
            refs: ['OCDE_PENSIONS_2025', 'LISN_SIMUL'],
          },
        ],
      },
      {
        axeId: 'ret-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme chiffrée des pensions de réversion.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ret-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas de mesure spécifique sur la prise en compte des années d’études.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ret-15',
        titre: 'Agence centrale dédiée pour la gestion du pilier capitalisé',
        resume:
          'Pilotage du volet capitalisé par une structure dédiée avec comptes individuels garantis et règle d’équilibre sur le socle répartition.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
    ],
    melenchon: [
      {
        axeId: 'ret-1',
        titre: 'Abrogation réforme Borne, retour à 62 ans (2027) puis 60 ans (2030)',
        resume:
          'Abrogation immédiate de la réforme 2023 en 2027 (9 Md€) puis objectif d’un retour à la retraite à 60 ans à taux plein d’ici 2030.',
        badgeChiffre: '62 ans (2027) → 60 ans',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_S1', 'LFI_S6', 'COR_RAPPORT'],
      },
      {
        axeId: 'ret-2',
        titre: 'Retour à 40 annuités (160 trimestres)',
        resume:
          'Rétablissement de la durée de cotisation à 40 annuités pour bénéficier d’une retraite à taux plein à 60 ans.',
        badgeChiffre: '40 annuités',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_S6', 'LFI_AEC_2027'],
      },
      {
        axeId: 'ret-3',
        titre: 'Répartition pure et refus de toute capitalisation',
        resume:
          'Renforcement exclusif du système par répartition et suppression des avantages fiscaux liés aux plans d’épargne retraite par capitalisation.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_S6', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-RET-1', 'P-RET-2'],
            justification: 'Écarte tout choc de double cotisation, mais supprime les incitations à l’épargne retraite complémentaire face au vieillissement démographique.',
            theses: {
              theseFavorable: 'Garantit la solidarité intergénérationnelle sans risque financier ni coût de transition (Barr & Diamond, 2009).',
              risqueOuCritique: 'Laisse reposer 100 % des pensions sur un ratio actifs/retraités en baisse selon le COR (2026).',
            },
            refs: ['BARR_DIAMOND_2009', 'COR_RAPPORT'],
          },
        ],
      },
      {
        axeId: 'ret-4',
        titre: 'Pension minimum portée au niveau du SMIC pour une carrière complète',
        resume:
          'Revalorisation du minimum de pension au niveau du SMIC net (et minimum vieillesse ASPA au seuil de pauvreté) en montée en charge 2028–2030.',
        badgeChiffre: 'Min. = SMIC',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_S6'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: 2,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            justification: 'Éradique la pauvreté monétaire des retraités à carrière complète et relève l’ASPA au seuil de pauvreté.',
            refs: ['LFI_S6', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-5',
        titre: 'Indexation des pensions sur l’évolution des salaires',
        resume:
          'Indexation des pensions de retraite sur les salaires (et au minimum sur les prix) pour maintenir le pouvoir d’achat relatif des retraités.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Maintient le niveau de vie relatif des retraités par rapport aux actifs.',
            refs: ['LFI_AEC_2027', 'COR_RAPPORT'],
          },
        ],
      },
      {
        axeId: 'ret-6',
        titre: 'Pénibilité dès 55 ans et trimestres pour carrières hachées / temps partiel',
        resume:
          'Rétablissement des 4 critères de pénibilité supprimés en 2017 (départ dès 55 ans) et meilleure reconnaissance de la pénibilité, des carrières hachées et des emplois à temps partiel (majoritairement occupés par des femmes) dans le calcul des trimestres.',
        badgeChiffre: 'Dès 55 ans + pénibilité/femmes',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ret-d4',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-RET-3'],
            justification: 'Corrige les inégalités d’espérance de vie en bonne santé (DREES EVSI) et compense les décotes subies sur les carrières hachées et le temps partiel (majoritairement féminin).',
            refs: ['DREES_EVSI_2025', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-7',
        titre: 'Départ anticipé carrières longues, carrières hachées et temps partiel',
        resume:
          'Maintien et élargissement du départ anticipé avant 60 ans pour les débuts d’activité précoces et intégration renforcée des carrières hachées et du temps partiel.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ret-d4',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-RET-3'],
            justification: 'Renforce l’équité contributive pour les débuts d’activité précoces.',
            refs: ['IPP_RETRAITES_2023', 'LFI_AEC_2027'],
          },
        ],
      },
      {
        axeId: 'ret-8',
        titre: 'Maintien des régimes spéciaux et des statuts de la fonction publique',
        resume:
          'Abrogation de la suppression des régimes spéciaux et maintien du calcul sur les 6 derniers mois dans la fonction publique.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'ret-9',
        titre: 'Cotisations sur les dividendes (+19 Md€) et hausse du SMIC',
        resume:
          'Financement par 19 Md€/an de cotisations sociales sur les dividendes et revenus financiers, hausses de salaires et réaffectation interne CADES → Sécurité sociale (+19 Md€/an pour la branche retraites, neutre à 0 Md€ sur le déficit public consolidé SEC 2010).',
        badgeChiffre: '+19 Md€ div. · +19 Md€ CADES (interne Sécu)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_S6'],
      },
      {
        axeId: 'ret-10',
        titre: 'CSG progressive et IR 14 tranches sur les hautes pensions',
        resume:
          'Maintien de l’abattement fiscal pour les petites et moyennes pensions tout en appliquant la progressivité renforcée de la CSG et de l’IR aux plus aisés.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_S6'],
      },
      {
        axeId: 'ret-11',
        titre: 'Coût brut de 51 Md€/an à plein régime (9 Md€ An 1 + 42 Md€)',
        resume:
          'Dépense supplémentaire évaluée à 9 Md€ en 2027 puis +42 Md€/an d’ici 2030 pour les 60 ans et la pension au SMIC, intégrée au bouclage global.',
        badgeChiffre: '51 Md€/an (2030)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_S1', 'LFI_S6', 'COR_RAPPORT'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Choc financier de +51 Md€/an en 2030 face au vieillissement COR : la réaffectation CADES (+19 Md€/an) soulage la branche retraites par transfert interne mais reste strictement neutre (0 Md€) sur le déficit consolidé des administrations publiques (SEC 2010).',
            attenuePar: 'ajustement automatique des recettes par contribution sur les revenus financiers',
            refs: ['COR_RAPPORT', 'LFI_S6'],
          },
        ],
      },
      {
        axeId: 'ret-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 privilégie le départ plein à 60 ans sans mise en avant du cumul emploi-retraite.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'ret-13',
        titre: 'Revalorisation des pensions de réversion sans condition restrictive',
        resume:
          'Garantie des droits de réversion à un taux protecteur et suppression des conditions de ressources ou d’âge pénalisant les veuves.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'ret-14',
        titre: 'Validation des années d’études et d’apprentissage',
        resume:
          'Prise en compte des années d’études supérieures et de formation dans le décompte des trimestres cotisés.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'ret-15',
        titre: 'Élections Sécurité sociale, pilotage paritaire et recettes financières',
        resume:
          'Rétablissement des élections à la Sécurité sociale, gestion démocratique des caisses avec les syndicats et ajustement des recettes par contribution sur les revenus financiers.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification: 'L’ajustement des recettes par contribution sur les revenus financiers répond directement au risque d’un rendement insuffisant des cotisations sur dividendes.',
            theses: {
              theseFavorable: 'Un ajustement automatique des recettes par contribution sur les revenus financiers couvre le risque de rendement inférieur aux hypothèses du chiffrage.',
              risqueOuCritique: 'Le mécanisme n’est ni calibré ni chiffré, et son rendement dépend d’une assiette de revenus financiers exposée à la mobilité.',
            },
            refs: ['LFI_AEC_2027', 'COR_RAPPORT'],
          },
        ],
      },
    ],
    philippe: [
      {
        axeId: 'ret-1',
        titre: 'Report progressif de l’âge légal à 65 ans',
        resume:
          'Relèvement graduel de l’âge légal de départ de 64 à 65 ans pour restaurer l’équilibre démographique des régimes.',
        badgeChiffre: '65 ans',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_PROG', 'PHIL_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'ret-d4',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-RET-3'],
            justification: 'Le passage à 65 ans et 45 annuités avec des mesures pénibilité encore générales expose à un report de 20–30 % des seniors usés vers l’invalidité et le chômage (DREES).',
            refs: ['DREES_EVSI_2025', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-2',
        titre: 'Allongement à 45 annuités de cotisation',
        resume:
          'Portage de la durée de cotisation requise pour le taux plein vers 45 annuités afin d’aligner le système sur l’espérance de vie.',
        badgeChiffre: '45 annuités',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_PROG', 'PHIL_LCP_SENAT'],
      },
      {
        axeId: 'ret-3',
        titre: 'Maintien de la répartition + étage complémentaire capitalisé',
        resume:
          'Conservation du socle par répartition complété par un étage de capitalisation amorcé par une prime de 500 € sur un PER au 1er emploi.',
        badgeChiffre: 'Prime 500 € 1er emploi',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-RET-1', 'P-RET-2'],
            justification: 'Amorce prudemment une capitalisation complémentaire (500 € au 1er emploi) sans provoquer le choc de double cotisation décrit par Barr & Diamond (2009).',
            theses: {
              theseFavorable: 'Préserve les cotisations actuelles de la répartition tout en amorçant une épargne longue dès l’entrée en vie active.',
              risqueOuCritique: 'Une prime de 500 € produit un impact symbolique à court terme sur le taux de remplacement des générations intermédiaires.',
            },
            refs: ['BARR_DIAMOND_2009', 'PHIL_PROG'],
          },
        ],
      },
      {
        axeId: 'ret-4',
        titre: 'Maintien du minimum contributif pour carrières complètes',
        resume:
          'Soutien ciblé aux petites pensions ayant cotisé l’ensemble de la durée requise, en cohérence avec la réforme 2023.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ret-5',
        titre: 'Contribution ciblée des retraités aisés sur l’indexation ou fiscalité',
        resume:
          'Participation financière des retraités les plus aisés dans l’effort de redressement (évaluée dans les 20 Md€/an d’économies nettes retraites).',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            justification: 'Cible l’effort sur les pensions les plus élevées tout en préservant les petites retraites, sans revalorisation chiffrée de ces dernières.',
            theses: {
              theseFavorable: 'Sollicite les retraités les plus aisés, dont le niveau de vie médian dépasse celui des actifs, sans peser sur le coût du travail.',
              risqueOuCritique: 'Réduit l’indexation des pensions intermédiaires/aisées sans hausse chiffrée du minimum contributif.',
            },
            refs: ['PHIL_LCP_SENAT', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-6',
        titre: 'Reconnaissance ciblée de l’usure professionnelle',
        resume:
          'Maintien des dérogations pour incapacité permanente et exposition avérée aux facteurs de pénibilité.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ret-7',
        titre: 'Adaptation du dispositif carrières longues au report à 65 ans',
        resume:
          'Conservation d’un décalage d’âge pour les actifs ayant commencé jeunes, ajusté au nouveau plafond de 65 ans.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ret-8',
        titre: 'Poursuite de l’harmonisation des régimes spéciaux',
        resume:
          'Extinction progressive des régimes spéciaux résiduels pour garantir l’équité des règles entre secteurs.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ret-9',
        titre: 'Équilibre par allongement de la durée active sans hausse de cotisations',
        resume:
          'Refus d’augmenter les cotisations retraite sur le travail afin de ne pas pénaliser la compétitivité et l’emploi.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG', 'COR_RAPPORT'],
      },
      {
        axeId: 'ret-10',
        titre: 'Contribution des retraités aisés à l’effort national',
        resume:
          'Révision ciblée d’avantages fiscaux ou de revalorisation sur les hautes pensions dans le cadre de la solidarité intergénérationnelle.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_LCP_SENAT'],
      },
      {
        axeId: 'ret-11',
        titre: 'Économie budgétaire nette de 20 Md€/an à horizon 2032',
        resume:
          'Gain budgétaire chiffré autour de 20 Md€/an à plein régime grâce au passage à 65 ans (45 annuités) et à la contribution des pensions aisées.',
        badgeChiffre: '−20 Md€/an',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_LCP_SENAT', 'COR_RAPPORT'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Dégage une économie nette crédible (~20 Md€/an) sans choc de double cotisation sur la répartition.',
            refs: ['PHIL_LCP_SENAT', 'COR_RAPPORT'],
          },
        ],
      },
      {
        axeId: 'ret-12',
        titre: 'Encouragement à la retraite progressive et au cumul emploi-retraite',
        resume:
          'Assouplissement du cumul emploi-retraite pour permettre aux seniors volontaires de prolonger leur activité.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ret-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme annoncée des pensions de réversion.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ret-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure nouvelle sur la validation des années d’études.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ret-15',
        titre: 'Pilotage pluriannuel adossé à la règle d’or constitutionnelle',
        resume:
          'Intégration de l’équilibre des régimes sociaux dans la trajectoire pluriannuelle contraignante des finances publiques.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
    ],
    polony: MESURES_POLONY_RETRAITE,
    retailleau: [
      {
        axeId: 'ret-1',
        titre: 'Report progressif de l’âge de départ entre 63 et 65 ans',
        resume:
          'Accélération et relèvement de l’âge légal de départ vers 65 ans d’ici 2032 pour enrayer le déficit structurel des retraites.',
        badgeChiffre: '63–65 ans',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_PROG', 'COR_RAPPORT'],
        impactsFond: [
          {
            dimensionId: 'ret-d4',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-RET-3'],
            justification: 'Absence de dispositifs précis sur la pénibilité et les carrières longues dans le report à 63–65 ans, exposant au report vers l’invalidité/chômage (DREES).',
            refs: ['DREES_EVSI_2025', 'IPP_RETRAITES_2023'],
          },
        ],
      },
      {
        axeId: 'ret-2',
        titre: 'Maintien et consolidation de la durée d’assurance élevée',
        resume:
          'Maintien de la trajectoire d’allongement de la durée de cotisation en parallèle du relèvement vers 65 ans.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-3',
        titre: 'Introduction d’une dose de capitalisation et mobilisation des réserves',
        resume:
          'Création d’un étage complémentaire par capitalisation et mobilisation des réserves des régimes dans le cadre du plan de redressement.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_PROG'],
        impactsFond: [
          {
            dimensionId: 'ret-d2',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-RET-2'],
            justification: 'La mobilisation ponctuelle des réserves ne finance pas une dépense permanente et le coût de transition de la capitalisation n’est pas chiffré.',
            theses: {
              theseFavorable: 'Diversifie progressivement les sources de revenus futurs des retraités sans hausse de cotisations.',
              risqueOuCritique: 'L’absence de chiffrage du coût de transition et le recours ponctuel aux réserves fragilisent la soutenabilité de moyen terme (Barr & Diamond, 2009).',
            },
            refs: ['BARR_DIAMOND_2009', 'COR_RAPPORT'],
          },
        ],
      },
      {
        axeId: 'ret-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de barème chiffré nouveau pour le minimum de pension.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-5',
        titre: 'Maîtrise de la revalorisation des pensions dans le plan 42 Md€',
        resume:
          'Modération ciblée des dépenses de pensions incluse dans l’enveloppe globale de 42 Md€/an d’économies retraites à horizon 2032.',
        badgeChiffre: 'Inclus dans −42 Md€',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_PROG', 'RET_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'ret-d3',
            amplitude: -1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification: 'Atteindre 42 Md€/an d’économies en 5 ans implique une désindexation substantielle pesant sur le pouvoir d’achat des pensions sans minimum garanti chiffré.',
            refs: ['RET_PROG', 'RET_LCP_SENAT'],
          },
        ],
      },
      {
        axeId: 'ret-6',
        titre: 'Maintien de départs anticipés pour pénibilité avérée',
        resume:
          'Prise en compte des incapacités médicalement constatées sans élargissement des critères collectifs.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-7',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas les bornes d’âge modifiées pour les carrières longues.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-8',
        titre: 'Convergence des régimes de la fonction publique et spéciaux',
        resume:
          'Harmonisation progressive des règles de calcul des régimes spéciaux et publics avec le secteur privé.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_PROG', 'RET_LCP_SENAT'],
      },
      {
        axeId: 'ret-9',
        titre: 'Équilibre par baisse des dépenses sans hausse de cotisations',
        resume:
          'Refus de toute augmentation des cotisations sociales retraite afin de préserver la compétitivité et le salaire net.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-10',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas de suppression ou réforme de l’abattement fiscal de 10 % des retraités.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-11',
        titre: 'Économie budgétaire chiffrée à −42 Md€/an d’ici 2032',
        resume:
          'Enveloppe d’économies de 42 Md€/an en 2032 combinant report à 63–65 ans, convergence des régimes, réserves et part de capitalisation.',
        badgeChiffre: '−42 Md€/an',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_PROG', 'RET_LCP_SENAT', 'COR_RAPPORT'],
      },
      {
        axeId: 'ret-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de dispositif nouveau sur le cumul emploi-retraite.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition chiffrée sur les pensions de réversion.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure nouvelle sur les trimestres d’études.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ret-15',
        titre: 'Pilotage contraignant de retour à l’équilibre des régimes',
        resume:
          'Inscription de l’objectif d’équilibre des régimes dans la loi de programmation des finances publiques 2027–2032.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_PROG'],
      },
    ],
  },
  referentielParCandidat: {
    glucksmann: {
      criteres: [
        {
          critereId: 'ret-c1',
          score: 0.75,
          justification:
            'Coût de l’abrogation évalué (14 Md€/an) et compensé par des recettes patrimoniales, mais sensibilité à la mobilité des assiettes.',
          refs: ['GLUCK_PROG', 'COR_RAPPORT'],
        },
        {
          critereId: 'ret-c2',
          score: 0.5,
          justification:
            'Orientation favorable aux petites pensions et refus de désindexation, sans barème chiffré complet de revalorisation.',
          refs: ['GLUCK_PROG'],
        },
        {
          critereId: 'ret-c3',
          score: 0.75,
          justification:
            'Pénibilité et espérance de vie en bonne santé au cœur de la réforme, nécessitant une concertation sociale détaillée.',
          refs: ['GLUCK_PROG', 'GLUCK_WIKI'],
        },
        {
          critereId: 'ret-c4',
          score: 0.75,
          justification:
            'Coût brut de transition du retour à 62 ans chiffré (14 Md€/an) et écart du retour à 60 ans explicitement motivé.',
          refs: ['GLUCK_PROG', 'COR_RAPPORT'],
        },
      ],
    },
    lepen: {
      criteres: [
        {
          critereId: 'ret-c1',
          score: 0.25,
          justification:
            'Retour vers 62 ans alourdissant le solde des régimes (+18 Md€/an estimés) sans recette dédiée chiffrée face aux projections du COR.',
          refs: ['RN_PROG', 'COR_RAPPORT', 'MONTAIGNE'],
        },
        {
          critereId: 'ret-c2',
          score: 0.5,
          justification:
            'Défense de l’indexation intégrale sur l’inflation et du maintien de l’abattement de 10 %, mais sans barème chiffré de minimum de pension.',
          refs: ['RN_PROG'],
        },
        {
          critereId: 'ret-c3',
          score: 0.75,
          justification:
            'Dispositif clair de départ dès 60 ans pour les carrières commencées avant 20 ans, complété par des orientations pénibilité.',
          refs: ['RN_PROG', 'COR_RAPPORT'],
        },
        {
          critereId: 'ret-c4',
          score: 0.25,
          justification:
            'Écart important entre l’absence de financement dédié côté programme et les chiffrages indépendants (COR / Institut Montaigne).',
          refs: ['RN_CONTRE_BUDGET', 'MONTAIGNE'],
        },
      ],
    },
    lisnard: {
      criteres: [
        {
          critereId: 'ret-c1',
          score: 0.75,
          justification:
            'Passage à 65 ans (43,5 annuités) et gel des hautes pensions chiffrés (−26 Md€/an), mais tension sur le solde de la répartition.',
          refs: ['LISN_SIMUL', 'COR_RAPPORT'],
        },
        {
          critereId: 'ret-c2',
          score: 0.75,
          justification:
            'Socle garanti d’au moins 1 000 €/mois à 65 ans complété par l’étage capitalisé, avec gel ciblé au-dessus de 2 200 €/mois.',
          refs: ['LISN_ECOLE_BUREAUCRATIE', 'LISN_SIMUL'],
        },
        {
          critereId: 'ret-c3',
          score: 0.25,
          justification:
            'Absence de dispositif spécifique détaillé pour la pénibilité et les carrières longues dans le report à 65 ans.',
          refs: ['LISN_PROG'],
        },
        {
          critereId: 'ret-c4',
          score: 0.75,
          justification:
            'Coût de transition de la capitalisation documenté (−25 Md€/an redirigés hors répartition) et financé par gel des hautes pensions et baisse des autres dépenses.',
          refs: ['LISN_PROG', 'COR_RAPPORT'],
        },
      ],
    },
    melenchon: {
      criteres: [
        {
          critereId: 'ret-c1',
          score: 0.5,
          justification:
            'Recettes dédiées importantes sur la branche retraites (+19 Md€ dividendes, +19 Md€ de réallocation interne CADES → Sécu, neutre sur le solde public consolidé SEC 2010), face à un coût brut de 51 Md€/an.',
          refs: ['LFI_S6', 'COR_RAPPORT'],
        },
        {
          critereId: 'ret-c2',
          score: 1.0,
          justification:
            'Objectif explicite, chiffré et financé de pension minimale au SMIC et ASPA au seuil de pauvreté, avec indexation sur les salaires.',
          refs: ['LFI_S6'],
        },
        {
          critereId: 'ret-c3',
          score: 0.75,
          justification:
            'Départ anticipé dès 55 ans pour la pénibilité, carrières longues à 40 annuités et prise en compte accrue des carrières hachées et du temps partiel féminin, sous réserve des décrets d’application.',
          refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        },
        {
          critereId: 'ret-c4',
          score: 0.75,
          justification:
            'Montée en charge chiffrée en deux temps (9 Md€ dès 2027 pour 62 ans, +42 Md€ en 2028–2030 pour 60 ans et minimum SMIC).',
          refs: ['LFI_S1', 'LFI_S6'],
        },
      ],
    },
    philippe: {
      criteres: [
        {
          critereId: 'ret-c1',
          score: 0.75,
          justification:
            'Trajectoire d’économies de −20 Md€/an cohérente avec les ordres de grandeur du COR pour redresser le solde à horizon 2032.',
          refs: ['PHIL_LCP_SENAT', 'COR_RAPPORT'],
        },
        {
          critereId: 'ret-c2',
          score: 0.5,
          justification:
            'Maintien des mécanismes existants de pension minimale et prime de 500 € à l’entrée, sans revalorisation chiffrée des petites retraites.',
          refs: ['PHIL_PROG'],
        },
        {
          critereId: 'ret-c3',
          score: 0.5,
          justification:
            'Maintien des dispositifs actuels de pénibilité et carrières longues, mais portée réduite par le report à 65 ans et 45 annuités.',
          refs: ['PHIL_PROG'],
        },
        {
          critereId: 'ret-c4',
          score: 0.75,
          justification:
            'Transition progressive sans bascule brutale de cotisations (amorce PER 500 €) limitant le coût immédiat pour la répartition.',
          refs: ['PHIL_PROG', 'PHIL_LCP_SENAT'],
        },
      ],
    },
    polony: REFERENTIEL_POLONY_RETRAITE,
    retailleau: {
      criteres: [
        {
          critereId: 'ret-c1',
          score: 0.75,
          justification:
            'Enveloppe chiffrée à −42 Md€/an à horizon 2032 pour équilibrer les régimes, mais répartition précise entre paramètres encore partielle.',
          refs: ['RET_PROG', 'COR_RAPPORT'],
        },
        {
          critereId: 'ret-c2',
          score: 0.25,
          justification:
            'Absence de mesure chiffrée spécifique pour la revalorisation des petites pensions dans le plan public.',
          refs: ['RET_PROG'],
        },
        {
          critereId: 'ret-c3',
          score: 0.25,
          justification:
            'Principe maintenu pour l’incapacité médicale, sans précision chiffrée sur les carrières longues dans le passage à 63–65 ans.',
          refs: ['RET_PROG'],
        },
        {
          critereId: 'ret-c4',
          score: 0.5,
          justification:
            'Annonce d’une part de capitalisation et d’une mobilisation des réserves sans chiffrage détaillé du coût de transition.',
          refs: ['RET_PROG', 'RET_LCP_SENAT'],
        },
      ],
    },
  },
}
