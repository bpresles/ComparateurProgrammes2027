import type { MesureThematique } from '../../../model/programmesTypes'

/** Natacha Polony — Économie, 15 axes documentés à partir du projet officiel et de l’entretien du 02/12/2026. */
export const MESURES_POLONY_ECONOMIE: readonly MesureThematique[] = [
  {
    axeId: 'eco-1',
    titre: 'Fonds souverain et loi de programmation industrielle',
    resume:
      'Un fonds d’au moins 400 Md€ doit injecter 27 Md€/an pendant 15 ans dans sept filières stratégiques, avec une loi de programmation et un objectif d’un million d’emplois industriels directs d’ici 2040.',
    badgeChiffre: '27 Md€/an pendant 15 ans',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'JUHASZ_LANE_RODRIK_2024'],
  },
  {
    axeId: 'eco-2',
    titre: 'Moins taxer le travail et la production par une CSG élargie',
    resume:
      'Une partie des cotisations salariales et patronales doit basculer progressivement vers une CSG à assiette élargie. Les taux d’IS, de CVAE ou de CSG et la ventilation entre salariés et employeurs ne sont pas publiés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU'],
  },
  {
    axeId: 'eco-3',
    titre: 'Pas d’aide publique sans contrepartie productive',
    resume:
      'Les aides doivent être conditionnées à la production en France et recentrées sur les PME, ETI et filières industrielles ; le crédit d’impôt recherche serait réservé aux activités industrielles reliant R&D et production. Aucune enveloppe nette d’économies n’est publiée.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'SENAT_AIDES_2025'],
    impactsFond: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La conditionnalité productive et le ciblage des aides répondent aux saupoudrages documentés, sans garantie chiffrée sur les emplois ou la valeur ajoutée réellement créés.',
        refs: ['SENAT_AIDES_2025', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axeId: 'eco-4',
    titre: 'Épargne fléchée vers un fonds à gestion publique',
    resume:
      'La collecte serait privée et la gestion publique, avec des incitations fiscales et assurantielles pour orienter l’épargne vers les fonds propres des entreprises. Le montant de 400 Md€ est une capacité de fonds, non une dépense publique annuelle.',
    badgeChiffre: 'Fonds ≥ 400 Md€',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'DG_TRESOR_2025', 'FUNCAS_NGEU'],
    impactsFond: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Le financement patient peut lever des contraintes de fonds propres, mais son effet dépend de la sélection des projets, de l’absorption de l’épargne et de l’absence de capture ou d’éviction du financement privé.',
        theses: {
          theseFavorable:
            'Une épargne longue et publique peut financer des capacités industrielles que le capital privé ne porte pas seul, notamment dans les filières stratégiques.',
          risqueOuCritique:
            'Une allocation administrée peut financer des projets peu productifs, évincer des financements privés ou rester sous-exécutée face à la demande de projets viables.',
        },
        refs: ['JUHASZ_LANE_RODRIK_2024', 'DG_TRESOR_2025', 'FUNCAS_NGEU'],
      },
    ],
  },
  {
    axeId: 'eco-5',
    titre: '+250 € net par mois jusqu’à 4 500 € brut',
    resume:
      'Le gain net serait financé par une bascule progressive de cotisations vers une CSG à assiette élargie. L’estimation INSEE externe porte seulement sur le transfert net du privé : environ 45,3 Md€/an, sans intégrer la fonction publique ni le financement CSG non chiffré.',
    badgeChiffre: '+250 € net/mois',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'INSEE_SALAIRES_PRIVE_2024'],
    impactsFond: [
      {
        dimensionId: 'eco-d3',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Le gain net est direct pour les salariés éligibles, mais son incidence finale dépend de la CSG, de la part patronale et des réponses d’emploi qui ne sont pas chiffrées.',
        theses: {
          theseFavorable:
            'La hausse du net améliore immédiatement le revenu disponible des salaires bas et moyens concernés par le plafond.',
          risqueOuCritique:
            'Le coût du travail, les effets de seuil et le financement par d’autres revenus peuvent modifier l’emploi, les prix et la distribution nette du gain.',
        },
        refs: ['INSEE_SALAIRES_PRIVE_2024', 'DOLLS_FUEST_PEICHL_2012'],
      },
    ],
  },
  {
    axeId: 'eco-6',
    titre: 'Fiscalité des très hauts patrimoines et des méga-héritages',
    resume:
      'Une réforme doit rapporter 5 Md€ en taxant les très hauts patrimoines et les héritages de plusieurs millions d’euros, tout en préservant les actifs industriels et productifs. Les seuils, taux et règles anti-abus ne sont pas publiés.',
    badgeChiffre: '5 Md€ de recettes affichées',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'INSEE_SUCCESSIONS', 'CPO_2026', 'KLEVEN_2020'],
    impactsFond: [
      {
        dimensionId: 'eco-d4',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La recette attendue est incertaine face à la mobilité du capital et aux stratégies d’optimisation, même si la progressivité et la préservation des actifs productifs en limitent les effets.',
        attenuePar:
          'La préservation explicite des actifs industriels et productifs vise à éviter la destruction de capacité productive et à cibler les patrimoines les plus élevés.',
        theses: {
          theseFavorable:
            'Une contribution sur les plus grands patrimoines et successions peut financer le socle social avec une incidence concentrée au sommet de la distribution.',
          risqueOuCritique:
            'La mobilité du capital, les donations anticipées et les montages peuvent éroder l’assiette et déplacer l’investissement sans produire les recettes affichées.',
        },
        refs: ['KLEVEN_2020', 'FRANCE_STRATEGIE_2023', 'CPO_2026'],
      },
    ],
  },
  {
    axeId: 'eco-7',
    titre: 'Contrôle des monopoles et des marges dans les Outre-mer',
    resume:
      'Le pacte outre-mer prévoit de contrôler centrales d’achat, exclusivités d’importation, marges et coûts logistiques, avec des moyens renforcés pour la DGCCRF et l’Autorité de la concurrence. Ce volet territorial ne constitue pas un encadrement national général des prix.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'DGCCRF'],
  },
  {
    axeId: 'eco-8',
    titre: 'Priorité à la production française puis européenne',
    resume:
      'La commande publique et la restauration collective doivent privilégier la production française, puis européenne, avec une réciprocité commerciale. La préférence strictement française entre opérateurs de l’UE se heurte à la non-discrimination ; le volet européen pour certains pays tiers est encadré différemment.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: [
      'POLONY_MESURES',
      'POLONY_PRODUIRE',
      'POLONY_PAYSANS',
      'UE_DIRECTIVE_2014_24_MARCHES',
    ],
    impactsFond: [
      {
        dimensionId: 'eco-d4',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La préférence peut soutenir des débouchés industriels, mais expose aux représailles, à une hausse des coûts d’achat et à des conflits avec les règles européennes et commerciales.',
        attenuePar:
          'La priorité est ensuite européenne et présentée comme négociée, avec une réciprocité plutôt qu’une fermeture générale des échanges.',
        theses: {
          theseFavorable:
            'Des débouchés publics réservés peuvent reconstruire des carnets de commandes et des capacités productives nationales ou européennes.',
          risqueOuCritique:
            'La discrimination entre fournisseurs peut renchérir les achats publics, réduire la concurrence et provoquer des mesures de rétorsion sur les exportations.',
        },
        refs: ['UE_DIRECTIVE_2014_24_MARCHES', 'BREXIT_PORTES_OBR', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axeId: 'eco-9',
    titre: 'Revenu agricole minimal et choc de simplification',
    resume:
      'Un agriculteur à temps plein ne devrait pas gagner moins que le SMIC, avec un complément ciblé pouvant être financé par une réorientation de la PAC. Le temps administratif doit être divisé par deux en cinq ans et la restauration publique acheter français lorsque c’est possible.',
    badgeChiffre: 'Temps admin. ÷ 2 en 5 ans',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_PAYSANS', 'POLONY_OUTRE_MER'],
  },
  {
    axeId: 'eco-10',
    titre: 'Encadrement des loyers par points et gel de cinq ans',
    resume:
      'Un barème national inspiré des Pays-Bas fixerait le loyer maximal selon les caractéristiques du logement ; les loyers nouvellement plafonnés seraient gelés cinq ans sauf amélioration. Le plan associe construction, contrôle des locations touristiques, bureaux vides et taxation des multipropriétaires en zone tendue.',
    badgeChiffre: 'Gel de 5 ans',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'KHOLODILIN_2024'],
    impactsFond: [
      {
        dimensionId: 'eco-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Le plafonnement peut réduire le coût du logement, mais la littérature empirique documente aussi des risques d’offre et de mésallocation ; le volet construction et mobilisation de l’existant est donc déterminant.',
        theses: {
          theseFavorable:
            'Un loyer maximal objectif et stable améliore immédiatement le pouvoir d’achat des locataires concernés et réduit l’insécurité locative.',
          risqueOuCritique:
            'Le contrôle des loyers peut réduire l’offre locative, l’entretien ou la mobilité s’il n’est pas accompagné d’une construction et d’une mobilisation suffisantes.',
        },
        refs: ['KHOLODILIN_2024', 'POLONY_MESURES'],
      },
    ],
  },
  {
    axeId: 'eco-11',
    titre: 'IA, cloud et capacité de calcul souverains',
    resume:
      'Le projet veut reconstruire semi-conducteurs, terres rares, data centers, cloud et IA avec la commande publique et l’épargne fléchée, tout en instaurant une contribution sociale sur les gains d’automatisation versés en dividendes. Le taux et le rendement de cette contribution ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: [
      'POLONY_MESURES',
      'POLONY_VIDEO_REVENU',
      'POLONY_ALEXANDRIE',
      'FMI_SDN_2024_GENAI',
      'FMI_WP_2021_187_AUTOMATION',
    ],
    impactsFond: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La constitution de briques numériques souveraines peut renforcer la productivité, mais les documents du FMI analysent plusieurs leviers fiscaux sans valider un taux ou un rendement précis sur les dividendes.',
        theses: {
          theseFavorable:
            'Investir dans le calcul et partager les gains d’automatisation peut diffuser la productivité tout en finançant retraites et reconversion.',
          risqueOuCritique:
            'Une taxe mal définie peut pénaliser l’investissement ou déplacer les activités, tandis que la construction de champions souverains exige des capacités industrielles et financières longues.',
        },
        refs: ['FMI_SDN_2024_GENAI', 'FMI_WP_2021_187_AUTOMATION', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axeId: 'eco-12',
    titre: 'Guichet unique et simplification ciblée des normes',
    resume:
      'Le projet propose un guichet unique, une règle « une norme créée, deux supprimées » dans l’agriculture et une révision des procédures qui freinent les implantations. La vidéo distingue les normes inutiles des protections environnementales et des droits des travailleurs, sans liste arrêtée.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PAYSANS', 'POLONY_ENTRETIEN'],
    impactsFond: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La simplification peut réduire délais et coûts fixes, surtout pour les PME, mais une suppression indifférenciée dégraderait des protections sociales et environnementales.',
        theses: {
          theseFavorable:
            'Un guichet unique et des procédures coordonnés réduisent les doublons et le temps administratif des entreprises et des usagers.',
          risqueOuCritique:
            'Une logique comptable de suppression de normes peut affaiblir la protection des salariés, des consommateurs ou des écosystèmes si les évaluations ne sont pas au cas par cas.',
        },
        refs: ['SENAT_AIDES_2025', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  {
    axeId: 'eco-13',
    titre: 'Aides et commande publique ciblées sur les PME et ETI',
    resume:
      'Les aides doivent être recentrées vers les PME et ETI, les normes allégées pour elles et les délais de paiement raccourcis dans les Outre-mer. Les seuils sociaux, la trésorerie et la transmission d’entreprise ne font pas l’objet d’un dispositif chiffré national publié.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'POLONY_PRODUIRE', 'SENAT_AIDES_2025'],
    impactsFond: [
      {
        dimensionId: 'eco-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le recentrage vers les PME et ETI répond à la concentration documentée des aides sur les grands groupes, sans garantie sur la trésorerie ou la survie des entreprises bénéficiaires.',
        refs: ['SENAT_AIDES_2025', 'POLONY_VIDEO_REVENU'],
      },
    ],
  },
  {
    axeId: 'eco-14',
    titre: 'Politique industrielle européenne sans sortie de l’euro',
    resume:
      'La candidate veut construire des majorités européennes pour les aides d’État, la défense commerciale et la politique industrielle, et demande à la Banque de France de porter une vision française à la BCE dans le respect des traités. Aucun emprunt commun ou budget fédéral n’est proposé dans les sources disponibles.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MONNAIE', 'POLONY_VIDEO_REVENU', 'POLONY_MESURES'],
  },
  {
    axeId: 'eco-15',
    titre: 'EDF public et participations stratégiques de l’État',
    resume:
      'La vidéo demande de faire d’EDF un véritable monopole d’État et prévoit que l’État puisse prendre des participations, nationaliser temporairement ou préempter des actifs immatériels stratégiques. Le coût de ces opérations et leur articulation avec le marché européen ne sont pas chiffrés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_MESURES', 'RTE_2050'],
  },
]
