import { describe, expect, it } from 'bun:test'
import {
  construireUrlComparateur,
  ecrireUrlComparateur,
  lireRouteComparateur,
  lireUrlComparateur,
  resoudreScenario,
} from './useComparateurState'

describe('Synchronisation URL et routage propre du comparateur', () => {
  it('retourne la vue Comparateur de programmes par défaut, le Scénario médian, les 7 candidats + référence et 2032', () => {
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
      'polony',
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
      'polony',
      'retailleau',
      'baseline',
    ])
    expect(construireUrlComparateur(etat)).toBe('/')
  })

  it('produit des URLs propres sans query string pour tous les états par défaut', () => {
    expect(construireUrlComparateur(lireRouteComparateur('/', ''))).toBe('/')
    expect(construireUrlComparateur(lireRouteComparateur('/programmes/ecologie', ''))).toBe(
      '/programmes/ecologie',
    )
    expect(
      construireUrlComparateur(lireRouteComparateur('/programmes/finances-publiques', '')),
    ).toBe('/programmes/finances-publiques')
    expect(construireUrlComparateur(lireRouteComparateur('/comparateur', ''))).toBe('/comparateur')
    expect(construireUrlComparateur(lireRouteComparateur('/classement', ''))).toBe('/classement')
    expect(construireUrlComparateur(lireRouteComparateur('/classement/sante', ''))).toBe(
      '/classement/sante',
    )
    expect(
      construireUrlComparateur(lireRouteComparateur('/classement/economie/deficit', '')),
    ).toBe('/classement/economie/deficit')
    expect(
      construireUrlComparateur(lireRouteComparateur('/classement/economie/pouvoir-achat', '')),
    ).toBe('/classement/economie/pouvoir-achat')
    // Rétro-compatibilité de l'alias historique camelCase vers le slug canonique kebab-case
    const aliasPouvoirAchat = lireRouteComparateur('/classement/economie/pouvoirAchat', '')
    expect(aliasPouvoirAchat.vue).toBe('classement')
    expect(aliasPouvoirAchat.critereClassement).toBe('pouvoirAchat')
    expect(construireUrlComparateur(aliasPouvoirAchat)).toBe('/classement/economie/pouvoir-achat')
    expect(
      construireUrlComparateur(lireRouteComparateur('/candidats/jean-luc-melenchon', '')),
    ).toBe('/candidats/jean-luc-melenchon')
    expect(construireUrlComparateur(lireRouteComparateur('/methode', ''))).toBe('/methode')
    expect(construireUrlComparateur(lireRouteComparateur('/sources', ''))).toBe('/sources')
    expect(construireUrlComparateur(lireRouteComparateur('/mentions-legales', ''))).toBe(
      '/mentions-legales',
    )
  })

  it('normalise les alias historiques et détecte les routes inconnues', () => {
    const eco = lireRouteComparateur('/programmes/economie', '')
    expect(eco.vue).toBe('programmes')
    expect(eco.categorieProgramme).toBe('economie')
    expect(construireUrlComparateur(eco)).toBe('/')

    const finAlias = lireRouteComparateur('/programmes/finances_publiques', '')
    expect(finAlias.categorieProgramme).toBe('finances_publiques')
    expect(construireUrlComparateur(finAlias)).toBe('/programmes/finances-publiques')

    const candAlias = lireRouteComparateur('/candidats/melenchon', '')
    expect(candAlias.vue).toBe('appreciation')
    expect(candAlias.candidatAppreciation).toBe('melenchon')
    expect(construireUrlComparateur(candAlias)).toBe('/candidats/jean-luc-melenchon')

    const polonyAlias = lireRouteComparateur('/candidats/polony', '')
    expect(polonyAlias.vue).toBe('appreciation')
    expect(polonyAlias.candidatAppreciation).toBe('polony')
    expect(construireUrlComparateur(polonyAlias)).toBe('/candidats/natacha-polony')

    expect(lireRouteComparateur('/candidats', '').vue).toBe('classement')
    expect(lireRouteComparateur('/page-qui-nexiste-pas', '').vue).toBe('introuvable')
    expect(lireRouteComparateur('/programmes/inconnu', '').vue).toBe('introuvable')
    expect(lireRouteComparateur('/classement/economie/inconnu', '').vue).toBe('introuvable')
    expect(lireRouteComparateur('/candidats/inconnu', '').vue).toBe('introuvable')
  })

  it('lit et sérialise proprement un duel et une année personnalisée sur le comparateur macro-économique', () => {
    const etat = lireUrlComparateur('?scenario=100&candidats=glucksmann,philippe&annee=2030')
    expect(etat.vue).toBe('comparateur')
    expect(etat.scenario).toBe('100')
    expect(etat.anneeTableau).toBe(2030)
    expect(etat.seriesActives).toEqual(['glucksmann', 'philippe', 'baseline'])

    expect(construireUrlComparateur(etat)).toBe(
      '/comparateur?scenario=100&candidats=glucksmann%2Cphilippe&annee=2030',
    )
    expect(ecrireUrlComparateur(etat)).toBe(
      'scenario=100&candidats=glucksmann%2Cphilippe&annee=2030',
    )
  })

  it('gère le masquage complet des candidats tout en conservant la référence', () => {
    const etat = lireUrlComparateur('?candidats=aucun')
    expect(etat.seriesActives).toEqual(['baseline'])
    expect(construireUrlComparateur(etat)).toBe('/comparateur?candidats=aucun')
  })

  it('lit et sérialise proprement la page Classement (Global, domaine thématique ou sous-onglets macro d’Économie)', () => {
    const defaut = lireUrlComparateur('?vue=classement')
    expect(defaut.vue).toBe('classement')
    expect(defaut.domaineClassement).toBe('global-domaines')
    expect(defaut.critereClassement).toBe('programme')
    expect(construireUrlComparateur(defaut)).toBe('/classement')

    const domaine = lireUrlComparateur('?vue=classement&domaine=ecologie&scenario=100')
    expect(domaine.domaineClassement).toBe('ecologie')
    expect(construireUrlComparateur(domaine)).toBe('/classement/ecologie?scenario=100')

    const ecoProgramme = lireUrlComparateur('?vue=classement&domaine=economie')
    expect(ecoProgramme.domaineClassement).toBe('economie')
    expect(ecoProgramme.critereClassement).toBe('programme')
    expect(construireUrlComparateur(ecoProgramme)).toBe('/classement/economie')

    const macro = lireUrlComparateur('?vue=classement&scenario=100&critere=deficit&horizon=2035')
    expect(macro.vue).toBe('classement')
    expect(macro.domaineClassement).toBe('economie')
    expect(macro.scenario).toBe('100')
    expect(macro.critereClassement).toBe('deficit')
    expect(macro.horizonClassement).toBe(2035)
    expect(construireUrlComparateur(macro)).toBe(
      '/classement/economie/deficit?scenario=100&horizon=2035',
    )

    const ancienMacro = lireUrlComparateur('?vue=classement&domaine=macro')
    expect(ancienMacro.domaineClassement).toBe('economie')
    expect(ancienMacro.critereClassement).toBe('global')
  })

  it('lit et sérialise proprement la page Programmes avec catégorie et 1 à 7 candidats triés de gauche à droite', () => {
    const defaut = lireUrlComparateur('?vue=programmes')
    expect(defaut.vue).toBe('programmes')
    expect(defaut.categorieProgramme).toBe('economie')
    expect(construireUrlComparateur(defaut)).toBe('/')

    const perso = lireUrlComparateur(
      '?vue=programmes&categorie=ecologie&compare=philippe,retailleau,lepen,melenchon,glucksmann,polony,lisnard&scenario=100',
    )
    expect(perso.vue).toBe('programmes')
    expect(perso.scenario).toBe('100')
    expect(perso.categorieProgramme).toBe('ecologie')
    expect(perso.candidatsCompares).toEqual([
      'melenchon',
      'glucksmann',
      'polony',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])
    // Les 7 candidats dans l'ordre par défaut ne polluent plus la query string
    expect(construireUrlComparateur(perso)).toBe('/programmes/ecologie?scenario=100')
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
    expect(construireUrlComparateur(avecDoublons)).toBe(
      '/?compare=glucksmann%2Cphilippe%2Clisnard%2Cretailleau',
    )

    const tousInvalides = lireUrlComparateur('?vue=programmes&compare=inconnu,autre')
    expect(tousInvalides.candidatsCompares).toEqual([
      'melenchon',
      'glucksmann',
      'polony',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])
  })

  it('lit et sérialise proprement les vues Mentions légales et Méthode', () => {
    const etatMentions = lireUrlComparateur('?vue=mentions-legales')
    expect(etatMentions.vue).toBe('mentions-legales')
    expect(construireUrlComparateur(etatMentions)).toBe('/mentions-legales')

    const etatMethode = lireUrlComparateur('?vue=methode')
    expect(etatMethode.vue).toBe('methode')
    expect(construireUrlComparateur(etatMethode)).toBe('/methode')

    const etatSources = lireUrlComparateur('?vue=sources')
    expect(etatSources.vue).toBe('sources')
    expect(construireUrlComparateur(etatSources)).toBe('/sources')
  })

  it('lit et sérialise modeEval=forme sans altérer les URLs par défaut en mode fond', () => {
    const defautProg = lireUrlComparateur('?vue=programmes')
    expect(defautProg.modeEvaluation).toBe('fond')
    expect(construireUrlComparateur(defautProg)).not.toContain('modeEval')

    const formeProg = lireUrlComparateur('?vue=programmes&categorie=ecologie&modeEval=forme')
    expect(formeProg.modeEvaluation).toBe('forme')
    expect(construireUrlComparateur(formeProg)).toBe('/programmes/ecologie?modeEval=forme')

    const formeClass = lireUrlComparateur('?vue=classement&domaine=sante&modeEval=forme')
    expect(formeClass.modeEvaluation).toBe('forme')
    expect(construireUrlComparateur(formeClass)).toBe('/classement/sante?modeEval=forme')
  })

  it('lit et écrit la vue Appréciation avec le candidat concerné (valeur invalide ignorée)', () => {
    const etat = lireUrlComparateur('?vue=appreciation&candidat=lisnard&modeEval=forme')
    expect(etat.vue).toBe('appreciation')
    expect(etat.candidatAppreciation).toBe('lisnard')
    const url = construireUrlComparateur(etat)
    expect(url).toBe('/candidats/david-lisnard?modeEval=forme')
    expect(lireRouteComparateur('/candidats/david-lisnard', '?modeEval=forme').candidatAppreciation).toBe(
      'lisnard',
    )
    expect(lireUrlComparateur('?vue=appreciation&candidat=inconnu').candidatAppreciation).toBe('melenchon')
  })

  it('impose l’hypothèse 100 % en mode Qualité formelle (programmes, classement, bulletin), pas ailleurs', () => {
    expect(resoudreScenario('median', 'fond', 'classement', 'global-domaines', 'programme')).toEqual({
      scenario: 'median',
      verrouille: false,
    })
    for (const vue of ['programmes', 'classement', 'appreciation'] as const) {
      expect(resoudreScenario('median', 'forme', vue, 'global-domaines', 'programme')).toEqual({
        scenario: '100',
        verrouille: true,
      })
    }
    expect(resoudreScenario('median', 'forme', 'classement', 'economie', 'global').verrouille).toBe(false)
    expect(resoudreScenario('median', 'forme', 'comparateur', 'global-domaines', 'programme').scenario).toBe('median')
    expect(resoudreScenario('100', 'forme', 'appreciation', 'ecologie', 'programme')).toEqual({
      scenario: '100',
      verrouille: true,
    })
  })

  it('lit et sérialise proprement le 3e scénario ?scenario=rupture sur toutes les vues', () => {
    const comp = lireUrlComparateur('?vue=comparateur&scenario=rupture&annee=2035')
    expect(comp.scenario).toBe('rupture')
    expect(construireUrlComparateur(comp)).toBe('/comparateur?scenario=rupture&annee=2035')
    expect(ecrireUrlComparateur(comp)).toBe('scenario=rupture&annee=2035')

    const prog = lireUrlComparateur('?vue=programmes&scenario=rupture&categorie=finances_publiques')
    expect(prog.scenario).toBe('rupture')
    expect(construireUrlComparateur(prog)).toBe('/programmes/finances-publiques?scenario=rupture')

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

  it('gère /qui-veut-etre-mon-president (et alias /mon-candidat, /p/:token) sans donnée personnelle ni modeEval', () => {
    const defaut = lireRouteComparateur('/qui-veut-etre-mon-president', '')
    expect(defaut.vue).toBe('mon-candidat')
    expect(defaut.scenario).toBe('median')
    expect(defaut.modeEvaluation).toBe('fond')
    expect(construireUrlComparateur(defaut)).toBe('/qui-veut-etre-mon-president')

    // Rétro-compatibilité de l'ancien slug et des sous-chemins de partage Open Graph
    const ancienAlias = lireRouteComparateur('/mon-candidat', '')
    expect(ancienAlias.vue).toBe('mon-candidat')
    expect(construireUrlComparateur(ancienAlias)).toBe('/qui-veut-etre-mon-president')

    const partageLong = lireRouteComparateur(
      '/qui-veut-etre-mon-president/me577-gl556-ph523-m32-eldmsaedem',
      '',
    )
    expect(partageLong.vue).toBe('mon-candidat')
    expect(construireUrlComparateur(partageLong)).toBe('/qui-veut-etre-mon-president')

    const partageCourt = lireRouteComparateur('/p/me577-gl556-ph523-m32-eldmsaedem', '')
    expect(partageCourt.vue).toBe('mon-candidat')
    expect(construireUrlComparateur(partageCourt)).toBe('/qui-veut-etre-mon-president')

    const avecOptions = lireRouteComparateur(
      '/qui-veut-etre-mon-president',
      '?scenario=rupture&modeEval=forme&revenu=56000&enfants=2&age=41',
    )
    expect(avecOptions.vue).toBe('mon-candidat')
    expect(avecOptions.scenario).toBe('rupture')
    // Aucune donnée personnelle ni modeEval ne doit être sérialisé
    const url = construireUrlComparateur(avecOptions)
    expect(url).toBe('/qui-veut-etre-mon-president?scenario=rupture')
    expect(url).not.toContain('modeEval')
    expect(url).not.toContain('revenu')
    expect(url).not.toContain('enfants')
    expect(url).not.toContain('age')

    expect(
      resoudreScenario('median', 'forme', 'mon-candidat', 'global-domaines', 'programme'),
    ).toEqual({ scenario: 'median', verrouille: false })
    expect(
      resoudreScenario('rupture', 'fond', 'mon-candidat', 'global-domaines', 'programme'),
    ).toEqual({ scenario: 'rupture', verrouille: false })
  })
})
