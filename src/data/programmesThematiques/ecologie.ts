import type { DonneesCategorieProgramme } from '../../model/programmesTypes'
import {
  MESURES_POLONY_ECOLOGIE,
  REFERENTIEL_POLONY_ECOLOGIE,
} from './polony/ecologie'

/** Données sourcées des 7 candidats pour la catégorie Écologie (15 axes + 6 critères HCC/SNBC3/RTE). */
export const DONNEES_ECOLOGIE: DonneesCategorieProgramme = {
  categorieId: 'ecologie',
  mesuresParCandidat: {
    glucksmann: [
      {
        axeId: 'ecol-1',
        titre: 'Inscription de la « République écologique » dans la Constitution',
        resume:
          'Proclamation de l’état d’urgence écologique et révision de l’article 1er de la Constitution dès les 100 premiers jours pour viser la neutralité carbone en 2050.',
        badgeChiffre: 'Neutralité 2050 (Constit.)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS', 'GLUCK_WIKI'],
      },
      {
        axeId: 'ecol-2',
        titre: 'Maintien et intégration du nouveau nucléaire (EPR)',
        resume:
          'Intégration de la construction de réacteurs EPR dans le mix bas-carbone afin de sécuriser la sortie des énergies fossiles.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_WIKI', 'RTE_2050'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-ECO-CLIM-2'],
            justification:
              'Maintien du socle nucléaire existant combiné aux nouveaux EPR, conformément à tous les scénarios de sécurité d’approvisionnement RTE 2050.',
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-3',
        titre: 'Déploiement accéléré des énergies renouvelables',
        resume:
          'Développement massif du solaire, de l’éolien et des réseaux électriques dans le cadre du plan de 200 Md€ sur 5 ans.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PLAN_ECO', 'RTE_2050'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-ECO-CLIM-2'],
            justification:
              'Le déploiement rapide des EnR et réseaux électriques comble le besoin de capacités décarbonées avant la mise en service des EPR2 post-2038 (RTE 2050).',
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-4',
        titre: 'Allègement de la facture énergétique et réforme du marché UE',
        resume:
          'Encadrement ciblé des prix de l’électricité contre la volatilité des marchés de gros et réforme du marché européen de l’énergie.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PROG', 'GLUCK_LIVRETS'],
      },
      {
        axeId: 'ecol-5',
        titre: 'Plan massif de rénovation thermique des logements',
        resume:
          'Financement public prioritaire de l’isolation des logements et des bâtiments publics au sein du plan d’investissement de 200 Md€ sur 5 ans.',
        badgeChiffre: 'Volet plan 200 Md€',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PLAN_ECO'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-ECO-CLIM-4'],
            justification:
              'Financement public prioritaire sur l’isolation des logements et bâtiments publics répondant au retard du secteur bâtiment dans la SNBC 3 (CAE / I4CE).',
            refs: ['CAE_I4CE_RENOVATION', 'HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-6',
        titre: 'Accompagnement social de la transition automobile',
        resume:
          'Soutien financier aux ménages modestes pour l’accès aux véhicules bas-carbone et aux alternatives de mobilité.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'ecol-7',
        titre: 'Investissement prioritaire dans le rail et les transports quotidiens',
        resume:
          'Développement du ferroviaire (RER métropolitains, petites lignes, fret) financé par le plan de transition de 40 Md€/an.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PLAN_ECO', 'GLUCK_PROG'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Report modal ciblé sur le premier poste émetteur (transports, ~32 % des émissions françaises selon le HCC / SNBC 3).',
            refs: ['HCC_SNBC3', 'PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-8',
        titre: 'Suppression de 6 Md€/an de niches brunes et taxe carbone frontières',
        resume:
          'Fin des niches fiscales anti-écologiques (kérosène, exemptions fossiles : +6 Md€/an) et renforcement du mécanisme d’ajustement carbone aux frontières de l’UE.',
        badgeChiffre: '+6 Md€/an',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PLAN_ECO', 'GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-ECO-CLIM-3'],
            justification:
              'La suppression de niches brunes et le MACF alignent les incitations-prix sans taxe carburant régressive sur les ménages ruraux (Douenne & Fabre, 2022 ; Pisani-Ferry & Mahfouz, 2023).',
            refs: ['PISANI_FERRY_MAHFOUZ_2023', 'TAXE_CARBONE_SUEDE_GJ'],
          },
        ],
      },
      {
        axeId: 'ecol-9',
        titre: 'Plan d’investissement écologique de 200 Md€ sur 5 ans',
        resume:
          'Mobilisation de 25 Md€/an nationaux (financés par CEPIC, ISF climatique et aides conditionnées) et 15 Md€/an d’emprunt commun européen.',
        badgeChiffre: '200 Md€ / 5 ans',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PLAN_ECO', 'GLUCK_CEPIC'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Effort d’investissement public (40 Md€/an) au niveau des besoins identifiés par Pisani-Ferry & Mahfouz (2023), sous contrainte d’accord européen sur les 15 Md€/an communs.',
            refs: ['PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-10',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan chiffré spécifique sur la gestion quantitative de l’eau.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'ecol-11',
        titre: 'Protection de la biodiversité et régulation de l’artificialisation',
        resume:
          'Intégration de la préservation des forêts et de la biodiversité dans le cadre constitutionnel de la République écologique.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'ecol-12',
        titre: 'Accompagnement de la transition agroécologique et clauses miroirs',
        resume:
          'Soutien financier aux agriculteurs dans la sortie progressive des pesticides accompagnée de clauses miroirs sur les importations.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'ecol-13',
        titre: 'Conditionnalité verte des aides à l’industrie lourde',
        resume:
          'Réorientation de 12 Md€/an d’aides aux entreprises vers les projets de décarbonation industrielle et d’électrification.',
        badgeChiffre: '12 Md€/an orientés',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'ecol-14',
        titre: 'Adaptation du bâti public et des écoles aux vagues de chaleur',
        resume:
          'Plan de rénovation et de végétalisation des bâtiments publics et scolaires intégré au programme École-Climat-Solidarité.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'ecol-d3',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse directe à la vulnérabilité thermique des bâtiments scolaires face aux vagues de chaleur soulignée par le HCC.',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de dispositif chiffré sur la consigne ou les filières de recyclage.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
    ],
    lepen: [
      {
        axeId: 'ecol-1',
        titre: 'Écologie souveraine du localisme et refus de l’écologie punitive',
        resume:
          'Défense d’une décarbonation appuyée sur le nucléaire et la production locale, en rejetant les contraintes normatives européennes jugées punitives.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'ecol-2',
        titre: 'Relance massive du nucléaire (prolongation parc + nouveaux EPR2)',
        resume:
          'Prolongation des réacteurs existants au-delà de 60 ans, construction de nouveaux EPR2 et développement de l’hydrogène d’origine nucléaire.',
        badgeChiffre: 'Relance EPR2',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RN_THEME_2026', 'RTE_2050'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Prolongation du parc nucléaire existant et EPR2 préservant le socle électrique pilotable décarboné, avec contraintes calendaires et industrielles après 2038 (Cour des comptes, 2025).',
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-3',
        titre: 'Moratoire et démantèlement progressif de l’éolien, priorité hydraulique',
        resume:
          'Arrêt des subventions et tarifs de rachat garantis pour l’éolien, moratoire sur les nouveaux parcs et soutien ciblé à l’hydroélectricité.',
        badgeChiffre: 'Fin subv. éolien',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026', 'RTE_2050'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: -2,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-ECO-CLIM-2'],
            justification:
              'Selon RTE 2050, un moratoire éolien coupe la principale source de nouvelles capacités décarbonées mobilisables avant la mise en service des EPR2 (~2038+), créant un déficit d’électrification.',
            attenuePar: 'relance du nucléaire : prolongation du parc existant et nouveaux EPR2',
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-4',
        titre: 'Sortie du marché européen de l’électricité et TVA énergie à 5,5 %',
        resume:
          'Déconnexion des tarifs français du prix marginal européen du gaz et baisse de la TVA sur l’énergie de 20 % à 5,5 % (−12 Md€/an).',
        badgeChiffre: 'TVA 5,5 % (−12 Md€)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RN_PROG', 'RN_THEME_2026', 'OFCE'],
      },
      {
        axeId: 'ecol-5',
        titre: 'Suppression des interdictions de location liées au DPE',
        resume:
          'Abrogation du calendrier d’interdiction locative des passoires thermiques et maintien d’aides incitatives ciblées sans contrainte réglementaire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_PROG', 'RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-ECO-CLIM-4'],
            justification:
              'La levée de l’obligation DPE sans plan alternatif de rénovation globale ralentit la résorption des passoires thermiques dans le bâtiment (CAE / I4CE ; HCC).',
            refs: ['CAE_I4CE_RENOVATION', 'HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-6',
        titre: 'Suppression des ZFE et fin de l’interdiction du thermique en 2035',
        resume:
          'Abolition des zones à faibles émissions et opposition à l’interdiction européenne de vente de véhicules thermiques neufs en 2035.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: -1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Retarde l’électrification du parc automobile, premier poste d’émissions de gaz à effet de serre en France selon la SNBC 3 (HCC).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-7',
        titre: 'Maintien des lignes ferroviaires du quotidien et du fret',
        resume:
          'Orientation favorable au désenclavement ferroviaire des territoires ruraux, sans plan d’investissement pluriannuel détaillé.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ecol-8',
        titre: 'Refus des taxes carbone nationales et baisse de la fiscalité carburants',
        resume:
          'Opposition à toute hausse de fiscalité écologique sur les carburants et baisse de la TVA à 5,5 % pour protéger les automobilistes.',
        badgeChiffre: 'TVA 5,5 % carburants',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'directe',
        refs: ['RN_PROG', 'OFCE'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-ECO-CLIM-3'],
            justification:
              'Protège le pouvoir d’achat des ménages ruraux captifs de la voiture mais subventionne directement la consommation d’énergies fossiles à coût budgétaire élevé.',
            theses: {
              theseFavorable:
                'Évite une hausse régressive des taxes sur les carburants sans alternatives de transport en zone rurale (leçons des Gilets jaunes, Douenne & Fabre 2022).',
              risqueOuCritique:
                'Une baisse généralisée de TVA sur les carburants affaiblit le signal-prix carbone et subventionne indifféremment les ménages aisés et modestes au détriment des investissements verts (Pisani-Ferry & Mahfouz, 2023).',
            },
            refs: ['TAXE_CARBONE_SUEDE_GJ', 'PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-9',
        titre: 'Réorientation des fonds éoliens vers le nucléaire et le pouvoir d’achat',
        resume:
          'Redéploiement des milliards consacrés aux énergies intermittentes vers le parc nucléaire (+6 Md€/an investissement public ciblé) et la baisse des factures.',
        badgeChiffre: '+6 Md€/an nucl./inv.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026', 'RN_CONTRE_BUDGET'],
      },
      {
        axeId: 'ecol-10',
        titre: 'Stockage agricole de l’eau et entretien des infrastructures hydrauliques',
        resume:
          'Soutien au stockage de l’eau (retenues) et à la modernisation des réseaux d’eau, sans budget pluriannuel dédié chiffré.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'ecol-11',
        titre: 'Assouplissement du ZAN et préservation des paysages ruraux',
        resume:
          'Révision de l’objectif zéro artificialisation nette pour redonner de la souplesse aux communes rurales et protection des paysages contre l’éolien.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d3',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'L’assouplissement du ZAN réduit la protection des sols naturels et accroît le risque d’imperméabilisation et d’inondation souligné par le HCC.',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-12',
        titre: 'Fin des interdictions franco-françaises de produits phytosanitaires',
        resume:
          'Refus des surtranspositions nationales par rapport aux normes européennes afin d’éviter toute distorsion de concurrence pour les agriculteurs.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Freine la transition agroécologique et la réduction des émissions/intrants agricoles suivies par la SNBC 3 (HCC).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-13',
        titre: 'Hydrogène décarboné d’origine nucléaire pour l’industrie',
        resume:
          'Déploiement d’une filière hydrogène adossée à l’électricité nucléaire bon marché et baisse des impôts de production industriels.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'ecol-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de fonds pluriannuel chiffré spécifiquement dédié à l’adaptation climatique.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'ecol-15',
        titre: 'Circuits courts et réduction des importations lointaines',
        resume:
          'Promotion du localisme productif et agricole pour limiter l’empreinte carbone liée au transport maritime international.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
      },
    ],
    lisnard: [
      {
        axeId: 'ecol-1',
        titre: '« Écologie pragmatique » et principe de responsabilité',
        resume:
          'Substitution du principe de précaution par un principe de responsabilité et rejet de l’écologie normative européenne au profit du progrès technique.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG', 'LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'ecol-2',
        titre: 'Relance du nucléaire comme pilier bas-carbone souverain',
        resume:
          'Priorité donnée à l’énergie nucléaire pour garantir une électricité abondante, pilotable et décarbonée.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Soutien au socle nucléaire pilotable décarboné, indispensable selon RTE 2050 pour limiter les coûts de flexibilité.',
            refs: ['RTE_2050'],
          },
        ],
      },
      {
        axeId: 'ecol-3',
        titre: 'Arrêt des subventions jugées distorsives aux renouvelables intermittents',
        resume:
          'Réduction des subventions publiques sectorielles (−40 Md€/an d’aides) incluant les soutiens publics aux énergies renouvelables non compétitives.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_SIMUL', 'LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-ECO-CLIM-2'],
            justification:
              'L’arrêt des soutiens aux EnR ralentit les nouvelles capacités décarbonées disponibles avant 2038, créant un déficit intermédiaire d’électrification selon RTE 2050.',
            attenuePar: 'relance du nucléaire comme pilier bas-carbone souverain',
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-4',
        titre: 'Baisse des taxes sur l’électricité et sortie de la sur-réglementation UE',
        resume:
          'Allègement de la fiscalité énergétique et liberté tarifaire appuyée sur la production nucléaire nationale.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ecol-5',
        titre: 'Suppression du DPE et des interdictions de location',
        resume:
          'Abrogation du Diagnostic de performance énergétique (DPE) et des calendriers d’interdiction locative jugés pénalisants pour les propriétaires.',
        badgeChiffre: 'Suppression DPE',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG', 'LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-ECO-CLIM-4'],
            justification:
              'La suppression du DPE et des obligations locatives supprime le principal levier incitatif à la rénovation des passoires thermiques (CAE / I4CE ; HCC).',
            refs: ['CAE_I4CE_RENOVATION', 'HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-6',
        titre: 'Opposition aux ZFE et aux interdictions de véhicules thermiques',
        resume:
          'Refus des zones à faibles émissions (ZFE) et des échéances réglementaires contraignantes imposant le tout-électrique.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: -1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Sans plan ferroviaire ni soutien à l’électrification automobile, l’opposition à l’échéance 2035 et aux ZFE retarde la décarbonation des transports (HCC / SNBC 3).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-7',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan d’investissement ferroviaire chiffré, dans un cadre global réduisant l’investissement public (−15 Md€).',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ecol-8',
        titre: 'Principe pollueur-payeur sans fiscalité punitive supplémentaire',
        resume:
          'Stabilité de la fiscalité environnementale existante selon le principe pollueur-payeur, sans création de nouvelle taxe carbone sur les ménages.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ecol-9',
        titre: 'Financement privé par l’innovation plutôt que par la dépense publique',
        resume:
          'Contraction de la dépense et de l’investissement public (−15 Md€/an sous règle d’or) ; priorité aux investissements privés décarbonés libérés par la baisse d’impôts.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG', 'LISN_SIMUL'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La contraction de l’investissement public (−15 Md€/an) contredit le besoin d’investissements publics additionnels (+25–35 Md€/an) établi par Pisani-Ferry & Mahfouz (2023).',
            refs: ['PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-10',
        titre: 'Gestion locale et hydraulique pragmatique de l’eau',
        resume:
          'Décentralisation de la gestion de l’eau vers les collectivités et soutien aux ouvrages de stockage face aux sécheresses.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ecol-11',
        titre: 'Assouplissement ou abrogation des contraintes ZAN pour les maires',
        resume:
          'Restitution aux communes de la maîtrise de leur urbanisme face aux rigidités de l’objectif Zéro artificialisation nette.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'ecol-d3',
            amplitude: -1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'L’abrogation des contraintes ZAN accroît l’artificialisation des sols, la vulnérabilité au ruissellement et l’érosion des puits carbone (HCC / SNBC 3).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-12',
        titre: 'Levée des sur-transpositions françaises sur les produits agricoles',
        resume:
          'Suppression des interdictions unilatérales françaises allant au-delà des normes européennes afin de préserver les rendements agricoles.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ecol-13',
        titre: 'Décarbonation industrielle via compétitivité et nucléaire',
        resume:
          'Suppression des impôts de production (−18 Md€) et accès à une électricité nucléaire compétitive pour inciter les industriels à investir.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ecol-14',
        titre: 'Prévention locale des risques climatiques par les collectivités',
        resume:
          'Simplification des autorisations de travaux hydrauliques et côtiers pour les maires confrontés aux inondations et à l’érosion.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'ecol-15',
        titre: 'Économie circulaire locale et valorisation des déchets',
        resume:
          'Soutien aux initiatives locales de recyclage et de réemploi fondées sur l’incitation économique plutôt que sur la contrainte réglementaire.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
    ],
    melenchon: [
      {
        axeId: 'ecol-1',
        titre: 'État d’urgence écologique, « règle verte » constitutionnelle et Pacte vert UE',
        resume:
          'Règle verte interdisant de prélever plus que la nature ne peut reconstituer, État-providence climatique, sortie des énergies fossiles en 2050, renforcement du Pacte vert européen et annulation des paquets de dérégulation Omnibus.',
        badgeChiffre: 'Règle verte / Fossiles 2050',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'HCC_SNBC3'],
      },
      {
        axeId: 'ecol-2',
        titre: 'Sortie du nucléaire (100 % EnR 2060), fin EPR-2/SMR et moratoire CIGEO',
        resume:
          'Abandon des EPR-2 et des petits réacteurs modulaires (SMR), fermeture planifiée des réacteurs nucléaires vers 100 % EnR en 2060, annulation de la fusion IRSN/ASN et moratoire sur CIGEO.',
        badgeChiffre: '100 % EnR (2060)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'contrainte-majeure',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'RTE_2050'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: -1,
            horizon: 'long-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-ECO-CLIM-1'],
            justification:
              'Selon RTE 2050 et Jarvis et al. (2022), la sortie du nucléaire et l’abandon des EPR-2 et SMR accroissent nettement les coûts réseaux/stockage et le risque de tensions ou de recours fossile transitoire.',
            attenuePar: 'déploiement massif des énergies renouvelables et marines, censé compenser le retrait nucléaire',
            refs: ['JARVIS_2022_NUKE', 'RTE_2050'],
          },
        ],
      },
      {
        axeId: 'ecol-3',
        titre: 'Déploiement massif des énergies renouvelables, marines et coopératives',
        resume:
          'Investissements planifiés dans l’éolien, le solaire, les énergies marines et les coopératives énergétiques locales pour atteindre 100 % d’EnR en 2060, et refus de privatisation des barrages hydroélectriques.',
        badgeChiffre: 'Filières EnR / Mer',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_PLANS', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Accélération rapide des capacités renouvelables et marines à court-moyen terme (RTE 2050), mais devant compenser à terme le retrait nucléaire.',
            theses: {
              theseFavorable:
                'L’éolien et le solaire sont les filières décarbonées déployables le plus rapidement avant 2035 pour accompagner l’électrification.',
              risqueOuCritique:
                'Sans socle nucléaire, atteindre 100 % d’EnR exige un surdimensionnement très coûteux des réseaux et du stockage saisonnier (RTE 2050).',
            },
            refs: ['RTE_2050', 'JARVIS_2022_NUKE'],
          },
        ],
      },
      {
        axeId: 'ecol-4',
        titre: 'Pôle public de l’énergie, rachat d’Engie et refus privatisation barrages',
        resume:
          'Rachat d’Engie en 2028 (47,9 Md€), refus de mise en concurrence des barrages hydroélectriques, sortie du marché européen de l’électricité et tarifs réglementés.',
        badgeChiffre: '47,9 Md€ (Engie)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['LFI_ECOLO_2026', 'LFI_S6', 'CE_MECANISME_IBERIQUE'],
      },
      {
        axeId: 'ecol-5',
        titre: 'Objectif 700 000 rénovations/an et hausse du Fonds chaleur collectif',
        resume:
          'Rénovation thermique complète portée à 700 000 logements/an (Plan BTP/logement, formation RGE de bâtisseurs) et renforcement du Fonds chaleur pour le logement collectif.',
        badgeChiffre: '700 000 rénov./an + Fonds chaleur',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_S2', 'LFI_PLANS'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-ECO-CLIM-4'],
            justification:
              'La rénovation globale performante (cible harmonisée à 700 000/an) couplée à un plan de formation RGE et à la hausse du Fonds chaleur répond directement aux goulots identifiés par le CAE et I4CE.',
            refs: ['CAE_I4CE_RENOVATION', 'HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-6',
        titre: 'Parc social d’1 million de véhicules électriques et Plan Auto',
        resume:
          'Construction d’un parc social d’1 million de véhicules électriques accessibles et soutien industriel via la filière automobile du pôle public bancaire et le rétrofit.',
        badgeChiffre: '1 M VE parc social + Plan Auto',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_S3', 'LFI_PLANS'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Oriente la demande vers des véhicules électriques légers et un parc social d’1 million de VE, cohérent avec la baisse d’émissions des transports (HCC / SNBC 3).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-7',
        titre: 'Monopole public ferroviaire, Fret SNCF et abandon Lyon-Turin / autoroutes',
        resume:
          'Reconstitution d’une entreprise publique ferroviaire en monopole, retour sur le démantèlement de Fret SNCF, petites lignes et baisse des billets ; moratoire sur les projets autoroutiers et abandon du Canal Seine-Nord et du Lyon-Turin.',
        badgeChiffre: 'Monopole SNCF / Moratoire autoroutes',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_PLANS', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Investissements structurants sur le fret SNCF, les lignes du quotidien et le moratoire autoroutier ciblant la baisse des émissions routières (SNBC 3) ; l’abandon du Lyon-Turin et la remise en cause de la concurrence ferroviaire UE suscitent toutefois débats et contraintes juridiques européennes.',
            refs: ['HCC_SNBC3', 'PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-8',
        titre: 'Fin des niches fossiles et taxe kilométrique aux frontières',
        resume:
          'Suppression des exonérations sur le kérosène et le transport routier/maritime (dans les 22 Md€ de niches supprimées) et taxe carbone kilométrique.',
        badgeChiffre: 'Inclus dans 22 Md€ niches',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_S1', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-ECO-CLIM-3'],
            justification:
              'Supprime les subventions fossiles et corrige les effets régressifs par l’accompagnement social et les alternatives de transport (Douenne & Fabre, 2022).',
            refs: ['TAXE_CARBONE_SUEDE_GJ', 'PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-9',
        titre: '10 filières productives (119,7 Md€/an P50) + fonds adaptation 10 Md€',
        resume:
          'Financement public et bancaire (18,7 Md€/an État dont 10 Md€ fonds d’adaptation dès 2027 + 101 Md€/an Pôle public bancaire à terme sur 10 ans).',
        badgeChiffre: '119,7 Md€/an + 10 Md€ An 1',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_S1', 'LFI_S4', 'LFI_PLANS'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Mobilisation budgétaire et bancaire supérieure aux seuils requis identifiés par Pisani-Ferry & Mahfouz (2023), avec aléa sur la soutenabilité du crédit bancaire public.',
            refs: ['PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-10',
        titre: 'Gestion publique 100 % publique de l’eau et gratuité premiers m³',
        resume:
          'Retour en régie publique de l’eau, gratuité des premiers mètres cubes vitaux, moratoire sur les méga-bassines et rénovation des réseaux.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ecol-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Rénovation des réseaux contre les fuites et tarification progressive favorisant la sobriété hydrique (HCC).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-11',
        titre: '10 % des mers en protection stricte (2030), 30 % AMP, ZAN et ONF/OFB',
        resume:
          'Protection stricte sans activité extractive de 10 % des zones maritimes et fonds marins d’ici 2030, renforcement de 30 % d’Aires Marines Protégées avec zones de non-prélèvement, interdiction des fermes-usines et chasses cruelles (chasse à courre, glu, déterrage), ZAN strict et embauches ONF/OFB.',
        badgeChiffre: '10 % mers 2030 / 30 % AMP',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ecol-d3',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Ajoute des cibles chiffrées et datées de protection marine (10 % strict en 2030, 30 % AMP renforcées) et l’interdiction des fermes-usines au renforcement ONF/OFB et au ZAN face à la dégradation des puits et écosystèmes (HCC ; ADEME).',
            refs: ['HCC_SNBC3', 'ADEME_TRANSITION'],
          },
        ],
      },
      {
        axeId: 'ecol-12',
        titre: 'Fin acétamipride/flupyradifurone, fermes-usines, cantines bio et PAC',
        resume:
          'Interdiction de l’acétamipride, du flupyradifurone et des fermes-usines, revenu plancher et aides bio, cantines scolaires gratuites 100 % bio/locales, caisses de Sécurité sociale de l’alimentation et réforme agroécologique de la PAC.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Répond au retard du secteur agricole dans la SNBC 3 (pesticides, élevage intensif) avec accompagnement économique, réforme PAC et débouchés bio garantis.',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-13',
        titre: 'Prêts 0 % PME/ETI, décarbonation industrielle et contrôle 6 majors fossiles',
        resume:
          'Prêt long terme à taux réduit ou nul et guichet unique pour la décarbonation des PME/ETI via le pôle public bancaire (CDC, Bpifrance, Banque Postale), contrôle public des 6 majors fossiles et retrait coordonné des traités protégeant les fossiles.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_S4', 'LFI_PLANS'],
      },
      {
        axeId: 'ecol-14',
        titre: 'Fonds adaptation 10 Md€/an, PNACC et socialisation des risques climatiques',
        resume:
          'Financement du Plan national d’adaptation au changement climatique (10 Md€/an dès 2027), socialisation des nouveaux risques (retrait-gonflement d’argile), feux de forêt, inondations et végétalisation des hôpitaux, EHPAD, crèches et écoles.',
        badgeChiffre: '10 Md€/an + PNACC + RGA',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_S1'],
        impactsFond: [
          {
            dimensionId: 'ecol-d3',
            amplitude: 2,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Dotation budgétaire immédiate et massive (10 Md€/an) couplée au financement du PNACC et à la socialisation du risque retrait-gonflement des argiles (HCC ; Pisani-Ferry & Mahfouz, 2023).',
            refs: ['HCC_SNBC3', 'PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-15',
        titre: 'Zéro déchet, consigne et indice de réparabilité contraignant',
        resume:
          'Généralisation de la consigne pour le réemploi, interdiction des plastiques à usage unique et allongement obligatoire des garanties légales.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
    ],
    philippe: [
      {
        axeId: 'ecol-1',
        titre: 'Neutralité carbone par la technologie et « sécurité climatique »',
        resume:
          'Refus de la décroissance ; atteinte des objectifs climatiques par l’électrification nucléaire, l’innovation industrielle et l’adaptation.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026', 'HCC_SNBC3'],
      },
      {
        axeId: 'ecol-2',
        titre: 'Relance massive : +8 réacteurs EPR supplémentaires (14 au total)',
        resume:
          'Lancement de 8 nouveaux réacteurs EPR en plus des 6 EPR2 déjà engagés afin de garantir la souveraineté électrique et la décarbonation.',
        badgeChiffre: '+8 EPR (14 au total)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'contrainte-majeure',
        refs: ['PHIL_THEME_2026', 'RTE_2050'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-ECO-CLIM-2'],
            justification:
              'Relance nucléaire d’ampleur (+8 EPR2 soit 14 au total) garantissant le socle électrique décarboné à long terme, mais exposée aux risques de coûts et délais documentés par la Cour des comptes (2025).',
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-3',
        titre: 'Poursuite ciblée des renouvelables en complément du nucléaire',
        resume:
          'Développement équilibré des énergies renouvelables électriques et des réseaux en articulation avec la relance nucléaire.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026', 'RTE_2050'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-ECO-CLIM-2'],
            justification:
              'Maintien d’un mix combiné nucléaire + EnR cohérent avec RTE 2050, sans cible chiffrée de puissance renouvelable d’ici 2035.',
            theses: {
              theseFavorable:
                'Évite le trou capacitaire d’un moratoire sur les EnR tout en préparant la montée en charge nucléaire.',
              risqueOuCritique:
                'L’absence de trajectoire chiffrée sur les réseaux et les EnR laisse incertain le rythme réel d’électrification avant 2038 (Cour des comptes, 2025).',
            },
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-4',
        titre: 'Baisse durable des coûts électriques via le parc nucléaire',
        resume:
          'Stabilisation des prix pour l’industrie et les ménages par des contrats de long terme adossés au parc nucléaire français.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'ecol-5',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de refonte chiffrée spécifique de MaPrimeRénov’ ou du DPE.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ecol-6',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure chiffrée spécifique sur les ZFE ou le leasing social.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ecol-7',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne présente pas d’enveloppe chiffrée dédiée aux infrastructures ferroviaires.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ecol-8',
        titre: 'Refus de hausse de fiscalité punitive sur les carburants',
        resume:
          'Opposition à de nouvelles taxes écologiques punitives sur les ménages, au profit d’incitations à la décarbonation industrielle.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-ECO-CLIM-3'],
            justification:
              'Privilégie l’acceptabilité sociale en évitant un choc de fiscalité carbone sans compensation, mais ne propose pas de signal-prix redistribué ni de baisse des niches fossiles.',
            theses: {
              theseFavorable:
                'Évite une hausse régressive pesant sur les ménages périurbains et ruraux (Douenne & Fabre, 2022).',
              risqueOuCritique:
                'Renonce à la fois au signal-prix et aux recettes de suppression des niches brunes pour financer la transition (Pisani-Ferry & Mahfouz, 2023).',
            },
            refs: ['TAXE_CARBONE_SUEDE_GJ', 'PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-9',
        titre: 'Fonds d’adaptation climatique de 2 Md€/an et investissement ciblé',
        resume:
          'Création d’un fonds dédié d’environ 2 Md€/an pour l’adaptation concrète et soutien aux technologies vertes dans un budget maîtrisé.',
        badgeChiffre: '2 Md€/an adaptation',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Financement ciblé et soutenable pour l’adaptation (2 Md€/an), mais nettement inférieur aux besoins globaux d’investissement transition chiffrés par Pisani-Ferry & Mahfouz (2023).',
            refs: ['PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-10',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan chiffré spécifique sur la ressource en eau.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ecol-11',
        titre: 'Option environnementale du service national et végétalisation',
        resume:
          'Intégration d’une option environnementale (forêts, protection civile climatique) dans le service national universel obligatoire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'ecol-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de plan spécifique sur la réduction des pesticides.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'ecol-13',
        titre: 'Capture de carbone (CCUS) et protection industrielle UE',
        resume:
          'Investissements dans les technologies de captage-stockage du carbone et protection des industries stratégiques européennes.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Cible la décarbonation des procédés industriels difficiles à électrifier (ciment, chimie) prévue dans la SNBC 3.',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-14',
        titre: 'Fonds de 2 Md€/an pour climatiser et adapter les lieux fragiles',
        resume:
          'Enveloppe de 2 Md€/an consacrée à la climatisation des EHPAD, hôpitaux et écoles et à la végétalisation urbaine face aux canicules.',
        badgeChiffre: '2 Md€/an',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d3',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Mécanisme concret et directement actionnable protégeant les populations vulnérables (EHPAD, hôpitaux, écoles) contre les canicules (HCC).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne présente pas de mesure chiffrée nouvelle sur l’économie circulaire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
    ],
    polony: MESURES_POLONY_ECOLOGIE,
    retailleau: [
      {
        axeId: 'ecol-1',
        titre: '« Écologie de progrès » sans décroissance ni sur-réglementation',
        resume:
          'Décarbonation appuyée sur le nucléaire et l’innovation technologique en refusant les contraintes normatives jugées punitives.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'ecol-2',
        titre: 'Prolongation nucléaire à 80 ans, EPR2 et 4e génération (2045)',
        resume:
          'Prolongation des réacteurs actuels jusqu’à 80 ans sous contrôle de sûreté, construction des EPR2 et relance des réacteurs à neutrons rapides (4e génération) à horizon 2045.',
        badgeChiffre: 'Parc à 80 ans + EPR2 + RNR',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RET_THEME_2026', 'RTE_2050'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La prolongation maximale du parc existant (sous aval ASNR) est le levier de production décarbonée le plus compétitif selon RTE 2050, tandis que les RNR ne produiront qu’à long terme.',
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-3',
        titre: 'Arrêt des subventions aux nouvelles éoliennes terrestres',
        resume:
          'Cessation du financement public des nouveaux parcs éoliens terrestres pour concentrer les moyens sur le nucléaire et l’hydroélectricité.',
        badgeChiffre: '0 subvention éolien',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d2',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-ECO-CLIM-2'],
            justification:
              'L’arrêt des soutiens à l’éolien terrestre freine le déploiement des capacités électriques décarbonées requises avant l’arrivée des EPR2 post-2038 (RTE 2050).',
            attenuePar: 'prolongation du nucléaire à 80 ans, EPR2 et 4e génération',
            refs: ['RTE_2050', 'COUR_COMPTES_EPR2_2025'],
          },
        ],
      },
      {
        axeId: 'ecol-4',
        titre: 'Baisse des factures d’électricité par le nucléaire souverain',
        resume:
          'Réduction durable du prix de l’électricité pour les ménages et industriels grâce à l’amortissement du parc nucléaire prolongé.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'ecol-5',
        titre: 'Assouplissement du calendrier DPE et soutien pragmatique',
        resume:
          'Rejet des interdictions jugées trop brutales sur les logements classés F et G dans un contexte de crise locative.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-ECO-CLIM-4'],
            justification:
              'L’assouplissement du DPE sans plan alternatif de rénovation globale freine la sortie des logements énergivores (CAE / I4CE ; HCC).',
            refs: ['CAE_I4CE_RENOVATION', 'HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-6',
        titre: 'Opposition aux ZFE et à l’interdiction du thermique en 2035',
        resume:
          'Suppression ou moratoire sur les ZFE et remise en cause au niveau européen de la fin des ventes de véhicules thermiques neufs en 2035.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: -1,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Retarde l’électrification du parc routier sans plan ferroviaire ni soutien alternatif à la mobilité décarbonée (HCC / SNBC 3).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-7',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan d’investissement chiffré dédié au ferroviaire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ecol-8',
        titre: 'Refus de toute nouvelle fiscalité carbone sur les ménages',
        resume:
          'Engagement à ne pas créer de nouvelle taxe environnementale dans le cadre du plan sans hausse globale d’impôts.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'ecol-9',
        titre: 'Financement privé et réallocation des économies éoliennes vers le nucléaire',
        resume:
          'Concentration des crédits publics énergétiques sur le nucléaire tout en réduisant les dépenses d’investissement publiques globales (−12 Md€/an).',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026', 'RET_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'ecol-d4',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La contraction globale de l’investissement public (−12 Md€/an) réduit les marges de financement public pourtant nécessaires selon Pisani-Ferry & Mahfouz (2023).',
            refs: ['PISANI_FERRY_MAHFOUZ_2023'],
          },
        ],
      },
      {
        axeId: 'ecol-10',
        titre: 'Soutien aux retenues d’eau et stockage agricole',
        resume:
          'Facilitation des projets de retenues et de gestion hydraulique pour sécuriser l’irrigation agricole face aux sécheresses.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'ecol-11',
        titre: 'Assouplissement du ZAN au profit des maires ruraux',
        resume:
          'Révision des règles d’artificialisation des sols pour préserver la capacité d’aménagement et d’implantation industrielle des communes.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d3',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Relâche les garde-fous contre l’artificialisation des sols et le ruissellement urbain soulignés par le HCC.',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-12',
        titre: 'Moratoire sur les interdictions unilatérales de produits phytosanitaires',
        resume:
          'Alignement strict sur les autorisations européennes sans interdictions françaises supplémentaires pénalisant les agriculteurs.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'ecol-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Freine la réduction des intrants agricoles prévue par la SNBC 3 (HCC).',
            refs: ['HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'ecol-13',
        titre: 'Électricité nucléaire abondante pour réindustrialiser',
        resume:
          'Mise à disposition d’une électricité décarbonée compétitive pour accompagner l’électrification industrielle.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'ecol-14',
        titre: 'Adaptation pragmatique aux aléas climatiques',
        resume:
          'Priorité à la prévention et à la protection des territoires exposés sans plan d’investissement national chiffré dédié.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'ecol-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de mesure chiffrée nouvelle sur le recyclage et l’économie circulaire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
    ],
  },
  referentielParCandidat: {
    glucksmann: {
      criteres: [
        { critereId: 'ecol-c1', score: 0.75, justification: 'Objectif neutralité 2050 et plan 200 Md€ sur 5 ans alignés sur la SNBC 3, mais dépendance à 15 Md€/an d’emprunt européen.', refs: ['GLUCK_PLAN_ECO', 'HCC_SNBC3'] },
        { critereId: 'ecol-c2', score: 0.75, justification: 'Mix équilibré combinant maintien du nucléaire (EPR) et développement des EnR, en cohérence avec RTE 2050.', refs: ['GLUCK_WIKI', 'RTE_2050'] },
        { critereId: 'ecol-c3', score: 0.75, justification: 'Rénovation thermique inscrite en priorité du plan de 200 Md€, mais ventilation annuelle par ménage encore partielle.', refs: ['GLUCK_PLAN_ECO'] },
        { critereId: 'ecol-c4', score: 0.75, justification: 'Priorité nette au ferroviaire et à la réorientation de 12 Md€/an d’aides industrielles, avec tensions de filières.', refs: ['GLUCK_PLAN_ECO', 'GLUCK_PROG'] },
        { critereId: 'ecol-c5', score: 0.5, justification: 'Volet adaptation des écoles et biodiversité présent, mais absence de plan quantifié sur la gestion de l’eau.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'ecol-c6', score: 0.75, justification: 'Financement identifié via CEPIC, ISF climatique et suppression de niches brunes (+6 Md€), sous réserve de l’accord UE.', refs: ['GLUCK_CEPIC', 'GLUCK_PLAN_ECO'] },
      ],
    },
    lepen: {
      criteres: [
        { critereId: 'ecol-c1', score: 0.25, justification: 'Absence de trajectoire sectorielle CO₂ chiffrée alignée sur la SNBC 3 et baisse de la TVA sur les carburants fossiles.', refs: ['RN_PROG', 'HCC_SNBC3'] },
        { critereId: 'ecol-c2', score: 0.5, justification: 'Soutien fort au nucléaire (EPR2) et à l’hydraulique, mais l’arrêt/démantèlement de l’éolien crée un déficit de capacité intermédiaire selon RTE 2050.', refs: ['RN_THEME_2026', 'RTE_2050'] },
        { critereId: 'ecol-c3', score: 0.25, justification: 'Levée des obligations DPE sans plan alternatif chiffré de rénovation thermique des logements.', refs: ['RN_THEME_2026'] },
        { critereId: 'ecol-c4', score: 0.25, justification: 'Fin des ZFE, opposition à la fin du thermique en 2035 et absence de plan ferroviaire chiffré, malgré le projet hydrogène nucléaire.', refs: ['RN_THEME_2026'] },
        { critereId: 'ecol-c5', score: 0.25, justification: 'Orientations sur le stockage de l’eau et l’assouplissement du ZAN, mais aucun fonds d’adaptation climatique chiffré.', refs: ['RN_THEME_2026'] },
        { critereId: 'ecol-c6', score: 0.5, justification: 'Protection immédiate du pouvoir d’achat énergétique (TVA 5,5 %), mais forte dépendance à une sortie juridique du marché européen de l’électricité.', refs: ['RN_PROG', 'OFCE'] },
      ],
    },
    lisnard: {
      criteres: [
        { critereId: 'ecol-c1', score: 0.25, justification: 'Absence de budgets carbone sectoriels chiffrés face aux exigences de la SNBC 3.', refs: ['LISN_PROG', 'HCC_SNBC3'] },
        { critereId: 'ecol-c2', score: 0.5, justification: 'Soutien clair au nucléaire pilotable, mais remise en cause des soutiens aux EnR pouvant créer un trou de capacité à moyen terme selon RTE.', refs: ['LISN_PROG', 'RTE_2050'] },
        { critereId: 'ecol-c3', score: 0.25, justification: 'Suppression annoncée du DPE et des interdictions locatives sans dispositif alternatif de massification des rénovations.', refs: ['LISN_ECOLE_BUREAUCRATIE'] },
        { critereId: 'ecol-c4', score: 0.25, justification: 'Refus des ZFE et baisse de l’investissement public (−15 Md€) sans plan ferroviaire ni industriel décarboné chiffré.', refs: ['LISN_PROG'] },
        { critereId: 'ecol-c5', score: 0.5, justification: 'Accent mis sur la gestion locale hydraulique et la souplesse ZAN, mais sans enveloppe budgétaire dédiée.', refs: ['LISN_PROG'] },
        { critereId: 'ecol-c6', score: 0.5, justification: 'Préservation du pouvoir d’achat immédiat (refus des taxes et du DPE), mais financement de la transition renvoyé au secteur privé.', refs: ['LISN_PROG'] },
      ],
    },
    melenchon: {
      criteres: [
        { critereId: 'ecol-c1', score: 0.75, justification: 'Règle verte, Pacte vert UE renforcé, sortie des fossiles en 2050 et plans filières détaillés, mais dépendance forte à la planification bancaire.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'HCC_SNBC3'] },
        { critereId: 'ecol-c2', score: 0.5, justification: 'Trajectoire 100 % EnR en 2060 avec fin EPR-2/SMR et moratoire CIGEO ; RTE souligne toutefois des risques et coûts réseaux accrus en cas de sortie du nucléaire.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'RTE_2050'] },
        { critereId: 'ecol-c3', score: 1.0, justification: 'Objectif de 700 000 rénovations/an, hausse du Fonds chaleur collectif et plan BTP/logement très détaillé (formation RGE, prise en charge progressive).', refs: ['LFI_ECOLO_2026', 'LFI_S2'] },
        { critereId: 'ecol-c4', score: 0.75, justification: 'Parc social d’1 million de VE, monopole SNCF/Fret, prêts 0 % décarbonation PME/ETI, sous contrainte juridique UE et avec abandon du Lyon-Turin.', refs: ['LFI_ECOLO_2026', 'LFI_S3', 'LFI_PLANS'] },
        { critereId: 'ecol-c5', score: 1.0, justification: 'Fonds d’adaptation de 10 Md€/an, financement du PNACC, socialisation du risque RGA, 10 % d’aires maritimes strictes en 2030 (30 % AMP), eau publique et ONF/OFB.', refs: ['LFI_ECOLO_2026', 'LFI_S1', 'LFI_AEC_2027'] },
        { critereId: 'ecol-c6', score: 0.75, justification: 'Financement budgétaire et bancaire chiffré, mais reposant sur le pôle public bancaire (101 Md€) et des réformes fiscales contestées.', refs: ['LFI_S4', 'LFI_S1'] },
      ],
    },
    philippe: {
      criteres: [
        { critereId: 'ecol-c1', score: 0.5, justification: 'Maintien de l’objectif de neutralité carbone via l’électrification, mais peu de mesures chiffrées hors énergie et adaptation.', refs: ['PHIL_THEME_2026', 'HCC_SNBC3'] },
        { critereId: 'ecol-c2', score: 0.75, justification: 'Programmation de +8 EPR (14 au total) et maintien des EnR, sous contrainte industrielle et de calendrier post-2035 (RTE).', refs: ['PHIL_THEME_2026', 'RTE_2050'] },
        { critereId: 'ecol-c3', score: 0.0, justification: 'Aucune proposition nouvelle chiffrée publiée à fin novembre 2026 sur la rénovation thermique des logements.', refs: ['PHIL_PROG'] },
        { critereId: 'ecol-c4', score: 0.25, justification: 'Soutien au captage de carbone (CCUS), mais absence de plan chiffré sur les mobilités quotidiennes et le ferroviaire.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'ecol-c5', score: 0.75, justification: 'Création d’un fonds d’adaptation climatique chiffré à 2 Md€/an ciblant bâtiments fragiles et végétalisation urbaine.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'ecol-c6', score: 0.5, justification: 'Refus de fiscalité punitive sur les ménages et fonds d’adaptation modéré, compatible avec l’équilibre budgétaire.', refs: ['PHIL_THEME_2026'] },
      ],
    },
    polony: REFERENTIEL_POLONY_ECOLOGIE,
    retailleau: {
      criteres: [
        { critereId: 'ecol-c1', score: 0.25, justification: 'Objectif de décarbonation par le nucléaire sans trajectoire sectorielle chiffrée compatible avec la SNBC 3.', refs: ['RET_THEME_2026', 'HCC_SNBC3'] },
        { critereId: 'ecol-c2', score: 0.5, justification: 'Feuille de route nucléaire précise (prolongation 80 ans, EPR2, 4e gén.), mais arrêt des soutiens éoliens créant un déficit intermédiaire 2030–2035.', refs: ['RET_THEME_2026', 'RTE_2050'] },
        { critereId: 'ecol-c3', score: 0.25, justification: 'Assouplissement du calendrier DPE sans dispositif alternatif financé d’aide à la rénovation.', refs: ['RET_THEME_2026'] },
        { critereId: 'ecol-c4', score: 0.25, justification: 'Opposition aux ZFE et à l’échéance 2035 sans plan alternatif chiffré pour les transports collectifs ou le rail.', refs: ['RET_THEME_2026'] },
        { critereId: 'ecol-c5', score: 0.25, justification: 'Orientation favorable aux retenues d’eau et assouplissement du ZAN sans enveloppe d’adaptation chiffrée.', refs: ['RET_THEME_2026'] },
        { critereId: 'ecol-c6', score: 0.5, justification: 'Protection du pouvoir d’achat immédiat (refus des taxes et arrêt subventions éoliennes), mais investissements publics en baisse.', refs: ['RET_PROG', 'RET_THEME_2026'] },
      ],
    },
  },
}
