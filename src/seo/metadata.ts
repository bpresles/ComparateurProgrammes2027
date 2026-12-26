import { SOCLE_2026 } from '../data/baseline'
import { CANDIDATS } from '../data/candidats'
import {
  CATEGORIES_PROGRAMMES_PAR_ID,
  LIBELLE_AXES_PAR_RUBRIQUE,
  LIBELLE_DIMENSIONS_PAR_RUBRIQUE,
  NB_AXES_TOTAL,
  NB_CATEGORIES,
} from '../data/programmesThematiques'
import { SOURCES } from '../data/sources'
import { fmtNombre, fmtPct } from '../lib/format'
import { construireBulletin } from '../model/appreciation'
import { calculerClassement, CRITERES_CLASSEMENT } from '../model/classement'
import {
  calculerClassementDomaine,
  calculerClassementGlobalDomaines,
} from '../model/classementDomaines'
import type { ComparaisonComplete } from '../model/comparateur'
import type { EtatComparateurUrl } from '../state/useComparateurState'
import {
  CONTACT_EMAIL,
  DATE_PUBLICATION_ISO,
  LICENSE_URL,
  obtenirDateModificationIso,
  obtenirSiteUrl,
  PARENT_SITE_URL,
  SITE_LABEL,
  SITE_NAME,
} from './config'
import {
  SLUG_PAR_CANDIDAT,
  SLUG_PAR_CATEGORIE,
  urlAccueil,
  urlCandidat,
  urlCategorieProgramme,
  urlClassement,
  urlClassementDomaine,
  urlClassementMacro,
  urlComparateur,
  urlMentionsLegales,
  urlMethode,
  urlMonCandidat,
  urlSources,
} from './routes'

export { construireLlmsTxt } from './aiExports'

const NB_CANDIDATS = CANDIDATS.length

export interface FilArianeItem {
  name: string
  path: string
}

export interface MetadataPage {
  title: string
  description: string
  canonicalPath: string
  canonicalUrl: string
  robots: string
  ogType: 'website' | 'article'
  ogImage: string
  ogImageAlt: string
  llmsTxtUrl?: string
  markdownAlternateUrl?: string
  breadcrumbs: readonly FilArianeItem[]
  jsonLd: Record<string, unknown>
}

const ROBOTS_INDEX =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
const ROBOTS_NOINDEX = 'noindex, follow'

function urlAbsolue(siteUrl: string, path: string): string {
  if (!path) return ''
  return path === '/' ? `${siteUrl}/` : `${siteUrl}${path}`
}

function construireDistributionDataset(siteUrl: string) {
  return [
    {
      '@type': 'DataDownload',
      name: 'Export JSON structuré — Comparateur 2027',
      encodingFormat: 'application/json',
      contentUrl: `${siteUrl}/data/comparateur-2027.json`,
    },
    {
      '@type': 'DataDownload',
      name: 'Index du registre des mesures sourcées',
      encodingFormat: 'application/json',
      contentUrl: `${siteUrl}/registre/index.json`,
    },
    {
      '@type': 'DataDownload',
      name: 'Dossier complet Markdown (llms-full.txt)',
      encodingFormat: 'text/plain',
      contentUrl: `${siteUrl}/llms-full.txt`,
    },
  ]
}

function construireBreadcrumbs(etat: EtatComparateurUrl): FilArianeItem[] {
  const accueil: FilArianeItem = { name: 'Accueil', path: urlAccueil() }

  switch (etat.vue) {
    case 'programmes': {
      if (etat.categorieProgramme === 'economie') {
        return [accueil]
      }
      const rubrique = CATEGORIES_PROGRAMMES_PAR_ID[etat.categorieProgramme]
      return [
        accueil,
        { name: rubrique.label, path: urlCategorieProgramme(etat.categorieProgramme) },
      ]
    }
    case 'comparateur':
      return [accueil, { name: 'Comparateur macro-économique', path: urlComparateur() }]
    case 'mon-candidat':
      return [accueil, { name: 'Qui veut être mon président ?', path: urlMonCandidat() }]
    case 'classement': {
      const base: FilArianeItem = { name: 'Classement', path: urlClassement() }
      if (etat.domaineClassement === 'global-domaines') {
        return [accueil, base]
      }
      if (etat.domaineClassement === 'economie' && etat.critereClassement !== 'programme') {
        const metaCrit = CRITERES_CLASSEMENT.find((c) => c.id === etat.critereClassement)!
        return [
          accueil,
          base,
          { name: 'Économie', path: urlClassementDomaine('economie') },
          { name: metaCrit.label, path: urlClassementMacro(metaCrit.id) },
        ]
      }
      const rubrique = CATEGORIES_PROGRAMMES_PAR_ID[etat.domaineClassement]
      return [
        accueil,
        base,
        { name: rubrique.label, path: urlClassementDomaine(etat.domaineClassement) },
      ]
    }
    case 'appreciation': {
      const cand = CANDIDATS.find((c) => c.id === etat.candidatAppreciation)!
      return [
        accueil,
        { name: 'Classement', path: urlClassement() },
        { name: cand.nom, path: urlCandidat(cand.id) },
      ]
    }
    case 'methode':
      return [accueil, { name: 'Méthode et sources', path: urlMethode() }]
    case 'sources':
      return [
        accueil,
        { name: 'Méthode et sources', path: urlMethode() },
        { name: 'Registre des sources', path: urlSources() },
      ]
    case 'mentions-legales':
      return [accueil, { name: 'Mentions légales', path: urlMentionsLegales() }]
    case 'introuvable':
      return [accueil]
  }
}

export function construireMetadataPage(
  etat: EtatComparateurUrl,
  comparaison: ComparaisonComplete,
  siteUrl = obtenirSiteUrl(),
): MetadataPage {
  const base = siteUrl.replace(/\/+$/, '')
  const ogImage = `${base}/og-image.png`
  const llmsTxtUrl = `${base}/llms.txt`
  const dateModif = obtenirDateModificationIso()
  const breadcrumbs = construireBreadcrumbs(etat)
  const distributions = construireDistributionDataset(base)

  const orgNode = {
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: SITE_NAME,
    url: `${PARENT_SITE_URL}/`,
    sameAs: [`${PARENT_SITE_URL}/`, `${base}/`],
    email: `mailto:${CONTACT_EMAIL}`,
    logo: {
      '@type': 'ImageObject',
      url: `${base}/apple-touch-icon.png`,
      width: 180,
      height: 180,
    },
  }

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: SITE_LABEL,
    alternateName: SITE_NAME,
    url: `${base}/`,
    description: `Comparateur indépendant et sourcé des ${NB_CANDIDATS} programmes de l’élection présidentielle 2027 (${NB_CATEGORIES} thèmes, ${NB_AXES_TOTAL} axes, simulation 2026–2035).`,
    datePublished: DATE_PUBLICATION_ISO,
    dateModified: dateModif,
    license: LICENSE_URL,
    inLanguage: 'fr-FR',
    publisher: { '@id': `${base}/#organization` },
  }

  const graph: Record<string, unknown>[] = [orgNode, websiteNode]

  if (breadcrumbs.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: b.name,
        item: urlAbsolue(base, b.path),
      })),
    })
  }

  let title: string
  let description: string
  let canonicalPath: string
  let robots = ROBOTS_INDEX
  let ogType: 'website' | 'article' = 'website'
  let ogImageAlt = `${SITE_LABEL} — ${SITE_NAME}`
  let markdownAlternateUrl: string | undefined

  if (etat.vue === 'programmes') {
    const rubrique = CATEGORIES_PROGRAMMES_PAR_ID[etat.categorieProgramme]
    canonicalPath = urlCategorieProgramme(etat.categorieProgramme)
    markdownAlternateUrl = `${base}/llms/programmes/${SLUG_PAR_CATEGORIE[etat.categorieProgramme]}.md`

    if (etat.categorieProgramme === 'economie') {
      title = `Comparateur de programmes 2027 — ${NB_CANDIDATS} candidats | ${SITE_NAME}`
      description =
        `Comparez ${NB_CANDIDATS} programmes de la présidentielle 2027 sur ${NB_CATEGORIES} thèmes et ${NB_AXES_TOTAL} axes sourcés : économie, emploi, écologie, retraite, finances et impact 2026–2035.`
    } else {
      const titreLong = `${rubrique.label} — Programmes 2027 (${NB_CANDIDATS} candidats) | ${SITE_NAME}`
      title = titreLong.length <= 75 ? titreLong : titreLong.replace(rubrique.label, rubrique.labelCourt)
      description = `Comparatif sourcé des ${NB_CANDIDATS} programmes de la présidentielle 2027 sur le thème ${rubrique.label} (${rubrique.axes.length} axes) : ${rubrique.description}`
    }

    const canonicalUrl = urlAbsolue(base, canonicalPath)
    graph.push(
      {
        '@type': 'CollectionPage',
        name: title,
        description,
        url: canonicalUrl,
        datePublished: DATE_PUBLICATION_ISO,
        dateModified: dateModif,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${base}/#website` },
      },
      {
        '@type': 'Dataset',
        name: `Programmes présidentielle 2027 — ${rubrique.label} (${rubrique.axes.length} axes × ${NB_CANDIDATS} candidats)`,
        description: `Comparatif sourcé et notation sur 100 des ${NB_CANDIDATS} candidats sur les ${rubrique.axes.length} axes de la rubrique ${rubrique.label}.`,
        url: canonicalUrl,
        datePublished: DATE_PUBLICATION_ISO,
        dateModified: dateModif,
        inLanguage: 'fr-FR',
        isAccessibleForFree: true,
        license: LICENSE_URL,
        temporalCoverage: '2026/2035',
        spatialCoverage: 'France',
        keywords: [
          'présidentielle 2027',
          'programmes politiques',
          rubrique.label,
          'comparateur économique',
          'France',
        ],
        measurementTechnique:
          'Notation symétrique à deux volets : Impact sur le fond (/100 sur 2 à 4 dimensions empiriques) et Qualité formelle (/100 : précision, chiffrage, faisabilité juridique), adossée à une grille à 4 paliers juridiques.',
        distribution: distributions,
        creator: { '@id': `${base}/#organization` },
        variableMeasured: rubrique.axes.map((a) => a.libelle),
      },
    )
  } else if (etat.vue === 'comparateur') {
    canonicalPath = urlComparateur()
    markdownAlternateUrl = `${base}/llms/comparateur.md`
    const canonicalUrl = urlAbsolue(base, canonicalPath)
    title = `Simulateur macro-économique 2027 (2026–2035) | ${SITE_NAME}`
    description =
      `Simulez l’impact sur 10 ans (2026–2035) des ${NB_CANDIDATS} programmes de la présidentielle 2027 : croissance, chômage, finances publiques, inégalités de niveau de vie, pauvreté relative et pouvoir d’achat médian.`
    graph.push(
      {
        '@type': 'WebApplication',
        name: 'Comparateur macro-économique — Présidentielle 2027',
        description,
        url: canonicalUrl,
        datePublished: DATE_PUBLICATION_ISO,
        dateModified: dateModif,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript',
        inLanguage: 'fr-FR',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'EUR',
        },
        publisher: { '@id': `${base}/#organization` },
      },
      {
        '@type': 'Dataset',
        name: 'Trajectoires macroéconomiques et distributionnelles comparées France 2026–2035',
        description:
          `Neuf indicateurs macroéconomiques, budgétaires et distributionnels annuels (2026–2035) pour les ${NB_CANDIDATS} candidats et la trajectoire tendancielle sans réforme. Les trois indicateurs distributionnels sont des estimations conditionnelles d’un module simplifié, pas des prévisions officielles.`,
        url: canonicalUrl,
        datePublished: DATE_PUBLICATION_ISO,
        dateModified: dateModif,
        inLanguage: 'fr-FR',
        isAccessibleForFree: true,
        license: LICENSE_URL,
        temporalCoverage: '2026/2035',
        spatialCoverage: 'France',
        keywords: [
          'macroéconomie France 2026-2035',
          'présidentielle 2027',
          'dette publique',
          'déficit public',
          'pouvoir d’achat médian',
          'Gini',
        ],
        measurementTechnique:
          'Moteur macroéconomique keynésien-offre calibré sur les comptes nationaux Insee T3 2026, prévisions Commission européenne automne 2026 et module distributionnel ERFS sur 3 scénarios d’exécution (médian, rupture, 100 %).',
        distribution: distributions,
        creator: { '@id': `${base}/#organization` },
        variableMeasured: [
          'Croissance du PIB réel (%/an)',
          'Taux de chômage BIT (%)',
          'Recettes publiques (% PIB)',
          'Dépenses publiques (% PIB)',
          'Déficit public (% PIB)',
          'Dette publique (% PIB)',
          'Indice de Gini du niveau de vie (0–1)',
          'Pauvreté monétaire relative sous 60 % du médian (%)',
          'Pouvoir d’achat du niveau de vie médian réel par UC (base 100 en 2026)',
        ],
      },
    )
  } else if (etat.vue === 'mon-candidat') {
    canonicalPath = urlMonCandidat()
    markdownAlternateUrl = `${base}/llms/qui-veut-etre-mon-president.md`
    const canonicalUrl = urlAbsolue(base, canonicalPath)
    title = `Qui veut être mon président ? — Simulation 2027 | ${SITE_NAME}`
    description =
      `Croisez l’impact estimé sur votre foyer, vos priorités (18 domaines) et vos choix de société face aux ${NB_CANDIDATS} programmes 2027. Calcul 100 % local.`
    graph.push({
      '@type': 'WebApplication',
      name: 'Qui veut être mon président ? — Simulateur présidentielle 2027',
      description,
      url: canonicalUrl,
      datePublished: DATE_PUBLICATION_ISO,
      dateModified: dateModif,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript',
      inLanguage: 'fr-FR',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      publisher: { '@id': `${base}/#organization` },
    })
  } else if (etat.vue === 'classement') {
    markdownAlternateUrl = `${base}/llms/classement.md`
    if (etat.domaineClassement === 'global-domaines') {
      canonicalPath = urlClassement()
      const canonicalUrl = urlAbsolue(base, canonicalPath)
      const res = calculerClassementGlobalDomaines(comparaison, 'fond')
      title = `Classement général des programmes 2027 | ${SITE_NAME}`
      description =
        `Classement objectif des ${NB_CANDIDATS} programmes de la présidentielle 2027 sur la moyenne des ${NB_CATEGORIES} domaines : impact sur le fond, qualité formelle et mentions.`
      graph.push(
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          datePublished: DATE_PUBLICATION_ISO,
          dateModified: dateModif,
          inLanguage: 'fr-FR',
          isPartOf: { '@id': `${base}/#website` },
        },
        {
          '@type': 'ItemList',
          name: `Classement général des programmes 2027 (moyenne des ${NB_CATEGORIES} domaines)`,
          itemListOrder: 'https://schema.org/ItemListOrderDescending',
          numberOfItems: res.lignes.length,
          itemListElement: res.lignes.map((l) => ({
            '@type': 'ListItem',
            position: l.rang,
            name: `${l.nom} (${l.parti}) — ${fmtNombre(l.scoreExact / 5, 1)}/20`,
            url: urlAbsolue(base, urlCandidat(l.id)),
          })),
        },
      )
    } else if (etat.domaineClassement === 'economie' && etat.critereClassement !== 'programme') {
      canonicalPath = urlClassementMacro(etat.critereClassement)
      const canonicalUrl = urlAbsolue(base, canonicalPath)
      const res = calculerClassement(comparaison, etat.critereClassement, '2027-2035')
      const metaCrit = res.metaCritere
      title = `Classement 2027 — ${metaCrit.label} (2027–2035) | ${SITE_NAME}`
      description = `Classement macro-économique des ${NB_CANDIDATS} programmes de la présidentielle 2027 sur le critère ${metaCrit.label} (2027–2035) : ${metaCrit.description}`
      const candidatsClasses = res.lignes.filter((l) => !l.estReference && l.rang !== null)
      graph.push(
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          datePublished: DATE_PUBLICATION_ISO,
          dateModified: dateModif,
          inLanguage: 'fr-FR',
          isPartOf: { '@id': `${base}/#website` },
        },
        {
          '@type': 'ItemList',
          name: `Classement 2027 par ${metaCrit.label} (2027–2035)`,
          itemListOrder: metaCrit.plusHautEstMieux
            ? 'https://schema.org/ItemListOrderDescending'
            : 'https://schema.org/ItemListOrderAscending',
          numberOfItems: candidatsClasses.length,
          itemListElement: candidatsClasses.map((l) => ({
            '@type': 'ListItem',
            position: l.rang,
            name: `${l.nom} (${l.parti})`,
            url: urlAbsolue(base, urlCandidat(l.id as (typeof CANDIDATS)[number]['id'])),
          })),
        },
      )
    } else {
      canonicalPath = urlClassementDomaine(etat.domaineClassement)
      const canonicalUrl = urlAbsolue(base, canonicalPath)
      const res = calculerClassementDomaine(comparaison, etat.domaineClassement, 'fond')
      const titreLong = `Classement ${res.rubrique.label} — Programmes 2027 | ${SITE_NAME}`
      title = titreLong.length <= 75 ? titreLong : titreLong.replace(res.rubrique.label, res.rubrique.labelCourt)
      description = `Classement comparatif des ${NB_CANDIDATS} candidats de la présidentielle 2027 en ${res.rubrique.label} : notes d’impact sur le fond, qualité formelle et mentions.`
      graph.push(
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          datePublished: DATE_PUBLICATION_ISO,
          dateModified: dateModif,
          inLanguage: 'fr-FR',
          isPartOf: { '@id': `${base}/#website` },
        },
        {
          '@type': 'ItemList',
          name: `Classement des programmes 2027 — ${res.rubrique.label}`,
          itemListOrder: 'https://schema.org/ItemListOrderDescending',
          numberOfItems: res.lignes.length,
          itemListElement: res.lignes.map((l) => ({
            '@type': 'ListItem',
            position: l.rang,
            name: `${l.nom} (${l.parti}) — ${fmtNombre(l.scoreExact / 5, 1)}/20`,
            url: urlAbsolue(base, urlCandidat(l.id)),
          })),
        },
      )
    }
  } else if (etat.vue === 'appreciation') {
    const cand = CANDIDATS.find((c) => c.id === etat.candidatAppreciation)!
    const bulletin = construireBulletin(comparaison, cand.id, 'fond')
    canonicalPath = urlCandidat(cand.id)
    markdownAlternateUrl = `${base}/llms/candidats/${SLUG_PAR_CANDIDAT[cand.id]}.md`
    const canonicalUrl = urlAbsolue(base, canonicalPath)
    ogType = 'article'
    ogImageAlt = `${cand.nom} (${cand.parti}) — Bulletin et analyse économique 2027 | ${SITE_NAME}`
    title = `${cand.nom} — Programme 2027 (${fmtNombre(bulletin.noteSur20, 1)}/20) | ${SITE_NAME}`
    description = `Bulletin et chiffrage du programme de ${cand.nom} (${cand.parti}) pour 2027 : ${fmtNombre(bulletin.noteSur20, 1)}/20 (${bulletin.mention.court}), points forts/faibles sur ${NB_CATEGORIES} thèmes et sources.`

    graph.push({
      '@type': 'Article',
      headline: `${cand.nom} — Évaluation et chiffrage du programme 2027`,
      description,
      datePublished: DATE_PUBLICATION_ISO,
      dateModified: dateModif,
      inLanguage: 'fr-FR',
      author: { '@id': `${base}/#organization` },
      publisher: { '@id': `${base}/#organization` },
      image: {
        '@type': 'ImageObject',
        url: ogImage,
        width: 1200,
        height: 630,
      },
      mainEntityOfPage: canonicalUrl,
      about: {
        '@type': 'Person',
        name: cand.nom,
        affiliation: {
          '@type': 'PoliticalParty',
          name: cand.parti,
        },
      },
      citation: cand.refsPrincipales.map((refId) => SOURCES[refId].url),
    })
  } else if (etat.vue === 'methode') {
    canonicalPath = urlMethode()
    markdownAlternateUrl = `${base}/llms/methode.md`
    const canonicalUrl = urlAbsolue(base, canonicalPath)
    ogType = 'article'
    title = `Méthode, modèle macro et sources 2027 | ${SITE_NAME}`
    description =
      'Méthodologie complète du comparateur 2027 : socle Insee fin 2026, scénarios, notation fond/forme, module distributionnel (Gini, pauvreté relative et pouvoir d’achat médian), précédents historiques et sources.'
    graph.push(
      {
        '@type': 'TechArticle',
        headline: 'Méthode, validation historique et sources du comparateur 2027',
        description,
        datePublished: DATE_PUBLICATION_ISO,
        dateModified: dateModif,
        inLanguage: 'fr-FR',
        author: { '@id': `${base}/#organization` },
        publisher: { '@id': `${base}/#organization` },
        mainEntityOfPage: canonicalUrl,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Quel est le point de départ économique commun utilisé par le comparateur ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Toutes les courbes partent des comptes nationaux détaillés de l’Insee du 27 novembre 2026 (T3 révisé à −0,2 %, acquis 2026 à ${fmtPct(SOCLE_2026.croissanceReellePct, 1, true)}, chômage BIT à ${fmtPct(SOCLE_2026.chomageBitPct)}, épargne 17,9 %) et des prévisions d’automne de la Commission européenne du 17 novembre 2026 (recettes ${fmtPct(SOCLE_2026.recettesPctPib)} du PIB, dépenses ${fmtPct(SOCLE_2026.depensesPctPib)}, déficit ${fmtPct(SOCLE_2026.deficitPctPib)} et dette ${fmtPct(SOCLE_2026.dettePctPib)}).`,
            },
          },
          {
            '@type': 'Question',
            name: 'Quelle est la différence entre les trois scénarios (Médian, Rupture et Programme à 100 %) ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Le Scénario médian (par défaut) applique les règles réalistes à traités européens constants et en comptabilité consolidée SEC 2010 : le Palier A est pondéré empiriquement, le Palier B est à 15–20 %, le Palier C à 35 % et le Palier D à 0 %. Le scénario Rupture / Révision des traités débloque les Paliers B, C et D tout en conservant le réalisme économique sur le Palier A. Le scénario Programme à 100 % exécute intégralement toutes les mesures annoncées en comptabilité consolidée.',
            },
          },
          {
            '@type': 'Question',
            name: 'Quelle est la différence entre Impact sur le fond (/100) et Qualité formelle (/100) ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `L’Impact sur le fond évalue ce que produisent réellement les mesures sur ${LIBELLE_DIMENSIONS_PAR_RUBRIQUE} dimensions empiriques par secteur (alimentées par les trajectoires simulées 2026–2035 pour Économie, Emploi, Retraite et Finances publiques). La Qualité formelle mesure séparément la précision des ${LIBELLE_AXES_PAR_RUBRIQUE} axes (40 pts), le chiffrage (30 pts) et la faisabilité juridique et matérielle (30 pts). Un volet non encore publié reste neutre sur le fond (50 %) et n’est sanctionné qu’en Qualité formelle.`,
            },
          },
          {
            '@type': 'Question',
            name: 'Comment le moteur est-il calibré et validé ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Le moteur macroéconomique est testé automatiquement sur 11 épisodes historiques et propriétés empiriques documentées, et les annotations d’impact sectoriel s’appuient sur des précédents historiques sectoriels et études causales référencés.',
            },
          },
        ],
      },
    )
  } else if (etat.vue === 'sources') {
    const nbSources = Object.keys(SOURCES).length
    canonicalPath = urlSources()
    markdownAlternateUrl = `${base}/llms/sources.md`
    const canonicalUrl = urlAbsolue(base, canonicalPath)
    title = `Registre des sources (${nbSources}) — 2027 | ${SITE_NAME}`
    description = `Consultez les ${nbSources} sources vérifiées du comparateur 2027 : programmes officiels des ${NB_CANDIDATS} candidats, rapports institutionnels et études académiques.`
    graph.push(
      {
        '@type': 'CollectionPage',
        name: title,
        description,
        url: canonicalUrl,
        datePublished: DATE_PUBLICATION_ISO,
        dateModified: dateModif,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${base}/#website` },
      },
      {
        '@type': 'Dataset',
        name: `Registre complet des sources du comparateur 2027 (${nbSources} références)`,
        description,
        url: canonicalUrl,
        inLanguage: 'fr-FR',
        isAccessibleForFree: true,
        license: LICENSE_URL,
        datePublished: DATE_PUBLICATION_ISO,
        dateModified: dateModif,
        temporalCoverage: '2026/2035',
        spatialCoverage: 'France',
        creator: { '@id': `${base}/#organization` },
        distribution: construireDistributionDataset(base),
      },
    )
  } else if (etat.vue === 'mentions-legales') {
    canonicalPath = urlMentionsLegales()
    const canonicalUrl = urlAbsolue(base, canonicalPath)
    title = `Mentions légales | ${SITE_NAME}`
    description =
      'Mentions légales du comparateur indépendant des programmes de la présidentielle 2027 (LCEN), hébergement, absence de cookies et données personnelles.'
    graph.push({
      '@type': 'WebPage',
      name: title,
      description,
      url: canonicalUrl,
      datePublished: DATE_PUBLICATION_ISO,
      dateModified: dateModif,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${base}/#website` },
    })
  } else {
    canonicalPath = ''
    robots = ROBOTS_NOINDEX
    title = `Page introuvable (404) | ${SITE_NAME}`
    description =
      'La page demandée est introuvable. Accédez au comparateur des programmes de la présidentielle 2027, au classement et aux fiches candidats.'
  }

  return {
    title,
    description: tronquerDescription(description),
    canonicalPath,
    canonicalUrl: urlAbsolue(base, canonicalPath),
    robots,
    ogType,
    ogImage,
    ogImageAlt,
    llmsTxtUrl,
    markdownAlternateUrl,
    breadcrumbs,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': graph,
    },
  }
}

function tronquerDescription(texte: string, max = 165): string {
  if (texte.length <= max) return texte
  const coupe = texte.slice(0, max - 1)
  const dernierEspace = coupe.lastIndexOf(' ')
  return `${(dernierEspace > 80 ? coupe.slice(0, dernierEspace) : coupe).replace(/[.,;:]+$/, '')}…`
}

function echapperAttrHtml(texte: string): string {
  return texte
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function echapperTexteHtml(texte: string): string {
  return texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Sérialise le bloc <head> SEO complet pour injection dans dist/index.html et les pages pré-rendues. */
export function serialiserHeadHtml(meta: MetadataPage): string {
  const siteUrl = obtenirSiteUrl()
  const ogUrl = meta.canonicalUrl || `${siteUrl}/`
  const llmsUrl = meta.llmsTxtUrl || `${siteUrl}/llms.txt`
  const jsonLdStr = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')

  const lignes: string[] = [
    `<title>${echapperTexteHtml(meta.title)}</title>`,
    `<meta name="description" content="${echapperAttrHtml(meta.description)}" />`,
    `<meta name="robots" content="${echapperAttrHtml(meta.robots)}" />`,
    `<meta name="author" content="${echapperAttrHtml(SITE_NAME)}" />`,
  ]

  if (meta.canonicalUrl) {
    lignes.push(
      `<link rel="canonical" href="${echapperAttrHtml(meta.canonicalUrl)}" />`,
      `<link rel="alternate" hreflang="fr" href="${echapperAttrHtml(meta.canonicalUrl)}" />`,
      `<link rel="alternate" hreflang="x-default" href="${echapperAttrHtml(meta.canonicalUrl)}" />`,
    )
  }

  lignes.push(
    `<link rel="alternate" type="text/plain" href="${echapperAttrHtml(llmsUrl)}" title="Index IA (llms.txt)" />`,
  )
  if (meta.markdownAlternateUrl) {
    lignes.push(
      `<link rel="alternate" type="text/markdown" href="${echapperAttrHtml(meta.markdownAlternateUrl)}" title="Version Markdown" />`,
    )
  }

  lignes.push(
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:site_name" content="${echapperAttrHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="fr_FR" />`,
    `<meta property="og:url" content="${echapperAttrHtml(ogUrl)}" />`,
    `<meta property="og:title" content="${echapperAttrHtml(meta.title)}" />`,
    `<meta property="og:description" content="${echapperAttrHtml(meta.description)}" />`,
    `<meta property="og:image" content="${echapperAttrHtml(meta.ogImage)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:alt" content="${echapperAttrHtml(meta.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${echapperAttrHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${echapperAttrHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${echapperAttrHtml(meta.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${echapperAttrHtml(meta.ogImageAlt)}" />`,
    `<script id="seo-jsonld" type="application/ld+json">${jsonLdStr}</script>`,
  )

  return lignes.join('\n    ')
}
