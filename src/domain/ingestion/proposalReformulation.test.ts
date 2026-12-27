import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'bun:test'
import { REGISTRY_CANDIDATE_IDS } from '../../../scripts/sync-society-proposals'
import { PROPOSAL_DICTIONARY } from '../../adapters/secondary/static/data/proposalDictionary'
import { PROGRAM_CATEGORIES } from '../../adapters/secondary/static/data/thematicPrograms/categories'
import { parseWireMeasuresByAxis, type WireMeasuresByAxis } from '../registry/registry'
import { createTestModules } from '../../composition/testHelper'

const {
  anonymiserTexte: anonymizeText,
  isLeakFreeExplanation: isLeakFreeExplanation,
  isLeakFreeText: isLeakFreeText,
  reformulateFirstPerson: reformulateFirstPerson,
  reformulateProposal: reformulateProposal,
} = createTestModules().reformulation

const REGISTRE_DIR = join(import.meta.dirname, '..', '..', '..', 'public', 'registre')

describe('reformulationProposition (anonymisation & 1re personne épicène)', () => {
  it('traite correctement les branches syntaxiques A, B, C, D, E, E2 et F1–F5', () => {
    // Branche A : s'opposer à/au/aux
    expect(reformulateFirstPerson('S’opposer à la hausse de la TVA', 0)).toBe(
      'Je m’oppose à la hausse de la TVA.',
    )
    expect(reformulateFirstPerson('S’opposer aux fermetures de classes', 1)).toBe(
      'Je ne suis pas favorable aux fermetures de classes.',
    )

    // Branche B : négations
    expect(reformulateFirstPerson('Ne pas augmenter la durée du travail', 0)).toBe(
      'Je pense qu’il ne faut pas augmenter la durée du travail.',
    )
    expect(reformulateFirstPerson('Ne plus subventionner les énergies fossiles', 1)).toBe(
      'Je ne souhaite plus subventionner les énergies fossiles.',
    )
    expect(reformulateFirstPerson('N’accorder aucun nouveau permis minier', 0)).toBe(
      'Je souhaite n’accorder aucun nouveau permis minier.',
    )
    expect(reformulateFirstPerson('Ne jamais imposer plus que nécessaire', 1)).toBe(
      'Je pense qu’il faut ne jamais imposer plus que nécessaire.',
    )

    // Propositions coordonnées à l'infinitif (A, B, D)
    expect(
      reformulateFirstPerson(
        'S’opposer au paquet européen sur les réseaux et bâtir une coalition pro-nucléaire',
        0,
      ),
    ).toBe(
      'Je pense qu’il faut s’opposer au paquet européen sur les réseaux et bâtir une coalition pro-nucléaire.',
    )
    expect(
      reformulateFirstPerson('Refuser le canal Seine-Nord et préférer le port du Havre', 0),
    ).toBe('Je pense qu’il faut refuser le canal Seine-Nord et préférer le port du Havre.')
    expect(
      reformulateFirstPerson('Ne pas augmenter la TVA ; réduire les dépenses', 1),
    ).toBe('J’estime nécessaire de ne pas augmenter la TVA ; réduire les dépenses.')

    // Branche C : pronominal
    expect(reformulateFirstPerson('Se rapprocher des standards européens', 0)).toBe(
      'Je pense qu’il faut se rapprocher des standards européens.',
    )

    // Branche D : rejeter / refuser
    expect(reformulateFirstPerson('Rejeter les hausses d’impôts locaux', 0)).toBe(
      'Je refuse les hausses d’impôts locaux.',
    )
    expect(reformulateFirstPerson('Refuser le démantèlement du service public', 1)).toBe(
      'Je m’oppose au démantèlement du service public.',
    )

    // Branche E : infinitif affirmatif & variantes
    expect(reformulateFirstPerson('Renforcer les moyens de l’hôpital public', 0)).toBe(
      'Je souhaite renforcer les moyens de l’hôpital public.',
    )
    expect(reformulateFirstPerson('Alléger les charges des petites entreprises', 4)).toBe(
      'J’estime nécessaire d’alléger les charges des petites entreprises.',
    )
    expect(reformulateFirstPerson('Mieux former les enseignants du primaire', 2)).toBe(
      'J’aimerais mieux former les enseignants du primaire.',
    )

    // Branche E2 : circonstanciel initial + infinitif
    const e2 = reformulateFirstPerson(
      'En cas de crise, baisser temporairement les taxes sur l’énergie',
      0,
    )
    expect(e2).toBe('Je souhaite, en cas de crise, baisser temporairement les taxes sur l’énergie.')

    // Branche F1–F5 : groupes nominaux
    expect(reformulateFirstPerson('Aucune hausse des tarifs réglementés', 0)).toBe(
      'Je ne souhaite aucune hausse des tarifs réglementés.',
    )
    expect(reformulateFirstPerson('Aucune interruption brutale d’un droit social', 1)).toBe(
      'Je m’oppose à toute interruption brutale d’un droit social.',
    )
    expect(
      reformulateFirstPerson('Fonds régionaux permettant aux Régions d’investir', 0),
    ).toBe('Je souhaite des fonds régionaux permettant aux Régions d’investir.')
    expect(reformulateFirstPerson('Plus de moyens pour la justice civile', 0)).toBe(
      'Je souhaite plus de moyens pour la justice civile.',
    )
    expect(reformulateFirstPerson('Au moins deux médecins par bassin de vie', 1)).toBe(
      'Je suis favorable à au moins deux médecins par bassin de vie.',
    )
    expect(reformulateFirstPerson('Un plan national pour la rénovation des écoles', 0)).toBe(
      'Je souhaite un plan national pour la rénovation des écoles.',
    )
    expect(reformulateFirstPerson('Gratuité des transports pour les jeunes', 0)).toBe(
      'Je souhaite la gratuité des transports pour les jeunes.',
    )
    expect(reformulateFirstPerson('Accessibilité universelle des gares publiques', 0)).toBe(
      'Je souhaite l’accessibilité universelle des gares publiques.',
    )

    // Rejet de F avec deux-points, textes trop courts ou commençant par un chiffre
    expect(reformulateFirstPerson('Plan santé : urgences et hôpitaux', 0)).toBeNull()
    expect(reformulateFirstPerson('Bannir TikTok', 0)).toBeNull()
    expect(reformulateFirstPerson('35 heures rétablies dans la fonction publique', 0)).toBeNull()
  })

  it('gère correctement le h aspiré et les contractions', () => {
    const resHandicap = reformulateFirstPerson(
      'Améliorer l’accompagnement du handicap à l’école',
      4,
    )
    expect(resHandicap).toBe('J’estime nécessaire d’améliorer l’accompagnement du handicap à l’école.')

    const resHausse = reformulateFirstPerson('Hausser les salaires des soignants', 4)
    expect(resHausse).toBe('J’estime nécessaire de hausser les salaires des soignants.')
  })

  it('désambiguïse correctement l’homonymie « priorité nationale »', () => {
    const imm = anonymizeText('Inscrire la priorité nationale dans la Constitution', 'immigration')
    expect(imm).toContain('la priorité d’accès aux ressortissants français')
    expect(imm.toLowerCase()).not.toContain('priorité nationale')

    const sante = anonymizeText(
      'Santé mentale des jeunes priorité nationale : dépistage et suivi',
      'sante',
    )
    expect(sante).toContain('grande priorité publique')
    expect(sante.toLowerCase()).not.toContain('priorité nationale')

    const educ = anonymizeText(
      'Faire de l’anglais une priorité nationale du primaire au lycée',
      'education',
    )
    expect(educ).toContain('une grande priorité publique')
    expect(educ.toLowerCase()).not.toContain('priorité nationale')
  })

  it('neutralise de façon symétrique le vocabulaire marqué idéologiquement ou clivant et évite les doublons de verbes', () => {
    const colons = reformulateProposal(
      {
        measure: "Suspendre l'accord d'association UE-Israël et sanctionner les colons.",
        domain: 'affaires_etrangeres',
      },
      2,
    )
    expect(colons).not.toBeNull()
    expect(colons).toContain('Cisjordanie')
    expect(colons!.toLowerCase()).not.toContain('colons')

    const casSymetriques: readonly {
      measure: string
      domain: 'economie' | 'ecologie' | 'democratie' | 'finances_publiques' | 'securite' | 'justice' | 'immigration' | 'societe'
      interdit: RegExp
    }[] = [
      {
        measure: 'Taxe européenne sur les superprofits pétroliers et gaziers.',
        domain: 'economie',
        interdit: /superprofits/i,
      },
      {
        measure: 'Supprimer les avantages fiscaux des grandes entreprises et ultra-riches.',
        domain: 'finances_publiques',
        interdit: /ultra-riches/i,
      },
      {
        measure: 'Appliquer aux casseurs les mesures antiterroristes.',
        domain: 'securite',
        interdit: /casseurs/i,
      },
      {
        measure: 'Exclure des marchés publics les employeurs de clandestins.',
        domain: 'immigration',
        interdit: /clandestins/i,
      },
      {
        measure: "Demander l'inscription des milices d'ultra-gauche sur la liste des organisations terroristes.",
        domain: 'securite',
        interdit: /ultra-gauche/i,
      },
      {
        measure: "Étendre la prévention de l'embrigadement à l'extrême droite.",
        domain: 'securite',
        interdit: /extrême droite/i,
      },
      {
        measure: "Doter l'État de nouvelles armes contre l'entrisme islamiste.",
        domain: 'societe',
        interdit: /entrisme/i,
      },
      {
        measure: 'Régulariser les travailleurs sans papiers employés répondant à des critères, via la loi socialiste.',
        domain: 'immigration',
        interdit: /loi socialiste/i,
      },
      {
        measure: 'Combattre par la Charte le séparatisme et l’entrisme religieux.',
        domain: 'societe',
        interdit: /par la charte|entrisme/i,
      },
      {
        measure: 'Démanteler les empires médiatiques des milliardaires.',
        domain: 'democratie',
        interdit: /milliardaires/i,
      },
      {
        measure: 'Moratoire sur les méga-bassines et fin de l’accaparement de l’eau.',
        domain: 'ecologie',
        interdit: /méga-?bassines/i,
      },
      {
        measure: 'Désendetter par la chasse aux gaspillages sur cinq ans.',
        domain: 'finances_publiques',
        interdit: /chasse aux gaspillages/i,
      },
    ]

    for (const cas of casSymetriques) {
      const res = reformulateProposal({ measure: cas.measure, domain: cas.domain }, 0)
      expect(res).not.toBeNull()
      expect(cas.interdit.test(res!)).toBe(false)
    }

    // Conservation légitime de « orpaillage clandestin » en Guyane
    const guyane = reformulateProposal(
      {
        measure: "Renforcer l'ONF en Guyane et lutter contre l'orpaillage clandestin.",
        domain: 'territoires',
      },
      0,
    )
    expect(guyane).toContain('orpaillage clandestin')

    // Anti-doublon de verbe
    for (let v = 0; v < 6; v++) {
      const ukr = reformulateProposal(
        { measure: "Soutenir la souveraineté de l'Ukraine.", domain: 'defense' },
        v,
      )
      expect(ukr).not.toBeNull()
      expect(ukr!.toLowerCase()).not.toContain('soutiens l’idée de soutenir')
    }
  })

  it('valide 100 % des ~4 240 mesures de public/registre/ et couvre les 126 couples sur variantes 0..5', () => {
    const fautesElision =
      /\b(?:je|de|que)\s+[aàâäeéèêëiîïoôöuùûüy]\w|\b(?:à|de)\s+les?\b|\bd’(?:handicap|hausse)/i
    const participesGenrés = /\bJe\s+suis\s+(?:opposé|convaincu|persuadé|attaché|résolu|décidé)\b/

    let totalCatalogue = 0
    let totalEligibles = 0
    let minCouple = Infinity

    for (const cat of PROGRAM_CATEGORIES) {
      for (const candidatId of REGISTRY_CANDIDATE_IDS) {
        const chemin = join(REGISTRE_DIR, candidatId, `${cat.id}.json`)
        const data = parseWireMeasuresByAxis(
          JSON.parse(readFileSync(chemin, 'utf8')) as WireMeasuresByAxis,
        )
        let eligiblesCouple = 0

        for (const mesures of Object.values(data)) {
          for (const item of mesures) {
            totalCatalogue += 1
            const base = reformulateProposal({ measure: item.measure, domain: cat.id }, 0)
            if (base === null) continue

            eligiblesCouple += 1
            totalEligibles += 1

            for (let v = 0; v < 6; v++) {
              const variante = reformulateProposal({ measure: item.measure, domain: cat.id }, v)
              expect(variante).not.toBeNull()
              expect(variante!.startsWith('Je ') || variante!.startsWith('J’')).toBe(true)
              expect(variante!.endsWith('.')).toBe(true)
              expect(isLeakFreeText(variante!, cat.id)).toBe(true)
              expect(fautesElision.test(variante!)).toBe(false)
              expect(participesGenrés.test(variante!)).toBe(false)
            }
          }
        }

        expect(eligiblesCouple).toBeGreaterThanOrEqual(1)
        if (eligiblesCouple < minCouple) minCouple = eligiblesCouple
      }
    }

    expect(totalCatalogue).toBeGreaterThan(4000)
    expect(totalEligibles).toBeGreaterThan(3500)
    expect(minCouple).toBeGreaterThanOrEqual(1)
  })

  it('valide estExplicationSansFuite (impersonnel, sans fuite ni âge retraite, 60–280 car.)', () => {
    const valide =
      'Cette mesure prévoit de renforcer les moyens dédiés aux urgences hospitalières afin de réduire les temps d’attente et améliorer la prise en charge des patients.'
    expect(isLeakFreeExplanation(valide, 'sante')).toBe(true)

    expect(isLeakFreeExplanation('Trop court.', 'sante')).toBe(false)
    expect(isLeakFreeExplanation(`${'a'.repeat(285)}.`, 'sante')).toBe(false)
    expect(isLeakFreeExplanation(`Je souhaite ${valide.slice(0, 120)}.`, 'sante')).toBe(false)
    expect(
      isLeakFreeExplanation(
        'Le candidat propose de renforcer les moyens hospitaliers pour réduire les délais de prise en charge.',
        'sante',
      ),
    ).toBe(false)
    expect(
      isLeakFreeExplanation(
        'Cette mesure vise à sanctionner les colons et à suspendre les accords commerciaux concernés.',
        'affaires_etrangeres',
      ),
    ).toBe(false)
    expect(
      isLeakFreeExplanation(
        'Cette disposition propose de ramener l’âge légal de départ à la retraite à 64 ans pour tous les actifs.',
        'retraite',
      ),
    ).toBe(false)
    expect(
      isLeakFreeExplanation(
        'Première ligne de texte assez longue.\nDeuxième ligne de texte qui ne doit pas être présente.',
        'sante',
      ),
    ).toBe(false)
  })

  it('valide 100 % des entrées de src/data/dictionnairePropositions.json et les 126 couples', () => {
    const fautesElision =
      /\b(?:je|de|que)\s+[aàâäeéèêëiîïoôöuùûüy]\w|\b(?:à|de)\s+les?\b|\bd’(?:handicap|hausse)/i
    const participesGenrés = /\bJe\s+suis\s+(?:opposé|convaincu|persuadé|attaché|résolu|décidé)\b/
    const quOnInfinitif = /\bqu’on\s+[\w’]+(?:er|ir|re|oir)\b/i
    const toutFeminin =
      /\bà tout\s+(?:interruption|allocation|aide|entreprise|école|association|action|augmentation|obligation|intervention|interdiction)\b/i
    const coordonneResiduel =
      /^(?:Je refuse|Je m’oppose|Je ne suis pas favorable)\b[\s\S]*(?:;|,?\s+(?:et|mais)\s+[a-zàâäéèêëîïôöùûüç’]+(?:er|ir|re|oir)\b)/i
    const doublonEntreprises = /des entreprises des entreprises/i
    const fondsPlurielSingulier =
      /\bun fonds\s+(?:régionaux|publics|européens|souverains|stratégiques|locaux|nationaux|communs|privés|spéciaux)\b/i
    const doubleVerbe =
      /\b(?:Je soutiens l’idée de soutenir|Je soutiens le soutien|Je souhaite souhaiter|Je voudrais vouloir|J’aimerais aimer|Je défends la défense)\b/i
    const calquesOuJargon =
      /\b(?:plus effectivement|indivis(?:ion)?|en fonci[eè]res?|surtransposition|Je veux promouvoir|J’aimerais promouvoir|impl[eé]menter|task forces?|burn-?out)\b|(?<!-)\bdot[eé]e?s?\.$/i
    const fonciereNom =
      /(?<!taxe |cotisation |spéculation |sobriété |gestion |pression |rente |réserve |politique |action |maîtrise |fiscalité |plus-value |réforme |dette |acquisition |exonération |archives )\bfonci[eè]res?\b/i

    for (const cat of PROGRAM_CATEGORIES) {
      for (const candidatId of REGISTRY_CANDIDATE_IDS) {
        const entrees = PROPOSAL_DICTIONARY.byDomain[cat.id][candidatId]
        expect(entrees.length).toBeGreaterThanOrEqual(1)

        for (const e of entrees) {
          expect(e.statement.startsWith('Je ') || e.statement.startsWith('J’')).toBe(true)
          expect(e.statement.endsWith('.')).toBe(true)
          expect(isLeakFreeText(e.statement, cat.id)).toBe(true)
          expect(fautesElision.test(e.statement)).toBe(false)
          expect(participesGenrés.test(e.statement)).toBe(false)
          expect(quOnInfinitif.test(e.statement)).toBe(false)
          expect(toutFeminin.test(e.statement)).toBe(false)
          expect(coordonneResiduel.test(e.statement)).toBe(false)
          expect(doublonEntreprises.test(e.statement)).toBe(false)
          expect(fondsPlurielSingulier.test(e.statement)).toBe(false)
          expect(doubleVerbe.test(e.statement)).toBe(false)
          expect(calquesOuJargon.test(e.statement)).toBe(false)
          expect(fonciereNom.test(e.statement)).toBe(false)
          expect(isLeakFreeExplanation(e.explanation, cat.id)).toBe(true)
          if (e.id === 'prop-justice-lisnard-jus-6-0') {
            expect(e.statement.toLowerCase()).toContain('souvent')
            expect(e.statement.toLowerCase()).not.toContain('effectivement')
          }
          if (e.id === 'prop-justice-melenchon-jus-2-8') {
            expect(e.statement.toLowerCase()).not.toMatch(/\bindivis/)
            expect(e.explanation.toLowerCase()).not.toMatch(/\bindivis/)
          }
          if (e.id === 'prop-logement-philippe-log-4-0') {
            expect(e.statement.toLowerCase()).not.toContain('foncières')
            expect(e.explanation.toLowerCase()).not.toContain('foncières')
          }
          if (e.id === 'prop-sante-melenchon-san-8-13') {
            expect(e.statement).not.toMatch(/dotés\.$/)
          }
        }
      }
    }
  })
})
