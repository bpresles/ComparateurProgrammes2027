import { SOCLE_2026 } from '../data/baseline'
import { CANDIDATS } from '../data/candidats'
import {
  FACTEUR_PRIX_2026_SUR_2024,
  GINI_NIVEAU_VIE_2024,
  NIVEAU_VIE_MEDIAN_2024,
  PARAMETRES_DISTRIBUTION_CENTRAUX,
  TAUX_PAUVRETE_2024,
} from '../data/distribution'
import { SCENARIOS_EXECUTION, SENS_CATEGORIE } from '../data/parametresModele'
import { PRECEDENTS_HISTORIQUES } from '../data/precedentsHistoriques'
import {
  CATEGORIES_PROGRAMMES,
  LIBELLE_AXES_PAR_RUBRIQUE,
  NB_AXES_TOTAL,
  NB_CATEGORIES,
  PROGRAMMES_THEMATIQUES,
} from '../data/programmesThematiques'
import { CATEGORIES_SOURCES_LABELS, DATE_VERIFICATION, SOURCES } from '../data/sources'
import { fmtMd, fmtNombre, fmtPct, mentionBaccalaureat } from '../lib/format'
import { construireBulletin } from '../model/appreciation'
import { calculerClassement, CRITERES_CLASSEMENT } from '../model/classement'
import {
  calculerClassementDomaine,
  calculerClassementGlobalDomaines,
} from '../model/classementDomaines'
import type { ComparaisonComplete } from '../model/comparateur'
import type {
  CapaciteExecution,
  NiveauChiffrage,
  NiveauPrecision,
  VecteurJuridique,
} from '../model/programmesTypes'
import type { CandidatId, PointAnnuel, ScenarioExecution, SerieId } from '../model/types'
import {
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

export type ComparaisonsParScenario = Record<ScenarioExecution, ComparaisonComplete>

const MENTION_NEUTRALITE_EXPORT =
  'Comparateur indépendant et neutre, sans affiliation partisane. Outil d’information et de simulation pédagogique, pas une prévision officielle.'

const LABELS_PRECISION: Record<NiveauPrecision, string> = {
  'chiffre-calendrier': 'Chiffré avec calendrier/mécanisme',
  'mesure-concrete': 'Mesure concrète',
  orientation: 'Orientation générale',
  'non-precise': 'Non précisé à ce stade',
}

const LABELS_CHIFFRAGE: Record<NiveauChiffrage, string> = {
  'chiffre-finance': 'Chiffré et financé',
  'chiffre-partiel': 'Chiffrage partiel',
  'non-chiffre': 'Non chiffré',
  'sans-objet': 'Sans incidence budgétaire directe',
}

const LABELS_VECTEUR: Record<VecteurJuridique, string> = {
  'loi-ordinaire-decret': 'Loi ordinaire / décret',
  'accord-social-ou-lo': 'Accord social / loi organique',
  'revision-constitution': 'Révision constitutionnelle',
  'accord-ue-ou-traite': 'Accord UE / traité',
  'non-applicable': 'Non applicable',
}

const LABELS_EXECUTION: Record<CapaciteExecution, string> = {
  directe: 'Exécution directe',
  'tensions-capacite': 'Tensions de capacité RH/industrielles',
  'contrainte-majeure': 'Contrainte structurelle majeure',
  'non-applicable': 'Non applicable',
}

function urlAbsolue(siteUrl: string, path: string): string {
  const base = siteUrl.replace(/\/+$/, '')
  if (!path || path === '/') return `${base}/`
  return `${base}${path}`
}

function croissanceMoyenne27_35(points: readonly PointAnnuel[]): number {
  const p2026 = points[0]
  const p2035 = points[points.length - 1]
  return (Math.pow(p2035.pibReel / p2026.pibReel, 1 / 9) - 1) * 100
}

function pointAnnee(points: readonly PointAnnuel[], annee: number): PointAnnuel {
  return points.find((p) => p.annee === annee) ?? points[points.length - 1]
}

function nb(v: number, dec = 1, signe = false): string {
  return fmtNombre(v, dec, signe).replace(/\u00A0/g, ' ')
}

function pct(v: number, dec = 1, signe = false): string {
  return fmtPct(v, dec, signe).replace(/\u00A0/g, ' ')
}

function md(v: number, signe = true): string {
  return fmtMd(v, { signe }).replace(/\u00A0/g, ' ')
}

function echapperCellule(texte: string): string {
  return texte.replace(/\|/g, '\\|').replace(/\r?\n+/g, ' ').trim()
}

function tableauSyntheseCandidatsMarkdown(comparaison: ComparaisonComplete): string[] {
  const classementGlobal = calculerClassementGlobalDomaines(comparaison, 'fond')
  const lignes: string[] = [
    '| Candidat | Parti | Rang | Fond (/20) | Qualité formelle (/20) | Croissance moy. 2027–2035 | Chômage 2032 | Déficit 2032 | Dette 2032 | Pouvoir d’achat 2032 |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ]

  for (const ligne of classementGlobal.lignes) {
    const sim = comparaison.parId[ligne.id]
    const p2032 = pointAnnee(sim.points, 2032)
    const croissMoy = croissanceMoyenne27_35(sim.points)
    lignes.push(
      `| ${echapperCellule(ligne.nom)} | ${echapperCellule(ligne.parti)} | ${ligne.rang} | ${nb(ligne.scoreFondExact / 5, 1)}/20 | ${nb(ligne.scoreFormeExact / 5, 1)}/20 | ${pct(croissMoy, 2, true)} | ${pct(p2032.chomageBit, 1)} | ${pct(p2032.deficitPct, 1)} | ${pct(p2032.dettePct, 1)} | ${nb(p2032.pouvoirAchatMedian, 1)} |`,
    )
  }

  return lignes
}

/** Génère le fichier `/llms.txt` (et `/.well-known/llms.txt`) avec accès directs IA et synthèse. */
export function construireLlmsTxt(
  comparaison: ComparaisonComplete,
  siteUrl = obtenirSiteUrl(),
): string {
  const base = siteUrl.replace(/\/+$/, '')
  const candidatIds = CANDIDATS.map((c) => c.id).join(', ')
  const domaineIds = CATEGORIES_PROGRAMMES.map((c) => c.id).join(', ')

  const lignes: string[] = [
    `# ${SITE_LABEL} (${SITE_NAME})`,
    '',
    `> Comparateur indépendant et sourcé des ${CANDIDATS.length} programmes économiques de l’élection présidentielle française 2027 (${NB_CATEGORIES} thèmes × ${LIBELLE_AXES_PAR_RUBRIQUE} axes, ${NB_AXES_TOTAL} axes au total, trajectoires macroéconomiques et distributionnelles 2026–2035 et bulletins de notes). Vérification des données : ${DATE_VERIFICATION}.`,
    '',
    '## Accès directs IA & Données structurées',
    `- [Dossier complet Markdown (llms-full.txt)](${base}/llms-full.txt) : synthèse complète (méthodologie, matrice 18×7, trajectoires 2026–2035 sur les 3 scénarios, bulletins et chiffrages)`,
    `- [Export JSON structuré (comparateur-2027.json)](${base}/data/comparateur-2027.json) : données complètes machine-readable (candidats, 18 domaines, classements, trajectoires 3 scénarios)`,
    `- [Index du registre des mesures sourcées (registre/index.json)](${base}/registre/index.json) : recensement atomique des mesures et citations vérifiées`,
    `- Patron d’URL du registre : \`${base}/registre/{candidatId}/{domaineId}.json\``,
    `  - \`candidatId\` (${CANDIDATS.length}) : \`${candidatIds}\``,
    `  - \`domaineId\` (${NB_CATEGORIES}) : \`${domaineIds}\``,
    '',
    '## Synthèse des 7 candidats (scénario médian)',
    '',
    ...tableauSyntheseCandidatsMarkdown(comparaison),
    '',
    '## Scénarios d’exécution modélisés',
  ]

  for (const sc of SCENARIOS_EXECUTION) {
    lignes.push(`- **${sc.label}** (\`${sc.id}\`) : ${sc.legende}. ${sc.infobulle}`)
  }

  lignes.push(
    '',
    '## Pages principales (HTML & miroirs Markdown)',
    `- [Comparateur de programmes — Économie (Accueil)](${urlAbsolue(base, urlAccueil())}) · [Markdown](${base}/llms/programmes/economie.md)`,
    `- [Comparateur macro-économique 2026–2035](${urlAbsolue(base, urlComparateur())}) · [Markdown](${base}/llms/comparateur.md)`,
    `- [Classement général des programmes](${urlAbsolue(base, urlClassement())}) · [Markdown](${base}/llms/classement.md)`,
    `- [Qui veut être mon président ? — Simulation 2027](${urlAbsolue(base, urlMonCandidat())}) · [Markdown](${base}/llms/qui-veut-etre-mon-president.md)`,
    `- [Méthode, validation historique et sources](${urlAbsolue(base, urlMethode())}) · [Markdown](${base}/llms/methode.md)`,
    `- [Registre complet des ${Object.keys(SOURCES).length} sources](${urlAbsolue(base, urlSources())}) · [Markdown](${base}/llms/sources.md)`,
    `- [Mentions légales](${urlAbsolue(base, urlMentionsLegales())})`,
    '',
    '## Candidats (bulletins détaillés, chiffrage et miroirs Markdown)',
  )

  for (const cand of CANDIDATS) {
    const bulletin = construireBulletin(comparaison, cand.id, 'fond')
    const slug = SLUG_PAR_CANDIDAT[cand.id]
    lignes.push(
      `- [${cand.nom} (${cand.parti}) — ${nb(bulletin.noteSur20, 1)}/20](${urlAbsolue(base, urlCandidat(cand.id))}) · [Markdown](${base}/llms/candidats/${slug}.md)`,
    )
  }

  lignes.push(
    '',
    `## Thèmes du comparateur de programmes (${NB_CATEGORIES} thèmes, ${NB_AXES_TOTAL} axes)`,
  )
  for (const cat of CATEGORIES_PROGRAMMES) {
    const slug = SLUG_PAR_CATEGORIE[cat.id]
    lignes.push(
      `- [${cat.label}](${urlAbsolue(base, urlCategorieProgramme(cat.id))}) · [Markdown](${base}/llms/programmes/${slug}.md) : ${cat.description}`,
    )
  }

  lignes.push(
    '',
    '## Classements par domaine et indicateur macro',
    `- [Synthèse complète des classements (Markdown)](${base}/llms/classement.md)`,
    `- [Trajectoires macroéconomiques complètes (Markdown)](${base}/llms/comparateur.md)`,
    `- [Méthodologie et sources (Markdown)](${base}/llms/methode.md)`,
  )
  for (const cat of CATEGORIES_PROGRAMMES) {
    lignes.push(`- [Classement ${cat.label}](${urlAbsolue(base, urlClassementDomaine(cat.id))})`)
  }
  for (const crit of CRITERES_CLASSEMENT) {
    lignes.push(
      `- [Classement macro : ${crit.label}](${urlAbsolue(base, urlClassementMacro(crit.id))})`,
    )
  }

  return `${lignes.join('\n')}\n`
}

function blocTrajectoiresScenarioMarkdown(comparaison: ComparaisonComplete): string[] {
  const scMeta = SCENARIOS_EXECUTION.find((s) => s.id === comparaison.scenario)!
  const anneesCibles = [2026, 2027, 2030, 2032, 2035] as const
  const series = [comparaison.baseline, ...comparaison.candidats]

  const lignes: string[] = [
    `### Scénario : ${scMeta.label} (\`${scMeta.id}\`)`,
    '',
    `> ${scMeta.legende} — ${scMeta.infobulle}`,
    '',
    '| Série | Croiss. moy. 27–35 | 2026 PIB % | 2027 PIB % | 2030 PIB % | 2032 PIB % | 2035 PIB % | Chôm. 2032 | Déficit 2032 | Dette 2032 | Dette 2035 | Gini 2032 | Pauvreté 2032 | Pouvoir d’achat 2032 | Pouvoir d’achat 2035 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ]

  for (const s of series) {
    const pts = Object.fromEntries(anneesCibles.map((a) => [a, pointAnnee(s.points, a)]))
    const croissMoy = croissanceMoyenne27_35(s.points)
    lignes.push(
      `| ${echapperCellule(s.nom)} | ${pct(croissMoy, 2, true)} | ${pct(pts[2026].croissanceReelle, 1, true)} | ${pct(pts[2027].croissanceReelle, 1, true)} | ${pct(pts[2030].croissanceReelle, 1, true)} | ${pct(pts[2032].croissanceReelle, 1, true)} | ${pct(pts[2035].croissanceReelle, 1, true)} | ${pct(pts[2032].chomageBit, 1)} | ${pct(pts[2032].deficitPct, 1)} | ${pct(pts[2032].dettePct, 1)} | ${pct(pts[2035].dettePct, 1)} | ${nb(pts[2032].giniNiveauVie, 3)} | ${pct(pts[2032].tauxPauvrete, 1)} | ${nb(pts[2032].pouvoirAchatMedian, 1)} | ${nb(pts[2035].pouvoirAchatMedian, 1)} |`,
    )
  }

  lignes.push('')
  return lignes
}

function sectionChiffrageCandidatMarkdown(candId: CandidatId): string[] {
  const cand = CANDIDATS.find((c) => c.id === candId)!
  const depenses = cand.mesures.filter(
    (m) => !m.transfertInterneApu && SENS_CATEGORIE[m.categorie] === 'depense',
  )
  const recettes = cand.mesures.filter(
    (m) => !m.transfertInterneApu && SENS_CATEGORIE[m.categorie] === 'recette',
  )
  const transferts = cand.mesures.filter((m) => m.transfertInterneApu)

  const lignes: string[] = ['#### Chiffrage budgétaire (Md€ constants 2026 en année pleine)', '']
  if (depenses.length > 0) {
    lignes.push('**Dépenses et économies :**')
    for (const m of depenses) {
      const palier = m.palierJuridique && m.palierJuridique !== 'A' ? ` [Palier ${m.palierJuridique}]` : ''
      const audit = m.contestation
        ? ` — Audit : ${m.contestation.verdict} (estimation centrale ${md(m.contestation.central, false)})`
        : ''
      lignes.push(`- ${m.libelle}${palier} : **${md(m.montantAnneePleine)}** (${m.statut})${audit}`)
    }
    lignes.push('')
  }
  if (recettes.length > 0) {
    lignes.push('**Recettes, impôts et cotisations :**')
    for (const m of recettes) {
      const palier = m.palierJuridique && m.palierJuridique !== 'A' ? ` [Palier ${m.palierJuridique}]` : ''
      const audit = m.contestation
        ? ` — Audit : ${m.contestation.verdict} (estimation centrale ${md(m.contestation.central, false)})`
        : ''
      lignes.push(`- ${m.libelle}${palier} : **${md(m.montantAnneePleine)}** (${m.statut})${audit}`)
    }
    lignes.push('')
  }
  if (transferts.length > 0) {
    lignes.push('**Transferts internes APU (neutres en solde consolidé SEC 2010) :**')
    for (const t of transferts) {
      lignes.push(
        `- ${t.libelle} : 0 Md€ consolidé (réallocation interne ${t.perimetreInterne ?? 'APU'} : ${md(t.montantAnneePleine)}/an)`,
      )
    }
    lignes.push('')
  }
  if (
    cand.leviers.investissementHorsApu ||
    cand.leviers.leviersMonetairesInterets ||
    cand.leviers.achatsTitresDetteMd ||
    cand.leviers.migrationPopulationActiveM
  ) {
    lignes.push('**Leviers hors budget direct et opérations financières :**')
    if (cand.leviers.investissementHorsApu) {
      lignes.push(
        `- ${cand.leviers.investissementHorsApu.description} : ${md(cand.leviers.investissementHorsApu.montantAnneePleine)}/an`,
      )
    }
    if (cand.leviers.leviersMonetairesInterets) {
      lignes.push(
        `- ${cand.leviers.leviersMonetairesInterets.description} : jusqu’à ${md(cand.leviers.leviersMonetairesInterets.montantMaxAnneePleine, false)}/an`,
      )
    }
    if (cand.leviers.achatsTitresDetteMd) {
      for (const [an, val] of Object.entries(cand.leviers.achatsTitresDetteMd)) {
        lignes.push(`- Acquisition de titres publics en ${an} (dette hors déficit) : ${md(val)}`)
      }
    }
    if (cand.leviers.migrationPopulationActiveM) {
      lignes.push(
        `- ${cand.leviers.migrationPopulationActiveM.description} : ${nb(cand.leviers.migrationPopulationActiveM.actifsMillionsCible, 2, true)} M actifs à horizon 2035`,
      )
    }
    lignes.push('')
  }
  return lignes
}

/** Génère le dossier Markdown complet `dist/llms-full.txt`. */
export function construireLlmsFullTxt(
  comparaisons: ComparaisonsParScenario,
  siteUrl = obtenirSiteUrl(),
): string {
  const base = siteUrl.replace(/\/+$/, '')
  const median = comparaisons.median
  const classementGlobal = calculerClassementGlobalDomaines(median, 'fond')

  const lignes: string[] = [
    `# ${SITE_LABEL} — Dossier complet (${SITE_NAME})`,
    '',
    `> ${MENTION_NEUTRALITE_EXPORT}`,
    '',
    `- **Site comparateur :** ${base}/`,
    `- **Site éditeur :** ${PARENT_SITE_URL}/`,
    `- **Licence des données :** ${LICENSE_URL}`,
    `- **Date de publication :** ${DATE_PUBLICATION_ISO} · **Dernière vérification :** ${DATE_VERIFICATION}`,
    `- **Export JSON structuré :** ${base}/data/comparateur-2027.json`,
    `- **Registre atomique JSON :** ${base}/registre/index.json (patron \`${base}/registre/{candidatId}/{domaineId}.json\`)`,
    `- **Registre des sources (${Object.keys(SOURCES).length} références) :** ${urlAbsolue(base, urlSources())} · [Markdown](${base}/llms/sources.md)`,
    '',
    '## 1. Méthodologie, socle Insee fin 2026 et limites',
    '',
    `- **Socle 2026 commun :** comptes nationaux Insee du 27/11/2026 (croissance 2026 ${pct(SOCLE_2026.croissanceReellePct, 1, true)}, chômage BIT ${pct(SOCLE_2026.chomageBitPct, 1)}) et prévisions d’automne Commission européenne du 17/11/2026 (recettes ${pct(SOCLE_2026.recettesPctPib, 1)}, dépenses ${pct(SOCLE_2026.depensesPctPib, 1)}, déficit ${pct(SOCLE_2026.deficitPctPib, 1)}, dette ${pct(SOCLE_2026.dettePctPib, 1)} du PIB).`,
    '- **Grille juridique à 4 paliers :** Palier A (droit national interne), Palier B (droit UE existant / institution indépendante, 15–20 % en médian), Palier C (négociation UE à majorité qualifiée / cofinancement, 35 % en médian), Palier D (unanimité UE ou rupture unilatérale, strictement 0 % en médian).',
    '- **Trois scénarios symétriques :**',
    ...SCENARIOS_EXECUTION.map((s) => `  - **${s.label}** (\`${s.id}\`) : ${s.legende}.`),
    '- **Notation double :** Impact sur le fond (/100, converti /20, 2 à 4 dimensions empiriques par secteur ; un volet non encore publié reste neutre à 50 % sur le fond) et Qualité formelle (/100 : F1 précision/couverture 40 pts, F2 chiffrage 30 pts, F3 faisabilité 30 pts, toujours évaluée à 100 %).',
    '- **Limite de périmètre (Natacha Polony) :** programme intégralement chiffré et trajectoire budgétaire attendus pour janvier 2027. La simulation actuelle repose sur un périmètre documentaire partiel non bouclé (recettes CSG/IA/État et coûts non documentés exclus) et ne constitue pas une prévision du programme complet.',
    '',
    '## 2. Tableau récapitulatif des 7 candidats (scénario médian)',
    '',
    ...tableauSyntheseCandidatsMarkdown(median),
    '',
    '## 3. Matrice complète 18 domaines × 7 candidats (Fond /20 et Qualité formelle /20)',
    '',
  ]

  const headerMatrice = ['Domaine', ...CANDIDATS.map((c) => c.nomCourt)]
  lignes.push(`| ${headerMatrice.join(' | ')} |`)
  lignes.push(`| --- | ${CANDIDATS.map(() => '---:').join(' | ')} |`)

  for (const cat of CATEGORIES_PROGRAMMES) {
    const cellules = CANDIDATS.map((cand) => {
      const ligneCand = classementGlobal.lignes.find((l) => l.id === cand.id)!
      const ev = ligneCand.parCategorie[cat.id]
      const fond20 = nb(ev.evaluationFond.sommeExacte / 5, 1)
      const forme20 = nb(ev.evaluationFormelle.sommeExacte / 5, 1)
      return `${fond20} (F: ${forme20})`
    })
    lignes.push(`| ${echapperCellule(cat.label)} | ${cellules.join(' | ')} |`)
  }
  lignes.push('')
  lignes.push('*Légende : note Impact sur le fond /20 (F : Qualité formelle /20).*')
  lignes.push('')

  lignes.push('## 4. Trajectoires macroéconomiques et distributionnelles (3 scénarios)', '')
  for (const scId of ['median', 'rupture', '100'] as const) {
    lignes.push(...blocTrajectoiresScenarioMarkdown(comparaisons[scId]))
  }

  lignes.push('## 5. Synthèse détaillée par candidat', '')
  for (const cand of CANDIDATS) {
    const bFond = construireBulletin(median, cand.id, 'fond')
    const bForme = construireBulletin(median, cand.id, 'forme')
    const tries = [...bFond.domaines].sort((a, b) => b.noteSur100 - a.noteSur100)
    const forces = tries.slice(0, 3)
    const faiblesses = tries.slice(-3).reverse()
    const slug = SLUG_PAR_CANDIDAT[cand.id]

    lignes.push(
      `### ${cand.nom} (${cand.parti}) — Rang #${bFond.rang} · ${nb(bFond.noteSur20, 1)}/20 (Fond) · ${nb(bForme.noteSur20, 1)}/20 (Forme)`,
      '',
      `- **Fiche HTML :** ${urlAbsolue(base, urlCandidat(cand.id))}`,
      `- **Miroir Markdown :** ${base}/llms/candidats/${slug}.md`,
      `- **Mention :** ${bFond.mention.label}`,
      `- **Appréciation :** ${bFond.appreciation}`,
      '',
      '**Points clés du programme :**',
      ...cand.resumePoints.map((p) => `- ${p}`),
      '',
      '**Meilleurs domaines (fond) :**',
      ...forces.map((d) => `- ${d.label} : ${nb(d.noteSur20, 1)}/20 (${d.mention.court})`),
      '',
      '**Domaines les plus faibles (fond) :**',
      ...faiblesses.map((d) => `- ${d.label} : ${nb(d.noteSur20, 1)}/20 (${d.mention.court})`),
      '',
      ...sectionChiffrageCandidatMarkdown(cand.id),
      '**Sources principales :**',
      ...cand.refsPrincipales.map((refId) => {
        const s = SOURCES[refId]
        return `- ${s.auteur} — ${s.titre} (${s.date}) : ${s.url}`
      }),
      '',
    )
  }

  lignes.push('## 6. Miroirs Markdown par thème et accès registre JSON', '')
  for (const cat of CATEGORIES_PROGRAMMES) {
    const slug = SLUG_PAR_CATEGORIE[cat.id]
    lignes.push(
      `- **${cat.label}** : [Markdown](${base}/llms/programmes/${slug}.md) · [HTML](${urlAbsolue(base, urlCategorieProgramme(cat.id))})`,
    )
  }
  lignes.push('')
  lignes.push(`Registre JSON par candidat et domaine : \`${base}/registre/{candidatId}/{domaineId}.json\``)

  return `${lignes.join('\n')}\n`
}

function construirePageCandidatMd(
  comparaisons: ComparaisonsParScenario,
  candidatId: CandidatId,
  base: string,
): string {
  const cand = CANDIDATS.find((c) => c.id === candidatId)!
  const median = comparaisons.median
  const bFond = construireBulletin(median, candidatId, 'fond')
  const bForme = construireBulletin(median, candidatId, 'forme')
  const slug = SLUG_PAR_CANDIDAT[candidatId]

  const lignes: string[] = [
    `# ${cand.nom} (${cand.parti}) — Programme présidentielle 2027`,
    '',
    `- **Page canonique HTML :** ${urlAbsolue(base, urlCandidat(candidatId))}`,
    `- **Note Impact sur le fond (scénario médian) :** ${nb(bFond.noteSur20, 1)}/20 (${nb(bFond.noteSur100, 1)}/100) — ${bFond.mention.label}`,
    `- **Note Qualité formelle (programme à 100 %) :** ${nb(bForme.noteSur20, 1)}/20 (${nb(bForme.noteSur100, 1)}/100) — ${bForme.mention.label}`,
    `- **Rang général (fond) :** ${bFond.rang} / ${CANDIDATS.length}`,
    `- **Dernière vérification :** ${DATE_VERIFICATION}`,
    '',
    '## Appréciation générale',
    '',
    bFond.appreciation,
    '',
    '## Synthèse du programme',
    '',
    ...cand.resumePoints.map((p) => `- ${p}`),
    '',
    '## Bulletin par domaine (18 domaines)',
    '',
    '| Domaine | Impact fond (/20) | Qualité formelle (/20) | Mention (fond) | Registre JSON |',
    '| --- | ---: | ---: | --- | --- |',
  ]

  for (let i = 0; i < bFond.domaines.length; i++) {
    const df = bFond.domaines[i]
    const dfo = bForme.domaines[i]
    lignes.push(
      `| ${echapperCellule(df.label)} | ${nb(df.noteSur20, 1)}/20 | ${nb(dfo.noteSur20, 1)}/20 | ${echapperCellule(df.mention.court)} | ${base}/registre/${candidatId}/${df.id}.json |`,
    )
  }

  lignes.push('', '## Détail des appréciations par domaine', '')
  for (const df of bFond.domaines) {
    const domSlug = SLUG_PAR_CATEGORIE[df.id]
    lignes.push(
      `### ${df.label} — ${nb(df.noteSur20, 1)}/20 (${df.mention.court})`,
      '',
      df.appreciation,
      '',
      `- Comparatif thématique : [Markdown](${base}/llms/programmes/${domSlug}.md) · [HTML](${urlAbsolue(base, urlCategorieProgramme(df.id))})`,
      `- Registre mesures : ${base}/registre/${candidatId}/${df.id}.json`,
      '',
    )
    if (df.positifs.length > 0) {
      lignes.push('**Points positifs :**')
      for (const p of df.positifs) {
        lignes.push(`- ${p.titre}${p.detail ? ` — ${p.detail}` : ''}`)
      }
      lignes.push('')
    }
    if (df.negatifs.length > 0) {
      lignes.push('**Points négatifs :**')
      for (const p of df.negatifs) {
        lignes.push(`- ${p.titre}${p.detail ? ` — ${p.detail}` : ''}`)
      }
      lignes.push('')
    }
  }

  lignes.push(
    '## Chiffrage budgétaire et leviers',
    '',
    ...sectionChiffrageCandidatMarkdown(candidatId),
    '## Trajectoires macroéconomiques simulées (2026–2035)',
    '',
    '| Scénario | Croiss. moy. 27–35 | Chômage 2032 | Déficit 2032 | Dette 2032 | Dette 2035 | Gini 2032 | Pauvreté 2032 | Pouvoir d’achat 2032 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  )

  for (const sc of SCENARIOS_EXECUTION) {
    const sim = comparaisons[sc.id].parId[candidatId]
    const p2032 = pointAnnee(sim.points, 2032)
    const p2035 = pointAnnee(sim.points, 2035)
    lignes.push(
      `| ${echapperCellule(sc.label)} | ${pct(croissanceMoyenne27_35(sim.points), 2, true)} | ${pct(p2032.chomageBit, 1)} | ${pct(p2032.deficitPct, 1)} | ${pct(p2032.dettePct, 1)} | ${pct(p2035.dettePct, 1)} | ${nb(p2032.giniNiveauVie, 3)} | ${pct(p2032.tauxPauvrete, 1)} | ${nb(p2032.pouvoirAchatMedian, 1)} |`,
    )
  }

  lignes.push('', '## Sources principales', '')
  for (const refId of cand.refsPrincipales) {
    const s = SOURCES[refId]
    lignes.push(`- **${s.auteur}** — ${s.titre} (${s.date}) : ${s.url}`)
  }
  lignes.push('', `*Miroir Markdown : ${base}/llms/candidats/${slug}.md*`)

  return `${lignes.join('\n')}\n`
}

function construirePageProgrammeMd(
  comparaison: ComparaisonComplete,
  cat: (typeof CATEGORIES_PROGRAMMES)[number],
  base: string,
): string {
  const slug = SLUG_PAR_CATEGORIE[cat.id]
  const donnees = PROGRAMMES_THEMATIQUES[cat.id]
  const classement = calculerClassementDomaine(comparaison, cat.id, 'fond')

  const lignes: string[] = [
    `# ${cat.label} — Comparatif des programmes 2027`,
    '',
    `> ${cat.description}`,
    '',
    `- **Page canonique HTML :** ${urlAbsolue(base, urlCategorieProgramme(cat.id))}`,
    `- **Miroir Markdown :** ${base}/llms/programmes/${slug}.md`,
    `- **Nombre d’axes comparés :** ${cat.axes.length}`,
    `- **Dernière vérification :** ${DATE_VERIFICATION}`,
    '',
    '## Classement du domaine (scénario médian)',
    '',
    '| Rang | Candidat | Parti | Impact fond (/20) | Qualité formelle (/20) | Mention (fond) |',
    '| ---: | --- | --- | ---: | ---: | --- |',
  ]

  for (const l of classement.lignes) {
    const mention = mentionBaccalaureat(l.scoreFondExact)
    lignes.push(
      `| ${l.rang} | ${echapperCellule(l.nom)} | ${echapperCellule(l.parti)} | ${nb(l.scoreFondExact / 5, 1)}/20 | ${nb(l.scoreFormeExact / 5, 1)}/20 | ${echapperCellule(mention.court)} |`,
    )
  }

  lignes.push('', '## Dimensions d’impact sur le fond', '')
  for (const dim of cat.dimensionsFond) {
    lignes.push(
      `- **${dim.code} — ${dim.libelle} (${dim.poids} pts)** : ${dim.description} *Ancrage : ${dim.ancrageEmpirique}.*`,
    )
  }

  if (cat.referentielsInstitutionnels.length > 0) {
    lignes.push('', '## Référentiels institutionnels et académiques', '')
    for (const refId of cat.referentielsInstitutionnels) {
      const s = SOURCES[refId]
      lignes.push(`- **${s.auteur}** — ${s.titre} (${s.date}) : ${s.url}`)
    }
  }

  lignes.push('', `## Comparatif détaillé par axe (${cat.axes.length} axes × ${CANDIDATS.length} candidats)`, '')

  for (const axe of cat.axes) {
    lignes.push(`### ${axe.libelle}`, '', `*${axe.descriptionCourte}*`, '')
    for (const cand of CANDIDATS) {
      const mesure = donnees.mesuresParCandidat[cand.id].find((m) => m.axeId === axe.id)
      if (!mesure) continue
      const badge = mesure.badgeChiffre ? ` [${mesure.badgeChiffre}]` : ''
      lignes.push(`#### ${cand.nom} (${cand.parti}) — ${mesure.titre}${badge}`)
      lignes.push('')
      lignes.push(mesure.resume)
      lignes.push('')
      lignes.push(
        `- **Précision :** ${LABELS_PRECISION[mesure.niveauPrecision]} · **Chiffrage :** ${LABELS_CHIFFRAGE[mesure.niveauChiffrage]} · **Vecteur juridique :** ${LABELS_VECTEUR[mesure.vecteurJuridique]} · **Exécution :** ${LABELS_EXECUTION[mesure.capaciteExecution]}`,
      )
      if (mesure.impactsFond && mesure.impactsFond.length > 0) {
        for (const imp of mesure.impactsFond) {
          lignes.push(
            `- **Impact fond (${imp.dimensionId}, amplitude ${imp.amplitude >= 0 ? '+' : ''}${imp.amplitude}, ${imp.horizon}, ${imp.niveauPreuve}) :** ${imp.justification}`,
          )
        }
      }
      if (mesure.refs.length > 0) {
        const sourcesTexte = mesure.refs
          .map((refId) => {
            const s = SOURCES[refId]
            return `[${s.auteur}](${s.url})`
          })
          .join(' · ')
        lignes.push(`- **Sources :** ${sourcesTexte}`)
      }
      lignes.push('')
    }
  }

  return `${lignes.join('\n')}\n`
}

function construirePageClassementMd(comparaison: ComparaisonComplete, base: string): string {
  const globalFond = calculerClassementGlobalDomaines(comparaison, 'fond')
  const globalForme = calculerClassementGlobalDomaines(comparaison, 'forme')

  const lignes: string[] = [
    '# Classement des programmes — Présidentielle 2027',
    '',
    `- **Page canonique HTML :** ${urlAbsolue(base, urlClassement())}`,
    `- **Miroir Markdown :** ${base}/llms/classement.md`,
    `- **Scénario de référence :** Médian · **Vérification :** ${DATE_VERIFICATION}`,
    '',
    '## Classement général (moyenne des 18 domaines)',
    '',
    '| Rang (fond) | Candidat | Parti | Impact fond (/20) | Qualité formelle (/20) | Mention (fond) | Rang (forme) |',
    '| ---: | --- | --- | ---: | ---: | --- | ---: |',
  ]

  for (const lf of globalFond.lignes) {
    const lfo = globalForme.lignes.find((x) => x.id === lf.id)!
    const mention = mentionBaccalaureat(lf.scoreExact)
    lignes.push(
      `| ${lf.rang} | ${echapperCellule(lf.nom)} | ${echapperCellule(lf.parti)} | ${nb(lf.scoreExact / 5, 1)}/20 | ${nb(lf.scoreFormeExact / 5, 1)}/20 | ${echapperCellule(mention.court)} | ${lfo.rang} |`,
    )
  }

  lignes.push('', '## Classements par domaine (18 domaines, Impact sur le fond)', '')
  for (const cat of CATEGORIES_PROGRAMMES) {
    const res = calculerClassementDomaine(comparaison, cat.id, 'fond')
    lignes.push(
      `### ${cat.label} — [HTML](${urlAbsolue(base, urlClassementDomaine(cat.id))})`,
      '',
      '| Rang | Candidat | Fond (/20) | Forme (/20) |',
      '| ---: | --- | ---: | ---: |',
      ...res.lignes.map(
        (l) =>
          `| ${l.rang} | ${echapperCellule(l.nom)} | ${nb(l.scoreFondExact / 5, 1)}/20 | ${nb(l.scoreFormeExact / 5, 1)}/20 |`,
      ),
      '',
    )
  }

  lignes.push('## Classements macroéconomiques et distributionnels (horizon 2027–2035)', '')
  for (const crit of CRITERES_CLASSEMENT) {
    const res = calculerClassement(comparaison, crit.id, '2027-2035')
    lignes.push(
      `### ${crit.label} — [HTML](${urlAbsolue(base, urlClassementMacro(crit.id))})`,
      '',
      `*${crit.description} (${crit.directionTexte})*`,
      '',
      '| Rang | Série | Valeur | Écart vs Sans réforme |',
      '| ---: | --- | ---: | ---: |',
    )
    for (const l of res.lignes) {
      const valStr =
        crit.id === 'gini'
          ? nb(l.valeurPrincipale, 3)
          : crit.id === 'global' || crit.id === 'pouvoirAchat'
            ? nb(l.valeurPrincipale, 1)
            : pct(l.valeurPrincipale, crit.id === 'croissance' ? 2 : 1, crit.id === 'croissance')
      const ecartStr = l.estReference
        ? 'Référence'
        : crit.id === 'gini'
          ? nb(l.ecartBaseline, 3, true)
          : nb(l.ecartBaseline, crit.id === 'croissance' ? 2 : 1, true)
      lignes.push(
        `| ${l.rang ?? '—'} | ${echapperCellule(l.nom)} | ${valStr} | ${ecartStr} |`,
      )
    }
    lignes.push('')
  }

  return `${lignes.join('\n')}\n`
}

function construirePageComparateurMd(
  comparaisons: ComparaisonsParScenario,
  base: string,
): string {
  const lignes: string[] = [
    '# Comparateur macro-économique — Trajectoires France 2026–2035',
    '',
    `- **Page canonique HTML :** ${urlAbsolue(base, urlComparateur())}`,
    `- **Miroir Markdown :** ${base}/llms/comparateur.md`,
    `- **Vérification :** ${DATE_VERIFICATION}`,
    '',
    'Neuf indicateurs annuels (2026–2035) pour la trajectoire tendancielle « Sans réforme » et les 7 programmes, sur les trois scénarios (`median`, `rupture`, `100`).',
    '',
  ]

  for (const sc of SCENARIOS_EXECUTION) {
    const comp = comparaisons[sc.id]
    lignes.push(`## Scénario : ${sc.label} (\`${sc.id}\`)`, '', `> ${sc.legende}`, '')
    const series = [comp.baseline, ...comp.candidats]
    for (const s of series) {
      lignes.push(
        `### ${s.nom}`,
        '',
        '| Année | Croissance PIB | Chômage BIT | Recettes (% PIB) | Dépenses (% PIB) | Déficit (% PIB) | Dette (% PIB) | Gini | Pauvreté relative | Pouvoir d’achat médian |',
        '| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
      )
      for (const p of s.points) {
        lignes.push(
          `| ${p.annee} | ${pct(p.croissanceReelle, 2, true)} | ${pct(p.chomageBit, 1)} | ${pct(p.recettesPct, 1)} | ${pct(p.depensesPct, 1)} | ${pct(p.deficitPct, 1)} | ${pct(p.dettePct, 1)} | ${nb(p.giniNiveauVie, 3)} | ${pct(p.tauxPauvrete, 1)} | ${nb(p.pouvoirAchatMedian, 1)} |`,
        )
      }
      lignes.push('')
    }
  }

  return `${lignes.join('\n')}\n`
}

function construirePageMethodeMd(base: string): string {
  const lignes: string[] = [
    '# Méthode, validation historique et sources — Comparateur 2027',
    '',
    `- **Page canonique HTML :** ${urlAbsolue(base, urlMethode())}`,
    `- **Miroir Markdown :** ${base}/llms/methode.md`,
    `- **Dernière vérification :** ${DATE_VERIFICATION}`,
    '',
    '## 1. Socle économique fin 2026',
    '',
    `- PIB nominal 2026 estimé : ${nb(SOCLE_2026.pibNominalMd, 1)} Md€ (acquis croissance réelle ${pct(SOCLE_2026.croissanceReellePct, 1, true)}, déflateur ${pct(SOCLE_2026.deflateurPct, 2)}, IPC ${pct(SOCLE_2026.inflationConsoPct, 1)})`,
    `- Chômage BIT fin 2026 : ${pct(SOCLE_2026.chomageBitPct, 1)} · Population active : ${nb(SOCLE_2026.populationActiveM, 3)} M`,
    `- Finances publiques 2026 : recettes ${pct(SOCLE_2026.recettesPctPib, 1)}, dépenses ${pct(SOCLE_2026.depensesPctPib, 1)}, déficit ${pct(SOCLE_2026.deficitPctPib, 1)}, dette Maastricht ${pct(SOCLE_2026.dettePctPib, 1)} du PIB`,
    `- Neutralité comptable CADES (SEC 2010) : toute réaffectation interne entre administrations publiques vaut 0 Md€ en solde APU consolidé et en dette Maastricht dans tous les scénarios.`,
    '',
    '## 2. Paliers juridiques et 3 scénarios',
    '',
    '- **Palier A** : droit national interne (loi ordinaire / PLF / LFSS).',
    '- **Palier B** : droit UE existant, institution indépendante (BCE marché secondaire) ou règles prudentielles (15–20 % en scénario médian).',
    '- **Palier C** : négociation européenne à majorité qualifiée / cofinancement UE (35 % en scénario médian).',
    '- **Palier D** : unanimité des 27 ou rupture unilatérale avec le droit UE (0 % en scénario médian, débloqué en Rupture et 100 %).',
    '',
    ...SCENARIOS_EXECUTION.map((s) => `- **${s.label}** (\`${s.id}\`) : ${s.legende}. ${s.infobulle}`),
    '',
    '## 3. Règles d’évaluation et audit de crédibilité',
    '',
    '- **Impact sur le fond (/100)** : 2 à 4 dimensions empiriques par domaine ; un volet non publié reste neutre à 50 % sur le fond ; une inaction assumée sur une dimension critique applique une pénalité de −10 %.',
    '- **Qualité formelle (/100)** : F1 précision et couverture des axes (40 pts), F2 rigueur du chiffrage budgétaire (30 pts), F3 faisabilité juridique et capacité d’exécution (30 pts), évaluée à 100 % quel que soit le scénario actif.',
    '- **Audit de crédibilité des chiffrages** : les montants annoncés sont conservés dans le scénario « Programme à 100 % », et comparés à des fourchettes institutionnelles/académiques (`hors-fourchette`, `conteste`, `annonce-confirmee`) en Médian et Rupture sans double décote.',
    '',
    '## 4. Module distributionnel (estimations conditionnelles)',
    '',
    `- Calé sur l’ERFS Insee (niveau de vie médian 2024 : ${NIVEAU_VIE_MEDIAN_2024} €/UC, facteur prix 2026/2024 : ${FACTEUR_PRIX_2026_SUR_2024}, Gini 2024 : ${GINI_NIVEAU_VIE_2024}, taux de pauvreté à 60 % : ${TAUX_PAUVRETE_2024} %).`,
    `- Paramètres centraux : croissance UC ${PARAMETRES_DISTRIBUTION_CENTRAUX.croissanceUc}, absorption choc chômage ${PARAMETRES_DISTRIBUTION_CENTRAUX.absorptionChocChomage}, ratio exposition énergie bas/haut ${PARAMETRES_DISTRIBUTION_CENTRAUX.ratioInflationEnergieBasHaut}.`,
    '',
    '## 5. Les 11 précédents historiques de validation du moteur',
    '',
  ]

  for (const p of PRECEDENTS_HISTORIQUES) {
    lignes.push(
      `### ${p.id} — ${p.titre} (${p.periode})`,
      '',
      `- **Choc :** ${p.choc}`,
      `- **Mécanisme :** ${p.mecanisme}`,
      `- **Enseignement :** ${p.enseignement}`,
      '',
    )
  }

  return `${lignes.join('\n')}\n`
}

function construirePageMonCandidatMd(base: string): string {
  return [
    '# Qui veut être mon président ? — Simulateur 2027',
    '',
    `- **Page canonique HTML :** ${urlAbsolue(base, urlMonCandidat())}`,
    `- **Miroir Markdown :** ${base}/llms/qui-veut-etre-mon-president.md`,
    '',
    'Simulateur citoyen non partisan fonctionnant à 100 % dans le navigateur (zéro envoi serveur, zéro traceur).',
    '',
    '## Les 3 piliers croisés',
    '',
    '1. **Pilier A — Impact estimé sur votre foyer (40 %)** : simulation fiscale et sociale sur votre revenu net imposable, composition familiale, tranche d’âge, statut professionnel, logement et patrimoine.',
    `2. **Pilier B — Vos priorités sur les ${NB_CATEGORIES} domaines (30 %)** : classement personnel des ${NB_CATEGORIES} thèmes pondéré sur la solidité évaluée des programmes dans chaque domaine.`,
    '3. **Pilier C — Vos souhaits et choix de société (30 %)** : évaluation en aveugle sur 126 propositions réelles anonymisées (7 propositions par domaine, une par programme) avec transparence a posteriori vers les mesures et sources d’origine.',
    '',
    '## Liens complémentaires',
    '',
    `- [Comparateur macro-économique 2026–2035](${urlAbsolue(base, urlComparateur())})`,
    `- [Classement général des programmes](${urlAbsolue(base, urlClassement())})`,
    `- [Méthode et sources](${urlAbsolue(base, urlMethode())})`,
    `- [Registre complet des sources](${urlAbsolue(base, urlSources())})`,
    '',
  ].join('\n')
}

const ORDRE_CATEGORIES_SOURCES_MD = [
  'programme',
  'institution',
  'institution-sectorielle',
  'academique-sectoriel',
  'academique-macro-dette',
  'academique-distribution',
  'academique-salaire-emploi',
  'academique-fiscalite-patrimoine',
  'academique-retraites',
  'academique-prix-marches',
] as const

function construirePageSourcesMd(base: string): string {
  const toutes = Object.values(SOURCES)
  const parCat = new Map<string, typeof toutes>()
  for (const cat of ORDRE_CATEGORIES_SOURCES_MD) parCat.set(cat, [])
  for (const s of toutes) parCat.get(s.categorie)?.push(s)

  const lignes: string[] = [
    `# Registre complet des sources (${toutes.length} références) — Comparateur 2027`,
    '',
    `- **Page canonique HTML :** ${urlAbsolue(base, urlSources())}`,
    `- **Miroir Markdown :** ${base}/llms/sources.md`,
    `- **Méthodologie :** ${urlAbsolue(base, urlMethode())}`,
    `- **Dernière vérification :** ${DATE_VERIFICATION}`,
    '',
  ]

  for (const cat of ORDRE_CATEGORIES_SOURCES_MD) {
    const liste = parCat.get(cat) ?? []
    if (liste.length === 0) continue
    lignes.push(`## ${CATEGORIES_SOURCES_LABELS[cat]} (${liste.length})`, '')
    for (const s of liste) {
      const prec = s.precision ? ` — ${s.precision}` : ''
      lignes.push(`- **${s.auteur}** — ${s.titre} (${s.date}) : ${s.url}${prec}`)
    }
    lignes.push('')
  }

  return `${lignes.join('\n')}\n`
}

/** Génère l’ensemble des miroirs Markdown destinés à `dist/llms/`. */
export function construirePagesMarkdown(
  comparaisons: ComparaisonsParScenario,
  siteUrl = obtenirSiteUrl(),
): Record<string, string> {
  const base = siteUrl.replace(/\/+$/, '')
  const pages: Record<string, string> = {}

  for (const cand of CANDIDATS) {
    const slug = SLUG_PAR_CANDIDAT[cand.id]
    pages[`candidats/${slug}.md`] = construirePageCandidatMd(comparaisons, cand.id, base)
  }

  for (const cat of CATEGORIES_PROGRAMMES) {
    const slug = SLUG_PAR_CATEGORIE[cat.id]
    pages[`programmes/${slug}.md`] = construirePageProgrammeMd(comparaisons.median, cat, base)
  }

  pages['classement.md'] = construirePageClassementMd(comparaisons.median, base)
  pages['comparateur.md'] = construirePageComparateurMd(comparaisons, base)
  pages['methode.md'] = construirePageMethodeMd(base)
  pages['sources.md'] = construirePageSourcesMd(base)
  pages['qui-veut-etre-mon-president.md'] = construirePageMonCandidatMd(base)

  return pages
}

export interface DonneesExportJson {
  schemaVersion: string
  dateVerification: string
  datePublication: string
  dateModification: string
  siteUrl: string
  parentSiteUrl: string
  license: string
  disclaimer: string
  registreIndexUrl: string
  registreUrlTemplate: string
  scenarios: readonly {
    id: ScenarioExecution
    label: string
    labelCourt: string
    legende: string
    infobulle: string
  }[]
  candidats: readonly {
    id: CandidatId
    slug: string
    nom: string
    nomCourt: string
    parti: string
    urlHtml: string
    urlMarkdown: string
    rangFondMedian: number
    noteFondSur20Median: number
    noteFormeSur20: number
    mentionFond: string
    resumePoints: readonly string[]
    chiffrageSynthese: {
      nbMesures: number
      depensesAnneePleineMd: number
      recettesAnneePleineMd: number
    }
  }[]
  domaines: readonly {
    id: string
    slug: string
    label: string
    description: string
    urlHtml: string
    urlMarkdown: string
    nbAxes: number
    axes: readonly { id: string; libelle: string; descriptionCourte: string }[]
    dimensionsFond: readonly { id: string; code: string; libelle: string; poids: number }[]
  }[]
  classementGlobal: {
    fondMedian: readonly {
      rang: number
      candidatId: CandidatId
      nom: string
      parti: string
      noteSur20: number
      scoreSur100: number
    }[]
    forme: readonly {
      rang: number
      candidatId: CandidatId
      nom: string
      parti: string
      noteSur20: number
      scoreSur100: number
    }[]
    macroGlobal2027_2035: Record<
      ScenarioExecution,
      readonly {
        rang: number | null
        id: SerieId
        nom: string
        scoreGlobal: number
        croissanceMoyPct: number
        chomageMoyPct: number
        deficitMoyPct: number
        dette2035Pct: number
        pouvoirAchat2035: number
      }[]
    >
  }
  classementsParDomaine: Record<
    string,
    readonly {
      rang: number
      candidatId: CandidatId
      nom: string
      noteFondSur20: number
      noteFormeSur20: number
    }[]
  >
  trajectoiresMacro: Record<
    ScenarioExecution,
    Record<
      SerieId,
      {
        nom: string
        points: readonly PointAnnuel[]
      }
    >
  >
}

/** Génère l’export JSON auto-documenté destiné à `dist/data/comparateur-2027.json`. */
export function construireDonneesJson(
  comparaisons: ComparaisonsParScenario,
  siteUrl = obtenirSiteUrl(),
): DonneesExportJson {
  const base = siteUrl.replace(/\/+$/, '')
  const median = comparaisons.median
  const globalFond = calculerClassementGlobalDomaines(median, 'fond')
  const globalForme = calculerClassementGlobalDomaines(median, 'forme')

  const candidats = CANDIDATS.map((cand) => {
    const slug = SLUG_PAR_CANDIDAT[cand.id]
    const ligne = globalFond.lignes.find((l) => l.id === cand.id)!
    const mention = mentionBaccalaureat(ligne.scoreFondExact)
    const depenses = cand.mesures
      .filter((m) => !m.transfertInterneApu && SENS_CATEGORIE[m.categorie] === 'depense')
      .reduce((s, m) => s + m.montantAnneePleine, 0)
    const recettes = cand.mesures
      .filter((m) => !m.transfertInterneApu && SENS_CATEGORIE[m.categorie] === 'recette')
      .reduce((s, m) => s + m.montantAnneePleine, 0)

    return {
      id: cand.id,
      slug,
      nom: cand.nom,
      nomCourt: cand.nomCourt,
      parti: cand.parti,
      urlHtml: urlAbsolue(base, urlCandidat(cand.id)),
      urlMarkdown: `${base}/llms/candidats/${slug}.md`,
      rangFondMedian: ligne.rang,
      noteFondSur20Median: Number((ligne.scoreFondExact / 5).toFixed(2)),
      noteFormeSur20: Number((ligne.scoreFormeExact / 5).toFixed(2)),
      mentionFond: mention.label,
      resumePoints: cand.resumePoints,
      chiffrageSynthese: {
        nbMesures: cand.mesures.length,
        depensesAnneePleineMd: Number(depenses.toFixed(2)),
        recettesAnneePleineMd: Number(recettes.toFixed(2)),
      },
    }
  })

  const domaines = CATEGORIES_PROGRAMMES.map((cat) => {
    const slug = SLUG_PAR_CATEGORIE[cat.id]
    return {
      id: cat.id,
      slug,
      label: cat.label,
      description: cat.description,
      urlHtml: urlAbsolue(base, urlCategorieProgramme(cat.id)),
      urlMarkdown: `${base}/llms/programmes/${slug}.md`,
      nbAxes: cat.axes.length,
      axes: cat.axes.map((a) => ({
        id: a.id,
        libelle: a.libelle,
        descriptionCourte: a.descriptionCourte,
      })),
      dimensionsFond: cat.dimensionsFond.map((d) => ({
        id: d.id,
        code: d.code,
        libelle: d.libelle,
        poids: d.poids,
      })),
    }
  })

  const macroGlobal = (sc: ScenarioExecution) =>
    calculerClassement(comparaisons[sc], 'global', '2027-2035').lignes.map((l) => ({
      rang: l.rang,
      id: l.id,
      nom: l.nom,
      scoreGlobal: Number(l.valeurPrincipale.toFixed(2)),
      croissanceMoyPct: Number(l.metriques.croissance.toFixed(3)),
      chomageMoyPct: Number(l.metriques.chomage.toFixed(2)),
      deficitMoyPct: Number(l.metriques.deficit.toFixed(2)),
      dette2035Pct: Number(l.metriques.dette.toFixed(2)),
      pouvoirAchat2035: Number(l.metriques.pouvoirAchat.toFixed(2)),
    }))

  const classementsParDomaine: DonneesExportJson['classementsParDomaine'] = {}
  for (const cat of CATEGORIES_PROGRAMMES) {
    const res = calculerClassementDomaine(median, cat.id, 'fond')
    classementsParDomaine[cat.id] = res.lignes.map((l) => ({
      rang: l.rang,
      candidatId: l.id,
      nom: l.nom,
      noteFondSur20: Number((l.scoreFondExact / 5).toFixed(2)),
      noteFormeSur20: Number((l.scoreFormeExact / 5).toFixed(2)),
    }))
  }

  const trajectoires = (sc: ScenarioExecution) => {
    const comp = comparaisons[sc]
    const entrees = [comp.baseline, ...comp.candidats].map((s) => [
      s.id as SerieId,
      { nom: s.nom, points: s.points },
    ])
    return Object.fromEntries(entrees) as Record<
      SerieId,
      { nom: string; points: readonly PointAnnuel[] }
    >
  }

  return {
    schemaVersion: '1.0.0',
    dateVerification: DATE_VERIFICATION,
    datePublication: DATE_PUBLICATION_ISO,
    dateModification: obtenirDateModificationIso(),
    siteUrl: base,
    parentSiteUrl: PARENT_SITE_URL,
    license: LICENSE_URL,
    disclaimer: MENTION_NEUTRALITE_EXPORT,
    registreIndexUrl: `${base}/registre/index.json`,
    registreUrlTemplate: `${base}/registre/{candidatId}/{domaineId}.json`,
    scenarios: SCENARIOS_EXECUTION,
    candidats,
    domaines,
    classementGlobal: {
      fondMedian: globalFond.lignes.map((l) => ({
        rang: l.rang,
        candidatId: l.id,
        nom: l.nom,
        parti: l.parti,
        noteSur20: Number((l.scoreExact / 5).toFixed(2)),
        scoreSur100: Number(l.scoreExact.toFixed(2)),
      })),
      forme: globalForme.lignes.map((l) => ({
        rang: l.rang,
        candidatId: l.id,
        nom: l.nom,
        parti: l.parti,
        noteSur20: Number((l.scoreExact / 5).toFixed(2)),
        scoreSur100: Number(l.scoreExact.toFixed(2)),
      })),
      macroGlobal2027_2035: {
        median: macroGlobal('median'),
        rupture: macroGlobal('rupture'),
        '100': macroGlobal('100'),
      },
    },
    classementsParDomaine,
    trajectoiresMacro: {
      median: trajectoires('median'),
      rupture: trajectoires('rupture'),
      '100': trajectoires('100'),
    },
  }
}
