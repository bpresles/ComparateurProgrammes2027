import { describe, expect, it } from 'bun:test'
import { ecrireUrlComparateur, lireUrlComparateur, resoudreScenario } from './useComparateurState'

describe('Synchronisation URL du comparateur', () => {
  it('retourne la vue Comparateur de programmes par défaut, le Scénario médian, les 6 candidats + référence et 2032', () => {
    const etat = lireUrlComparateur('')
    expect(etat.vue).toBe('programmes')
    expect(etat.scenario).toBe('median')
    expect(etat.modeEvaluation).toBe('fond')
    expect(etat.anneeTableau).toBe(2032)
    expect(etat.critereClassement).toBe('programme')
    expect(etat.horizonClassement).toBe('2027-2035')
    expect(etat.categorieProgramme).toBe('economie')
    expect(etat.candidatsCompares).toEqual([
      'melenchon',
      'glucksmann',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])
    expect(etat.seriesActives).toEqual([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'retailleau',
      'baseline',
    ])
  })

  it('lit et sérialise proprement un duel et une année personnalisée sur le comparateur macro-économique', () => {
    const etat = lireUrlComparateur('?scenario=100&candidats=glucksmann,philippe&annee=2030')
    expect(etat.vue).toBe('comparateur')
    expect(etat.scenario).toBe('100')
    expect(etat.anneeTableau).toBe(2030)
    expect(etat.seriesActives).toEqual(['glucksmann', 'philippe', 'baseline'])

    const qs = ecrireUrlComparateur(etat)
    expect(qs).toBe('vue=comparateur&scenario=100&candidats=glucksmann%2Cphilippe&annee=2030')
  })

  it('gère le masquage complet des candidats tout en conservant la référence', () => {
    const etat = lireUrlComparateur('?candidats=aucun')
    expect(etat.seriesActives).toEqual(['baseline'])
    expect(ecrireUrlComparateur(etat)).toContain('candidats=aucun')
  })

  it('lit et sérialise proprement la page Classement (Global, domaine thématique ou sous-onglets macro d’Économie)', () => {
    const defaut = lireUrlComparateur('?vue=classement')
    expect(defaut.vue).toBe('classement')
    expect(defaut.domaineClassement).toBe('global-domaines')
    expect(defaut.critereClassement).toBe('programme')

    const domaine = lireUrlComparateur('?vue=classement&domaine=ecologie&scenario=100')
    expect(domaine.domaineClassement).toBe('ecologie')
    expect(ecrireUrlComparateur(domaine)).toBe('vue=classement&scenario=100&domaine=ecologie')

    const ecoProgramme = lireUrlComparateur('?vue=classement&domaine=economie')
    expect(ecoProgramme.domaineClassement).toBe('economie')
    expect(ecoProgramme.critereClassement).toBe('programme')
    expect(ecrireUrlComparateur(ecoProgramme)).toBe(
      'vue=classement&scenario=median&domaine=economie',
    )

    const macro = lireUrlComparateur('?vue=classement&scenario=100&critere=deficit&horizon=2035')
    expect(macro.vue).toBe('classement')
    expect(macro.domaineClassement).toBe('economie')
    expect(macro.scenario).toBe('100')
    expect(macro.critereClassement).toBe('deficit')
    expect(macro.horizonClassement).toBe(2035)

    const qs = ecrireUrlComparateur(macro)
    expect(qs).toContain('vue=classement')
    expect(qs).toContain('domaine=economie')
    expect(qs).toContain('critere=deficit')
    expect(qs).toContain('horizon=2035')

    const ancienMacro = lireUrlComparateur('?vue=classement&domaine=macro')
    expect(ancienMacro.domaineClassement).toBe('economie')
    expect(ancienMacro.critereClassement).toBe('global')
  })

  it('lit et sérialise proprement la page Programmes avec catégorie et 1 à 6 candidats triés de gauche à droite', () => {
    const defaut = lireUrlComparateur('?vue=programmes')
    expect(defaut.vue).toBe('programmes')
    expect(defaut.categorieProgramme).toBe('economie')
    expect(defaut.candidatsCompares).toEqual([
      'melenchon',
      'glucksmann',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])

    const perso = lireUrlComparateur(
      '?vue=programmes&categorie=ecologie&compare=philippe,retailleau,lepen,melenchon,glucksmann,lisnard&scenario=100',
    )
    expect(perso.vue).toBe('programmes')
    expect(perso.scenario).toBe('100')
    expect(perso.categorieProgramme).toBe('ecologie')
    expect(perso.candidatsCompares).toEqual([
      'melenchon',
      'glucksmann',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])

    const qs = ecrireUrlComparateur(perso)
    expect(qs).toBe(
      'scenario=100&categorie=ecologie&compare=melenchon%2Cglucksmann%2Cphilippe%2Clisnard%2Cretailleau%2Clepen',
    )
  })

  it('déduplique, filtre les IDs invalides, trie de gauche à droite et retombe sur défaut si tous invalides', () => {
    const avecDoublons = lireUrlComparateur(
      '?vue=programmes&categorie=inconnue&compare=philippe,glucksmann,philippe,retailleau,lisnard',
    )
    expect(avecDoublons.categorieProgramme).toBe('economie')
    expect(avecDoublons.candidatsCompares).toEqual([
      'glucksmann',
      'philippe',
      'lisnard',
      'retailleau',
    ])

    const tousInvalides = lireUrlComparateur('?vue=programmes&compare=inconnu,autre')
    expect(tousInvalides.candidatsCompares).toEqual([
      'melenchon',
      'glucksmann',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])
  })

  it('lit et sérialise proprement la vue Mentions légales', () => {
    const etat = lireUrlComparateur('?vue=mentions-legales')
    expect(etat.vue).toBe('mentions-legales')
    expect(ecrireUrlComparateur(etat)).toBe('vue=mentions-legales')
  })

  it('lit et sérialise modeEval=forme sans altérer les URLs par défaut en mode fond', () => {
    const defautProg = lireUrlComparateur('?vue=programmes')
    expect(defautProg.modeEvaluation).toBe('fond')
    expect(ecrireUrlComparateur(defautProg)).not.toContain('modeEval')

    const formeProg = lireUrlComparateur('?vue=programmes&categorie=ecologie&modeEval=forme')
    expect(formeProg.modeEvaluation).toBe('forme')
    expect(ecrireUrlComparateur(formeProg)).toContain('modeEval=forme')

    const formeClass = lireUrlComparateur('?vue=classement&domaine=sante&modeEval=forme')
    expect(formeClass.modeEvaluation).toBe('forme')
    expect(ecrireUrlComparateur(formeClass)).toBe(
      'vue=classement&scenario=median&domaine=sante&modeEval=forme',
    )
  })

  it('lit et écrit la vue Appréciation avec le candidat concerné (valeur invalide ignorée)', () => {
    const etat = lireUrlComparateur('?vue=appreciation&candidat=lisnard&modeEval=forme')
    expect(etat.vue).toBe('appreciation')
    expect(etat.candidatAppreciation).toBe('lisnard')
    const qs = ecrireUrlComparateur(etat)
    expect(lireUrlComparateur(`?${qs}`).candidatAppreciation).toBe('lisnard')
    expect(qs).toContain('vue=appreciation')
    expect(lireUrlComparateur('?vue=appreciation&candidat=inconnu').candidatAppreciation).toBe('melenchon')
  })

  it('impose l’hypothèse 100 % en mode Qualité formelle (programmes, classement, bulletin), pas ailleurs', () => {
    // Mode « impact sur le fond » : le choix de l’utilisateur est respecté partout
    expect(resoudreScenario('median', 'fond', 'classement', 'global-domaines', 'programme')).toEqual({
      scenario: 'median',
      verrouille: false,
    })
    // Mode « qualité formelle » : 100 % imposé sur les vues qui utilisent ce mode
    for (const vue of ['programmes', 'classement', 'appreciation'] as const) {
      expect(resoudreScenario('median', 'forme', vue, 'global-domaines', 'programme')).toEqual({
        scenario: '100',
        verrouille: true,
      })
    }
    // Critères macro-économiques de l’onglet Économie et comparateur macro : indépendants du mode
    expect(resoudreScenario('median', 'forme', 'classement', 'economie', 'global').verrouille).toBe(false)
    expect(resoudreScenario('median', 'forme', 'comparateur', 'global-domaines', 'programme').scenario).toBe('median')
    // Déjà à 100 % : pas de changement de valeur, mais le choix reste verrouillé en mode formel
    expect(resoudreScenario('100', 'forme', 'appreciation', 'ecologie', 'programme')).toEqual({
      scenario: '100',
      verrouille: true,
    })
  })

  it('lit et sérialise proprement le 3e scénario ?scenario=rupture sur toutes les vues', () => {
    const comp = lireUrlComparateur('?vue=comparateur&scenario=rupture&annee=2035')
    expect(comp.scenario).toBe('rupture')
    expect(ecrireUrlComparateur(comp)).toBe('vue=comparateur&scenario=rupture&annee=2035')

    const prog = lireUrlComparateur('?vue=programmes&scenario=rupture&categorie=finances_publiques')
    expect(prog.scenario).toBe('rupture')
    expect(ecrireUrlComparateur(prog)).toContain('scenario=rupture')

    const invalide = lireUrlComparateur('?vue=comparateur&scenario=inconnu')
    expect(invalide.scenario).toBe('median')

    expect(resoudreScenario('rupture', 'fond', 'programmes', 'global-domaines', 'programme')).toEqual({
      scenario: 'rupture',
      verrouille: false,
    })
    expect(resoudreScenario('rupture', 'forme', 'programmes', 'global-domaines', 'programme')).toEqual({
      scenario: '100',
      verrouille: true,
    })
  })
})
