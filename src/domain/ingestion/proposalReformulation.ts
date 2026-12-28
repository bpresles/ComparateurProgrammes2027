/**
 * Moteur pur d’anonymisation et de reformulation à la 1re personne (offline CLI uniquement).
 * Ne doit JAMAIS être importé dans le bundle navigateur.
 */
import type { ProgramCategoryId } from '../programs/types'
import type { ReformulationLexicons } from './contracts'



export function createReformulationModule(lexiques: ReformulationLexicons) {
  const {
    nonInfinitiveExceptions: NON_INFINITIVE_EXCEPTIONS,
    nominalArticleLexicon: NOMINAL_ARTICLE_LEXICON,
    aspiratedHWords: ASPIRATED_H_WORDS,
    preservedProperNouns: PRESERVED_PROPER_NOUNS,
  } = lexiques

  const VOYELLES_MINUSCULES = /^[aàâäeéèêëiîïoôöuùûüyœæ]/
  const VOYELLES_TOUTES = /^[aàâäeéèêëiîïoôöuùûüyœæAÀÂÄEÉÈÊËIÎÏOÔÖUÙÛÜYŒÆ]/

  const TOURNURES_INFINITIF: readonly string[] = [
    'Je souhaite ',
    'Je pense qu’il faut ',
    'J’aimerais ',
    'Je voudrais ',
    'J’estime nécessaire de ',
    'Je soutiens l’idée de ',
  ]

  const TOURNURES_REFLEXIVES: readonly string[] = [
    'Je pense qu’il faut ',
    'J’estime nécessaire de ',
    'Je soutiens l’idée de ',
  ]

  const TOURNURES_NOMINALES: readonly string[] = [
    'Je souhaite ',
    'Je soutiens ',
    'Je suis favorable à ',
    'J’aimerais promouvoir ',
    'Je défends ',
    'Je veux promouvoir ',
  ]

  const ADJECTIFS_FONDS_PLURIEL =
    /^(?:régionaux|publics|européens|souverains|stratégiques|locaux|nationaux|communs|privés|spéciaux|dédiés|existants|propres|verts)\b/i

  function isAcronym(mot: string): boolean {
    const propre = mot.replace(/[’',.:;!?()«»"]/g, '')
    return propre.length >= 2 && /^[A-ZÉÈÊËÀÂÄÎÏÔÖÙÛÜÇ0-9-]+$/.test(propre) && /[A-Z]/.test(propre)
  }

  /** Retourne vrai si le mot commence par une voyelle ou un h muet (autorisant l’élision). */
  function startsWithVowelOrSilentH(suite: string): boolean {
    const trimmed = suite.trimStart()
    if (!trimmed) return false
    const premierMot = trimmed.split(/[\s’',.;:!?()]+/)[0] ?? ''
    const lower = premierMot.toLowerCase()
    if (ASPIRATED_H_WORDS.has(lower)) return false
    if (lower.startsWith('h')) {
      // Heuristique : h + voyelle est muet sauf liste `MOTS_H_ASPIRE`
      return VOYELLES_MINUSCULES.test(lower.slice(1))
    }
    return VOYELLES_TOUTES.test(trimmed.charAt(0))
  }

  /** Joint `de` avec la suite en gérant `d’`, `du`, `des` et le `h` aspiré. */
  function joinDe(suite: string): string {
    const trimmed = suite.trimStart()
    if (/^le\s+/i.test(trimmed)) return `du ${trimmed.slice(3)}`
    if (/^les\s+/i.test(trimmed)) return `des ${trimmed.slice(4)}`
    if (startsWithVowelOrSilentH(trimmed)) return `d’${trimmed}`
    return `de ${trimmed}`
  }

  /** Joint `à` avec la suite en gérant `au`, `aux` sans créer de double article. */
  function contractA(suite: string): string {
    const trimmed = suite.trimStart()
    if (/^le\s+/i.test(trimmed)) return `au ${trimmed.slice(3)}`
    if (/^les\s+/i.test(trimmed)) return `aux ${trimmed.slice(4)}`
    return `à ${trimmed}`
  }

  function decapitalizeStart(texte: string): string {
    const trimmed = texte.trimStart()
    if (!trimmed) return ''
    const m = trimmed.match(/^([^\s’',:;()]+)(.*)$/)
    if (!m) return trimmed
    const premier = m[1]!
    const reste = m[2]!
    if (isAcronym(premier)) return trimmed
    if (PRESERVED_PROPER_NOUNS.has(premier)) {
      return trimmed
    }
    // Gérer les guillemets initiaux éventuels
    if (premier.startsWith('«')) return trimmed
    const lowerPremier = premier.charAt(0).toLowerCase() + premier.slice(1)
    return `${lowerPremier}${reste}`
  }

  function cleanStructure(texte: string): string {
    let s = texte.trim().replace(/\s+/g, ' ').replace(/'/g, '’')

    // Suppression des incises éditoriales entre parenthèses
    s = s.replace(
      /\s*\((?:position\s+d[eu]s?\s+[^)]+|proposition\s+conjoncturelle[^)]*|chiffré[^)]*|non\s+chiffré[^)]*)\)/gi,
      '',
    )

    // Suppression des marqueurs budgétaires / temporels identifiant un contre-budget
    s = s.replace(/\bune priorité du quinquennat\b/gi, 'une priorité publique')
    s = s.replace(/,\s*10\s+sur\s+le\s+quinquennat\b/gi, '')
    s = s.replace(/\s+prévues?\s+au\s+(?:PLF|PLFSS|budget)\s*202[567]\b/gi, '')
    s = s.replace(/\s+du\s+budget\s*202[567]\b/gi, '')
    s = s.replace(/\s+(?:dès|en)\s+202[78]\b(?!\s*,)/gi, '')
    s = s.replace(
      /\s+(?:(?:sur|pendant|durant)\s+le|dès le début du|au cours du|en fin de|du)\s+quinquennat\b/gi,
      '',
    )
    s = s.replace(/\s+d’ici\s+203[025]\b/gi, '')

    // Normalisation de l'écriture inclusive
    s = s.replace(/(\p{L}+)·(?:e?·?s|rices?|nes?|ses?|x|tes?)/gu, '$1s')

    // Nettoyage espaces et ponctuation finale
    s = s.replace(/\s+/g, ' ').trim().replace(/[.;,\s]+$/, '')
    return s
  }

  /**
   * Étape 2 : anonymisation sémantique préservant le fond politique exact.
   */
  function anonymizeText(texte: string, domaine: ProgramCategoryId): string {
    let s = cleanStructure(texte)

    // Personnalités, lois nommées & partis
    const remplacementsPersonnalites: readonly [RegExp, string][] = [
      [
        /réformes Macron d’éligibilité et de calcul de l’allocation chômage/gi,
        'récentes réformes d’éligibilité et de calcul de l’allocation chômage',
      ],
      [
        /les dernières lois asile-immigration et la circulaire Retailleau/gi,
        'les récentes lois et circulaires durcissant l’asile et l’immigration',
      ],
      [
        /réunissant Barnier et Fonds vert/gi,
        'réunissant les fonds publics existants de prévention des risques et de transition écologique',
      ],
      [
        /la réforme des retraites de 2023(?:\s+au\s+1er\s+janvier\s+\d{4})?/gi,
        'la dernière réforme des retraites',
      ],
      [
        /la réforme de 2023/gi,
        domaine === 'retraite' ? 'la dernière réforme des retraites' : 'la dernière réforme',
      ],
      [/la loi immigration de 2024(?:\s*\(CIAI\))?/gi, 'la dernière loi sur l’immigration'],
      [/la loi de 2024/gi, 'la dernière loi'],
      [
        /les règles chômage de juin 2024(?:\s*:)?/gi,
        'un durcissement des règles de l’assurance chômage :',
      ],
      [/restrictions d’accès instaurées en 2026/gi, 'récentes restrictions d’accès'],
      [/restrictions de 2026/gi, 'récentes restrictions'],
      [/la loi Duplomb/gi, 'la récente loi agricole'],
      [/\bloi Duplomb\b/gi, 'récente loi agricole'],
      [/la loi Kasbarian/gi, 'la récente loi sur les squats et loyers impayés'],
      [/\bloi Kasbarian\b/gi, 'récente loi sur les squats et loyers impayés'],
      [/une taxe Zucman/gi, 'un impôt plancher sur les très grands patrimoines'],
      [/la taxe Zucman/gi, 'un impôt plancher sur les très grands patrimoines'],
      [/\btaxe Zucman\b/gi, 'impôt plancher sur les très grands patrimoines'],
      [/\bCEPIC\b/g, 'contribution exceptionnelle sur les très hauts patrimoines'],
      [/la réforme Blanquer du lycée/gi, 'la dernière réforme du lycée'],
      [/\bréforme Blanquer\b/gi, 'récente réforme scolaire'],
      [
        /les ordonnances Pénicaud et la loi El Khomri/gi,
        'les récentes ordonnances et lois assouplissant le droit du travail',
      ],
      [/\bordonnances Pénicaud\b/gi, 'récentes ordonnances sur le droit du travail'],
      [/\bloi El Khomri\b/gi, 'récente loi sur le droit du travail'],
      [/\bla loi France Travail\b/gi, 'la dernière réforme de l’accompagnement des chômeurs'],
      [/\bloi France Travail\b/gi, 'dernière réforme de l’accompagnement des chômeurs'],
      [/\bla loi Hulot\b/gi, 'la loi'],
      [/\bloi Hulot\b/gi, 'loi interdisant les hydrocarbures'],
      [
        /\bla loi Carle\b/gi,
        'la loi imposant le financement des écoles privées par les communes',
      ],
      [/\bloi Carle\b/gi, 'loi sur le financement communal des écoles privées'],
      [
        /\bles lois LRU et Fioraso\b/gi,
        'les lois sur l’autonomie et la gouvernance des universités',
      ],
      [
        /\bla loi Sapin 2\b/gi,
        'la législation actuelle sur les critères d’attribution des achats publics',
      ],
      [/\bloi Sapin 2\b/gi, 'législation actuelle sur la commande publique'],
      [/\bHorizon\s+2050\b/gi, 'un nouveau plan d’investissement de long terme'],
      [/(?:dès|à)\s+la\s+rentrée\s+2027\b/gi, 'dès la prochaine rentrée'],
      [/\bà\s+l’été\s+2028\b/gi, 'à moyen terme'],
      [/,\s*via la loi socialiste\b/gi, ''],
      [
        /la libération de Christophe Gleizes/gi,
        'la libération des ressortissants français détenus',
      ],
      [/gouvernement Netanyahou/gi, 'gouvernement israélien'],
    ]

    for (const [motif, cible] of remplacementsPersonnalites) {
      s = s.replace(motif, cible)
    }

    // Slogans, noms de plans et vocables signatures
    const remplacementsSlogans: readonly [RegExp, string][] = [
      [
        /Convoquer une Assemblée constituante pour une (?:6e|VIe|sixième)\s+République/gi,
        'convoquer une assemblée chargée de rédiger une nouvelle Constitution',
      ],
      [/(?:6e|VIe|sixième)\s+République/gi, 'une nouvelle République'],
      // Homonymie priorité nationale
      [/la priorité nationale\b/gi, 'la priorité d’accès aux ressortissants français'],
      [/avec priorité nationale\b/gi, 'avec une priorité accordée aux ressortissants français'],
      [/la préférence nationale\b/gi, 'la priorité d’accès aux ressortissants français'],
      [/une priorité nationale\s*:/gi, 'une grande priorité publique :'],
      [/une priorité nationale\b/gi, 'une grande priorité publique'],
      [/priorité nationale\s*:/gi, 'grande priorité publique :'],
      [
        /(?:le\s+)?«?\s*100\s*%\s*Sécu\s*»?(?=\s|$|[.,;:])/gi,
        'une prise en charge intégrale par l’Assurance maladie',
      ],
      [
        /par un prêt à taux zéro «\s*100\s*%\s*Rénov’\s*»/gi,
        'par un prêt à taux zéro dédié à la rénovation énergétique',
      ],
      [/un «\s*Plan 100\s*%\s*Clim’\s*»/gi, 'un grand plan de climatisation des bâtiments publics'],
      [/\bbifurcation écologique\b/gi, 'transition écologique'],
      [/\bbifurcation\b/gi, 'transition écologique'],
      [/via la Charte de l’ordre républicain/gi, 'dans un cadre constitutionnel renforcé'],
      [
        /une Charte de l’ordre républicain/gi,
        'un texte constitutionnel sur les principes républicains',
      ],
      [/\bpar la Charte\b/gi, 'par un cadre constitutionnel renforcé'],
      [
        /le programme Alexandrie de conservation numérique/gi,
        'un grand programme national de conservation numérique',
      ],
      [/Plan Gutenberg pour/gi, 'un grand plan européen pour'],
      [
        /une «\s*CECA\s*» de la tech et de l’IA/gi,
        'une coopération industrielle européenne dans le numérique et l’IA',
      ],
      [/Loi «\s*Acheter européen\s*»/gi, 'une loi privilégiant les productions européennes'],
      [
        /Programme «\s*France Libertés\s*»\s*:/gi,
        'un programme d’accueil pour les chercheurs menacés :',
      ],
      [
        /«\s*Bon pour la démocratie\s*»\s*:\s*chaque citoyen flèche/gi,
        'permettre à chaque citoyen de flécher',
      ],
      [/Programme «\s*cyber sentinelle\s*»\s*:/gi, 'un programme renforcé de cyberdéfense :'],
      [/une «\s*Classe Culture\s*»/gi, 'un dispositif culturel dédié'],
      [/un «\s*premier CDI outre-mer\s*»/gi, 'une aide dédiée au premier CDI outre-mer'],
      [
        /un «\s*passeport autonomie\s*»/gi,
        'un document unique regroupant les droits liés à l’autonomie',
      ],
      [
        /un assistant administratif numérique gratuit,\s*Marianne,/gi,
        'un assistant administratif numérique public gratuit',
      ],
      [/Fonds France Production/gi, 'fonds public de soutien à la production'],
      [/\bdu\s+pôle public du médicament/gi, 'de l’acteur public du médicament'],
      [/\bau\s+pôle public du médicament/gi, 'à l’acteur public du médicament'],
      [/\ble\s+pôle public du médicament/gi, 'l’acteur public du médicament'],
      [/pôle public du médicament/gi, 'acteur public du médicament'],
      [/\bdu\s+pôle public bancaire/gi, 'de l’établissement public bancaire'],
      [/\bau\s+pôle public bancaire/gi, 'à l’établissement public bancaire'],
      [/\ble\s+pôle public bancaire/gi, 'l’établissement public bancaire'],
      [/pôle public bancaire/gi, 'établissement public bancaire'],
      [
        /barrages publics,\s*pôle public/gi,
        'barrages publics, gestion publique',
      ],
      [/\bpôle public\b/gi, 'acteur public'],
      [/\bpôles publics\b/gi, 'acteurs publics'],
      [/\brègle verte\b/gi, 'règle constitutionnelle de respect des limites écologiques'],
      [/\bun RIC\b/g, 'un référendum d’initiative citoyenne'],
      [/\bRIC\b/g, 'référendum d’initiative citoyenne'],
      [/une «\s*green card\s*» à la française/gi, 'un permis de travail sélectif sur critères de compétences'],
      [/«\s*([^»]+)\s*»/g, '$1'],
    ]

    for (const [motif, cible] of remplacementsSlogans) {
      s = s.replace(motif, cible)
    }

    // Neutralisation sémantique symétrique du vocabulaire trop marqué ou clivant
    const remplacementsNeutralisation: readonly [RegExp, string][] = [
      // Géopolitique & international
      [
        /sanctionner les colons/gi,
        'sanctionner les auteurs de violences ou d’implantations illégales en Cisjordanie',
      ],
      [
        /fin du blocus et de la colonisation/gi,
        'fin du blocus de Gaza et de l’extension des implantations en Cisjordanie',
      ],
      [
        /rejoindre le Front du refus contre la stratégie des États-Unis/gi,
        'rejoindre une coalition de pays non alignés face à la stratégie américaine',
      ],
      [
        /entente altermondialiste/gi,
        'coopération internationale fondée sur la régulation économique et sociale',
      ],
      [/dettes odieuses/gi, 'dettes jugées illégitimes'],
      [
        /conduire une diplomatie réaliste,\s*sans leçons de morale,\s*ne mettant jamais à équidistance démocraties et dictatures/gi,
        'conduire une diplomatie pragmatique distinguant clairement les démocraties des régimes autoritaires',
      ],
      [/avoirs d’oligarques/gi, 'avoirs de dirigeants et proches du pouvoir russe'],
      [/souveraineté des peuples/gi, 'droit des peuples à disposer d’eux-mêmes'],
      [/guerre d’Israël au Liban/gi, 'opérations militaires israéliennes au Liban'],
      // Économie, fiscalité, services publics & écologie
      [/\bsuperprofits\b/gi, 'bénéfices exceptionnels'],
      [/\bultra-riches\b/gi, 'très hauts revenus et patrimoines'],
      [
        /les empires médiatiques des milliardaires/gi,
        'les grands groupes médiatiques très concentrés',
      ],
      [
        /collectiviser les EHPAD privés lucratifs/gi,
        'transférer les EHPAD privés lucratifs vers une gestion publique ou associative',
      ],
      [/\bdémarchandiser\b/gi, 'sortir d’une logique commerciale'],
      [/la marchandisation des données/gi, 'l’exploitation commerciale des données'],
      [
        /la non-marchandisation du corps/gi,
        'l’interdiction de toute exploitation commerciale du corps',
      ],
      [
        /contrer la financiarisation/gi,
        'limiter l’emprise d’acteurs financiers lucratifs',
      ],
      [
        /socialiser des banques de détail/gi,
        'placer sous gestion publique des banques de détail',
      ],
      [
        /socialiser les risques climatiques/gi,
        'mutualiser publiquement les risques climatiques',
      ],
      [
        /\bplanification écologique\b/gi,
        'pilotage public de la transition écologique',
      ],
      [/\bméga-?bassines\b/gi, 'grandes retenues d’eau agricoles'],
      [
        /fin de l’accaparement de l’eau/gi,
        'encadrement strict du partage de l’eau',
      ],
      [/\bméga-surfaces commerciales\b/gi, 'très grandes surfaces commerciales'],
      [/\bméga-chalutiers\b/gi, 'très grands chalutiers industriels'],
      [/\bdérivés toxiques\b/gi, 'produits financiers dérivés à haut risque'],
      [
        /chasse aux gaspillages/gi,
        'réduction des dépenses publiques jugées inefficaces',
      ],
      [/\bpostes bureaucratiques\b/gi, 'postes administratifs'],
      [/\btâches bureaucratiques\b/gi, 'tâches administratives'],
      [/\bbureaucratie policière\b/gi, 'charge administrative des forces de l’ordre'],
      [/\bdébureaucratisation\b/gi, 'allègement administratif'],
      [/\bdébureaucratiser\b/gi, 'alléger administrativement'],
      [
        /distinguant services publics et bureaucratie/gi,
        'distinguant services publics de terrain et lourdeurs administratives',
      ],
      [
        /critères jugés idéologiques/gi,
        'critères réglementaires jugés excessifs',
      ],
      [
        /Sécurité sociale de l’alimentation/gi,
        'mécanisme solidaire de financement de l’alimentation',
      ],
      [
        /lobbies fossiles et Big Tech/gi,
        'groupes d’intérêt des énergies fossiles et des géants du numérique',
      ],
      [
        /niches injustes ou nuisibles/gi,
        'niches fiscales jugées inéquitables ou néfastes',
      ],
      // Sécurité, justice, immigration & société
      [
        /la guerre au narcotrafic/gi,
        'une lutte renforcée contre le trafic de stupéfiants',
      ],
      [
        /réarmer moralement,\s*matériellement et judiciairement policiers et gendarmes/gi,
        'renforcer le soutien institutionnel, les moyens matériels et le cadre juridique des policiers et gendarmes',
      ],
      [
        /des casseurs condamnés/gi,
        'des auteurs condamnés de dégradations lors de manifestations',
      ],
      [
        /appliquer aux casseurs/gi,
        'appliquer aux auteurs de violences et dégradations en manifestation',
      ],
      [
        /principe du casseur-payeur/gi,
        'principe faisant payer aux auteurs de dégradations le montant des dégâts',
      ],
      [
        /employeurs de clandestins/gi,
        'employeurs de personnes en situation irrégulière',
      ],
      [/\bla clandestinité\b/gi, 'l’immigration irrégulière'],
      [/\bimmigration clandestine\b/gi, 'immigration irrégulière'],
      [/\bentrée clandestine\b/gi, 'entrée irrégulière'],
      [
        /faire de la nationalité un privilège qui s’hérite ou se mérite/gi,
        'durcir l’accès à la nationalité par filiation ou sur critères de mérite',
      ],
      [/\bmilices d’ultra-gauche\b/gi, 'groupes violents radicaux'],
      [/(?<!\p{L})à l’extrême droite\b/giu, 'aux mouvements extrémistes violents'],
      [
        /\bentrisme islamiste\b/gi,
        'influence politique de mouvements religieux radicaux',
      ],
      [/\bentrisme religieux\b/gi, 'pressions religieuses dans les institutions'],
      [
        /associations communautaristes/gi,
        'associations portant atteinte à la laïcité ou à la cohésion nationale',
      ],
      [
        /contre islamophobie,\s*antisémitisme et racisme/gi,
        'contre les actes antimusulmans, l’antisémitisme et le racisme',
      ],
      [
        /dérives racistes dans la police et la gendarmerie/gi,
        'comportements discriminatoires au sein des forces de l’ordre',
      ],
      [
        /Commission Vérité et Justice sur les violences policières graves/gi,
        'commission indépendante sur les faits graves imputés aux forces de l’ordre',
      ],
      [
        /démanteler BAC et BRAV-M/gi,
        'supprimer certaines brigades spécialisées d’intervention et de maintien de l’ordre',
      ],
      [
        /cesser la répression des médecins prescripteurs d’arrêts de travail/gi,
        'alléger les sanctions visant les médecins prescripteurs d’arrêts de travail',
      ],
      [
        /plutôt que répression des consommateurs/gi,
        'plutôt que la sanction pénale des consommateurs',
      ],
      [
        /les dispositions liberticides/gi,
        'les dispositions jugées attentatoires aux libertés publiques',
      ],
      [
        /militants kanak condamnés/gi,
        'personnes condamnées pour leur engagement politique en Nouvelle-Calédonie',
      ],
      // Calques et jargon juridique peu courant
      [/\brecourir plus effectivement\b/gi, 'recourir plus souvent'],
      [/\bpatrimoine indivis\b/gi, 'biens détenus en commun'],
    ]

    for (const [motif, cible] of remplacementsNeutralisation) {
      s = s.replace(motif, cible)
    }

    // Chiffres emblématiques identifiants
    if (domaine === 'retraite') {
      const remplacementsRetraite: readonly [RegExp, string][] = [
        [
          /Porter l’âge (?:légal )?de départ à 65 ans et la durée de cotisation à 45 ans.*/gi,
          'reculer progressivement l’âge légal de départ à la retraite et allonger la durée de cotisation',
        ],
        [/Porter l’âge (?:légal )?de départ à 6[3-5] ans/gi, 'reculer l’âge légal de départ à la retraite'],
        [
          /Revenir à un âge légal de 62 ans,?\s*sans retour à 60/gi,
          'abaisser l’âge légal de départ à la retraite sans aller jusqu’à un départ très précoce',
        ],
        [
          /(?:Revenir à la retraite|retour) à 60 ans/gi,
          'abaisser fortement l’âge légal de départ à la retraite',
        ],
        [
          /Maintenir le taux plein automatique à 67 ans/gi,
          'maintenir un âge automatique d’annulation de la décote pour le taux plein',
        ],
        [
          /Désindexer les pensions supérieures à 2\s*500\s*euros par mois/gi,
          'désindexer de l’inflation les pensions de retraite les plus élevées',
        ],
        [
          /plus deux entre 55 et 65 ans et deux entre 60 et 65/gi,
          'plus des trimestres supplémentaires en fin de carrière',
        ],
        [
          /Fixer 65 ans et 43,5 années de cotisation/gi,
          'reculer l’âge de départ à la retraite et allonger la durée de cotisation',
        ],
        [
          /Abroger les 64 ans puis retraite à 60 ans à taux plein avec 40 annuités/gi,
          'abroger la dernière réforme des retraites puis permettre un départ anticipé à taux plein avec une durée de cotisation réduite',
        ],
        [
          /Ouvrir le départ à 63 ans avec décote d’environ 7 % par an, taux plein pour tous à 65 ans/gi,
          'ouvrir un départ anticipé avec décote annuelle et fixer un âge de taux plein relevé pour tous',
        ],
        [
          /Ramener l’âge d’annulation de la décote de 67 à 65 ans/gi,
          'abaisser l’âge automatique d’annulation de la décote pour le taux plein',
        ],
        [
          /Exonérer de cotisations retraite et chômage les carrières complètes avant 63 ans, taux plein garanti à 63 ans/gi,
          'exonérer de cotisations retraite et chômage les carrières complètes avant l’âge légal et leur garantir le taux plein',
        ],
        [
          /Autoriser après 65 ans le cumul/gi,
          'autoriser après l’âge du taux plein le cumul emploi-retraite',
        ],
        [
          /les aménagements de fin de carrière dès 63 ans/gi,
          'les aménagements en fin de carrière',
        ],
        [
          /Maintenir le départ à 62 ans pour inaptitude et invalidité/gi,
          'maintenir un départ anticipé pour inaptitude et invalidité',
        ],
        [/\bdès\s+6[0-7]\s*ans\b/gi, 'à l’âge légal du taux plein'],
        [/\baprès\s+6[0-7]\s*ans\b/gi, 'au-delà de l’âge du taux plein'],
        [/\bavant\s+6[0-7]\s*ans\b/gi, 'avant l’âge légal'],
        [/\bà\s+6[0-7]\s*ans\b/gi, 'à l’âge du taux plein'],
      ]
      for (const [motif, cible] of remplacementsRetraite) {
        s = s.replace(motif, cible)
      }
    }

    const remplacementsMacro: readonly [RegExp, string][] = [
      [/Investir 200 milliards d’euros publics/gi, 'engager un plan massif d’investissement public'],
      [/d’au moins 400 milliards d’euros/gi, 'doté d’un financement public massif de long terme'],
      [
        /Investir 40 milliards d’euros par an pendant dix ans/gi,
        'investir massivement chaque année sur le long terme',
      ],
      [
        /de 50 Md€ les impôts de production en supprimant 50 Md€ d’aides/gi,
        'fortement les impôts de production en supprimant un montant équivalent d’aides aux entreprises',
      ],
      [
        /de 40 milliards d’euros le handicap fiscal(?:\s+des entreprises)?/gi,
        'fortement la fiscalité pesant sur les entreprises',
      ],
      [
        /Économiser 200 milliards à l’horizon 2032/gi,
        'économiser massivement d’ici la prochaine décennie',
      ],
      [
        /Viser 300 milliards d’euros de baisses de dépenses, au-delà des 200 milliards documentés/gi,
        'viser des baisses massives des dépenses publiques',
      ],
      [
        /d’environ 15 milliards la fiscalité de production/gi,
        'nettement la fiscalité de production',
      ],
      [
        /100 milliards d’euros de recettes touristiques/gi,
        'un niveau nettement supérieur de recettes touristiques',
      ],
      [/(?:de plus de |supérieurs à )100 millions d’euros/gi, 'très élevés'],
      [/\s*\(1\s*337\s*€\)/g, ''],
      [/\bà au moins 1\s*337\s*€(?:\s*par\s*mois)?/gi, 'au moins au niveau du seuil de pauvreté'],
      [/\bde 1\s*337\s*€(?:\s*par\s*mois)?/gi, 'au niveau du seuil de pauvreté'],
      [/\b1\s*337\s*€/g, 'le niveau du seuil de pauvreté'],
      [/Porter le SMIC à 1\s*[67]00\s*euros?\s*net/gi, 'revaloriser fortement le salaire minimum'],
      [
        /Augmenter immédiatement le SMIC de 100 euros/gi,
        'augmenter significativement et rapidement le salaire minimum',
      ],
      [
        /bloquant le carburant à 1,70\s*€ le litre/gi,
        'plafonnant le prix du carburant à la pompe',
      ],
      [
        /ramener les titres de séjour sous 100\s*000 par an/gi,
        'plafonner fortement le nombre annuel de titres de séjour',
      ],
      [
        /mettre fin aux 500\s*000 entrées légales annuelles/gi,
        'réduire fortement le nombre annuel d’entrées légales',
      ],
    ]

    for (const [motif, cible] of remplacementsMacro) {
      s = s.replace(motif, cible)
    }

    // Expansion des sigles technocratiques (sans créer de doubles articles)
    const remplacementsSigles: readonly [RegExp, string | ((m: string) => string)][] = [
      [/\bCVAE\b/g, 'cotisation sur la valeur ajoutée des entreprises'],
      [/\bC3S\b/g, 'contribution sociale de solidarité des sociétés'],
      [/\b(?:la|les)\s+ZFE\b/gi, 'les zones à faibles émissions'],
      [/\bZFE\b/g, 'zones à faibles émissions'],
      [/\b(?:l’objectif|le)\s+ZAN\b/gi, 'l’objectif zéro artificialisation nette'],
      [/\bsans\s+ZAN\b/gi, 'sans objectif zéro artificialisation nette'],
      [/\bZAN\b/g, 'objectif zéro artificialisation nette'],
      [/\b(?:la\s+)?loi\s+SRU\b/gi, 'la loi sur les quotas de logements sociaux'],
      [/\b(?:l’objectif|le\s+seuil)\s+SRU\b/gi, (m) => m.replace(/SRU/i, 'de logements sociaux')],
      [/\bquotas?\s+SRU\b/gi, (m) => m.replace(/SRU/i, 'de logements sociaux')],
      [/\bSRU\b/g, 'quotas de logements sociaux'],
      [/\bT2A\b/g, 'tarification à l’activité'],
      [/\bONDAM\b/g, 'objectif national des dépenses d’assurance maladie'],
      [/\bONBAM\b/g, 'objectif national du budget d’assurance maladie'],
      [/\bAME\b/g, 'aide médicale d’État'],
      [/\bAMU\b/g, 'aide médicale d’urgence'],
      [/\bOQTF\b/g, 'obligations de quitter le territoire français'],
      [/\bCPTS\b/g, 'communautés professionnelles territoriales de santé'],
      [/\bARS\b/g, 'agences régionales de santé'],
      [/\bla\s+MDPH\b/gi, 'la maison départementale des personnes handicapées'],
      [/\b(?:aux|des|les)\s+MDPH\b/gi, (m) => m.replace(/MDPH/i, 'maisons départementales des personnes handicapées')],
      [/\bMDPH\b/g, 'maisons départementales des personnes handicapées'],
      [/\bCMP\s+et\s+CMPP\b/g, 'centres médico-psychologiques et médico-psycho-pédagogiques'],
      [/\bCMPP\b/g, 'centres médico-psycho-pédagogiques'],
      [/\ben\s+CMP\b/gi, 'en centre médico-psychologique'],
      [/\bCMP\b/g, 'centres médico-psychologiques'],
      [/\bde\s+PMI\b/gi, 'de centres de protection maternelle et infantile'],
      [/\bPMI\b/g, 'protection maternelle et infantile'],
      [/\bd’AESH\b/gi, 'd’accompagnant d’élève en situation de handicap'],
      [/\bAESH\b/g, 'accompagnants d’élèves en situation de handicap'],
      [/\bPreParE\b/g, 'prestation partagée d’éducation de l’enfant'],
      [/\b(?:à\s+la)\s+flat\s+tax\b/gi, 'au prélèvement forfaitaire unique'],
      [/\b(?:de\s+la)\s+flat\s+tax\b/gi, 'du prélèvement forfaitaire unique'],
      [/\bla\s+flat\s+tax\b/gi, 'le prélèvement forfaitaire unique'],
      [/\bflat\s+tax\b/gi, 'prélèvement forfaitaire unique'],
      [/\bPFU\b/g, 'prélèvement forfaitaire unique'],
      [/\bIFI\b/g, 'impôt sur la fortune immobilière'],
      [/\bISF\b/g, 'impôt de solidarité sur la fortune'],
      [/\bDPE\b/g, 'diagnostic de performance énergétique'],
      [/\bEPR2?\b/g, 'réacteurs nucléaires de nouvelle génération'],
      [/\s*\(SMR\)/g, ''],
      [/\bSMR\b/g, 'petits réacteurs modulaires'],
      [/\bPFAS\b/g, 'polluants éternels'],
      [/\b(?:la\s+)?PAC\b/g, (m) => (/^la/i.test(m) ? 'la politique agricole commune' : 'politique agricole commune')],
      [/\bCEDH\b/g, 'Cour européenne des droits de l’homme'],
      [/\bOTAN\b/g, 'Alliance atlantique'],
      [/\bHATVP\b/g, 'Haute Autorité pour la transparence de la vie publique'],
      [/\bCSM\b/g, 'Conseil supérieur de la magistrature'],
      [/\bPJJ\b/g, 'protection judiciaire de la jeunesse'],
      [/\bl’ETS\b/gi, 'le marché européen du carbone'],
      [/\bETS\b/g, 'marché européen du carbone'],
      [/\b(?:Cades|CADES)\b/g, 'caisse d’amortissement de la dette sociale'],
      [/\bTICPE\b/g, 'taxe intérieure sur les carburants'],
      [/\bANSSI\b/g, 'agence nationale de cybersécurité'],
      [/\b(?:un|le|du|au)\s+PLU\b/gi, (m) => m.replace(/PLU/i, 'plan local d’urbanisme')],
      [/\b(?:des|les)\s+PLU\b/gi, (m) => m.replace(/PLU/i, 'plans locaux d’urbanisme')],
      [/\bPLU\b/g, 'plan local d’urbanisme'],
    ]

    for (const [motif, cible] of remplacementsSigles) {
      if (typeof cible === 'string') {
        s = s.replace(motif, cible)
      } else {
        s = s.replace(motif, cible)
      }
    }

    return s.replace(/\s+/g, ' ').trim().replace(/[.;,\s]+$/, '')
  }

  function isValidInfinitive(premierMot: string): boolean {
    const propre = premierMot.replace(/[’',.:;!?()«»"]/g, '').toLowerCase()
    if (!propre || NON_INFINITIVE_EXCEPTIONS.has(propre)) return false
    if (/(?:er|ir|re|oir)$/.test(propre)) return true
    return false
  }

  function repeatsPhrasingStem(tournure: string, suite: string): boolean {
    const t = tournure.toLowerCase()
    const s = suite.trimStart().toLowerCase()
    if (t.includes('soutiens') && /^(?:soutenir|soutien|soutiens)\b/.test(s)) return true
    if (t.includes('souhaite') && /^souhait(?:er|s)?\b/.test(s)) return true
    if (t.includes('voudrais') && /^vouloir\b/.test(s)) return true
    if (t.includes('aimerais') && /^aimer\b/.test(s)) return true
    if (t.includes('défends') && /^défen(?:dre|se|ses)\b/.test(s)) return true
    return false
  }

  function pickPhrasingWithoutDuplicate(
    tournures: readonly string[],
    indexVariante: number,
    suite: string,
  ): string {
    const n = tournures.length
    if (n === 0) return ''
    const base = ((indexVariante % n) + n) % n
    for (let offset = 0; offset < n; offset++) {
      const candidate = tournures[(base + offset) % n]!
      if (!repeatsPhrasingStem(candidate, suite)) return candidate
    }
    return tournures[base]!
  }

  function applyInfinitivePhrasing(suite: string, tournure: string): string {
    const trimmed = suite.trimStart()
    if (tournure.endsWith('de ')) {
      const base = tournure.slice(0, -3)
      return `${base}${joinDe(trimmed)}`
    }
    return `${tournure}${trimmed}`
  }

  function applyNominalPhrasing(
    gn: string,
    indexVariante: number,
  ): string {
    const sansArticle = gn.replace(/^(?:un|une|des|le|la|l’|les|chaque)\s+/i, '')
    const tournure = pickPhrasingWithoutDuplicate(TOURNURES_NOMINALES, indexVariante, sansArticle)
    if (tournure.endsWith('à ')) {
      const base = tournure.slice(0, -2)
      return `${base}${contractA(gn)}`
    }
    return `${tournure}${gn}`
  }

  function cleanDuplicateArticlesAndContractions(phrase: string): string {
    let s = phrase

    // Nettoyage des doubles articles fréquents
    const doubles: readonly [RegExp, string][] = [
      [/\bla\s+la\s+/gi, 'la '],
      [/\ble\s+le\s+/gi, 'le '],
      [/\bles\s+les\s+/gi, 'les '],
      [/\bun\s+un\s+/gi, 'un '],
      [/\bune\s+une\s+/gi, 'une '],
      [/\bdes\s+des\s+/gi, 'des '],
      [/\bde\s+la\s+la\s+/gi, 'de la '],
      [/\bà\s+la\s+la\s+/gi, 'à la '],
      [/\bde\s+l’l’/gi, 'de l’'],
      [/\bà\s+l’l’/gi, 'à l’'],
      [/\bl’l’/gi, 'l’'],
      [/\bde\s+le\s+/gi, 'du '],
      [/\bde\s+les\s+/gi, 'des '],
      [/\bà\s+le\s+/gi, 'au '],
      [/\bà\s+les\s+/gi, 'aux '],
      [/\bde\s+un\s+/gi, 'd’un '],
      [/\bde\s+une\s+/gi, 'd’une '],
      [/\bà\s+des\s+/gi, 'à des '],
    ]
    for (const [motif, cible] of doubles) {
      s = s.replace(motif, cible)
    }

    // Élision de `de` / `que` devant voyelle ou h muet (hors h aspiré et sigles commençant par consonne prononcée)
    s = s.replace(/\b(de|que)\s+([aàâäeéèêëiîïoôöuùûüyœæ]\w*)/gi, (_m, prep: string, mot: string) => {
      const p = prep.toLowerCase() === 'de' ? (prep[0] === 'D' ? 'D’' : 'd’') : prep[0] === 'Q' ? 'Qu’' : 'qu’'
      return `${p}${mot}`
    })

    // Nettoyage `d’handicap` / `d’hausse` éventuels
    s = s.replace(/\bd’h(andicap|auss|aut|arc|onte|asard|ache|aie|alte|éros|érarch|ors|uit)/gi, 'de h$1')

    return s
  }

  function polishTypography(phrase: string): string {
    let s = cleanDuplicateArticlesAndContractions(phrase.trim())

    // Ponctuation française : espace insécable/normale avant : et ;, pas d'espace avant , et .
    s = s.replace(/\s+([.,])/g, '$1')
    s = s.replace(/\s*([:;])\s*/g, ' $1 ')
    s = s.replace(/\s+/g, ' ').trim()

    // Majuscule initiale (Je / J’)
    if (s.length > 0) {
      s = s.charAt(0).toUpperCase() + s.slice(1)
    }

    // Un unique point final
    s = s.replace(/[.!?]+$/, '')
    return `${s}.`
  }

  function containsCoordinatedInfinitive(suite: string): boolean {
    if (suite.includes(';')) return true
    for (const m of suite.matchAll(/,?\s+(?:et|mais)\s+([^\s’',:;()]+)/gi)) {
      if (isValidInfinitive(m[1]!)) return true
    }
    return false
  }

  /**
   * Étape 3 : classification syntaxique & passage à la première personne (strictement épicène).
   */
  function reformulateFirstPerson(
    texteAnonymise: string,
    indexVariante: number,
  ): string | null {
    const s = texteAnonymise.trim()
    if (s.length < 14 || s.length > 220) return null
    if (/^\d/.test(s)) return null
    if (/(\.\.\.|…)/.test(s)) return null
    if (/^(?:appliquer des mesures de réparation|poursuivre les réformes)\b/i.test(s)) {
      return null
    }

    const decap = decapitalizeStart(s)
    const v = ((indexVariante % 6) + 6) % 6

    // Branche A : s'opposer à/au/aux
    const matchA = decap.match(/^s’opposer\s+(à|au|aux)\s+(.+)$/i)
    if (matchA) {
      const prep = matchA[1]!
      const suite = matchA[2]!
      if (containsCoordinatedInfinitive(suite)) {
        const tournure = v % 2 === 0 ? 'Je pense qu’il faut ' : 'J’estime nécessaire de '
        return polishTypography(applyInfinitivePhrasing(decap, tournure))
      }
      const prepLower = prep.toLowerCase()
      const resultat =
        v % 2 === 0
          ? `Je m’oppose ${prepLower} ${suite}`
          : `Je ne suis pas favorable ${prepLower} ${suite}`
      return polishTypography(resultat)
    }

    // Branche B : négation (`ne pas`, `ne plus`, `ne ... aucun/ni/jamais`)
    const matchBNegSimple = decap.match(/^ne\s+(pas|plus)\s+(.+)$/i)
    if (matchBNegSimple) {
      const adv = matchBNegSimple[1]!
      const suite = matchBNegSimple[2]!
      if (containsCoordinatedInfinitive(suite)) {
        const tournure = v % 2 === 0 ? 'Je pense qu’il faut ' : 'J’estime nécessaire de '
        return polishTypography(applyInfinitivePhrasing(decap, tournure))
      }
      const resultat =
        v % 2 === 0
          ? `Je pense qu’il ne faut ${adv.toLowerCase()} ${suite}`
          : `Je ne souhaite ${adv.toLowerCase()} ${suite}`
      return polishTypography(resultat)
    }
    const matchBAutre = decap.match(/^(?:ne\s+|n’)(.+)$/i)
    if (matchBAutre && /\b(?:aucun|aucune|ni|jamais)\b/i.test(matchBAutre[1]!)) {
      const suite = matchBAutre[1]!
      const debut = /^n’/i.test(decap) ? `n’${suite}` : `ne ${suite}`
      const resultat =
        v % 2 === 0 ? `Je souhaite ${debut}` : `Je pense qu’il faut ${debut}`
      return polishTypography(resultat)
    }

    // Branche C : pronominal (`se ...` / `s’...`)
    const matchC = decap.match(/^(se\s+|s’)(.+)$/i)
    if (matchC) {
      const pronom = matchC[1]!
      const suite = matchC[2]!
      const verbePron = `${pronom.toLowerCase()}${suite}`
      const tournure = TOURNURES_REFLEXIVES[v % TOURNURES_REFLEXIVES.length]!
      return polishTypography(applyInfinitivePhrasing(verbePron, tournure))
    }

    // Branche D : `rejeter` / `refuser` (si suite ne commence pas par `de`/`d’`)
    const matchD = decap.match(/^(?:rejeter|refuser)\s+(.+)$/i)
    if (matchD && !/^(?:de\s+|d’)/i.test(matchD[1]!)) {
      const suite = matchD[1]!
      if (containsCoordinatedInfinitive(suite)) {
        const tournure = v % 2 === 0 ? 'Je pense qu’il faut ' : 'J’estime nécessaire de '
        return polishTypography(applyInfinitivePhrasing(decap, tournure))
      }
      const resultat =
        v % 2 === 0
          ? `Je refuse ${suite}`
          : `Je m’oppose ${contractA(suite)}`
      return polishTypography(resultat)
    }

    // Branche E2 : circonstanciel initial suivi d'une virgule et d'un infinitif
    const matchE2 = decap.match(
      /^((?:en cas d(?:e\s+|’)|à (?:court|moyen|long) terme|en contrepartie(?:\s+d(?:e\s+|’))?)[^,]+),\s*(.+)$/i,
    )
    if (matchE2) {
      const circ = matchE2[1]!
      const reste = matchE2[2]!
      const resteDecap = decapitalizeStart(reste)
      const premierMotReste = resteDecap.split(/[\s’',:;()]+/)[0] ?? ''
      if (/^ne\s+(?:pas|plus)\s+/i.test(resteDecap)) {
        const mNeg = resteDecap.match(/^ne\s+(pas|plus)\s+(.+)$/i)!
        return polishTypography(
          `Je pense qu’il ne faut ${mNeg[1]!.toLowerCase()}, ${circ}, ${mNeg[2]!}`,
        )
      }
      if (isValidInfinitive(premierMotReste)) {
        const tournure = pickPhrasingWithoutDuplicate(TOURNURES_INFINITIF, v, resteDecap)
        if (tournure.endsWith('de ')) {
          const base = tournure.slice(0, -3)
          return polishTypography(`${base}, ${circ}, ${joinDe(resteDecap)}`)
        }
        return polishTypography(`${tournure.trimEnd()}, ${circ}, ${resteDecap}`)
      }
    }

    // Branche E : infinitif affirmatif, `mieux + infinitif`, ou `en finir avec ...`
    if (/^en\s+finir\s+avec\s+/i.test(decap)) {
      const tournure = pickPhrasingWithoutDuplicate(TOURNURES_INFINITIF, v, decap)
      return polishTypography(applyInfinitivePhrasing(decap, tournure))
    }
    const matchMieux = decap.match(/^mieux\s+([^\s’',:;()]+)(.*)$/i)
    if (matchMieux && isValidInfinitive(matchMieux[1]!)) {
      const tournure = pickPhrasingWithoutDuplicate(TOURNURES_INFINITIF, v, matchMieux[1]!)
      return polishTypography(applyInfinitivePhrasing(decap, tournure))
    }

    const premierMot = decap.split(/[\s’',:;()]+/)[0] ?? ''
    if (isValidInfinitive(premierMot)) {
      const tournure = pickPhrasingWithoutDuplicate(TOURNURES_INFINITIF, v, decap)
      return polishTypography(applyInfinitivePhrasing(decap, tournure))
    }

    // Branche F : groupe nominal (rejeter si contient `:`)
    if (decap.includes(':')) return null

    // F1 : aucune?
    const matchF1 = decap.match(/^aucune?\s+(.+)$/i)
    if (matchF1) {
      const estFem = /^aucune\s+/i.test(decap)
      if (estFem) {
        return polishTypography(
          v % 2 === 0 ? `Je ne souhaite aucune ${matchF1[1]}` : `Je m’oppose à toute ${matchF1[1]}`,
        )
      }
      return polishTypography(
        v % 2 === 0 ? `Je ne souhaite aucun ${matchF1[1]}` : `Je refuse tout ${matchF1[1]}`,
      )
    }

    // F2 : plus / moins / davantage de
    const matchF2 = decap.match(/^(plus|moins|davantage)\s+(de\s+|d’)(.+)$/i)
    if (matchF2) {
      const qte = matchF2[1]!
      const prep = matchF2[2]!
      const suite = matchF2[3]!
      const gn = `${qte.toLowerCase()} ${prep.toLowerCase()}${suite}`
      return polishTypography(
        v % 2 === 0 ? `Je souhaite ${gn}` : `Je suis favorable à ${gn}`,
      )
    }

    // F3 : au moins
    if (/^au moins\s+/i.test(decap)) {
      return polishTypography(
        v % 2 === 0 ? `Je souhaite ${decap}` : `Je suis favorable à ${decap}`,
      )
    }

    // F4 : déterminant déjà présent
    if (/^(?:un|une|des|le|la|l’|les|chaque)\s+/i.test(decap)) {
      return polishTypography(applyNominalPhrasing(decap, v))
    }

    // F5 : nom nu présent dans `LEXIQUE_ARTICLES_NOMINAUX`
    const cleNom = premierMot.toLowerCase()
    const article = NOMINAL_ARTICLE_LEXICON[cleNom]
    if (article) {
      let artFinal: string = article
      if (cleNom === 'fonds') {
        const suiteApresFonds = decap.slice(premierMot.length).trimStart()
        if (ADJECTIFS_FONDS_PLURIEL.test(suiteApresFonds)) {
          artFinal = 'des '
        }
      }
      // Élision l’ si défini singulier devant voyelle ou h muet
      if ((artFinal === 'le ' || artFinal === 'la ') && startsWithVowelOrSilentH(decap)) {
        artFinal = 'l’'
      }
      const gn = `${artFinal}${decap}`
      return polishTypography(applyNominalPhrasing(gn, v))
    }

    return null
  }

  const MOTIFS_FUITE_COMMUNS: readonly RegExp[] = [
    // Candidats 2027 et personnalités politiques
    /\b(?:glucksmann|le\s*pen|lisnard|m[eé]lenchon|philippe|polony|retailleau)\b/i,
    /\b(?:macron|barnier|bardella|attal|bayrou|lecornu|zucman|duplomb|kasbarian)\b/i,
    // Partis et sigles partisans
    /\b(?:lfi|france insoumise|place publique|rassemblement national|horizons|nouvelle [eé]nergie|les r[eé]publicains|nfp|nouveau front populaire|avenir en commun)\b/i,
    /\b(?:rn|lr)\b/i,
    // Slogans signatures et marqueurs contre-budget
    /\b(?:6e r[eé]publique|vi[eè]me r[eé]publique|priorit[eé] nationale|pr[eé]f[eé]rence nationale)\b/i,
    /100\s*%\s*(?:s[eé]cu|r[eé]nov)/i,
    /\b(?:bifurcation|alexandrie|plan gutenberg|charte de l’ordre|acheter europ[eé]en|france libert[eé]s|bon pour la d[eé]mocratie|cyber sentinelle|classe culture|marianne|fonds france production|cepic)\b/i,
    /\b(?:plf\s*2027|plfss\s*2027|budget\s*2027|r[eé]forme de 2023|loi de 2024)\b/i,
    /\b(?:horizon\s+2050|rentr[eé]e\s+2027|[23]00\s*milliards)\b/i,
    /1\s*337\s*€/i,
    /\b(?:blanquer|p[eé]nicaud|el\s+khomri|loi\s+france\s+travail|loi\s+hulot|hulot|loi\s+carle|carle|lru|fioraso|sapin\s*2)\b/i,
    // Vocabulaire idéologiquement marqué / militant / clivant
    /\bcolons?\b/i,
    /\bloi socialiste\b/i,
    /\bpar la charte\b/i,
    /\bfront du refus\b/i,
    /\baltermondialis\w*\b/i,
    /\bdettes? odieuses?\b/i,
    /\bnetanyahou\b/i,
    /\bchristophe gleizes\b/i,
    /\bp[oô]le public\b/i,
    /\bplanification [eé]cologique\b/i,
    /\bsuperprofits?\b/i,
    /\bultra-?riches?\b/i,
    /\bmilliardaires?\b/i,
    /\bcollectivis\w*\b/i,
    /\bd[eé]marchandis\w*\b/i,
    /\bcasseurs?\b/i,
    /\bcasseur-payeur\b/i,
    /\bm[eé]ga-?bassines?\b/i,
    /\bchasse aux gaspillages\b/i,
    /\bclandestins\b/i,
    /\bclandestinit[eé]\b/i,
    /\b(?:immigration|entr[eé]e) clandestine\b/i,
    /\bmilices d’ultra-gauche\b/i,
    /\bextr[eê]me droite\b/i,
    /\bentrisme\b/i,
    /\bislamophobie\b/i,
    /\bbrav-?m\b/i,
    /\bviolences polici[eè]res\b/i,
    /\bliberticides?\b/i,
    // Identifiants internes d'axes
    /\b(?:ecol|eco|cul|def|dem|edu|emp|fin|ret|san|imm|log|fam|jus|sec|ter|soc|aff)-\d{1,2}\b/i,
    // Élisions et contractions cassées
    /\b(?:je|de|que)\s+[aàâäeéèêëiîïoôöuùûüy]\w/i,
    /\b(?:à|de)\s+les?\b/i,
    /\bd’(?:handicap|hausse)/i,
  ]

  const MOTIFS_FUITE: readonly RegExp[] = [
    ...MOTIFS_FUITE_COMMUNS,
    // Participes passés accordés genrés du locuteur
    /\bJe\s+suis\s+(?:opposé|convaincu|persuadé|attaché|résolu|décidé)\b/,
  ]

  const META_REFERENCES_EXPLICATION =
    /\b(?:le candidat|la candidate|son programme|ce programme|notre programme|leur programme|ce parti)\b/i

  /**
   * Étape 4 : garde-fou anti-fuite et grammatical pour l’intitulé à la 1re personne.
   */
  function isLeakFreeText(phrase: string, domaine?: ProgramCategoryId): boolean {
    if (!phrase.startsWith('Je ') && !phrase.startsWith('J’')) return false
    if (!phrase.endsWith('.')) return false

    for (const motif of MOTIFS_FUITE) {
      if (motif.test(phrase)) return false
    }

    if (domaine === 'retraite' && /\b6[0-7]\s*ans\b/i.test(phrase)) {
      return false
    }

    return true
  }

  /**
   * Garde-fou anti-fuite et éditorial pour le court paragraphe d’explication
   * affiché sous l’intitulé (impersonnel à la 3e personne, 1 à 2 phrases).
   */
  function isLeakFreeExplanation(
    explication: string,
    domaine?: ProgramCategoryId,
  ): boolean {
    if (explication.length < 60 || explication.length > 280) return false
    if (explication.includes('\n') || explication.includes('\r')) return false
    if (!explication.endsWith('.')) return false
    if (/^(?:Je\s|J’|Nous\s)/.test(explication)) return false
    if (META_REFERENCES_EXPLICATION.test(explication)) return false

    for (const motif of MOTIFS_FUITE_COMMUNS) {
      if (motif.test(explication)) return false
    }

    if (domaine === 'retraite' && /\b6[0-7]\s*ans\b/i.test(explication)) {
      return false
    }

    return true
  }

  /**
   * Pipeline complet (4 étapes) : nettoyage, anonymisation, passage à la 1re personne
   * et validation anti-fuite. Retourne `null` si la mesure n’est pas éligible.
   */
  function reformulateProposal(
    entree: { readonly measure: string; readonly domain: ProgramCategoryId },
    indexVariante: number,
  ): string | null {
    const anonymise = anonymizeText(entree.measure, entree.domain)
    const reformule = reformulateFirstPerson(anonymise, indexVariante)
    if (reformule === null) return null
    if (!isLeakFreeText(reformule, entree.domain)) return null
    return reformule
  }

  return {
    commenceParVoyelleOuHMuet: startsWithVowelOrSilentH,
    joindreDe: joinDe,
    contracterA: contractA,
    anonymiserTexte: anonymizeText,
    reformulateFirstPerson: reformulateFirstPerson,
    isLeakFreeText: isLeakFreeText,
    isLeakFreeExplanation: isLeakFreeExplanation,
    reformulateProposal: reformulateProposal
  }
}

export type ReformulationModule = ReturnType<typeof createReformulationModule>
