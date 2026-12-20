import type {
  EvaluationReferentielCandidat,
  MesureThematique,
} from '../../../model/programmesTypes'
import { critere, nonPublie } from './shared'

/** Natacha Polony — Écologie, 15 axes ; les mesures sectorielles ne valent pas trajectoire nationale de GES. */
export const MESURES_POLONY_ECOLOGIE: readonly MesureThematique[] = [
  nonPublie(
    'ecol-1',
    'Aucun objectif national chiffré de réduction des gaz à effet de serre, de neutralité carbone, de budget carbone sectoriel ou d’inscription climatique dans la Constitution n’est publié dans les sources disponibles.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'HCC_SNBC3'],
  ),
  {
    axeId: 'ecol-2',
    titre: 'Accélérer les EPR et relancer le cycle du combustible',
    resume:
      'La vidéo demande d’accélérer les nouveaux réacteurs et de rouvrir la réflexion sur Astrid et la fermeture du cycle. Le calendrier, le nombre de réacteurs et le financement supplémentaire ne sont pas précisés dans les sources disponibles.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'RTE_2050', 'COUR_COMPTES_EPR2_2025'],
    impactsFond: [
      {
        dimensionId: 'ecol-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le nucléaire pilotable contribue à la sécurité d’approvisionnement dans les scénarios RTE, mais les délais et surcoûts des EPR limitent l’effet à court et moyen terme.',
        refs: ['RTE_2050', 'JARVIS_2022_NUKE', 'COUR_COMPTES_EPR2_2025'],
      },
    ],
  },
  {
    axeId: 'ecol-3',
    titre: 'Solaire, géothermie et stockage, notamment outre-mer',
    resume:
      'Le volet outre-mer privilégie le solaire, la géothermie et le stockage pour réduire la dépendance aux combustibles importés. La vidéo soutient aussi les énergies pilotables ; aucune cible nationale chiffrée pour l’éolien ou le solaire n’est publiée.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU', 'RTE_2050'],
    impactsFond: [
      {
        dimensionId: 'ecol-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La diversification et le stockage peuvent renforcer l’autonomie des territoires, mais leur contribution au mix national dépend de capacités et de réseaux non chiffrés.',
        refs: ['RTE_2050', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'ecol-4',
    titre: 'TICPE flottante, contrats longs et sortie du fixing européen',
    resume:
      'La fiscalité des carburants doit être temporaire et flottante, avec des contrats longs pour sécuriser l’approvisionnement et une remise en cause du mécanisme européen de fixation des prix. Le niveau de taxe, sa durée et le mécanisme de sortie ne sont pas chiffrés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_CARBURANTS', 'POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'CE_MECANISME_IBERIQUE'],
    impactsFond: [
      {
        dimensionId: 'ecol-d2',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Des contrats longs peuvent sécuriser l’approvisionnement, tandis qu’une fiscalité flottante peut amortir les chocs sans garantir la trajectoire de décarbonation ni la compatibilité du mécanisme européen.',
        theses: {
          theseFavorable:
            'Lisser temporairement le prix des carburants protège les ménages et les activités très exposés aux chocs importés.',
          risqueOuCritique:
            'Un prix trop bas ou une sortie unilatérale du mécanisme européen peut retarder les investissements de sobriété et créer un conflit juridique.',
        },
        refs: ['CE_MECANISME_IBERIQUE', 'RTE_2050'],
      },
    ],
  },
  {
    axeId: 'ecol-5',
    titre: 'Isolation et pompes à chaleur dans le plan canicules',
    resume:
      'Le plan d’adaptation associe vitrages à contrôle solaire, protections extérieures, végétalisation et pompes à chaleur réversibles pour protéger les bâtiments lors des canicules. Aucune position nationale publiée ne précise le DPE, MaPrimeRénov’, le nombre de rénovations ou leur financement.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_CANICULES', 'POLONY_ENTRETIEN', 'POLONY_VIDEO_REVENU', 'CAE_I4CE_RENOVATION'],
    impactsFond: [
      {
        dimensionId: 'ecol-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Les mesures sur le bâti peuvent réduire les besoins énergétiques et améliorer le confort thermique, mais l’effet carbone dépend du nombre de logements traités et du remplacement effectif des systèmes fossiles.',
        refs: ['CAE_I4CE_RENOVATION', 'POLONY_CANICULES'],
      },
    ],
  },
  {
    axeId: 'ecol-6',
    titre: 'Électrification et véhicules produits en France ou en Europe',
    resume:
      'La vidéo promeut l’électrification et dénonce les subventions qui profitent aux pompes à chaleur ou véhicules importés. La commande publique doit soutenir les productions françaises et européennes ; aucune cible ZFE, de leasing social ou de parc électrique n’est publiée.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_CARBURANTS', 'POLONY_TRAIN', 'ADEME_TRANSITION'],
    impactsFond: [
      {
        dimensionId: 'ecol-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'L’électrification réduit les émissions à l’usage si l’électricité est décarbonée, mais le ciblage de la production et l’absence de trajectoire de parc limitent l’évaluation quantitative.',
        refs: ['ADEME_TRANSITION', 'RTE_2050'],
      },
    ],
  },
  {
    axeId: 'ecol-7',
    titre: 'Fret ferroviaire de 9 % à 25 % et service minimal par bassin',
    resume:
      'Le plan ferroviaire vise une part modale du fret de 25 %, contre 9 % actuellement, avec un service minimal par bassin et au moins 2 Md€ mobilisés. La périodicité de cette enveloppe et le calendrier détaillé des infrastructures ne sont pas publiés.',
    badgeChiffre: 'Fret rail : 9 % → 25 %',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_TRAIN', 'POLONY_VIDEO_REVENU', 'ADEME_TRANSITION', 'PISANI_FERRY_MAHFOUZ_2023'],
    impactsFond: [
      {
        dimensionId: 'ecol-d1',
        amplitude: 1,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le report modal vers le rail peut fortement réduire les émissions du fret, sous réserve de capacités, de sillons, de terminaux et d’un financement pluriannuel effectivement disponibles.',
        refs: ['ADEME_TRANSITION', 'PISANI_FERRY_MAHFOUZ_2023', 'POLONY_TRAIN'],
      },
    ],
  },
  {
    axeId: 'ecol-8',
    titre: 'Fiscalité carbone sans trajectoire de hausse annoncée',
    resume:
      'La TICPE flottante et la revue des niches fiscales priment sur une trajectoire carbone pluriannuelle, qui n’est pas publiée. Le dispositif est présenté comme temporaire et articulé au rail et à l’électrification, sans taux de taxe carbone cible.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_CARBURANTS', 'POLONY_MESURES', 'TAXE_CARBONE_SUEDE_GJ'],
    impactsFond: [
      {
        dimensionId: 'ecol-d4',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'L’absence de signal-prix croissant peut limiter les émissions évitées, même si le caractère temporaire et les alternatives de transport atténuent le coût social d’une hausse brutale.',
        attenuePar:
          'La TICPE est présentée comme flottante et temporaire, avec des investissements dans le rail, l’électrification et les filières productives.',
        theses: {
          theseFavorable:
            'Éviter une hausse brutale de la fiscalité protège le pouvoir d’achat et l’acceptabilité des investissements de transition.',
          risqueOuCritique:
            'Sans trajectoire croissante et crédible, le prix du carbone reste insuffisamment incitatif et peut verrouiller des usages fossiles.',
        },
        refs: ['TAXE_CARBONE_SUEDE_GJ', 'HCC_SNBC3'],
      },
    ],
  },
  {
    axeId: 'ecol-9',
    titre: 'Fonds souverain pour les filières et l’adaptation',
    resume:
      'Le fonds souverain doit mobiliser 27 Md€/an pendant 15 ans pour l’industrie, l’énergie, l’eau, le rail et l’adaptation. La part réellement affectée au climat et le bouclage avec les dépenses publiques ne sont pas publiés.',
    badgeChiffre: '27 Md€/an pendant 15 ans',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_CANICULES', 'POLONY_TRAIN', 'POLONY_EAU', 'JUHASZ_LANE_RODRIK_2024'],
    impactsFond: [
      {
        dimensionId: 'ecol-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Une enveloppe longue peut financer des infrastructures décisives, mais son effet climat reste indéterminé tant que la part climat, les projets éligibles et l’additionnalité ne sont pas précisés.',
        theses: {
          theseFavorable:
            'Un financement patient et fléché peut lever le verrou des investissements longs dans le rail, les réseaux, l’eau et l’industrie décarbonée.',
          risqueOuCritique:
            'Sans critères climat et évaluation des projets, une partie des fonds peut financer des actifs peu additionnels ou déplacer des financements existants.',
        },
        refs: ['PISANI_FERRY_MAHFOUZ_2023', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axeId: 'ecol-10',
    titre: 'Réutilisation de l’eau multipliée par dix d’ici 2030',
    resume:
      'Le plan eau vise à multiplier par dix la réutilisation des eaux usées d’ici 2030 et à garantir l’eau potable outre-mer d’ici 2032, avec réseaux, stockage et assainissement. Les volumes, le coût et le financement annuel ne sont pas publiés.',
    badgeChiffre: 'Réutilisation eau ×10 d’ici 2030',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_EAU', 'POLONY_OUTRE_MER', 'ADEME_TRANSITION'],
    impactsFond: [
      {
        dimensionId: 'ecol-d3',
        amplitude: 1,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La réutilisation et la sécurisation de l’eau potable renforcent directement la résilience aux sécheresses, avec des bénéfices sanitaires et territoriaux documentés.',
        refs: ['ADEME_TRANSITION', 'POLONY_EAU', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'ecol-11',
    titre: 'Moyens pour l’ONF, la prévention des incendies et les écosystèmes',
    resume:
      'Le programme prévoit des moyens pour l’ONF, une flotte anti-incendie et la protection des écosystèmes aquatiques et ultramarins. Aucune cible nationale chiffrée de zéro artificialisation nette ou de surfaces protégées n’est publiée.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_FORETS', 'POLONY_EAU', 'POLONY_OUTRE_MER', 'ADEME_TRANSITION'],
    impactsFond: [
      {
        dimensionId: 'ecol-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La prévention, l’entretien forestier et la protection des milieux réduisent les risques et préservent les puits de carbone, sans objectif de surface quantifié.',
        refs: ['ADEME_TRANSITION', 'POLONY_FORETS'],
      },
    ],
  },
  {
    axeId: 'ecol-12',
    titre: 'Réciprocité des normes et souveraineté alimentaire',
    resume:
      'Les importations doivent respecter des normes équivalentes et la production agricole française doit être protégée par la commande publique. Le projet défend aussi la maîtrise de l’eau et des nappes ; aucun calendrier de sortie des pesticides n’est publié.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PAYSANS', 'POLONY_OUTRE_MER', 'HCC_SNBC3'],
    impactsFond: [
      {
        dimensionId: 'ecol-d1',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La défense de la production nationale peut ralentir la transformation agroécologique si elle privilégie le statu quo, tandis que la réciprocité des normes et la protection de l’eau en limitent les effets.',
        attenuePar:
          'Les normes françaises, la préservation des nappes et la restauration collective sont maintenues comme exigences du projet.',
        theses: {
          theseFavorable:
            'Des normes équivalentes à l’importation peuvent éviter les fuites de carbone et soutenir des filières agricoles plus vertueuses.',
          risqueOuCritique:
            'Le protectionnisme et le maintien de modes de production existants peuvent retarder la baisse des intrants et des émissions agricoles.',
        },
        refs: ['HCC_SNBC3', 'ADEME_TRANSITION'],
      },
    ],
  },
  {
    axeId: 'ecol-13',
    titre: 'Électricité décarbonée pour les filières industrielles',
    resume:
      'La stratégie industrielle associe nucléaire, électrification des procédés et filières stratégiques pour décarboner la production. Aucune cible chiffrée spécifique pour l’hydrogène, le captage de carbone ou les contrats carbone n’est publiée.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'RTE_2050', 'ADEME_TRANSITION'],
    impactsFond: [
      {
        dimensionId: 'ecol-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une électricité décarbonée et des procédés électrifiés peuvent réduire fortement les émissions industrielles, sous réserve de capacités suffisantes et d’un calendrier industriel crédible.',
        refs: ['RTE_2050', 'ADEME_TRANSITION', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axeId: 'ecol-14',
    titre: 'Grand plan d’adaptation, canicules et maintenance décennale',
    resume:
      'Le plan canicules prévoit écoles, bâtiments publics, réseaux et territoires ultramarins, avec une maintenance décennale et des moyens de prévention. Les enveloppes annuelles et la liste des projets ne sont pas chiffrées.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_CANICULES', 'POLONY_ENTRETIEN', 'POLONY_FORETS', 'POLONY_EAU', 'HCC_SNBC3'],
    impactsFond: [
      {
        dimensionId: 'ecol-d3',
        amplitude: 1,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'L’adaptation des bâtiments, des réseaux et des territoires répond directement aux risques documentés de canicule, de sécheresse et d’incendie.',
        refs: ['HCC_SNBC3', 'ADEME_TRANSITION', 'POLONY_CANICULES'],
      },
    ],
  },
  {
    axeId: 'ecol-15',
    titre: 'Réparation, continuité d’usage et conservation numérique',
    resume:
      'Le programme Alexandrie et les propositions sur l’eau défendent la réparation, la continuité d’usage et la conservation des données et des contenus. L’ambition de recyclage évoquée en vidéo n’est pas transformée en cible chiffrée nationale.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_ALEXANDRIE', 'POLONY_VIDEO_REVENU', 'POLONY_EAU', 'ADEME_TRANSITION'],
    impactsFond: [
      {
        dimensionId: 'ecol-d3',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Allonger la durée d’usage et préserver les ressources limite les extractions de ressources et les déchets, mais les dispositifs opérationnels de réemploi restent peu chiffrés.',
        refs: ['ADEME_TRANSITION', 'POLONY_ALEXANDRIE'],
      },
    ],
  },
]

export const REFERENTIEL_POLONY_ECOLOGIE: EvaluationReferentielCandidat = {
  criteres: [
    critere('ecol-c1', 0.25, 'Des mesures sectorielles sont présentées, mais aucun objectif national de GES, budget carbone ou trajectoire SNBC 3 chiffrée n’est publié.', ['POLONY_PROJET', 'HCC_SNBC3']),
    critere('ecol-c2', 0.75, 'Nucléaire, EPR, cycle du combustible, solaire, géothermie et stockage sont articulés à la sécurité d’approvisionnement, sans calendrier national complet.', ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'RTE_2050']),
    critere('ecol-c3', 0.5, 'Vitrages à contrôle solaire, protections extérieures et pompes à chaleur réversibles figurent dans le plan canicules, mais aucun instrument national chiffré de rénovation thermique n’est documenté.', ['POLONY_CANICULES', 'CAE_I4CE_RENOVATION']),
    critere('ecol-c4', 0.75, 'Le fret ferroviaire est ciblé à 25 % avec un service par bassin et l’électrification industrielle est affirmée, malgré des financements incomplets.', ['POLONY_TRAIN', 'POLONY_MESURES', 'ADEME_TRANSITION']),
    critere('ecol-c5', 0.75, 'Eau, forêts, incendies, canicules et outre-mer font l’objet de mesures concrètes, sans enveloppe d’adaptation consolidée.', ['POLONY_EAU', 'POLONY_FORETS', 'POLONY_CANICULES']),
    critere('ecol-c6', 0.5, 'Le fonds souverain identifie une source de financement, mais la part climat, les aides aux ménages et le bouclage financier restent indéterminés.', ['POLONY_MESURES', 'POLONY_CARBURANTS']),
  ],
}
