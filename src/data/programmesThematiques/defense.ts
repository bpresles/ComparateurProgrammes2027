import type { DonneesCategorieProgramme } from '../../model/programmesTypes'
import {
  MESURES_POLONY_DEFENSE,
  REFERENTIEL_POLONY_DEFENSE,
} from './polony/defense'

/** Données sourcées des 7 candidats pour la catégorie Défense (15 axes + 6 critères LPM 2024-2030/RNS). */
export const DONNEES_DEFENSE: DonneesCategorieProgramme = {
  categorieId: 'defense',
  mesuresParCandidat: {
    glucksmann: [
      {
        axeId: 'def-1',
        titre: 'Hausse de l’effort défense national et européen',
        resume:
          'Renforcement des moyens de défense inclus dans les 11 Md€/an de services publics/régalien, complété par un fonds européen dédié.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PROG', 'GLUCK_LIVRETS'],
      },
      {
        axeId: 'def-2',
        titre: 'Accélération des capacités conventionnelles dans le cadre LPM',
        resume:
          'Exécution et renforcement des capacités terrestres, aériennes et de stocks pour bâtir une « Europe-puissance » crédible.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS', 'LPM_2030'],
      },
      {
        axeId: 'def-3',
        titre: 'Maintien de la dissuasion française et réflexion parapluie européen',
        resume:
          'Préservation de l’autonomie décisionnelle de la dissuasion nucléaire nationale tout en ouvrant le dialogue stratégique sur la dimension européenne.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'def-4',
        titre: 'Maintien dans l’OTAN avec autonomisation d’un pilier européen',
        resume:
          'Appartenance à l’Alliance atlantique tout en réduisant la dépendance technologique et militaire aux États-Unis via une défense européenne.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEF-2'],
            justification:
              'Maintien de l’ancrage et de l’interopérabilité OTAN tout en développant les capacités autonomes européennes (IRSEM ; SIPRI).',
            refs: ['OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-5',
        titre: 'Fonds européen de défense de 500 Md€ par emprunt commun',
        resume:
          'Création d’un fonds européen de 500 Md€ financé par emprunt solidaire et réservé exclusivement aux commandes auprès d’industriels européens.',
        badgeChiffre: '500 Md€ fonds UE',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['GLUCK_LIVRETS', 'GLUCK_WIKI'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEF-3'],
            justification:
              'Réponse directe à la fragmentation des achats européens (~170 systèmes d’armes vs ~30 aux États-Unis selon SIPRI), sous contrainte d’unanimité au Conseil européen.',
            refs: ['SIPRI_IISS_2025', 'LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-6',
        titre: 'Soutien militaire et financier massif et durable à l’Ukraine',
        resume:
          'Livraison accrue d’armements, de munitions et de défenses antiaériennes à Kiev et saisie/utilisation des actifs russes gelés pour la victoire de l’Ukraine.',
        badgeChiffre: 'Soutien total Ukraine',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS', 'GLUCK_WIKI'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Alignement avec la dissuasion conventionnelle européenne face à la guerre de haute intensité en Europe (LPM 2024–2030 ; IISS).',
            refs: ['LPM_2030', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-7',
        titre: 'Préférence industrielle européenne pour la BITD et les munitions',
        resume:
          'Passage à une économie de guerre européenne réservant les commandes du fonds de 500 Md€ à la BITD européenne afin d’augmenter les cadences de munitions.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEF-3'],
            justification:
              'Commandes groupées pluriannuelles levant le manque de visibilité industrielle sur les cadences de munitions pointé par le Sénat et la Cour des comptes.',
            refs: ['SENAT_DEFENSE_2026', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne fixe pas de cible chiffrée spécifique d’effectifs pour la réserve opérationnelle.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'def-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition de rétablissement du service militaire obligatoire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'def-10',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de format chiffré nouveau pour la Marine nationale ou l’Outre-mer.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'def-11',
        titre: 'Bouclier antiaérien et production de drones en coopération UE',
        resume:
          'Investissement européen commun dans la défense aérienne, les missiles et les drones tactiques en appui de l’Ukraine et de l’Est européen.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Cible les manques capacitaires critiques en défense sol-air et drones tactiques identifiés dans l’actualisation LPM 2026.',
            refs: ['LPM_2030', 'SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-12',
        titre: 'Cyberdéfense européenne contre les attaques hybrides russes',
        resume:
          'Renforcement des capacités de cyberdéfense nationale et européenne pour protéger les infrastructures critiques et les scrutins.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse aux menaces hybrides sur les infrastructures critiques et systèmes d’information.',
            refs: ['SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-13',
        titre: 'Souveraineté spatiale européenne et constellations sécurisées',
        resume:
          'Soutien aux capacités spatiales et satellitaires européennes pour réduire la dépendance aux opérateurs extra-européens.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Consolidation des constellations de connectivité et d’observation européennes réduisant la vulnérabilité stratégique.',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de doctrine chiffrée sur l’IA militaire ou le renseignement.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'def-15',
        titre: 'Achats groupés européens et contrôle démocratique des ventes',
        resume:
          'Consolidation des achats d’armement entre pays européens et encadrement des exportations hors démocraties.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
      },
    ],
    lepen: [
      {
        axeId: 'def-1',
        titre: 'Maintien et renforcement de l’effort budgétaire défense (dans +11 Md€ régaliens)',
        resume:
          'Sanctuarisation de la trajectoire de hausse du budget des armées pour garantir la modernisation des capacités conventionnelles et nucléaires.',
        badgeChiffre: 'Inclus +11 Md€ régalien',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG', 'RN_THEME_2026', 'LPM_2030'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Sanctuarisation budgétaire inscrite dans l’enveloppe régalienne de +11 Md€/an préservant la trajectoire LPM face à l’inflation des armements.',
            refs: ['LPM_2030', 'SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-2',
        titre: 'Exécution de la LPM et renforcement des capacités conventionnelles',
        resume:
          'Poursuite de la modernisation des équipements de haute intensité et renouvellement des matériels terrestres, aériens et navals.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026', 'LPM_2030'],
      },
      {
        axeId: 'def-3',
        titre: 'Dissuasion nucléaire strictement nationale (« ligne rouge »)',
        resume:
          'Refus catégorique de tout partage ou européanisation de la dissuasion nucléaire française et maintien intégral de ses deux composantes.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026', 'LPM_2030'],
      },
      {
        axeId: 'def-4',
        titre: 'Retrait du commandement intégré de l’OTAN (conditionné aux conflits)',
        resume:
          'Objectif doctrinal de sortie du commandement intégré pour restaurer l’autonomie stratégique, subordonné toutefois à l’issue de la guerre en Ukraine.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-DEF-2'],
            justification:
              'Le retrait du commandement intégré réduit l’influence française sur les normes d’interopérabilité et la planification alliée sans générer d’économies budgétaires (IRSEM).',
            refs: ['OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-5',
        titre: 'Refus d’une armée européenne et priorité aux coopérations bilatérales',
        resume:
          'Opposition à la mutualisation supranationale et aux emprunts communs de défense au profit de partenariats souverains ciblés.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'def-6',
        titre: 'Soutien défensif à l’Ukraine sans envoi de troupes ni armes longues portées',
        resume:
          'Défense de la souveraineté ukrainienne tout en posant des lignes rouges strictes contre l’engagement de militaires français et les frappes en profondeur en Russie.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Position plus restrictive sur les armements de longue portée pouvant créer une divergence stratégique avec les alliés d’Europe du Nord et de l’Est.',
            theses: {
              theseFavorable:
                'Maîtrise le risque d’escalade militaire directe tout en maintenant un soutien défensif et humanitaire.',
              risqueOuCritique:
                'Des restrictions d’usage asymétriques réduisent l’efficacité dissuasive de l’aide militaire et isolent la France vis-à-vis de ses partenaires européens (IRSEM ; IISS).',
            },
            refs: ['SIPRI_IISS_2025', 'OTAN_1966_2009_IRSEM'],
          },
        ],
      },
      {
        axeId: 'def-7',
        titre: 'Souveraineté de la BITD et fonds d’épargne orienté vers l’industrie de défense',
        resume:
          'Soutien prioritaire aux industriels français d’armement, fin des programmes jugés défavorables à la France et mobilisation de l’épargne nationale.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026', 'LPM_2030'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La mobilisation de l’épargne vers la BITD répond aux difficultés de financement des PME de défense (Sénat, 2026).',
            refs: ['SENAT_DEFENSE_2026', 'LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-8',
        titre: 'Revalorisation de la condition militaire et consolidation des réserves',
        resume:
          'Amélioration de l’attractivité des carrières militaires et renforcement des effectifs d’active et de réserve sans cible chiffrée distincte de la LPM.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Traite l’enjeu de fidélisation des militaires d’active identifié dans le suivi de la LPM, sans cible chiffrée de réserve au-delà de l’existant.',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne prévoit pas de rétablissement d’un service militaire obligatoire généralisé.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'def-10',
        titre: 'Consolidation du format naval, Outre-mer et Indopacifique',
        resume:
          'Renforcement des moyens navals et de souveraineté dans les territoires ultramarins, la ZEE française et le Pacifique.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026', 'LPM_2030'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Priorité explicite à la Marine nationale, à la ZEE ultramarine et au théâtre Indopacifique cohérente avec les besoins capacitaires LPM.',
            refs: ['LPM_2030', 'SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-11',
        titre: 'Remise à plat des coopérations SCAF/MGCS au profit de programmes souverains',
        resume:
          'Critique des programmes franco-allemands jugés asymétriques et volonté de privilégier des capacités nationales de combat aérien et de drones.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEF-3'],
            justification:
              'La sortie des coopérations structurantes (SCAF/MGCS) évite les frictions de partage industriel mais expose à un mur budgétaire en développement 100 % national.',
            theses: {
              theseFavorable:
                'Met fin aux retards et conflits de maîtrise d’œuvre (juste retour) des programmes binationaux complexes (P-DEF-3).',
              risqueOuCritique:
                'Développer seul un avion de 6e génération et un char lourd exige un effort de R&D très supérieur au budget national LPM (SIPRI ; Sénat).',
            },
            refs: ['SIPRI_IISS_2025', 'SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-12',
        titre: 'Renforcement du renseignement et des capacités cyber souveraines',
        resume:
          'Hausse annoncée des moyens alloués au renseignement intérieur/extérieur et à la protection cyber des infrastructures critiques.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Soutien au renseignement et à la cyberprotection des infrastructures critiques, sans cible d’effectifs ou budgétaire isolée.',
            refs: ['SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan d’investissement chiffré spécifique sur les constellations satellitaires.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'def-14',
        titre: 'Priorité au renseignement et aux technologies souveraines',
        resume:
          'Orientation vers la maîtrise nationale des systèmes de renseignement et de commandement, sans enveloppe IA dédiée chiffrée.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'def-15',
        titre: 'Diplomatie souveraine de puissance d’équilibre et soutien aux exportations',
        resume:
          'Soutien actif aux exportations d’armement français et politique étrangère souveraine fondée sur l’intérêt national.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
    ],
    lisnard: [
      {
        axeId: 'def-1',
        titre: 'Sanctuarisation et hausse des budgets régaliens (+12 Md€/an)',
        resume:
          'Renforcement des budgets de défense, sécurité et justice de +12 Md€/an tout en réduisant drastiquement la sphère administrative non régalienne.',
        badgeChiffre: '+12 Md€/an régalien',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG', 'LISN_SIMUL'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Enveloppe régalienne financée de +12 Md€/an soutenant l’effort d’équipement et la souveraineté budgétaire des armées.',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-2',
        titre: 'Exécution des capacités militaires prioritaires et souveraineté',
        resume:
          'Priorité absolue aux fonctions régaliennes et au redressement des capacités opérationnelles des armées.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-3',
        titre: 'Préservation stricte de la dissuasion nucléaire nationale',
        resume:
          'Maintien de l’indépendance et du renouvellement de la dissuasion nucléaire sous autorité exclusivement nationale.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Confirmation de la modernisation autonome des composantes de dissuasion (SNLE 3G / ASN4G).',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-4',
        titre: 'Maintien dans l’Alliance atlantique avec indépendance de décision',
        resume:
          'Fidélité aux alliances sans renoncer à l’autonomie d’appréciation et de commandement de la France.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEF-2'],
            justification:
              'Préserve l’interopérabilité et l’influence au sein du commandement de l’OTAN (IRSEM).',
            refs: ['OTAN_1966_2009_IRSEM'],
          },
        ],
      },
      {
        axeId: 'def-5',
        titre: 'Coopération européenne intergouvernementale sans armée supranationale',
        resume:
          'Refus des transferts de souveraineté militaire et des emprunts communs européens au profit de coopérations industrielles bilatérales.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEF-3'],
            justification:
              'Privilégie la souveraineté décisionnelle et le bilatéral mais renonce aux effets d’échelle des achats groupés européens.',
            theses: {
              theseFavorable:
                'Évite les blocages politiques et pertes de compétences industrielles des structures supranationales lourdes.',
              risqueOuCritique:
                'Sans financement ni commandes groupées européennes, la fragmentation des séries (~170 systèmes d’armes en Europe) renchérit le coût unitaire de la BITD (SIPRI).',
            },
            refs: ['SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-6',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas d’enveloppe bilatérale chiffrée nouvelle pour l’Ukraine.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-7',
        titre: 'Soutien à l’industrie de défense via compétitivité et énergie',
        resume:
          'Allègement des impôts de production (−18 Md€) et des normes pour libérer les capacités industrielles de la BITD française.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne fixe pas d’objectif chiffré d’effectifs pour la réserve opérationnelle.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition de rétablissement d’un service national obligatoire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-10',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas de format chiffré nouveau pour la Marine nationale.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de programme d’équipement chiffré sur les drones ou la défense aérienne.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de plan budgétaire spécifique de cyberdéfense.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de feuille de route chiffrée sur la défense spatiale.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas de stratégie d’IA militaire dédiée.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'def-15',
        titre: 'Soutien à l’autonomie d’exportation de la BITD française',
        resume:
          'Défense des débouchés industriels et de la souveraineté technologique française face aux règles restrictives extra-européennes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
    ],
    melenchon: [
      {
        axeId: 'def-1',
        titre: 'Refus des hausses budgétaires dictées par les standards OTAN',
        resume:
          'Maintien d’un budget de défense adapté à l’autonomie nationale en refusant les cibles imposées de l’extérieur (3 %–5 % PIB), les coupes sociales et la participation à une course vers l’économie d’armement.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Le refus d’aligner la trajectoire budgétaire face à l’inflation des coûts d’armement et aux tensions sur les stocks de munitions fragilise la LPM (Cour des comptes ; SIPRI).',
            refs: ['LPM_2030', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-2',
        titre: 'Réorientation de la LPM vers la défense territoriale et maritime',
        resume:
          'Réexamen de la programmation militaire pour privilégier les capacités souveraines, la protection des frontières maritimes et la marine.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'def-3',
        titre: 'Autonomie stricte de la dissuasion couplée à un horizon désarmement',
        resume:
          'Refus de partager ou européaniser la dissuasion nucléaire française tout en promouvant des traités multilatéraux de désarmement progressif.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'def-4',
        titre: 'Sortie graduelle de l’OTAN conditionnée aux capacités UE et au vote parlementaire',
        resume:
          'Sortie progressive de l’OTAN (en commençant par le commandement intégré) conditionnée à la construction de capacités européennes autonomes et crédibles et à l’effectivité de la clause de défense mutuelle du TFUE, soumise au vote de l’Assemblée nationale.',
        badgeChiffre: 'Sortie graduelle OTAN (conditionnée)',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-DEF-2'],
            justification:
              'L’accord remplace le retrait unilatéral immédiat par une sortie graduelle conditionnée aux capacités UE et au vote parlementaire, mais le retrait du commandement intégré puis de l’Alliance réduit l’influence française sur les normes d’interopérabilité et la planification alliée (IRSEM).',
            refs: ['OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-5',
        titre: 'Coopérations renforcées UE, partenariats industriels et préférence européenne',
        resume:
          'Proposition de coopérations renforcées aux États européens volontaires, partenariats industriels militaires sur les encapacitants stratégiques et obligation stricte d’achat de matériel souverain sous licence UE dans tout programme européen, sans course vers l’économie d’armement.',
        badgeChiffre: 'Préférence UE armement',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEF-3'],
            justification:
              'L’accord engage un tournant vers des coopérations européennes de défense et une préférence européenne sur les achats d’armement (SIPRI), tout en maintenant le refus d’une hausse coordonnée des budgets militaires.',
            theses: {
              theseFavorable:
                'Les coopérations renforcées, les partenariats industriels sur les encapacitants stratégiques et la préférence européenne stricte d’achat réduisent la fragmentation des matériels européens (SIPRI).',
              risqueOuCritique:
                'Le refus parallèle d’une hausse coordonnée des budgets d’armement et l’objectif maintenu de sortie graduelle de l’OTAN limitent l’adhésion des partenaires d’Europe du Nord et de l’Est.',
            },
            refs: ['SIPRI_IISS_2025', 'OTAN_1966_2009_IRSEM'],
          },
        ],
      },
      {
        axeId: 'def-6',
        titre: 'Condamnation de la Russie, aide financière, livraisons d’armes et sanctions',
        resume:
          'Condamnation de l’invasion russe et défense de l’intangibilité des frontières ; poursuite du soutien financier et des livraisons d’armes et matériel civil à l’Ukraine (sans affaiblir nos armées), maintien des sanctions et saisie des avoirs d’oligarques, annulation de la dette ukrainienne et garanties de sécurité pour une paix acceptée par le peuple ukrainien.',
        badgeChiffre: 'Armes, aide fin. & sanctions',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Alignement explicite sur la coalition européenne de soutien à l’Ukraine par livraisons d’armes, aide financière, sanctions ciblant les oligarques et défense de l’intangibilité des frontières (IISS ; LPM).',
            refs: ['LPM_2030', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-7',
        titre: 'Nationalisation d’ArianeGroup, partenariats BITD UE et préférence européenne',
        resume:
          'Pôle public d’industries stratégiques (nationalisation d’ArianeGroup, sortie des composants ITAR), partenariats industriels militaires européens sur les encapacitants stratégiques et clause stricte d’achat de matériel souverain sous licence d’un État membre de l’UE.',
        badgeChiffre: 'ArianeGroup / Préférence UE',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'LFI_PLANS'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'La sortie des composants ITAR renforce l’indépendance technologique à long terme, mais une nationalisation unilatérale comporte des tensions juridiques et industrielles.',
            theses: {
              theseFavorable:
                'L’émancipation des règles ITAR protège l’autonomie d’exportation et d’emploi des vecteurs stratégiques et lanceurs européens (Sénat).',
              risqueOuCritique:
                'La nationalisation unilatérale d’une coentreprise franco-allemande (ArianeGroup) créerait un risque de rupture industrielle et de surcoût budgétaire.',
            },
            refs: ['SENAT_DEFENSE_2026', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-8',
        titre: 'Défense populaire via la garde nationale et la réserve citoyenne',
        resume:
          'Développement d’une réserve citoyenne et opérationnelle liée à la protection civile et aux crises climatiques.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'def-9',
        titre: 'Service écologique et citoyen obligatoire (non militaire)',
        resume:
          'Remplacement du SNU par un service citoyen et écologique obligatoire orienté vers la bifurcation environnementale et la sécurité civile.',
        badgeChiffre: 'Service écologique oblig.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'def-d3',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-DEF-1'],
            justification:
              'Selon la Cour des comptes (2024) et Keller et al. (2009), un service universel obligatoire (~800 000 jeunes/an) engendre un coût budgétaire et macroéconomique massif pour des capacités militaires non renforcées.',
            refs: ['COUR_COMPTES_SNU_2024', 'KELLER_2009_DRAFT'],
          },
        ],
      },
      {
        axeId: 'def-10',
        titre: 'Filière mer et surveillance des zones économiques exclusives (ZEE)',
        resume:
          'Renforcement des moyens navals dédiés à la souveraineté maritime, aux câbles sous-marins et à l’Outre-mer dans le cadre du plan Mer.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_PLANS', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Renforcement ciblé de la protection des câbles sous-marins et des ZEE ultramarines (LPM 2024–2030).',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de cible chiffrée nouvelle sur les systèmes de défense antimissile ou de drones.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'def-12',
        titre: 'Sortie des dépendances US (open source), moratoire datacenters et cyberdéfense',
        resume:
          'Loi sur les libertés numériques, plan de sortie des dépendances logicielles américaines (risque Kill switch, open source et libre, infrastructures décentralisées), moratoire sur les centres de données non-souverains et soutien aux outils de pointe en cybersécurité.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réduit les dépendances logicielles extra-européennes sur les systèmes critiques de défense et d’État.',
            refs: ['SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-13',
        titre: 'Pôle public spatial (ArianeGroup) et indépendance lanceurs',
        resume:
          'Nationalisation d’ArianeGroup et investissements publics dans la filière spatiale pour garantir un accès autonome à l’espace.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_PLANS', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Investissements dans le maintien d’une capacité souveraine de lancement spatial (Sénat ; LPM).',
            refs: ['SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-14',
        titre: 'Contrôle parlementaire renforcé des services de renseignement',
        resume:
          'Encadrement légal strict des moyens de renseignement et refus des systèmes de surveillance de masse algorithmique.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'def-15',
        titre: 'Contrôle parlementaire des ventes d’armes, embargo Israël et droit international',
        resume:
          'Embargo strict sur les livraisons d’armes et biens à double usage à Israël, suspension de l’accord UE-Israël, appui aux décisions CIJ/CPI (Palestine et Ukraine), contrôle parlementaire des licences et fin des ventes contre des civils.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
      },
    ],
    philippe: [
      {
        axeId: 'def-1',
        titre: 'Hausse des moyens régaliens et de défense (+3 Md€/an additionnels)',
        resume:
          'Sanctuarisation de la trajectoire de défense et hausse additionnelle des budgets régaliens (+3 Md€/an) malgré les économies sur l’État administratif.',
        badgeChiffre: '+3 Md€/an régalien',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG', 'LPM_2030'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Apport régalien financé (+3 Md€/an) consolidant la LPM malgré le redressement global des comptes.',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-2',
        titre: 'Loi de « massification » des armées prolongeant la LPM',
        resume:
          'Vote d’une loi de massification militaire pour combler les lacunes en volumes d’équipements, stocks et haute intensité.',
        badgeChiffre: 'Loi de massification',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Traite directement la vulnérabilité sur la profondeur des stocks et l’épaisseur des forces de haute intensité relevée par le Sénat et la LPM.',
            refs: ['LPM_2030', 'SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-3',
        titre: 'Maintien de la dissuasion nucléaire et de son autonomie',
        resume:
          'Confirmation du renouvellement des composantes océanique et aéroportée et du contrôle présidentiel exclusif.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026', 'LPM_2030'],
      },
      {
        axeId: 'def-4',
        titre: 'Ancrage dans l’OTAN couplé à un effort européen renforcé',
        resume:
          'Maintien des engagements atlantiques tout en préparant les Européens à assumer une part nettement supérieure de leur sécurité conventionnelle.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEF-2'],
            justification:
              'Combine interopérabilité atlantique et montée en puissance du pilier conventionnel européen (IRSEM ; SIPRI).',
            refs: ['OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-5',
        titre: 'Renforcement des capacités industrielles de défense européennes',
        resume:
          'Coopération industrielle et commandes coordonnées entre pays européens pour produire plus vite et en masse.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEF-3'],
            justification:
              'Appuie la consolidation industrielle et les commandes coordonnées européennes pour réduire la fragmentation des matériels (SIPRI).',
            refs: ['SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-6',
        titre: 'Soutien résolu à l’Ukraine et à la dissuasion face à la Russie',
        resume:
          'Poursuite de l’aide militaire et de l’accompagnement stratégique de Kiev dans le cadre européen.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Continuité stratégique avec la coalition européenne de soutien à l’Ukraine (IISS ; LPM).',
            refs: ['SIPRI_IISS_2025', 'LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-7',
        titre: 'Montée en cadence des munitions et de la BITD',
        resume:
          'Accélération des cadences de production industrielle de munitions et d’équipements terrestres prévue dans la loi de massification.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse directe à l’un des principaux points noirs capacitaires identifiés par la Cour des comptes et le Sénat sur les munitions.',
            refs: ['SENAT_DEFENSE_2026', 'LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-8',
        titre: 'Passage de 45 000 à 250 000 réservistes opérationnels',
        resume:
          'Multiplication par plus de cinq des effectifs de la réserve opérationnelle pour atteindre 250 000 réservistes d’ici la fin du quinquennat.',
        badgeChiffre: '250 000 réservistes',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d3',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEF-1'],
            justification:
              'Cible ambitieuse répondant au déficit de masse humaine, mais exposée à de fortes contraintes d’encadrement et d’équipement (45 000 → 250 000 en 5 ans).',
            theses: {
              theseFavorable:
                'Accroît fortement la résilience territoriale et la capacité de renforcement des armées sans alourdir la masse salariale permanente.',
              risqueOuCritique:
                'La LPM peine déjà à atteindre 80 000 réservistes ; quintupler les effectifs en 5 ans crée un goulot logistique, d’encadrement et de disponibilité employeurs (Cour des comptes ; Sénat).',
            },
            refs: ['LPM_2030', 'SUEDE_CONSCRIPTION_2017'],
          },
        ],
      },
      {
        axeId: 'def-9',
        titre: 'Service national obligatoire et universel (18–25 ans)',
        resume:
          'Rétablissement d’un service national obligatoire offrant le choix entre une option militaire et des options civiles ou environnementales.',
        badgeChiffre: 'Service national oblig.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'contrainte-majeure',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d3',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-DEF-1'],
            justification:
              'Selon la Cour des comptes (2024) et Keller et al. (2009), une obligation universelle crée un coût budgétaire (3–5+ Md€/an), logistique (cadres prélevés sur les forces) et macroéconomique très supérieur au modèle sélectif nordique.',
            refs: ['COUR_COMPTES_SNU_2024', 'KELLER_2009_DRAFT'],
          },
        ],
      },
      {
        axeId: 'def-10',
        titre: 'Renforcement naval et militaire en Outre-mer et Indopacifique',
        resume:
          'Accroissement notable des moyens de la Marine nationale et de la présence militaire française dans les territoires ultramarins.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Consolidation des moyens navals et de souveraineté dans les ZEE ultramarines et l’Indopacifique (LPM).',
            refs: ['LPM_2030', 'SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de cible chiffrée sur les systèmes sol-air ou les drones.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'def-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de volet chiffré spécifique sur la cyberdéfense.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'def-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition chiffrée dédiée à l’espace militaire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'def-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de plan spécifique sur l’IA militaire ou le renseignement.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'def-15',
        titre: 'Soutien à la BITD exportatrice comme levier d’économies d’échelle',
        resume:
          'Appui aux partenariats industriels d’exportation pour financer les cadences de la base industrielle nationale.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
    ],
    polony: MESURES_POLONY_DEFENSE,
    retailleau: [
      {
        axeId: 'def-1',
        titre: 'Sanctuarisation de la défense dans les +8 Md€/an régaliens',
        resume:
          'Hausse de 8 Md€/an dédiée aux missions régaliennes (sécurité, justice, défense) tout en réduisant de 197 Md€ les autres dépenses publiques.',
        badgeChiffre: '+8 Md€/an régalien',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_PROG', 'LPM_2030'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Enveloppe régalienne financée de +8 Md€/an protégeant le budget des armées au sein d’un plan de rigueur de −197 Md€ sur la sphère non régalienne.',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-2',
        titre: 'Exécution complète et accélération de la LPM 2024–2030',
        resume:
          'Respect strict de la trajectoire de la Loi de programmation militaire et préparation d’un effort accru face aux menaces stratégiques.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026', 'LPM_2030'],
        impactsFond: [
          {
            dimensionId: 'def-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Sécurise la trajectoire pluriannuelle de commandes industrielles indispensable à la BITD (Sénat ; LPM).',
            refs: ['LPM_2030', 'SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-3',
        titre: 'Sanctuarisation absolue et modernisation de la dissuasion nucléaire',
        resume:
          'Défense de la souveraineté exclusive de la « monarchie nucléaire » française et financement prioritaire des SNLE et composante aéroportée.',
        badgeChiffre: 'Dissuasion strictement nat.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Priorité explicite au renouvellement des SNLE 3G et de la composante aéroportée (ASN4G), cœur de la LPM.',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-4',
        titre: 'Appartenance à l’OTAN sans renoncer à la liberté d’action',
        resume:
          'Maintien au sein de l’Alliance atlantique tout en veillant à l’indépendance stratégique et opérationnelle française.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEF-2'],
            justification:
              'Préserve l’interopérabilité et l’influence au sein du commandement de l’OTAN (IRSEM).',
            refs: ['OTAN_1966_2009_IRSEM'],
          },
        ],
      },
      {
        axeId: 'def-5',
        titre: 'Coopération de défense intergouvernementale entre États souverains',
        resume:
          'Refus d’une intégration supranationale des armées et priorité à la souveraineté nationale et aux programmes industriels maîtrisés.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'def-6',
        titre: 'Fermeté face à la Russie et défense du droit international',
        resume:
          'Maintien de la posture de fermeté face aux menaces russes et aux crises géopolitiques majeures.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d2',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Continuité de la posture de dissuasion européenne face aux menaces stratégiques à l’Est (SIPRI / IISS).',
            refs: ['SIPRI_IISS_2025'],
          },
        ],
      },
      {
        axeId: 'def-7',
        titre: 'Soutien industriel à la BITD et relocalisation des chaînes critiques',
        resume:
          'Renforcement des capacités industrielles de défense nationales et allègement des normes freinant la production d’armement.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'def-8',
        titre: 'Fidélisation des militaires et montée en puissance des réserves',
        resume:
          'Préservation des effectifs d’active face au plan de baisse des fonctionnaires civils et renforcement du lien armée-nation.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Sanctuarise explicitement les effectifs militaires d’active face à la cible de non-remplacement civil.',
            refs: ['LPM_2030'],
          },
        ],
      },
      {
        axeId: 'def-9',
        titre: 'Réflexion sur un service militaire / civique de défense',
        resume:
          'Débat ouvert sur une forme de service militaire ou de préparation citoyenne pour renforcer la résilience nationale.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d3',
            amplitude: 0,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEF-1'],
            justification:
              'Orientation ouverte dont l’impact dépend de l’arbitrage entre modèle sélectif nordique (efficace) et service universel obligatoire (coûteux et inopérant selon la Cour des comptes).',
            theses: {
              theseFavorable:
                'Une conscription sélective sur le modèle suédois (5–10 % d’une classe d’âge) comble efficacement les déficits de réserve et de spécialistes.',
              risqueOuCritique:
                'Une généralisation obligatoire universelle reproduirait le mur financier (3–5 Md€/an) et logistique critiqué par la Cour des comptes (2024) et Keller et al. (2009).',
            },
            refs: ['SUEDE_CONSCRIPTION_2017', 'COUR_COMPTES_SNU_2024'],
          },
        ],
      },
      {
        axeId: 'def-10',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de cible chiffrée nouvelle pour la Marine nationale.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'def-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de programme chiffré nouveau sur les drones ou la défense antiaérienne.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'def-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de budget chiffré spécifique pour la cyberdéfense.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'def-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition chiffrée dédiée au domaine spatial militaire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'def-14',
        titre: 'Développement stratégique de l’IA industrielle et de défense',
        resume:
          'Priorité technologique accordée à l’intelligence artificielle souveraine appliquée à l’industrie, à la défense et au renseignement.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'def-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Priorité explicite à l’IA souveraine appliquée à la défense et au renseignement (Sénat, 2026).',
            refs: ['SENAT_DEFENSE_2026'],
          },
        ],
      },
      {
        axeId: 'def-15',
        titre: 'Diplomatie souveraine et soutien aux exportations de défense',
        resume:
          'Appui aux partenariats industriels stratégiques garantissant le modèle complet d’armée française.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
    ],
  },
  referentielParCandidat: {
    glucksmann: {
      criteres: [
        { critereId: 'def-c1', score: 0.75, justification: 'Effort défense inclus dans les 11 Md€/an nationaux et fonds européen de 500 Md€, mais dépendant de l’emprunt commun UE.', refs: ['GLUCK_LIVRETS', 'LPM_2030'] },
        { critereId: 'def-c2', score: 0.5, justification: 'Maintien de la dissuasion autonome avec ouverture au dialogue européen, sans chiffrage de modernisation.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'def-c3', score: 0.75, justification: 'Préférence industrielle européenne explicite sur les 500 Md€ pour muscler la BITD et les munitions.', refs: ['GLUCK_LIVRETS', 'LPM_2030'] },
        { critereId: 'def-c4', score: 0.0, justification: 'Aucune cible chiffrée documentée sur les effectifs militaires, la réserve ou le service national.', refs: ['GLUCK_PROG'] },
        { critereId: 'def-c5', score: 0.75, justification: 'Position claire articulant OTAN, pilier européen autonome et soutien militaire fort à l’Ukraine.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'def-c6', score: 0.5, justification: 'Priorités affirmées en cyberdéfense, drones/antiaérien et spatial européen, sans chiffrage détaillé.', refs: ['GLUCK_LIVRETS'] },
      ],
    },
    lepen: {
      criteres: [
        { critereId: 'def-c1', score: 0.5, justification: 'Sanctuarisation défense intégrée aux +11 Md€ régaliens, mais sans cible chiffrée en % du PIB au-delà de la LPM.', refs: ['RN_PROG', 'LPM_2030'] },
        { critereId: 'def-c2', score: 0.75, justification: 'Ligne doctrinale très explicite : maintien intégral et autonomie strictement nationale de la dissuasion.', refs: ['RN_THEME_2026', 'LPM_2030'] },
        { critereId: 'def-c3', score: 0.5, justification: 'Soutien à la BITD nationale et au format naval Outre-mer, mais remise en cause des programmes franco-allemands sans financement de substitution chiffré.', refs: ['RN_THEME_2026', 'LPM_2030'] },
        { critereId: 'def-c4', score: 0.25, justification: 'Orientation sur la condition militaire sans objectif chiffré de réserves ni de service national.', refs: ['RN_THEME_2026'] },
        { critereId: 'def-c5', score: 0.75, justification: 'Position stratégique explicite (retrait conditionné du commandement intégré OTAN, coopérations bilatérales, lignes rouges Ukraine).', refs: ['RN_THEME_2026'] },
        { critereId: 'def-c6', score: 0.25, justification: 'Priorité générale au renseignement et au cyber, sans volet chiffré sur le spatial, les drones ou l’IA militaire.', refs: ['RN_THEME_2026'] },
      ],
    },
    lisnard: {
      criteres: [
        { critereId: 'def-c1', score: 0.75, justification: 'Enveloppe régalienne chiffrée (+12 Md€/an) incluant la défense, financée par les économies administratives.', refs: ['LISN_PROG', 'LPM_2030'] },
        { critereId: 'def-c2', score: 0.5, justification: 'Affirmation claire de l’autonomie stricte de la dissuasion nationale sans chiffrage technique détaillé.', refs: ['LISN_PROG'] },
        { critereId: 'def-c3', score: 0.25, justification: 'Soutien par baisse fiscale générale (−18 Md€) sans plan industriel spécifique pour les munitions ou stocks.', refs: ['LISN_PROG'] },
        { critereId: 'def-c4', score: 0.0, justification: 'Absence de cible chiffrée pour les réserves ou le service national à fin novembre 2026.', refs: ['LISN_PROG'] },
        { critereId: 'def-c5', score: 0.5, justification: 'Ligne claire (alliances + coopération bilatérale sans armée UE), mais rien sur l’Ukraine.', refs: ['LISN_PROG'] },
        { critereId: 'def-c6', score: 0.0, justification: 'Aucune proposition documentée sur la cyberdéfense, l’espace, les drones ou l’IA militaire.', refs: ['LISN_PROG'] },
      ],
    },
    melenchon: {
      criteres: [
        { critereId: 'def-c1', score: 0.25, justification: 'Refus des cibles OTAN (3–5 % PIB) et d’une course vers l’économie d’armement, sans trajectoire budgétaire chiffrée alternative comparée à la LPM.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'LPM_2030'] },
        { critereId: 'def-c2', score: 0.5, justification: 'Autonomie décisionnelle stricte de la dissuasion mais tension avec l’objectif affiché de désarmement multilatéral.', refs: ['LFI_AEC_2027'] },
        { critereId: 'def-c3', score: 0.75, justification: 'Mesures précises (ArianeGroup, sortie ITAR, partenariats industriels UE et préférence européenne stricte d’achat), sous contrainte financière et industrielle.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'LFI_PLANS'] },
        { critereId: 'def-c4', score: 0.5, justification: 'Service écologique obligatoire et garde nationale citoyenne, sans objectif chiffré pour la réserve militaire.', refs: ['LFI_AEC_2027'] },
        { critereId: 'def-c5', score: 0.75, justification: 'Position infléchie et précisée : sortie graduelle et conditionnée de l’OTAN (vote Parlement), coopérations européennes de défense et soutien financier/armé + sanctions pour l’Ukraine.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'] },
        { critereId: 'def-c6', score: 0.5, justification: 'Plan détaillé de souveraineté numérique/cyber (open source, moratoire datacenters non-souverains) et spatial (ArianeGroup), mais rien sur drones/antimissile.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'LFI_PLANS'] },
      ],
    },
    philippe: {
      criteres: [
        { critereId: 'def-c1', score: 0.75, justification: 'Renforcement régalien chiffré (+3 Md€/an) et loi de massification, avec coût total de la massification encore à préciser.', refs: ['PHIL_PROG', 'PHIL_THEME_2026', 'LPM_2030'] },
        { critereId: 'def-c2', score: 0.5, justification: 'Engagement de maintien et modernisation de la dissuasion, sans chiffrage supplémentaire spécifique.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'def-c3', score: 0.75, justification: 'Priorité explicite donnée à la production de munitions et à la massification de la BITD.', refs: ['PHIL_THEME_2026', 'LPM_2030'] },
        { critereId: 'def-c4', score: 0.75, justification: 'Cible précise de 250 000 réservistes (vs 45 000) et service national obligatoire, à budgéter finement.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'def-c5', score: 0.75, justification: 'Articulation équilibrée entre OTAN, autonomie européenne accrue et soutien continu à l’Ukraine.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'def-c6', score: 0.0, justification: 'Aucune mesure détaillée publiée à fin novembre 2026 sur la cyberdéfense, l’espace, les drones ou l’IA.', refs: ['PHIL_PROG'] },
      ],
    },
    polony: REFERENTIEL_POLONY_DEFENSE,
    retailleau: {
      criteres: [
        { critereId: 'def-c1', score: 0.75, justification: 'Sanctuarisation de la LPM et part des +8 Md€/an régaliens, dans un cadre de baisse globale de 197 Md€ des dépenses publiques.', refs: ['RET_PROG', 'LPM_2030'] },
        { critereId: 'def-c2', score: 0.75, justification: 'Priorité explicite à la dissuasion nucléaire (« monarchie nucléaire ») et au renouvellement des deux composantes.', refs: ['RET_THEME_2026'] },
        { critereId: 'def-c3', score: 0.5, justification: 'Soutien à la BITD et levée des normes industrielles, sans chiffrage de stocks de munitions.', refs: ['RET_THEME_2026'] },
        { critereId: 'def-c4', score: 0.25, justification: 'Réflexion ouverte sur le service militaire et soutien aux armées sans objectif chiffré de réservistes.', refs: ['RET_THEME_2026'] },
        { critereId: 'def-c5', score: 0.5, justification: 'Maintien OTAN et fermeté face à la Russie avec coopérations intergouvernementales plutôt qu’intégration UE.', refs: ['RET_THEME_2026'] },
        { critereId: 'def-c6', score: 0.25, justification: 'Priorité affichée à l’IA de défense, mais absence de propositions sur le cyber, l’espace ou les drones.', refs: ['RET_THEME_2026'] },
      ],
    },
  },
}
