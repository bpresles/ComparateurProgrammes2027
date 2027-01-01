/** Construction et sérialisation pures des métadonnées SEO, Open Graph, Twitter et JSON-LD. */
import type { FullComparison } from '../macroeconomics/comparator'
import type { ComparatorUrlState } from '../navigation/navigationState'
import {
  SLUG_BY_CANDIDATE,
  SLUG_BY_CATEGORY,
  homeUrl,
  candidateUrl,
  programCategoryUrl,
  rankingUrl,
  domainRankingUrl,
  macroRankingUrl,
  comparatorUrl,
  legalNoticeUrl,
  methodologyUrl,
  myCandidateUrl,
  sourcesUrl,
} from '../navigation/routes'
import { createReportCardModule, type CandidateReportCard } from '../programs/reportCard'
import {
  createRankingModule,
  RANKING_CRITERIA,
  type RankingCriterion,
  type RankingHorizon,
  type RankingResult,
} from '../programs/ranking'
import {
  createDomainRankingModule,
  type DomainRankingResult,
  type GlobalDomainRankingResult,
} from '../programs/domainRanking'
import type {
  ProgramCategoryId,
  CategoryDefinition,
  EvaluationMode,
} from '../programs/types'
import type { MacroContext, ProgramsContext } from '../shared/dataContracts'
import { formatNumber, formatPct } from '../shared/formatting'
import type {
  CandidateId,
  CandidateProgram,
  SeriesMetadata,
  SourceId,
  SourceSummary,
} from '../shared/types'
import {
  CONTACT_EMAIL,
  convertFrDateToIso,
  PUBLICATION_DATE_ISO,
  LICENSE_URL,
  PARENT_SITE_URL,
  SITE_LABEL,
  SITE_NAME,
} from './siteConstants'

export interface BreadcrumbItem {
  name: string
  path: string
}

export interface PageMetadata {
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
  breadcrumbs: readonly BreadcrumbItem[]
  jsonLd: Record<string, unknown>
}

export interface SeoProgramsContext {
  readonly candidates: readonly CandidateProgram[]
  readonly allSeries: readonly SeriesMetadata[]
  readonly categories: readonly CategoryDefinition[]
  readonly categoriesById: Readonly<Record<ProgramCategoryId, CategoryDefinition>>
}

export interface SeoHeavyContext {
  readonly programsContext: ProgramsContext
}

export interface SeoMetadataContext {
  readonly macroContext: MacroContext
  readonly programsContext: SeoProgramsContext
  readonly sources?: Readonly<Partial<Record<SourceId, SourceSummary>>>
  readonly sourceLookup?: (id: SourceId) => SourceSummary
  readonly sourceCount?: number
  readonly verificationDate: string
  readonly axesPerCategoryLabel: string
  readonly dimensionsPerCategoryLabel: string
  readonly totalAxesCount: number
  readonly categoriesCount: number
  /** Contexte complet résolu à la demande pour les seules routes classement/bulletin. */
  readonly resolveHeavyContext?: () => SeoHeavyContext | null
}

export function createSeoMetadataModule(ctx: SeoMetadataContext) {
  const BASELINE_2026 = ctx.macroContext.baseline2026
  const CANDIDATES = ctx.programsContext.candidates
  const NB_CANDIDATS = CANDIDATES.length
  const PROGRAM_CATEGORIES_BY_ID = ctx.programsContext.categoriesById
  const AXES_PER_CATEGORY_LABEL = ctx.axesPerCategoryLabel
  const DIMENSIONS_PER_CATEGORY_LABEL = ctx.dimensionsPerCategoryLabel
  const TOTAL_AXES_COUNT = ctx.totalAxesCount
  const CATEGORIES_COUNT = ctx.categoriesCount
  const SOURCE_COUNT = ctx.sourceCount ?? (ctx.sources ? Object.keys(ctx.sources).length : 0)
  const obtenirDateModificationIso = () => convertFrDateToIso(ctx.verificationDate)

  function getSource(id: SourceId): SourceSummary {
    if (ctx.sourceLookup) return ctx.sourceLookup(id)
    const source = ctx.sources?.[id]
    if (!source) throw new Error(`Source inconnue : ${id}`)
    return source
  }

  type HeavyModules = {
    readonly programsContext: ProgramsContext
    readonly buildReportCard: (
      comparaison: FullComparison,
      candidatId: CandidateId,
      mode?: EvaluationMode,
    ) => CandidateReportCard
    readonly computeRanking: (
      comparaison: FullComparison,
      critere: RankingCriterion,
      horizon?: RankingHorizon,
    ) => RankingResult
    readonly computeDomainRanking: (
      comparaison: FullComparison,
      domaine: ProgramCategoryId,
      mode?: EvaluationMode,
    ) => DomainRankingResult
    readonly computeGlobalDomainRanking: (
      comparaison: FullComparison,
      mode?: EvaluationMode,
    ) => GlobalDomainRankingResult
  }

  let heavyModules: HeavyModules | null = null

  function getHeavyModules(): HeavyModules | null {
    const programsContext = ctx.resolveHeavyContext
      ? ctx.resolveHeavyContext()?.programsContext ?? null
      : 'thematicPrograms' in ctx.programsContext
        ? (ctx.programsContext as ProgramsContext)
        : null
    if (!programsContext) return null
    if (heavyModules?.programsContext === programsContext) return heavyModules
    const { buildReportCard } = createReportCardModule(programsContext)
    const { computeRanking } = createRankingModule(programsContext.allSeries)
    const { computeDomainRanking, computeGlobalDomainRanking } =
      createDomainRankingModule(programsContext)
    heavyModules = {
      programsContext,
      buildReportCard,
      computeRanking,
      computeDomainRanking,
      computeGlobalDomainRanking,
    }
    return heavyModules
  }





  const ROBOTS_INDEX =
    'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  const ROBOTS_NOINDEX = 'noindex, follow'

  function absoluteUrl(siteUrl: string, path: string): string {
    if (!path) return ''
    return path === '/' ? `${siteUrl}/` : `${siteUrl}${path}`
  }

  function buildDistributionDataset(siteUrl: string) {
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

  function buildBreadcrumbs(etat: ComparatorUrlState): BreadcrumbItem[] {
    const accueil: BreadcrumbItem = { name: 'Accueil', path: homeUrl() }

    switch (etat.view) {
      case 'programmes': {
        if (etat.programCategory === 'economie') {
          return [accueil]
        }
        const rubrique = PROGRAM_CATEGORIES_BY_ID[etat.programCategory]
        return [
          accueil,
          { name: rubrique.label, path: programCategoryUrl(etat.programCategory) },
        ]
      }
      case 'comparateur':
        return [accueil, { name: 'Comparateur macro-économique', path: comparatorUrl() }]
      case 'mon-candidat':
        return [accueil, { name: 'Qui veut être mon président ?', path: myCandidateUrl() }]
      case 'classement': {
        const base: BreadcrumbItem = { name: 'Classement', path: rankingUrl() }
        if (etat.rankingDomain === 'global-domaines') {
          return [accueil, base]
        }
        if (etat.rankingDomain === 'economie' && etat.rankingCriterion !== 'programme') {
          const metaCrit = RANKING_CRITERIA.find((c) => c.id === etat.rankingCriterion)!
          return [
            accueil,
            base,
            { name: 'Économie', path: domainRankingUrl('economie') },
            { name: metaCrit.label, path: macroRankingUrl(metaCrit.id) },
          ]
        }
        const rubrique = PROGRAM_CATEGORIES_BY_ID[etat.rankingDomain]
        return [
          accueil,
          base,
          { name: rubrique.label, path: domainRankingUrl(etat.rankingDomain) },
        ]
      }
      case 'appreciation': {
        const cand = CANDIDATES.find((c) => c.id === etat.reportCardCandidate)!
        return [
          accueil,
          { name: 'Classement', path: rankingUrl() },
          { name: cand.name, path: candidateUrl(cand.id) },
        ]
      }
      case 'methode':
        return [accueil, { name: 'Méthode et sources', path: methodologyUrl() }]
      case 'sources':
        return [
          accueil,
          { name: 'Méthode et sources', path: methodologyUrl() },
          { name: 'Registre des sources', path: sourcesUrl() },
        ]
      case 'mentions-legales':
        return [accueil, { name: 'Mentions légales', path: legalNoticeUrl() }]
      case 'introuvable':
        return [accueil]
    }
  }

  function buildPageMetadata(
    etat: ComparatorUrlState,
    comparaison: FullComparison,
    siteUrl: string,
  ): PageMetadata {
    const base = siteUrl.replace(/\/+$/, '')
    const ogImage = `${base}/og-image.png`
    const llmsTxtUrl = `${base}/llms.txt`
    const dateModif = obtenirDateModificationIso()
    const breadcrumbs = buildBreadcrumbs(etat)
    const distributions = buildDistributionDataset(base)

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
      description: `Comparateur indépendant et sourcé des ${NB_CANDIDATS} programmes de l’élection présidentielle 2027 (${CATEGORIES_COUNT} thèmes, ${TOTAL_AXES_COUNT} axes, simulation 2026–2035).`,
      datePublished: PUBLICATION_DATE_ISO,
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
          item: absoluteUrl(base, b.path),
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

    if (etat.view === 'programmes') {
      const rubrique = PROGRAM_CATEGORIES_BY_ID[etat.programCategory]
      canonicalPath = programCategoryUrl(etat.programCategory)
      markdownAlternateUrl = `${base}/llms/programmes/${SLUG_BY_CATEGORY[etat.programCategory]}.md`

      if (etat.programCategory === 'economie') {
        title = `Comparateur de programmes 2027 — ${NB_CANDIDATS} candidats | ${SITE_NAME}`
        description =
          `Comparez ${NB_CANDIDATS} programmes de la présidentielle 2027 sur ${CATEGORIES_COUNT} thèmes et ${TOTAL_AXES_COUNT} axes sourcés : économie, emploi, écologie, retraite, finances et impact 2026–2035.`
      } else {
        const titreLong = `${rubrique.label} — Programmes 2027 (${NB_CANDIDATS} candidats) | ${SITE_NAME}`
        title = titreLong.length <= 75 ? titreLong : titreLong.replace(rubrique.label, rubrique.shortLabel)
        description = `Comparatif sourcé des ${NB_CANDIDATS} programmes de la présidentielle 2027 sur le thème ${rubrique.label} (${rubrique.axes.length} axes) : ${rubrique.description}`
      }

      const canonicalUrl = absoluteUrl(base, canonicalPath)
      graph.push(
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          datePublished: PUBLICATION_DATE_ISO,
          dateModified: dateModif,
          inLanguage: 'fr-FR',
          isPartOf: { '@id': `${base}/#website` },
        },
        {
          '@type': 'Dataset',
          name: `Programmes présidentielle 2027 — ${rubrique.label} (${rubrique.axes.length} axes × ${NB_CANDIDATS} candidats)`,
          description: `Comparatif sourcé et notation sur 100 des ${NB_CANDIDATS} candidats sur les ${rubrique.axes.length} axes de la rubrique ${rubrique.label}.`,
          url: canonicalUrl,
          datePublished: PUBLICATION_DATE_ISO,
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
            'Notation symétrique à deux volets : Impact sur le fond (/100 sur 2 à 4 dimensions empiriques) et Qualité formelle et crédibilité (/100 : complétude, rigueur du chiffrage, faisabilité juridique), adossée à une grille à 4 paliers juridiques.',
          distribution: distributions,
          creator: { '@id': `${base}/#organization` },
          variableMeasured: rubrique.axes.map((a) => a.label),
        },
      )
    } else if (etat.view === 'comparateur') {
      canonicalPath = comparatorUrl()
      markdownAlternateUrl = `${base}/llms/comparateur.md`
      const canonicalUrl = absoluteUrl(base, canonicalPath)
      title = `Simulateur macro-économique 2027 (2026–2035) | ${SITE_NAME}`
      description =
        `Simulez l’impact sur 10 ans (2026–2035) des ${NB_CANDIDATS} programmes de la présidentielle 2027 : croissance, chômage, finances publiques, inégalités de niveau de vie, pauvreté relative et pouvoir d’achat médian.`
      graph.push(
        {
          '@type': 'WebApplication',
          name: 'Comparateur macro-économique — Présidentielle 2027',
          description,
          url: canonicalUrl,
          datePublished: PUBLICATION_DATE_ISO,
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
          datePublished: PUBLICATION_DATE_ISO,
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
    } else if (etat.view === 'mon-candidat') {
      canonicalPath = myCandidateUrl()
      markdownAlternateUrl = `${base}/llms/qui-veut-etre-mon-president.md`
      const canonicalUrl = absoluteUrl(base, canonicalPath)
      title = `Qui veut être mon président ? — Simulation 2027 | ${SITE_NAME}`
      description =
        `Croisez l’impact estimé sur votre foyer, vos priorités (18 domaines) et vos choix de société face aux ${NB_CANDIDATS} programmes 2027. Calcul 100 % local.`
      graph.push({
        '@type': 'WebApplication',
        name: 'Qui veut être mon président ? — Simulateur présidentielle 2027',
        description,
        url: canonicalUrl,
        datePublished: PUBLICATION_DATE_ISO,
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
    } else if (etat.view === 'classement') {
      markdownAlternateUrl = `${base}/llms/classement.md`
      const heavy = getHeavyModules()
      if (etat.rankingDomain === 'global-domaines') {
        canonicalPath = rankingUrl()
        const canonicalUrl = absoluteUrl(base, canonicalPath)
        title = `Classement général des programmes 2027 | ${SITE_NAME}`
        description =
          `Classement objectif des ${NB_CANDIDATS} programmes de la présidentielle 2027 sur la moyenne des ${CATEGORIES_COUNT} domaines : impact sur le fond, qualité formelle et crédibilité, et mentions.`
        graph.push({
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          datePublished: PUBLICATION_DATE_ISO,
          dateModified: dateModif,
          inLanguage: 'fr-FR',
          isPartOf: { '@id': `${base}/#website` },
        })
        if (heavy) {
          const res = heavy.computeGlobalDomainRanking(comparaison, 'fond')
          graph.push({
            '@type': 'ItemList',
            name: `Classement général des programmes 2027 (moyenne des ${CATEGORIES_COUNT} domaines)`,
            itemListOrder: 'https://schema.org/ItemListOrderDescending',
            numberOfItems: res.rows.length,
            itemListElement: res.rows.map((l) => ({
              '@type': 'ListItem',
              position: l.rank,
              name: `${l.name} (${l.party}) — ${formatNumber(l.exactScore / 5, 1)}/20`,
              url: absoluteUrl(base, candidateUrl(l.id)),
            })),
          })
        }
      } else if (etat.rankingDomain === 'economie' && etat.rankingCriterion !== 'programme') {
        canonicalPath = macroRankingUrl(etat.rankingCriterion)
        const canonicalUrl = absoluteUrl(base, canonicalPath)
        const res = heavy?.computeRanking(comparaison, etat.rankingCriterion, '2027-2035') ?? null
        const metaCrit =
          res?.criterionMeta ??
          RANKING_CRITERIA.find((c) => c.id === etat.rankingCriterion)!
        title = `Classement 2027 — ${metaCrit.label} (2027–2035) | ${SITE_NAME}`
        description = `Classement macro-économique des ${NB_CANDIDATS} programmes de la présidentielle 2027 sur le critère ${metaCrit.label} (2027–2035) : ${metaCrit.description}`
        graph.push({
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          datePublished: PUBLICATION_DATE_ISO,
          dateModified: dateModif,
          inLanguage: 'fr-FR',
          isPartOf: { '@id': `${base}/#website` },
        })
        if (res) {
          const candidatsClasses = res.rows.filter((l) => !l.isBaseline && l.rank !== null)
          graph.push({
            '@type': 'ItemList',
            name: `Classement 2027 par ${metaCrit.label} (2027–2035)`,
            itemListOrder: metaCrit.higherIsBetter
              ? 'https://schema.org/ItemListOrderDescending'
              : 'https://schema.org/ItemListOrderAscending',
            numberOfItems: candidatsClasses.length,
            itemListElement: candidatsClasses.map((l) => ({
              '@type': 'ListItem',
              position: l.rank,
              name: `${l.name} (${l.party})`,
              url: absoluteUrl(base, candidateUrl(l.id as (typeof CANDIDATES)[number]['id'])),
            })),
          })
        }
      } else {
        canonicalPath = domainRankingUrl(etat.rankingDomain)
        const canonicalUrl = absoluteUrl(base, canonicalPath)
        const res = heavy?.computeDomainRanking(comparaison, etat.rankingDomain, 'fond') ?? null
        const categoryDef = res?.categoryDef ?? PROGRAM_CATEGORIES_BY_ID[etat.rankingDomain]
        const titreLong = `Classement ${categoryDef.label} — Programmes 2027 | ${SITE_NAME}`
        title =
          titreLong.length <= 75
            ? titreLong
            : titreLong.replace(categoryDef.label, categoryDef.shortLabel)
        description = `Classement comparatif des ${NB_CANDIDATS} candidats de la présidentielle 2027 en ${categoryDef.label} : notes d’impact sur le fond, qualité formelle et crédibilité, et mentions.`
        graph.push({
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          datePublished: PUBLICATION_DATE_ISO,
          dateModified: dateModif,
          inLanguage: 'fr-FR',
          isPartOf: { '@id': `${base}/#website` },
        })
        if (res) {
          graph.push({
            '@type': 'ItemList',
            name: `Classement des programmes 2027 — ${res.categoryDef.label}`,
            itemListOrder: 'https://schema.org/ItemListOrderDescending',
            numberOfItems: res.rows.length,
            itemListElement: res.rows.map((l) => ({
              '@type': 'ListItem',
              position: l.rank,
              name: `${l.name} (${l.party}) — ${formatNumber(l.exactScore / 5, 1)}/20`,
              url: absoluteUrl(base, candidateUrl(l.id)),
            })),
          })
        }
      }
    } else if (etat.view === 'appreciation') {
      const cand = CANDIDATES.find((c) => c.id === etat.reportCardCandidate)!
      const heavy = getHeavyModules()
      const bulletin = heavy?.buildReportCard(comparaison, cand.id, 'fond') ?? null
      canonicalPath = candidateUrl(cand.id)
      markdownAlternateUrl = `${base}/llms/candidats/${SLUG_BY_CANDIDATE[cand.id]}.md`
      const canonicalUrl = absoluteUrl(base, canonicalPath)
      ogType = 'article'
      ogImageAlt = `${cand.name} (${cand.party}) — Bulletin et analyse économique 2027 | ${SITE_NAME}`
      title = bulletin
        ? `${cand.name} — Programme 2027 (${formatNumber(bulletin.scoreOutOf20, 1)}/20) | ${SITE_NAME}`
        : `${cand.name} — Programme 2027 | ${SITE_NAME}`
      description = bulletin
        ? `Bulletin et chiffrage du programme de ${cand.name} (${cand.party}) pour 2027 : ${formatNumber(bulletin.scoreOutOf20, 1)}/20 (${bulletin.notice.short}), points forts/faibles sur ${CATEGORIES_COUNT} thèmes et sources.`
        : `Bulletin et chiffrage du programme de ${cand.name} (${cand.party}) pour 2027 : points forts/faibles sur ${CATEGORIES_COUNT} thèmes et sources.`

      graph.push({
        '@type': 'Article',
        headline: `${cand.name} — Évaluation et chiffrage du programme 2027`,
        description,
        datePublished: PUBLICATION_DATE_ISO,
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
          name: cand.name,
          affiliation: {
            '@type': 'PoliticalParty',
            name: cand.party,
          },
        },
        citation: cand.primaryRefs.map((refId) => getSource(refId).url),
      })
    } else if (etat.view === 'methode') {
      canonicalPath = methodologyUrl()
      markdownAlternateUrl = `${base}/llms/methode.md`
      const canonicalUrl = absoluteUrl(base, canonicalPath)
      ogType = 'article'
      title = `Méthode, modèle macro et sources 2027 | ${SITE_NAME}`
      description =
        'Méthodologie complète du comparateur 2027 : socle Insee fin 2026, scénarios, notation fond/forme, module distributionnel (Gini, pauvreté relative et pouvoir d’achat médian), précédents historiques et sources.'
      graph.push(
        {
          '@type': 'TechArticle',
          headline: 'Méthode, validation historique et sources du comparateur 2027',
          description,
          datePublished: PUBLICATION_DATE_ISO,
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
                text: `Toutes les courbes partent des comptes nationaux détaillés de l’Insee du 27 novembre 2026 (T3 révisé à −0,2 %, acquis 2026 à ${formatPct(BASELINE_2026.realGrowthPct, 1, true)}, chômage BIT à ${formatPct(BASELINE_2026.iloUnemploymentPct)}, épargne 17,9 %) et des prévisions d’automne de la Commission européenne du 17 novembre 2026 (recettes ${formatPct(BASELINE_2026.revenuePctGdp)} du PIB, dépenses ${formatPct(BASELINE_2026.spendingPctGdp)}, déficit ${formatPct(BASELINE_2026.deficitPctGdp)} et dette ${formatPct(BASELINE_2026.debtPctGdp)}).`,
              },
            },
            {
              '@type': 'Question',
              name: 'Quelle est la différence entre les trois scénarios ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Le scénario Chiffrage crédible (hors verrous juridiques) est la référence de l’Impact sur le fond et du comparateur macro : il utilise les chiffrages audités et débloque les Paliers B, C et D dans leurs plafonds techniques réels. Le scénario À traités et droit constants (référence de la Qualité formelle et crédibilité) applique les contraintes juridiques actuelles (Palier B à 15–20 %, Palier C à 35 %, Palier D à 0 %). Le scénario Chiffrage annoncé brut (100 %) conserve les montants annoncés en comptabilité consolidée.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quelle est la différence entre Impact sur le fond (/100) et Qualité formelle et crédibilité (/100) ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: `L’Impact sur le fond évalue ce que produisent réellement les mesures sur ${DIMENSIONS_PER_CATEGORY_LABEL} dimensions empiriques par secteur (alimentées par les trajectoires simulées 2026–2035 pour Économie, Emploi, Retraite et Finances publiques). La Qualité formelle et crédibilité mesure séparément la complétude des ${AXES_PER_CATEGORY_LABEL} axes (35 pts), la rigueur du chiffrage et l’audit (35 pts) et la faisabilité juridique et opérationnelle à droit existant (30 pts). Un volet non encore publié reste neutre sur le fond (50 %) et n’est sanctionné qu’en Qualité formelle et crédibilité.`,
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
    } else if (etat.view === 'sources') {
      const nbSources = SOURCE_COUNT
      canonicalPath = sourcesUrl()
      markdownAlternateUrl = `${base}/llms/sources.md`
      const canonicalUrl = absoluteUrl(base, canonicalPath)
      title = `Registre des sources (${nbSources}) — 2027 | ${SITE_NAME}`
      description = `Consultez les ${nbSources} sources vérifiées du comparateur 2027 : programmes officiels des ${NB_CANDIDATS} candidats, rapports institutionnels et études académiques.`
      graph.push(
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          datePublished: PUBLICATION_DATE_ISO,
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
          datePublished: PUBLICATION_DATE_ISO,
          dateModified: dateModif,
          temporalCoverage: '2026/2035',
          spatialCoverage: 'France',
          creator: { '@id': `${base}/#organization` },
          distribution: buildDistributionDataset(base),
        },
      )
    } else if (etat.view === 'mentions-legales') {
      canonicalPath = legalNoticeUrl()
      const canonicalUrl = absoluteUrl(base, canonicalPath)
      title = `Mentions légales | ${SITE_NAME}`
      description =
        'Mentions légales du comparateur indépendant des programmes de la présidentielle 2027 (LCEN), hébergement, absence de cookies et données personnelles.'
      graph.push({
        '@type': 'WebPage',
        name: title,
        description,
        url: canonicalUrl,
        datePublished: PUBLICATION_DATE_ISO,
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
      description: truncateDescription(description),
      canonicalPath,
      canonicalUrl: absoluteUrl(base, canonicalPath),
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

  function truncateDescription(texte: string, max = 165): string {
    if (texte.length <= max) return texte
    const coupe = texte.slice(0, max - 1)
    const dernierEspace = coupe.lastIndexOf(' ')
    return `${(dernierEspace > 80 ? coupe.slice(0, dernierEspace) : coupe).replace(/[.,;:]+$/, '')}…`
  }

  function escapeHtmlAttr(texte: string): string {
    return texte
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  }

  function escapeHtmlText(texte: string): string {
    return texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }

  /** Sérialise le bloc <head> SEO complet pour injection dans dist/index.html et les pages pré-rendues. */
  function serializeHeadHtml(meta: PageMetadata): string {
    const siteUrl = meta.canonicalUrl ? new URL(meta.canonicalUrl).origin : (meta.llmsTxtUrl ? new URL(meta.llmsTxtUrl).origin : '')
    const ogUrl = meta.canonicalUrl || `${siteUrl}/`
    const llmsUrl = meta.llmsTxtUrl || `${siteUrl}/llms.txt`
    const jsonLdStr = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')

    const lignes: string[] = [
      `<title>${escapeHtmlText(meta.title)}</title>`,
      `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
      `<meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />`,
      `<meta name="author" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    ]

    if (meta.canonicalUrl) {
      lignes.push(
        `<link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
        `<link rel="alternate" hreflang="fr" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
        `<link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
      )
    }

    lignes.push(
      `<link rel="alternate" type="text/plain" href="${escapeHtmlAttr(llmsUrl)}" title="Index IA (llms.txt)" />`,
    )
    if (meta.markdownAlternateUrl) {
      lignes.push(
        `<link rel="alternate" type="text/markdown" href="${escapeHtmlAttr(meta.markdownAlternateUrl)}" title="Version Markdown" />`,
      )
    }

    lignes.push(
      `<meta property="og:type" content="${meta.ogType}" />`,
      `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
      `<meta property="og:locale" content="fr_FR" />`,
      `<meta property="og:url" content="${escapeHtmlAttr(ogUrl)}" />`,
      `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`,
      `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`,
      `<meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:type" content="image/png" />`,
      `<meta property="og:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`,
      `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`,
      `<meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
      `<meta name="twitter:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
      `<script id="seo-jsonld" type="application/ld+json">${jsonLdStr}</script>`,
    )

    return lignes.join('\n    ')
  }

  return {
    buildPageMetadata,
    serializeHeadHtml: serializeHeadHtml,
  }
}
