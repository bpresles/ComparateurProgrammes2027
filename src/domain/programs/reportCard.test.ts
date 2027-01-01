import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { PROGRAM_CATEGORIES, THEMATIC_PROGRAMS } from '../../adapters/secondary/static/data/thematicPrograms'
import type { SubstanceDimensionSubScore } from './types'
import { createTestModules } from '../../composition/testHelper'

const _t = createTestModules()
const { computeComparison } = _t
const { buildReportCard, estBasseParChiffresSimules: isLoweredBySimulatedNumbers } = _t.reportCard
const { computeGlobalDomainRanking } = _t.domainRanking

describe('Bulletin de notes par candidat', () => {
  const cmp = computeComparison('median')

  it('reprend la note globale et le rang du classement, avec un paragraphe d’appréciation', () => {
    const classement = computeGlobalDomainRanking(cmp, 'fond')
    for (const cand of CANDIDATES) {
      const b = buildReportCard(cmp, cand.id, 'fond')
      const ligne = classement.rows.find((l) => l.id === cand.id)!
      expect(b.scoreOutOf100).toBeCloseTo(ligne.exactScore, 9)
      expect(b.scoreOutOf20).toBeCloseTo(ligne.exactScore / 5, 9)
      expect(b.rank).toBe(ligne.rank)
      expect(b.reportCard.length).toBeGreaterThan(40)
    }
  })

  it('fournit les 10 domaines avec note sur 20, appréciation et listes bornées', () => {
    for (const mode of ['fond', 'forme'] as const) {
      const b = buildReportCard(cmp, 'melenchon', mode)
      expect(b.domains.map((d) => d.id)).toEqual(PROGRAM_CATEGORIES.map((c) => c.id))
      for (const d of b.domains) {
        expect(d.scoreOutOf20).toBeGreaterThanOrEqual(0)
        expect(d.scoreOutOf20).toBeLessThanOrEqual(20)
        expect(d.positives.length).toBeLessThanOrEqual(6)
        expect(d.negative.length).toBeLessThanOrEqual(6)
        expect(d.reportCard.length).toBeGreaterThan(0)
        expect(d.reportCard).not.toContain(`${d.label} —`)
      }
    }
  })

  it('moyenne des notes de domaine = note globale', () => {
    const b = buildReportCard(cmp, 'philippe', 'fond')
    const moyenne = b.domains.reduce((a, d) => a + d.scoreOutOf100, 0) / b.domains.length
    expect(moyenne).toBeCloseTo(b.scoreOutOf100, 9)
  })

  it('Mélenchon : l’exit tax atténue l’érosion d’assiette (point négatif) sans réintroduire de contrainte juridique en Fond', () => {
    const eco = buildReportCard(cmp, 'melenchon', 'fond').domains.find((d) => d.id === 'economie')!
    const isf = eco.negative.find((p) => p.title.startsWith('ISF climatique'))
    expect(isf?.detail).toContain('Atténué par')
    expect(isf?.detail).toContain('exit tax')
    expect(eco.reportCard).not.toContain('Sur le plan juridique')
  })

  it('« attenuePar » n’est renseigné que sur des impacts négatifs, avec un texte non vide', () => {
    let nb = 0
    for (const donnees of Object.values(THEMATIC_PROGRAMS)) {
      for (const mesures of Object.values(donnees.measuresByCandidate)) {
        for (const m of mesures) {
          for (const imp of m.substanceImpacts ?? []) {
            if (imp.mitigatedBy === undefined) continue
            nb += 1
            expect(imp.amplitude).toBeLessThan(0)
            expect(imp.mitigatedBy.trim().length).toBeGreaterThan(15)
          }
        }
      }
    }
    expect(nb).toBeGreaterThan(0)
  })

  it('n’affiche aucune référence d’axe dans les textes du bulletin', () => {
    const RE = /\b(?:ecol|eco|cul|def|dem|edu|emp|fin|ret|san)-\d{1,2}\b/
    for (const cand of CANDIDATES) {
      for (const mode of ['fond', 'forme'] as const) {
        const b = buildReportCard(cmp, cand.id, mode)
        expect(b.reportCard).not.toMatch(RE)
        for (const d of b.domains) {
          expect(d.reportCard).not.toMatch(RE)
          for (const pt of [...d.positives, ...d.negative]) {
            expect(pt.title).not.toMatch(RE)
            expect(pt.detail ?? '').not.toMatch(RE)
          }
        }
      }
    }
  })
})

describe('Ouverture d’un domaine très insuffisant', () => {
  const OUVERTURE_CHIFFRES_SIMULES_ATTENDUE =
    'Chapitre très insuffisant : la trajectoire simulée à partir des mesures proposées conduit à des résultats très éloignés du niveau attendu.'

  const dim = (score: number, max: number, simulee = false) =>
    ({ score, max, macroDetail: simulee ? [] : undefined }) as unknown as SubstanceDimensionSubScore

  it.each([
    ['aucune dimension simulée', [dim(5, 50), dim(5, 50)], false],
    ['mesures à 25/100 (limite) et simulation basse', [dim(-10, 50, true), dim(12.5, 50)], true],
    ['mesures sous 25/100', [dim(-10, 50, true), dim(12, 50)], false],
    ['domaine entièrement simulé', [dim(-10, 100, true)], true],
  ] as const)('%s : %#', (_, dimensions, attendu) => {
    expect(isLoweredBySimulatedNumbers(dimensions)).toBe(attendu)
  })

  it('attribue la note de finances publiques de D. Lisnard aux chiffres simulés', () => {
    const cmp = computeComparison('median')
    const domaine = buildReportCard(cmp, 'lisnard').domains.find((d) => d.id === 'finances_publiques')!
    expect(domaine.notice.level).toBe('tres-insuffisant')
    expect(domaine.reportCard).toStartWith(OUVERTURE_CHIFFRES_SIMULES_ATTENDUE)
    expect(domaine.reportCard).not.toContain('quasiment pas traité')
  })
})

describe('Qualité linguistique, typographique et factuelle des bulletins', () => {
  const scenarios = ['median', 'rupture', '100'] as const
  const modes = ['fond', 'forme'] as const

  it('respecte les règles typographiques, grammaticales et d’accord sur tous les candidats, domaines, modes et scénarios', () => {
    const fautes: string[] = []
    const domainesSansArticle =
      /\bsur (?:économie|emploi|écologie|éducation|santé|retraite|démocratie|culture|défense|sécurité|justice|immigration|famille|société|logement|territoires)(?=$|[\s,;:.)])/i
    const sigleDecapitalise = /\b[a-z][A-Z]{2,}/
    const notesInternes = [
      'Contraire du précédent',
      'Symétrique du précédent',
      'Symétrique atténué',
      'Symétrique de l’augmentation',
      'Plafond des orientations',
      'aucune preuve recueillie, 0',
      'la proposition sur ',
      'ce montant',
      'aurait dû être traité',
    ]

    for (const sc of scenarios) {
      const cmp = computeComparison(sc)
      for (const cand of CANDIDATES) {
        const estFeminin = cand.id === 'lepen' || cand.id === 'polony'
        for (const mode of modes) {
          const b = buildReportCard(cmp, cand.id, mode)
          const textes: { label: string; texte: string; sansPositif?: boolean }[] = [
            { label: `${sc}/${mode}/${cand.id}/general`, texte: b.reportCard },
            ...b.domains.map((d) => ({
              label: `${sc}/${mode}/${cand.id}/${d.id}`,
              texte: d.reportCard,
              sansPositif: mode === 'fond' && d.positives.length === 0,
            })),
          ]

          for (const { label, texte, sansPositif } of textes) {
            if (/mise en oeuvre/i.test(texte)) fautes.push(`${label}: « mise en oeuvre » sans œ`)
            if (texte.includes("'")) fautes.push(`${label}: apostrophe droite`)
            if (texte.includes('…')) fautes.push(`${label}: troncature « … »`)
            if (/\.\.|,,|«\s*«|»\s*»|:\s*:|\s—\s*\./.test(texte)) {
              fautes.push(`${label}: double ponctuation`)
            }
            if (/\bet al\.\s*$/.test(texte) || /\bet al\.(?!\s*[,;()\d])/.test(texte)) {
              fautes.push(`${label}: « et al. » suspect`)
            }
            // Deux-points suivi d'une majuscule hors citation/sigle/nom propre autorisé
            const colons = [...texte.matchAll(/ : ([A-ZÉÈÊÀÂÎÏÔÙÛÇ][^\s,;.]*)/g)]
            for (const m of colons) {
              const mot = m[1]!
              const estSigle = (mot.match(/[A-ZÀ-ÖØ-Þ]/g) ?? []).length >= 2
              const estNomPropre = /^(?:Insee|Inserm|France|Europe|Espagne|Allemagne|Danemark|Bordeaux|Paris|Strasbourg|Antilles|Pharmacie|Cour|État|Sénat|Parlement|Constitution|Sécurité|Parcoursup|MaPrimeRénov’|Visale|Airbnb|Kleven|Piketty|Schmieder|Bozio|Fack|Cagé|Lijphart|Keller|Barr|Cahuc|Jarvis|Douenne|Pisani-Ferry|Collinson|Kholodilin|Martin|Dabla-Norris|Haavelmo|Pollak|Or|Juhász|Benhamou|Evin-Stefanini|Autorité|Outre-mer|Union|République|Conseil)$/.test(mot)
              if (!estSigle && !estNomPropre) {
                fautes.push(`${label}: majuscule après deux-points « : ${mot} »`)
              }
            }
            if (/maîtrisés|pèsent le plus|Le jury précise enfin|— «[^»]+» :|les retraites \([^)]*retraites\)|l’équilibre des régimes\./.test(texte)) {
              fautes.push(`${label}: tournure grammaticale ou stylistique régressive`)
            }
            // Vérification des atténuations : tout syntagme nominal doit débuter par un déterminant
            for (const att of texte.matchAll(/partiellement atténué par un élément du programme : ([^.]+)\./g)) {
              if (!/^(?:le |la |l’|les |un |une |des )/.test(att[1]!)) {
                fautes.push(`${label}: atténuation sans article « ${att[1]} »`)
              }
            }
            if (texte.includes('retrait nucléaire')) {
              fautes.push(`${label}: « retrait nucléaire » au lieu de « retrait du nucléaire »`)
            }
            if (/une mesure suppose [^—.,]+(?:des évolutions possibles|autant de préalables)/.test(texte)) {
              fautes.push(`${label}: accord juridique pluriel sur une seule mesure`)
            }
            if (/(?:S’y ajoute|On relève également|Le programme comporte aussi) la mesure «[^»]+»\.\s*Cette même mesure/.test(texte)) {
              fautes.push(`${label}: pronom ambigu « Cette même mesure »`)
            }
            if (/niveau de détail encore inégal\)\.\s*En revanche/.test(texte)) {
              fautes.push(`${label}: connecteur « En revanche » contradictoire en mode forme`)
            }
            const tournuresProscrites = [
              'tient la route',
              'ressort autour de',
              'd’où la moitié du poids',
              'par cette note',
              'reste à finir',
              'corpus ancien',
              'aucun crédit pour la natalité',
              'moyenne supérieure',
              'coûts réseaux/stockage',
              'documentaire/fiction',
            ]
            for (const tp of tournuresProscrites) {
              if (texte.includes(tp)) {
                fautes.push(`${label}: tournure proscrite « ${tp} »`)
              }
            }
            // Esperluette interdite hors citations d'auteurs (« Bozio & Wasmer »)
            const esperluettes = [...texte.matchAll(/(.{0,20}) & (.{0,20})/g)]
            for (const m of esperluettes) {
              if (!/[A-ZÀ-ÖØ-Þ][\wÀ-ÿ-]+\s*$/.test(m[1]!) || !/^[A-ZÀ-ÖØ-Þ][\wÀ-ÿ-]+/.test(m[2]!)) {
                fautes.push(`${label}: esperluette hors citation « ${m[0]} »`)
              }
            }
            if (/en les /i.test(texte)) fautes.push(`${label}: « en les »`)
            if (domainesSansArticle.test(texte)) fautes.push(`${label}: domaine sans article après « sur »`)
            if (sigleDecapitalise.test(texte)) fautes.push(`${label}: sigle décapitalisé`)
            if (/\b[01] axes chiffrés\b/i.test(texte)) fautes.push(`${label}: « 0/1 axes chiffrés »`)
            if (estFeminin && /\ble candidat\b/i.test(texte)) {
              fautes.push(`${label}: « le candidat » pour une candidate`)
            }
            if (!estFeminin && /\bla candidate\b/i.test(texte)) {
              fautes.push(`${label}: « la candidate » pour un candidat`)
            }
            if (sansPositif && /\bEn revanche\b/.test(texte)) {
              fautes.push(`${label}: « En revanche » sans point positif préalable`)
            }
            for (const note of notesInternes) {
              if (texte.includes(note)) fautes.push(`${label}: tournure proscrite « ${note} »`)
            }
            if (mode === 'forme' && (/Vecteur juridique \(60 %\)/.test(texte) || /\(60 %\)/.test(texte))) {
              fautes.push(`${label}: fuite technique « (60 %) » en mode forme`)
            }
          }
        }
      }
    }

    expect(fautes).toEqual([])
  })

  it('préserve la cohérence factuelle des appréciations générales, des audits et du périmètre Polony', () => {
    const cmp = computeComparison('median')

    for (const cand of CANDIDATES) {
      const bFond = buildReportCard(cmp, cand.id, 'fond')
      expect(bFond.reportCard).not.toContain('le chiffrage et la complétude des réponses')
      // En mode fond, chaque domaine faible cité dans l'appréciation générale référence un point négatif (si existant)
      const faibles = [...bFond.domains]
        .sort((a, b) => b.scoreOutOf100 - a.scoreOutOf100)
        .slice(-2)
        .reverse()
        .filter((d) => d.scoreOutOf100 < 50)
      for (const f of faibles) {
        if (f.negative.length > 0 && f.positives.length > 0 && f.negative[0]!.title !== f.positives[0]!.title) {
          expect(bFond.reportCard).not.toContain(`(${f.positives[0]!.title})`)
        }
      }
    }

    // Glucksmann en finances publiques : le point faible cité est la dette ou le déficit, jamais la suppression des niches
    const gluck = buildReportCard(cmp, 'glucksmann', 'fond')
    expect(gluck.reportCard).toMatch(/les finances publiques \((?:le déficit|la dette)/)
    expect(gluck.reportCard).not.toContain('Suppression des niches inefficaces et polluantes')

    // Mélenchon : la fraude fiscale confirmée n'est jamais présentée comme contestée ; 1 seul chiffrage hors fourchette (PFU)
    const mel = buildReportCard(cmp, 'melenchon', 'fond')
    expect(mel.reportCard).toContain('retient un chiffrage corrigé sur une mesure phare')
    expect(mel.reportCard).not.toContain('Sur le plan de la méthode')
    const melFin = mel.domains.find((d) => d.id === 'finances_publiques')!
    expect(melFin.reportCard).not.toContain('Lutte contre la fraude fiscale')

    // Retailleau : 2 chiffrages hors fourchette, Le Pen : 12 chiffrages hors fourchette
    expect(buildReportCard(cmp, 'retailleau', 'fond').reportCard).toContain('retient des chiffrages corrigés sur 2 mesures phares')
    expect(buildReportCard(cmp, 'lepen', 'fond').reportCard).toContain('retient des chiffrages corrigés sur 12 mesures phares')
    expect(buildReportCard(cmp, 'lepen', 'forme').reportCard).toContain('relève 12 chiffrages hors de la fourchette plausible')

    // Polony : réserve de périmètre documentaire partiel
    expect(buildReportCard(cmp, 'polony', 'fond').reportCard).toContain('périmètre documentaire partiel')
    expect(buildReportCard(cmp, 'polony', 'forme').reportCard).toContain('périmètre documentaire partiel')
  })
})
