import type { ThematicMeasure } from '../../../../../../domain/programs/types'

/** Natacha Polony — Économie, 15 axes documentés à partir du projet officiel et de l’entretien du 02/12/2026. */
export const POLONY_ECONOMY_MEASURES: readonly ThematicMeasure[] = [
  {
    axisId: 'eco-1',
    title: 'Fonds souverain et loi de programmation industrielle',
    summary: 'Fonds d’au moins 400 Md€ (27 Md€/an sur 15 ans, sept filières, 1 million d’emplois d’ici 2040 ; 40 Md€/an sur dix ans selon le discours du 12/12), Commissariat au Plan renforcé, navires marchands nucléaires et contrats productifs outre-mer (nickel, port, spatial).',
    numericBadge: '27 Md€/an pendant 15 ans',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-finance',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'JUHASZ_LANE_RODRIK_2024', 'POLONY_OUTRE_MER'],
  },
  {
    axisId: 'eco-2',
    title: 'Moins taxer le travail et la production par une CSG élargie',
    summary:
      'Une partie des cotisations salariales et patronales doit basculer progressivement vers une CSG à assiette élargie ; au Grand Jury du 1er novembre 2026, la candidate évoque également une taxation des superprofits. Les taux d’IS, de CVAE, de CSG ou de taxation des superprofits et la ventilation entre salariés et employeurs ne sont pas publiés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_GRAND_JURY_2026'],
  },
  {
    axisId: 'eco-3',
    title: 'Pas d’aide publique sans contrepartie productive',
    summary:
      'Les aides doivent être conditionnées à la production en France et recentrées sur les PME, ETI et filières industrielles ; le crédit d’impôt recherche serait réservé aux activités industrielles reliant R&D et production. Aucune enveloppe nette d’économies n’est publiée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'SENAT_AIDES_2025'],
    substanceImpacts: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'La conditionnalité productive et le ciblage des aides répondent aux saupoudrages documentés, sans garantie chiffrée sur les emplois ou la valeur ajoutée réellement créés.',
        theses: {
              favorableThesis: 'Cibler ou retirer des aides peu évaluées améliore l’efficacité de la dépense en faveur des entreprises.',
              riskOrCritique: 'Le retrait peut peser brutalement sur les filières aidées si aucune liste ni transition n’est publiée.',
            },
            refs: ['SENAT_AIDES_2025', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axisId: 'eco-4',
    title: 'Épargne fléchée vers un fonds à gestion publique',
    summary: 'Épargne orientée vers le fonds souverain par incitations fiscales et une banque publique sans frais de gestion ; séparation des banques de dépôt et d’investissement ; fonds souverain outre-mer de 5 Md€ sur dix ans. Les 400 Md€ sont une capacité de fonds, non une dépense publique.',
    numericBadge: 'Fonds ≥ 400 Md€',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-finance',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'DG_TRESOR_2025', 'FUNCAS_NGEU', 'POLONY_OUTRE_MER'],
    substanceImpacts: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Le financement patient peut lever des contraintes de fonds propres, mais son effet dépend de la sélection des projets, de l’absorption de l’épargne et de l’absence de capture ou d’éviction du financement privé.',
        theses: {
          favorableThesis:
            'Une épargne longue et publique peut financer des capacités industrielles que le capital privé ne porte pas seul, notamment dans les filières stratégiques.',
          riskOrCritique:
            'Une allocation administrée peut financer des projets peu productifs, évincer des financements privés ou rester sous-exécutée face à la demande de projets viables.',
        },
        refs: ['JUHASZ_LANE_RODRIK_2024', 'DG_TRESOR_2025', 'FUNCAS_NGEU'],
      },
    ],
  },
  {
    axisId: 'eco-5',
    title: '+250 € net par mois jusqu’à 4 500 € brut',
    summary:
      'Le gain net serait financé par une bascule progressive de cotisations vers une CSG à assiette élargie. L’estimation du comparateur, secteur public inclus, est d’environ 52 Md€/an, sans le financement CSG non chiffré.',
    numericBadge: '+250 € net/mois',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'INSEE_SALAIRES_PRIVE_2024', 'DGAFP_REMU_2026'],
    substanceImpacts: [
      {
        dimensionId: 'eco-d3',
        amplitude: 0.5,
        horizon: 'court-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Le gain net est direct pour les salariés éligibles, mais son incidence finale dépend de la CSG, de la part patronale et des réponses d’emploi qui ne sont pas chiffrées.',
        theses: {
          favorableThesis:
            'La hausse du net améliore immédiatement le revenu disponible des salaires bas et moyens concernés par le plafond.',
          riskOrCritique:
            'Le coût du travail, les effets de seuil et le financement par d’autres revenus peuvent modifier l’emploi, les prix et la distribution nette du gain.',
        },
        refs: ['INSEE_SALAIRES_PRIVE_2024', 'DOLLS_FUEST_PEICHL_2012'],
      },
    ],
  },
  {
    axisId: 'eco-6',
    title: 'Fiscalité des très hauts patrimoines et des méga-héritages',
    summary: 'Une réforme des très hauts patrimoines et des héritages de plusieurs millions d’euros doit rapporter 5 Md€ en préservant les actifs productifs ; le discours ajoute de nouvelles tranches d’impôt sur le revenu. Seuils, taux et rendement de ces tranches non publiés.',
    numericBadge: '5 Md€ de recettes affichées',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-finance',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'INSEE_SUCCESSIONS', 'CPO_2026', 'KLEVEN_2020'],
    substanceImpacts: [
      {
        dimensionId: 'eco-d4',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'La recette attendue est incertaine face à la mobilité du capital et aux stratégies d’optimisation, même si la progressivité et la préservation des actifs productifs en limitent les effets.',
        mitigatedBy:
          'La préservation explicite des actifs industriels et productifs vise à éviter la destruction de capacité productive et à cibler les patrimoines les plus élevés.',
        theses: {
          favorableThesis:
            'Une contribution sur les plus grands patrimoines et successions peut financer le socle social avec une incidence concentrée au sommet de la distribution.',
          riskOrCritique:
            'La mobilité du capital, les donations anticipées et les montages peuvent éroder l’assiette et déplacer l’investissement sans produire les recettes affichées.',
        },
        refs: ['KLEVEN_2020', 'FRANCE_STRATEGIE_2023', 'CPO_2026'],
      },
    ],
  },
  {
    axisId: 'eco-7',
    title: 'Contrôle des monopoles et des marges dans les Outre-mer',
    summary:
      'Le pacte outre-mer prévoit de contrôler centrales d’achat, exclusivités d’importation, marges et coûts logistiques, avec des moyens renforcés pour la DGCCRF et l’Autorité de la concurrence. Ce volet territorial ne constitue pas un encadrement national général des prix.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'DGCCRF'],
  },
  {
    axisId: 'eco-8',
    title: 'Priorité à la production française puis européenne',
    summary: 'Commande publique privilégiant la production française puis européenne, réciprocité commerciale, taxe carbone sur les importations des filières vitales, contreparties exigées des investisseurs étrangers et balance commerciale à l’équilibre en 2035. La préférence française se heurte au droit de l’UE.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_PRODUIRE', 'POLONY_PAYSANS', 'UE_DIRECTIVE_2014_24_MARCHES', 'POLONY_CANICULES'],
    substanceImpacts: [
      {
        dimensionId: 'eco-d4',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'La préférence peut soutenir des débouchés industriels, mais expose aux représailles, à une hausse des coûts d’achat et à des conflits avec les règles européennes et commerciales.',
        mitigatedBy:
          'La priorité est ensuite européenne et présentée comme négociée, avec une réciprocité plutôt qu’une fermeture générale des échanges.',
        theses: {
              favorableThesis: 'La préférence soutient des débouchés industriels.',
              riskOrCritique: 'Elle expose aux représailles et à des conflits avec les règles européennes.',
            },
        refs: ['UE_DIRECTIVE_2014_24_MARCHES', 'BREXIT_PORTES_OBR', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axisId: 'eco-9',
    title: 'Revenu agricole minimal et choc de simplification',
    summary: 'Aucun agriculteur à temps plein sous le SMIC, temps administratif divisé par deux en cinq ans, plan décennal de souveraineté, réciprocité des normes, aides PAC en partie réorientées vers les petites fermes, rapports avec la distribution rééquilibrés, transformation locale, foncier et pêche outre-mer.',
    numericBadge: 'Temps admin. ÷ 2 en 5 ans',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_DISCOURS', 'POLONY_PAYSANS', 'POLONY_OUTRE_MER'],
  },
  {
    axisId: 'eco-11',
    title: 'IA, cloud et capacité de calcul souverains',
    summary: 'Reconstruction des semi-conducteurs, terres rares, data centers, cloud et IA par la commande publique et l’épargne fléchée, pôle de biotechnologies amazoniennes et contribution sociale sur les gains d’automatisation versée en dividendes, au taux et rendement non publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ALEXANDRIE', 'FMI_SDN_2024_GENAI', 'FMI_WP_2021_187_AUTOMATION', 'POLONY_OUTRE_MER'],
    substanceImpacts: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'La constitution de briques numériques souveraines peut renforcer la productivité, mais les documents du FMI analysent plusieurs leviers fiscaux sans valider un taux ou un rendement précis sur les dividendes.',
        theses: {
          favorableThesis:
            'Investir dans le calcul et partager les gains d’automatisation peut diffuser la productivité tout en finançant retraites et reconversion.',
          riskOrCritique:
            'Une taxe mal définie peut pénaliser l’investissement ou déplacer les activités, tandis que la construction de champions souverains exige des capacités industrielles et financières longues.',
        },
        refs: ['FMI_SDN_2024_GENAI', 'FMI_WP_2021_187_AUTOMATION', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axisId: 'eco-12',
    title: 'Guichet unique et simplification ciblée des normes',
    summary:
      'Le projet propose un guichet unique, une règle « une norme créée, deux supprimées » dans l’agriculture et une révision des procédures qui freinent les implantations. La vidéo distingue les normes inutiles des protections environnementales et des droits des travailleurs, sans liste arrêtée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PAYSANS', 'POLONY_ENTRETIEN'],
    substanceImpacts: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'La simplification peut réduire délais et coûts fixes, surtout pour les PME, mais une suppression indifférenciée dégraderait des protections sociales et environnementales.',
        theses: {
              favorableThesis: 'Réduire les normes et les délais abaisse les coûts fixes des entreprises.',
              riskOrCritique: 'Une suppression indifférenciée peut affaiblir des protections sociales ou environnementales.',
            },
        refs: ['SENAT_AIDES_2025', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axisId: 'eco-13',
    title: 'Aides et commande publique ciblées sur les PME et ETI',
    summary:
      'Les aides doivent être recentrées vers les PME et ETI, les normes allégées pour elles et les délais de paiement raccourcis dans les Outre-mer. Les seuils sociaux, la trésorerie et la transmission d’entreprise ne font pas l’objet d’un dispositif chiffré national publié.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'POLONY_PRODUIRE', 'SENAT_AIDES_2025'],
  },
  {
    axisId: 'eco-14',
    title: 'Politique industrielle européenne sans sortie de l’euro',
    summary:
      'La candidate veut construire des majorités européennes pour les aides d’État, la défense commerciale et la politique industrielle, et demande à la Banque de France de porter une vision française à la BCE dans le respect des traités. Elle demande aussi que 90 % de la part nationale des droits de douane revienne au pays de destination. Aucun emprunt commun ou budget fédéral n’est proposé dans les sources disponibles.',
    precisionLevel: 'orientation',
    costingLevel: 'chiffre-partiel',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MONNAIE', 'POLONY_VIDEO_REVENU', 'POLONY_MESURES', 'POLONY_DISCOURS'],
  },
  {
    axisId: 'eco-15',
    title: 'EDF public et participations stratégiques de l’État',
    summary: 'EDF redevient un service public national en monopole, sans obligation de rémunérer des fournisseurs intermédiaires ; l’État pourrait prendre des participations, nationaliser temporairement ou préempter des actifs stratégiques. Coût et compatibilité européenne non chiffrés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_MESURES', 'POLONY_EDF_2026', 'RTE_2050', 'POLONY_COMMUNIQUES'],
    substanceImpacts: [
      {
        dimensionId: 'eco-d4',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        label: 'Monopole public d’EDF hors des règles européennes de concurrence',
        justification:
          'Rétablir un monopole public d’EDF, en rompant avec la mise en concurrence européenne et sans modalités publiées, expose à des contentieux européens.',
        euLegalRisk: true,
        refs: ['POLONY_EDF_2026', 'CE_MECANISME_IBERIQUE'],
      },
    ],
  },
  {
    axisId: 'eco-16',
    title: 'Commande pluriannuelle au BTP local outre-mer',
    summary: 'Passer une commande publique pluriannuelle aux entreprises locales du BTP et développer une industrie des matériaux, dans le cadre du programme pour l’outre-mer.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'directe',
    refs: ['POLONY_OUTRE_MER'],
  },
  {
    axisId: 'eco-17',
    title: 'Nouveau pacte gaullien de Participation',
    summary:
      'Le discours du 12 décembre 2026 propose un « nouveau pacte gaullien de Participation » fondé sur trois piliers : participation des salariés aux résultats, au capital et aux responsabilités de l’entreprise. Les seuils d’effectifs, les taux de partage et les règles de gouvernance ne sont pas publiés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU'],
  },
]
