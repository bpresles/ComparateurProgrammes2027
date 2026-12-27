import type {
  CandidateFrameworkEvaluation,
  ThematicMeasure,
} from '../../../../../../domain/programs/types'
import { critere, unpublished } from './shared'

/** Natacha Polony — Écologie, 15 axes ; les mesures sectorielles ne valent pas trajectoire nationale de GES. */
export const POLONY_ECOLOGY_MEASURES: readonly ThematicMeasure[] = [
  unpublished(
    'ecol-1',
    'Aucun objectif national chiffré de réduction des gaz à effet de serre, de neutralité carbone, de budget carbone sectoriel ou d’inscription climatique dans la Constitution n’est publié dans les sources disponibles.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'HCC_SNBC3'],
  ),
  {
    axisId: 'ecol-2',
    title: 'Relancer le nucléaire et la recherche sur la 4e génération',
    summary: 'Le programme nucléaire serait relancé, avec des recherches sur les réacteurs de quatrième génération, ASTRID, le thorium et la fusion, et l’accélération des EPR. Nombre de réacteurs, calendrier et financement non précisés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU', 'RTE_2050', 'COUR_COMPTES_EPR2_2025'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Le nucléaire pilotable contribue à la sécurité d’approvisionnement dans les scénarios RTE, mais les délais et surcoûts des EPR limitent l’effet à court et moyen terme.',
        refs: ['RTE_2050', 'JARVIS_2022_NUKE', 'COUR_COMPTES_EPR2_2025'],
      },
    ],
  },
  {
    axisId: 'ecol-3',
    title: 'Solaire, géothermie et stockage, notamment outre-mer',
    summary: 'Outre-mer : priorité au solaire, à la géothermie et au stockage pour réduire les importations de combustibles ; production d’énergie à développer en Corse. La vidéo soutient aussi les énergies pilotables ; aucune cible nationale chiffrée pour l’éolien ou le solaire n’est publiée.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU', 'RTE_2050', 'POLONY_CORSE'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La diversification et le stockage peuvent renforcer l’autonomie des territoires, mais leur contribution au mix national dépend de capacités et de réseaux non chiffrés.',
        refs: ['RTE_2050', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axisId: 'ecol-4',
    title: 'TICPE flottante, contrats longs et sortie du fixing européen',
    summary:
      'La fiscalité des carburants doit être temporaire et flottante, avec des contrats longs pour sécuriser l’approvisionnement et une remise en cause du mécanisme européen de fixation des prix. Le niveau de taxe, sa durée et le mécanisme de sortie ne sont pas chiffrés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_CARBURANTS', 'POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'CE_MECANISME_IBERIQUE'],
  },
  {
    axisId: 'ecol-5',
    title: 'Isolation et pompes à chaleur dans le plan canicules',
    summary:
      'Le plan d’adaptation associe vitrages à contrôle solaire, protections extérieures, végétalisation et pompes à chaleur réversibles pour protéger les bâtiments lors des canicules. Aucune position nationale publiée ne précise le DPE, MaPrimeRénov’, le nombre de rénovations ou leur financement.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_CANICULES', 'POLONY_ENTRETIEN', 'POLONY_VIDEO_REVENU', 'CAE_I4CE_RENOVATION'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Les mesures sur le bâti peuvent réduire les besoins énergétiques et améliorer le confort thermique, mais l’effet carbone dépend du nombre de logements traités et du remplacement effectif des systèmes fossiles.',
        refs: ['CAE_I4CE_RENOVATION', 'POLONY_CANICULES'],
      },
    ],
  },
  {
    axisId: 'ecol-6',
    title: 'Électrification et véhicules produits en France ou en Europe',
    summary:
      'La vidéo promeut l’électrification et dénonce les subventions qui profitent aux pompes à chaleur ou véhicules importés. La commande publique doit soutenir les productions françaises et européennes ; aucune cible ZFE, de leasing social ou de parc électrique n’est publiée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_CARBURANTS', 'POLONY_TRAIN', 'ADEME_TRANSITION'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'L’électrification réduit les émissions à l’usage si l’électricité est décarbonée, mais le ciblage de la production et l’absence de trajectoire de parc limitent l’évaluation quantitative.',
        refs: ['ADEME_TRANSITION', 'RTE_2050'],
      },
    ],
  },
  {
    axisId: 'ecol-7',
    title: 'Fret ferroviaire de 9 % à 25 % et service minimal par bassin',
    summary: 'La part du fret ferroviaire passerait de 9 % à 25 %, avec au moins 2 Md€ d’infrastructures sans périodicité et un service minimal par bassin. Le discours ajoute une programmation de long terme, des trains de nuit et un réexamen des concessions autoroutières.',
    numericBadge: 'Fret rail : 9 % → 25 %',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_TRAIN', 'POLONY_VIDEO_REVENU', 'ADEME_TRANSITION', 'PISANI_FERRY_MAHFOUZ_2023'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d1',
        amplitude: 1,
        horizon: 'long-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Le report modal vers le rail peut fortement réduire les émissions du fret, sous réserve de capacités, de sillons, de terminaux et d’un financement pluriannuel effectivement disponibles.',
        refs: ['ADEME_TRANSITION', 'PISANI_FERRY_MAHFOUZ_2023', 'POLONY_TRAIN'],
      },
    ],
  },
  {
    axisId: 'ecol-8',
    title: 'Taxe carbone aux frontières, sans trajectoire intérieure',
    summary: 'Une taxe carbone frapperait les importations extra-européennes des filières vitales, produits finis compris. À l’intérieur, les carburants relèveraient d’une TICPE flottante et aucune trajectoire de prix du carbone n’est publiée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'directe',
    refs: ['POLONY_DISCOURS', 'POLONY_CARBURANTS', 'POLONY_MESURES', 'TAXE_CARBONE_SUEDE_GJ'],
  },
  {
    axisId: 'ecol-9',
    title: 'Fonds souverain pour les filières et l’adaptation',
    summary:
      'Le fonds souverain doit mobiliser 27 Md€/an pendant 15 ans pour l’industrie, l’énergie, l’eau, le rail et l’adaptation. La part réellement affectée au climat et le bouclage avec les dépenses publiques ne sont pas publiés.',
    numericBadge: '27 Md€/an pendant 15 ans',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_CANICULES', 'POLONY_TRAIN', 'POLONY_EAU', 'JUHASZ_LANE_RODRIK_2024'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Une enveloppe longue peut financer des infrastructures décisives, mais son effet climat reste indéterminé tant que la part climat, les projets éligibles et l’additionnalité ne sont pas précisés.',
        theses: {
          favorableThesis:
            'Un financement patient et fléché peut lever le verrou des investissements longs dans le rail, les réseaux, l’eau et l’industrie décarbonée.',
          riskOrCritique:
            'Sans critères climat et évaluation des projets, une partie des fonds peut financer des actifs peu additionnels ou déplacer des financements existants.',
        },
        refs: ['PISANI_FERRY_MAHFOUZ_2023', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axisId: 'ecol-10',
    title: 'Réutilisation de l’eau multipliée par dix d’ici 2030',
    summary: 'Politique par bassin versant, réutilisation des eaux usées multipliée par dix d’ici 2030, eau potable garantie outre-mer d’ici 2032, réseaux, assainissement, récupération des eaux de pluie et stockage. Les volumes, le coût et le financement annuel ne sont pas publiés.',
    numericBadge: 'Réutilisation eau ×10 d’ici 2030',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_EAU', 'POLONY_OUTRE_MER', 'ADEME_TRANSITION'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La réutilisation et la sécurisation de l’eau potable renforcent directement la résilience aux sécheresses, avec des bénéfices sanitaires et territoriaux documentés.',
        refs: ['ADEME_TRANSITION', 'POLONY_EAU', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axisId: 'ecol-11',
    title: 'Moyens pour l’ONF, la prévention des incendies et les écosystèmes',
    summary:
      'Le programme prévoit des moyens pour l’ONF, une flotte anti-incendie et la protection des écosystèmes aquatiques et ultramarins. Aucune cible nationale chiffrée de zéro artificialisation nette ou de surfaces protégées n’est publiée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_FORETS', 'POLONY_EAU', 'POLONY_OUTRE_MER', 'ADEME_TRANSITION'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La prévention, l’entretien forestier et la protection des milieux réduisent les risques et préservent les puits de carbone, sans objectif de surface quantifié.',
        refs: ['ADEME_TRANSITION', 'POLONY_FORETS'],
      },
    ],
  },
  {
    axisId: 'ecol-12',
    title: 'Réciprocité des normes et souveraineté alimentaire',
    summary: 'Les importations doivent respecter des normes équivalentes et la production française être protégée par la commande publique. Le projet défend la maîtrise de l’eau et la recherche agronomique pour préserver sols et biodiversité ; aucun calendrier de sortie des pesticides n’est publié.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PAYSANS', 'POLONY_OUTRE_MER', 'HCC_SNBC3', 'POLONY_DISCOURS'],
  },
  {
    axisId: 'ecol-13',
    title: 'Électricité décarbonée pour les filières industrielles',
    summary:
      'La stratégie industrielle associe nucléaire, électrification des procédés et filières stratégiques pour décarboner la production. Aucune cible chiffrée spécifique pour l’hydrogène, le captage de carbone ou les contrats carbone n’est publiée.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'RTE_2050', 'ADEME_TRANSITION'],
  },
  {
    axisId: 'ecol-14',
    title: 'Grand plan d’adaptation, canicules et maintenance décennale',
    summary: 'Le plan canicules équipe d’abord écoles, crèches, hôpitaux, Ehpad et logements sociaux, puis bâtiments publics, réseaux et territoires ultramarins, avec maintenance décennale et prévention. Les enveloppes annuelles et la liste des projets ne sont pas chiffrées.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_CANICULES', 'POLONY_ENTRETIEN', 'POLONY_FORETS', 'POLONY_EAU', 'HCC_SNBC3'],
    substanceImpacts: [
      {
        dimensionId: 'ecol-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'L’adaptation des bâtiments, des réseaux et des territoires répond directement aux risques documentés de canicule, de sécheresse et d’incendie.',
        refs: ['HCC_SNBC3', 'ADEME_TRANSITION', 'POLONY_CANICULES'],
      },
    ],
  },
  {
    axisId: 'ecol-15',
    title: 'Réparation et continuité d’usage',
    summary:
      'Le programme Alexandrie et les propositions sur l’eau défendent la réparation et la continuité d’usage. L’ambition de recyclage évoquée en vidéo n’est pas transformée en cible chiffrée nationale.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_ALEXANDRIE', 'POLONY_VIDEO_REVENU', 'POLONY_EAU', 'ADEME_TRANSITION'],
  },
]

export const POLONY_ECOLOGY_FRAMEWORK: CandidateFrameworkEvaluation = {
  criteria: [
    critere('ecol-c1', 0.25, 'Des mesures sectorielles sont présentées, mais aucun objectif national de GES, budget carbone ou trajectoire SNBC 3 chiffrée n’est publié.', ['POLONY_PROJET', 'HCC_SNBC3']),
    critere('ecol-c2', 0.75, 'Nucléaire, EPR, cycle du combustible, solaire, géothermie et stockage sont articulés à la sécurité d’approvisionnement, sans calendrier national complet.', ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'RTE_2050']),
    critere('ecol-c3', 0.5, 'Vitrages à contrôle solaire, protections extérieures et pompes à chaleur réversibles figurent dans le plan canicules, mais aucun instrument national chiffré de rénovation thermique n’est documenté.', ['POLONY_CANICULES', 'CAE_I4CE_RENOVATION']),
    critere('ecol-c4', 0.75, 'Le fret ferroviaire est ciblé à 25 % avec un service par bassin et l’électrification industrielle est affirmée, malgré des financements incomplets.', ['POLONY_TRAIN', 'POLONY_MESURES', 'ADEME_TRANSITION']),
    critere('ecol-c5', 0.75, 'Eau, forêts, incendies, canicules et outre-mer font l’objet de mesures concrètes, sans enveloppe d’adaptation consolidée.', ['POLONY_EAU', 'POLONY_FORETS', 'POLONY_CANICULES']),
    critere('ecol-c6', 0.5, 'Le fonds souverain identifie une source de financement, mais la part climat, les aides aux ménages et le bouclage financier restent indéterminés.', ['POLONY_MESURES', 'POLONY_CARBURANTS']),
  ],
}
