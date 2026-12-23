import { CANDIDATS } from '../data/candidats'
import { CATEGORIES_PROGRAMMES, CATEGORIES_PROGRAMMES_PAR_ID } from '../data/programmesThematiques'
import { fmtNombre, mentionBaccalaureat, type MentionBac, type NiveauMention } from '../lib/format'
import { calculerClassementGlobalDomaines } from './classementDomaines'
import type { ComparaisonComplete } from './comparateur'
import type {
  CategorieProgrammeId,
  EvaluationCategorie,
  ModeEvaluation,
  SousNoteDimensionFond,
} from './programmesTypes'
import type { CandidatId } from './types'

/** Un élément de la colonne « Points positifs » ou « Points négatifs ». */
export interface PointBulletin {
  titre: string
  detail?: string
}

export interface BulletinDomaine {
  id: CategorieProgrammeId
  label: string
  noteSur100: number
  noteSur20: number
  mention: MentionBac
  positifs: readonly PointBulletin[]
  negatifs: readonly PointBulletin[]
  appreciation: string
}

export interface BulletinCandidat {
  candidatId: CandidatId
  nom: string
  parti: string
  couleurVar: string
  mode: ModeEvaluation
  rang: number
  noteSur100: number
  noteSur20: number
  mention: MentionBac
  appreciation: string
  domaines: readonly BulletinDomaine[]
}

const MAX_POINTS = 6
/** Au-dessus de ce ratio score/max, un sous-critère compte comme favorable ; en dessous de SEUIL_BAS, défavorable. */
const SEUIL_HAUT = 0.6
const SEUIL_BAS = 0.4

/** Phrase d'ouverture du correcteur selon la mention. */
const OUVERTURE: Record<NiveauMention, string> = {
  felicitations: 'Programme remarquable, qui mérite les félicitations du jury.',
  'tres-bien': 'Très beau programme, solide et cohérent.',
  bien: 'Bon programme, sérieux dans l’ensemble.',
  'assez-bien': 'Programme honnête, mais encore inégal.',
  passable: 'Programme juste passable : le minimum est atteint, sans plus.',
  insuffisant: 'Programme insuffisant : trop de lacunes pour valider le niveau attendu.',
  'tres-insuffisant': 'Programme très insuffisant : le sujet n’est quasiment pas traité.',
}

const OUVERTURE_CHIFFRES_SIMULES =
  'Programme très insuffisant : le résultat simulé est très loin du niveau attendu.'

const CONSEIL: Record<NiveauMention, string> = {
  felicitations: 'Peu de marges de progression, à condition de tenir ces engagements dans la durée.',
  'tres-bien': 'Il manque peu de choses pour atteindre l’excellence.',
  bien: 'Quelques précisions supplémentaires permettraient de viser plus haut.',
  'assez-bien': 'Davantage de rigueur et de précision sont attendues pour progresser.',
  passable: 'Un travail de fond est nécessaire pour convaincre.',
  insuffisant: 'Il faut reprendre l’ensemble du raisonnement avant de prétendre à la moyenne.',
  'tres-insuffisant': 'Il faut tout reprendre depuis le début.',
}

function liste(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`
}

function minuscule(texte: string): string {
  return texte.charAt(0).toLowerCase() + texte.slice(1)
}

/**
 * Extrait les éléments qui ont fait monter ou descendre la note d'un domaine, selon le mode actif :
 * - « fond » : mesures à impact documenté (positif / négatif) et sous-critères macro, inaction pénalisée ;
 * - « forme » : précision, chiffrage et faisabilité (F1/F2/F3) et axes non documentés.
 */
function extrairePoints(
  ev: EvaluationCategorie,
  mode: ModeEvaluation,
): { positifs: PointBulletin[]; negatifs: PointBulletin[] } {
  type Entree = { p: PointBulletin; poids: number; estMesure?: boolean; toujoursAffiche?: boolean }
  const positifs: Entree[] = []
  const negatifs: Entree[] = []

  if (mode === 'fond') {
    for (const dim of ev.evaluationFond.dimensions) {
      for (const imp of dim.impactsAppliques) {
        if (imp.contributionPonderee === 0) continue
        const point = {
          titre: imp.libelle ?? imp.mesureTitre,
          detail: `${imp.justification}${
            imp.contributionPonderee < 0 && imp.attenuePar ? ` Atténué par : ${imp.attenuePar}.` : ''
          } (${dim.libelle})`,
        }
        const cible = imp.contributionPonderee > 0 ? positifs : negatifs
        cible.push({
          p: point,
          poids: Math.abs(imp.contributionPonderee),
          estMesure: true,
        })
      }
      // Dimension mixte (ni entièrement simulée, ni entièrement fondée sur les mesures) : la ligne simulée
      // figure toujours au bulletin, à côté des mesures, du côté où la place sa note.
      const mixte = !dim.estMacro && dim.detailMacro !== undefined
      for (const m of dim.detailMacro ?? []) {
        if (mixte) {
          const cible = m.score >= m.max / 2 ? positifs : negatifs
          cible.push({
            p: {
              titre: m.libelle,
              detail: `${fmtNombre(m.score, 1)}/${m.max} points. ${m.detail} (${dim.libelle})`,
            },
            poids: Math.max(m.score, m.max - m.score),
            toujoursAffiche: true,
          })
          continue
        }
        const ratio = m.max > 0 ? m.score / m.max : 0.5
        if (ratio >= SEUIL_HAUT)
          positifs.push({ p: { titre: m.libelle }, poids: ratio * m.max })
        else if (ratio <= SEUIL_BAS)
          negatifs.push({ p: { titre: m.libelle }, poids: (1 - ratio) * m.max })
      }
      if (dim.penaliteInactionAppliquee) {
        negatifs.push({
          p: {
            titre: `Statu quo assumé sur « ${dim.libelle} »`,
            detail: 'Une pénalité d’inaction (−10 %) s’applique face à un problème structurel non traité par choix programmatique.',
          },
          poids: 0.5,
        })
      }
    }
  } else {
    for (const pilier of ev.evaluationFormelle.piliers) {
      const ratio = pilier.score / pilier.max
      const point = { titre: pilier.titre, detail: pilier.description }
      if (ratio >= SEUIL_HAUT) positifs.push({ p: point, poids: ratio })
      else if (ratio <= SEUIL_BAS) negatifs.push({ p: point, poids: 1 - ratio })
    }
    const nbAxes = CATEGORIES_PROGRAMMES_PAR_ID[ev.categorieId].axes.length
    const manquants = nbAxes - ev.ratios.axesDocumentes
    if (manquants > 0) {
      negatifs.push({
        p: {
          titre: `${manquants} axe${manquants > 1 ? 's' : ''} sur ${nbAxes} non documenté${manquants > 1 ? 's' : ''}`,
          detail: 'Aucune proposition retrouvée dans les sources publiques.',
        },
        poids: manquants / nbAxes,
      })
    }
  }

  const trier = (l: Entree[]) => {
    const tries = [...l].sort((a, b) => b.poids - a.poids)
    // Préserver les mesures concrètes dans le bulletin : au plus quatre places leur sont réservées,
    // le solde allant aux signaux macro/inaction. Les nouveaux détails distributionnels ne doivent
    // pas évincer silencieusement une mesure comme l'exit tax.
    const mesures = tries.filter((x) => x.estMesure).slice(0, 4)
    const autres = tries
      .filter((x) => !x.estMesure)
      .sort((a, b) => Number(b.toujoursAffiche ?? false) - Number(a.toujoursAffiche ?? false))
      .slice(0, MAX_POINTS - mesures.length)
    return [...mesures, ...autres]
      .sort((a, b) => b.poids - a.poids)
      .slice(0, MAX_POINTS)
      .map((x) => x.p)
  }
  return { positifs: trier(positifs), negatifs: trier(negatifs) }
}

/**
 * Vrai si la note vient des chiffres simulés : hors dimensions calculées sur la trajectoire (en tout
 * ou partie), les mesures évaluées ne sont pas elles-mêmes « très insuffisantes ».
 */
export function estBasseParChiffresSimules(dimensions: readonly SousNoteDimensionFond[]): boolean {
  const mesures = dimensions.filter((d) => d.detailMacro === undefined)
  if (mesures.length === dimensions.length) return false
  const max = mesures.reduce((a, d) => a + d.max, 0)
  if (max === 0) return true
  const note = (mesures.reduce((a, d) => a + d.score, 0) / max) * 100
  return mentionBaccalaureat(note).niveau !== 'tres-insuffisant'
}

function ouvertureDomaine(mention: MentionBac, simulee: boolean): string {
  return mention.niveau === 'tres-insuffisant' && simulee
    ? OUVERTURE_CHIFFRES_SIMULES
    : OUVERTURE[mention.niveau]
}

function appreciationDomaine(
  ouverture: string,
  mention: MentionBac,
  positifs: readonly PointBulletin[],
  negatifs: readonly PointBulletin[],
): string {
  const parties = [ouverture]
  if (positifs.length > 0) {
    parties.push(`Point fort : ${minuscule(positifs[0].titre).replace(/\.$/, '')}.`)
  }
  if (negatifs.length > 0) {
    parties.push(`À corriger : ${minuscule(negatifs[0].titre).replace(/\.$/, '')}.`)
  }
  parties.push(CONSEIL[mention.niveau])
  return parties.join(' ')
}

function appreciationGlobale(
  nom: string,
  rang: number,
  mention: MentionBac,
  meilleurs: readonly BulletinDomaine[],
  faibles: readonly BulletinDomaine[],
): string {
  const parties = [`${OUVERTURE[mention.niveau]} ${nom} termine ${rang === 1 ? '1er' : `${rang}e`} sur ${CANDIDATS.length}.`]
  if (meilleurs.length > 0) {
    parties.push(`Les meilleurs résultats se trouvent en ${liste(meilleurs.map((d) => d.label))}.`)
  }
  if (faibles.length > 0) {
    parties.push(`Les points faibles se concentrent sur ${liste(faibles.map((d) => d.label))}.`)
  }
  parties.push(CONSEIL[mention.niveau])
  return parties.join(' ')
}

/** Construit le bulletin de notes complet (note globale + domaines) d'un candidat. */
export function construireBulletin(
  comparaison: ComparaisonComplete,
  candidatId: CandidatId,
  mode: ModeEvaluation = 'fond',
): BulletinCandidat {
  const classement = calculerClassementGlobalDomaines(comparaison, mode)
  const ligne = classement.lignes.find((l) => l.id === candidatId)
  if (!ligne) throw new Error(`Candidat inconnu : ${candidatId}`)

  const domaines: BulletinDomaine[] = CATEGORIES_PROGRAMMES.map((cat) => {
    const ev = ligne.parCategorie[cat.id]
    const noteSur100 =
      mode === 'fond' ? ev.evaluationFond.sommeExacte : ev.evaluationFormelle.sommeExacte
    const mention = mentionBaccalaureat(noteSur100)
    const { positifs, negatifs } = extrairePoints(ev, mode)
    const simulee = mode === 'fond' && estBasseParChiffresSimules(ev.evaluationFond.dimensions)
    return {
      id: cat.id,
      label: cat.label,
      noteSur100,
      noteSur20: noteSur100 / 5,
      mention,
      positifs,
      negatifs,
      appreciation: appreciationDomaine(ouvertureDomaine(mention, simulee), mention, positifs, negatifs),
    }
  })

  const mention = mentionBaccalaureat(ligne.scoreExact)
  const parNote = [...domaines].sort((a, b) => b.noteSur100 - a.noteSur100)
  const meilleurs = parNote.slice(0, 2).filter((d) => d.noteSur100 >= 50)
  const faibles = parNote
    .slice(-2)
    .reverse()
    .filter((d) => d.noteSur100 < 50 && !meilleurs.includes(d))

  return {
    candidatId,
    nom: ligne.nom,
    parti: ligne.parti,
    couleurVar: ligne.couleurVar,
    mode,
    rang: ligne.rang,
    noteSur100: ligne.scoreExact,
    noteSur20: ligne.scoreExact / 5,
    mention,
    appreciation: appreciationGlobale(ligne.nom, ligne.rang, mention, meilleurs, faibles),
    domaines,
  }
}
