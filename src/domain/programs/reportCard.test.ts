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

  it('garantit la cohérence systématique entre prose et puces positives/négatives sur les 252 cartes (rupture, median et 100)', () => {
    const incoherences: string[] = []

    for (const sc of ['rupture', 'median', '100'] as const) {
      const cmp = computeComparison(sc)
      for (const cand of CANDIDATES) {
        const bForme = buildReportCard(cmp, cand.id, 'forme')
        for (const d of bForme.domains) {
          const ctx = `${sc}/forme/${cand.id}/${d.id}`
          const titresPos = d.positives.map((p) => p.title)
          const titresNeg = d.negative.map((p) => p.title)

          if (new Set(titresPos).size !== titresPos.length) {
            incoherences.push(`${ctx}: doublon de titre dans positives`)
          }
          if (new Set(titresNeg).size !== titresNeg.length) {
            incoherences.push(`${ctx}: doublon de titre dans negative`)
          }

          for (const pt of [...d.positives, ...d.negative]) {
            if (pt.detail?.includes('..')) {
              incoherences.push(`${ctx}: double point « .. » dans detail (${pt.title})`)
            }
            if (pt.detail?.includes("'")) {
              incoherences.push(`${ctx}: apostrophe droite dans detail (${pt.title})`)
            }
            const mVerrou = pt.title.match(/^Préalables juridiques \((\d+) mesures\)$/)
            if (mVerrou) {
              const attendu = Number.parseInt(mVerrou[1]!, 10)
              const occurrences = [
                ...(pt.detail ?? '').matchAll(/\b(?:(\d+) mesures|une mesure) suppose(?:nt)?\b/gi),
              ]
              const somme = occurrences.reduce(
                (acc, m) => acc + (m[1] ? Number.parseInt(m[1], 10) : 1),
                0,
              )
              if (somme !== attendu) {
                incoherences.push(
                  `${ctx}: somme des verrous juridiques = ${somme} au lieu de ${attendu}`,
                )
              }
            }
          }

          if (
            /suppose(?:nt)? (?:une révision de la Constitution|un accord européen|une négociation avec les partenaires sociaux)/.test(
              d.reportCard,
            ) &&
            !titresNeg.some((t) => /^Préalable(?:s)? juridique(?:s)?/.test(t))
          ) {
            incoherences.push(`${ctx}: verrou juridique en prose absent de negative`)
          }

          if (
            /(?:contraintes administratives et industrielles majeures|capacités administratives et industrielles fortement limitées|tensions de montée en charge|tensions notables de capacité)/i.test(
              d.reportCard,
            ) &&
            !titresNeg.some(
              (t) =>
                t === 'Contraintes administratives et industrielles majeures' ||
                t === 'Tensions de capacité de mise en œuvre',
            )
          ) {
            incoherences.push(`${ctx}: contrainte de capacité en prose absente de negative`)
          }

          if (
            /(?:hors de la fourchette plausible|relève des incertitudes sur)/.test(d.reportCard) &&
            !titresNeg.some(
              (t) => t.startsWith('Chiffrage hors fourchette :') || t.startsWith('Chiffrage contesté :'),
            )
          ) {
            incoherences.push(`${ctx}: audit en prose absent de negative`)
          }

          if (
            /(?:demeurent? (?:elles aussi )?limitée|aucun des \d+ axes.*ne comporte de chiffrage|seul 1 axe sur \d+.*est chiffré)/i.test(
              d.reportCard,
            )
          ) {
            if (titresPos.includes('Rigueur et crédibilité du chiffrage')) {
              incoherences.push(`${ctx}: F2 critiqué en prose mais présent dans positives`)
            }
            if (
              !titresNeg.some(
                (t) =>
                  t === 'Rigueur et crédibilité du chiffrage' ||
                  /non chiffré/.test(t) ||
                  t === 'Chiffrage partiel sur plusieurs axes budgétaires' ||
                  t.startsWith('Chiffrage hors fourchette :') ||
                  t.startsWith('Chiffrage contesté :'),
              )
            ) {
              incoherences.push(`${ctx}: F2 critiqué en prose absent de negative`)
            }
          }

          if (
            /(?:stade encore général|niveau de détail encore inégal|sans proposition identifiée|Aucun des \d+ axes|Seul 1 axe sur \d+ est documenté)/.test(
              d.reportCard,
            )
          ) {
            if (titresPos.some((t) => t.startsWith('Complétude et précision'))) {
              incoherences.push(`${ctx}: F1 critiqué en prose mais présent dans positives`)
            }
            if (
              !titresNeg.some(
                (t) =>
                  t.startsWith('Complétude et précision') ||
                  /non documenté/.test(t) ||
                  t.startsWith('Précision inégale'),
              )
            ) {
              incoherences.push(`${ctx}: F1 critiqué en prose absent de negative`)
            }
          }

          if (
            d.positives.length === 0 &&
            /la plupart des mesures sont précisées|la plupart des mesures sont chiffrées/.test(
              d.reportCard,
            )
          ) {
            incoherences.push(`${ctx}: positif annoncé en prose malgré positives vide`)
          }

          if (
            d.negative.length === 0 &&
            /(?:avec encore des manques|chiffrages manquants ou contestés|chiffrages restent à affiner)/.test(
              d.reportCard,
            )
          ) {
            incoherences.push(`${ctx}: défaut annoncé en prose malgré negative vide`)
          }
        }

        const bFond = buildReportCard(cmp, cand.id, 'fond')
        for (const d of bFond.domains) {
          const ctx = `${sc}/fond/${cand.id}/${d.id}`
          const titresPos = d.positives.map((p) => p.title)
          const titresNeg = d.negative.map((p) => p.title)

          if (new Set(titresPos).size !== titresPos.length) {
            incoherences.push(`${ctx}: doublon de titre dans positives`)
          }
          if (new Set(titresNeg).size !== titresNeg.length) {
            incoherences.push(`${ctx}: doublon de titre dans negative`)
          }

          for (const pt of [...d.positives, ...d.negative]) {
            if (pt.detail?.includes('..')) {
              incoherences.push(`${ctx}: double point « .. » dans detail (${pt.title})`)
            }
            if (pt.detail?.includes("'")) {
              incoherences.push(`${ctx}: apostrophe droite dans detail (${pt.title})`)
            }
          }

          if (
            d.negative.length === 0 &&
            /(?:réserves|points faibles|retrait sur|pénalisé|fragilisé|hors de la fourchette|incertitudes sur)/i.test(
              d.reportCard,
            )
          ) {
            incoherences.push(`${ctx}: réserve ou audit en prose malgré negative vide`)
          }

          if (
            d.positives.length === 0 &&
            /(?:vrais atouts|favorablement|positivement|point d’appui)/i.test(d.reportCard)
          ) {
            incoherences.push(`${ctx}: atout en prose malgré positives vide`)
          }
        }
      }
    }

    expect(incoherences).toEqual([])

    // Vérifications nominales ciblées en mode Qualité formelle et crédibilité (médian)
    const cmp = computeComparison('median')
    const melFin = buildReportCard(cmp, 'melenchon', 'forme').domains.find(
      (d) => d.id === 'finances_publiques',
    )!
    expect(melFin.positives.map((p) => p.title)).not.toContain('Rigueur et crédibilité du chiffrage')
    expect(melFin.negative.map((p) => p.title)).toContain(
      'Chiffrage hors fourchette : « Suppression du prélèvement forfaitaire unique (“flat tax”) »',
    )
    expect(melFin.negative.map((p) => p.title)).toContain('Préalables juridiques (5 mesures)')
    expect(melFin.negative.map((p) => p.title)).toContain(
      'Contraintes administratives et industrielles majeures',
    )

    const lpFin = buildReportCard(cmp, 'lepen', 'forme').domains.find(
      (d) => d.id === 'finances_publiques',
    )!
    expect(lpFin.positives.map((p) => p.title)).not.toContain('Rigueur et crédibilité du chiffrage')
    const lpFinAudit = lpFin.negative.find((p) => p.title.startsWith('Chiffrage hors fourchette :'))!
    expect(lpFinAudit.detail).toContain(
      '8 autres mesures sont également signalées par l’audit (sur 5 axes au total).',
    )
    expect(lpFin.negative.some((p) => p.title.startsWith('Préalables juridiques'))).toBe(true)
    expect(lpFin.negative.map((p) => p.title)).toContain(
      'Contraintes administratives et industrielles majeures',
    )

    const lpEco = buildReportCard(cmp, 'lepen', 'forme').domains.find((d) => d.id === 'ecologie')!
    expect(lpEco.positives.map((p) => p.title)).not.toContain('Rigueur et crédibilité du chiffrage')
    expect(lpEco.negative.some((p) => p.title.startsWith('Chiffrage hors fourchette :'))).toBe(true)
    expect(lpEco.negative.some((p) => p.title.startsWith('Préalables juridiques'))).toBe(true)
    expect(lpEco.reportCard).not.toContain('axes restés sommaires')

    const retDemForme = buildReportCard(cmp, 'retailleau', 'forme').domains.find(
      (d) => d.id === 'democratie',
    )!
    const retDemAudit = retDemForme.negative.find((p) =>
      p.title.startsWith('Chiffrage hors fourchette :'),
    )!
    expect(retDemAudit.detail).toContain('autre mesure est également signalée par l’audit sur ce même axe.')

    const retEco = buildReportCard(cmp, 'retailleau', 'forme').domains.find(
      (d) => d.id === 'economie',
    )!
    expect(retEco.positives.map((p) => p.title)).not.toContain(
      'Rigueur et crédibilité du chiffrage',
    )
    expect(retEco.negative.some((p) => p.title.startsWith('Chiffrage hors fourchette :'))).toBe(true)
    const retEcoVerrou = retEco.negative.find((p) => p.title === 'Préalables juridiques (6 mesures)')!
    expect(retEcoVerrou.detail).toContain('3 mesures supposent')
    expect(retEcoVerrou.detail).toContain('2 mesures supposent')
    expect(retEcoVerrou.detail).toContain('une mesure suppose')

    // Vérifications de fusion des mesures multi-dimensionnelles en mode Fond (rupture)
    const cmpRupture = computeComparison('rupture')
    const gluckDem = buildReportCard(cmpRupture, 'glucksmann', 'fond').domains.find(
      (d) => d.id === 'democratie',
    )!
    expect(new Set(gluckDem.positives.map((p) => p.title)).size).toBe(gluckDem.positives.length)
    expect(gluckDem.highlights.length).toBeGreaterThan(0)

    const lisRet = buildReportCard(cmpRupture, 'lisnard', 'fond').domains.find(
      (d) => d.id === 'retraite',
    )!
    const titresLisRet = lisRet.negative.map((p) => p.title)
    expect(
      titresLisRet.filter((t) => t === 'Retraite mixte : 3 points de cotisation en capitalisation obligatoire'),
    ).toHaveLength(1)
    expect(lisRet.highlights.length).toBeGreaterThan(0)

    const retDemFond = buildReportCard(cmpRupture, 'retailleau', 'fond').domains.find(
      (d) => d.id === 'democratie',
    )!
    const loiRecentree = retDemFond.negative.find(
      (p) => p.title === 'Loi recentrée sur les principes et contrôle préalable des normes',
    )!
    expect(loiRecentree.detail).not.toContain('..')
    expect(retDemFond.highlights.length).toBeGreaterThan(0)
  })
})
