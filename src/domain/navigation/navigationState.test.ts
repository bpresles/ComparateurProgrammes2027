import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'
import {
  buildComparatorUrl as construireUrlPure,
  writeComparatorUrl as ecrireUrlPure,
  readComparatorRoute as lireRoutePure,
  resolveScenario,
  type ComparatorUrlState,
} from './navigationState'

const cfg = createTestModules().resolveNavigation.config
const readComparatorRoute = (pathname: string, search = '') => lireRoutePure(pathname, search, cfg)
const lireUrlComparateur = (search = '') => lireRoutePure('/', search, cfg)
const buildComparatorUrl = (etat: ComparatorUrlState) => construireUrlPure(etat, cfg)
const writeComparatorUrl = (etat: ComparatorUrlState) => ecrireUrlPure(etat, cfg)

describe('Synchronisation URL et routage propre du comparateur', () => {
  it('retourne la vue Comparateur de programmes par défaut, le scénario Rupture (chiffrage crédible), les 7 candidats + référence et 2032', () => {
    const etat = lireUrlComparateur('')
    expect(etat.view).toBe('programmes')
    expect(etat.scenario).toBe('rupture')
    expect(etat.evaluationMode).toBe('fond')
    expect(etat.tableYear).toBe(2032)
    expect(etat.rankingCriterion).toBe('programme')
    expect(etat.rankingHorizon).toBe('2027-2035')
    expect(etat.programCategory).toBe('economie')
    expect(etat.comparedCandidates).toEqual([
      'melenchon',
      'glucksmann',
      'polony',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])
    expect(etat.activeSeries).toEqual([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'polony',
      'retailleau',
      'baseline',
    ])
    expect(buildComparatorUrl(etat)).toBe('/')
  })

  it('produit des URLs propres sans query string pour tous les états par défaut', () => {
    expect(buildComparatorUrl(readComparatorRoute('/', ''))).toBe('/')
    expect(buildComparatorUrl(readComparatorRoute('/programmes/ecologie', ''))).toBe(
      '/programmes/ecologie',
    )
    expect(
      buildComparatorUrl(readComparatorRoute('/programmes/finances-publiques', '')),
    ).toBe('/programmes/finances-publiques')
    expect(buildComparatorUrl(readComparatorRoute('/comparateur', ''))).toBe('/comparateur')
    expect(buildComparatorUrl(readComparatorRoute('/classement', ''))).toBe('/classement')
    expect(buildComparatorUrl(readComparatorRoute('/classement/sante', ''))).toBe(
      '/classement/sante',
    )
    expect(
      buildComparatorUrl(readComparatorRoute('/classement/economie/deficit', '')),
    ).toBe('/classement/economie/deficit')
    expect(
      buildComparatorUrl(readComparatorRoute('/classement/economie/pouvoir-achat', '')),
    ).toBe('/classement/economie/pouvoir-achat')
    // Rétro-compatibilité de l'alias historique camelCase vers le slug canonique kebab-case
    const aliasPouvoirAchat = readComparatorRoute('/classement/economie/pouvoirAchat', '')
    expect(aliasPouvoirAchat.view).toBe('classement')
    expect(aliasPouvoirAchat.rankingCriterion).toBe('purchasingPower')
    expect(buildComparatorUrl(aliasPouvoirAchat)).toBe('/classement/economie/pouvoir-achat')
    expect(
      buildComparatorUrl(readComparatorRoute('/candidats/jean-luc-melenchon', '')),
    ).toBe('/candidats/jean-luc-melenchon')
    expect(buildComparatorUrl(readComparatorRoute('/methode', ''))).toBe('/methode')
    expect(buildComparatorUrl(readComparatorRoute('/sources', ''))).toBe('/sources')
    expect(buildComparatorUrl(readComparatorRoute('/mentions-legales', ''))).toBe(
      '/mentions-legales',
    )
  })

  it('normalise les alias historiques et détecte les routes inconnues', () => {
    const eco = readComparatorRoute('/programmes/economie', '')
    expect(eco.view).toBe('programmes')
    expect(eco.programCategory).toBe('economie')
    expect(buildComparatorUrl(eco)).toBe('/')

    const finAlias = readComparatorRoute('/programmes/finances_publiques', '')
    expect(finAlias.programCategory).toBe('finances_publiques')
    expect(buildComparatorUrl(finAlias)).toBe('/programmes/finances-publiques')

    const candAlias = readComparatorRoute('/candidats/melenchon', '')
    expect(candAlias.view).toBe('appreciation')
    expect(candAlias.reportCardCandidate).toBe('melenchon')
    expect(buildComparatorUrl(candAlias)).toBe('/candidats/jean-luc-melenchon')

    const polonyAlias = readComparatorRoute('/candidats/polony', '')
    expect(polonyAlias.view).toBe('appreciation')
    expect(polonyAlias.reportCardCandidate).toBe('polony')
    expect(buildComparatorUrl(polonyAlias)).toBe('/candidats/natacha-polony')

    expect(readComparatorRoute('/candidats', '').view).toBe('classement')
    expect(readComparatorRoute('/page-qui-nexiste-pas', '').view).toBe('introuvable')
    expect(readComparatorRoute('/programmes/inconnu', '').view).toBe('introuvable')
    expect(readComparatorRoute('/classement/economie/inconnu', '').view).toBe('introuvable')
    expect(readComparatorRoute('/candidats/inconnu', '').view).toBe('introuvable')
  })

  it('lit et sérialise proprement un duel et une année personnalisée sur le comparateur macro-économique', () => {
    const etat = lireUrlComparateur('?scenario=100&candidats=glucksmann,philippe&annee=2030')
    expect(etat.view).toBe('comparateur')
    expect(etat.scenario).toBe('100')
    expect(etat.tableYear).toBe(2030)
    expect(etat.activeSeries).toEqual(['glucksmann', 'philippe', 'baseline'])

    expect(buildComparatorUrl(etat)).toBe(
      '/comparateur?scenario=100&candidats=glucksmann%2Cphilippe&annee=2030',
    )
    expect(writeComparatorUrl(etat)).toBe(
      'scenario=100&candidats=glucksmann%2Cphilippe&annee=2030',
    )
  })

  it('gère le masquage complet des candidats tout en conservant la référence', () => {
    const etat = lireUrlComparateur('?candidats=aucun')
    expect(etat.activeSeries).toEqual(['baseline'])
    expect(buildComparatorUrl(etat)).toBe('/comparateur?candidats=aucun')
  })

  it('lit et sérialise proprement la page Classement (Global, domaine thématique ou sous-onglets macro d’Économie)', () => {
    const defaut = lireUrlComparateur('?vue=classement')
    expect(defaut.view).toBe('classement')
    expect(defaut.rankingDomain).toBe('global-domaines')
    expect(defaut.rankingCriterion).toBe('programme')
    expect(buildComparatorUrl(defaut)).toBe('/classement')

    const domaine = lireUrlComparateur('?vue=classement&domaine=ecologie&scenario=100')
    expect(domaine.rankingDomain).toBe('ecologie')
    expect(buildComparatorUrl(domaine)).toBe('/classement/ecologie?scenario=100')

    const ecoProgramme = lireUrlComparateur('?vue=classement&domaine=economie')
    expect(ecoProgramme.rankingDomain).toBe('economie')
    expect(ecoProgramme.rankingCriterion).toBe('programme')
    expect(buildComparatorUrl(ecoProgramme)).toBe('/classement/economie')

    const macro = lireUrlComparateur('?vue=classement&scenario=100&critere=deficit&horizon=2035')
    expect(macro.view).toBe('classement')
    expect(macro.rankingDomain).toBe('economie')
    expect(macro.scenario).toBe('100')
    expect(macro.rankingCriterion).toBe('deficit')
    expect(macro.rankingHorizon).toBe(2035)
    expect(buildComparatorUrl(macro)).toBe(
      '/classement/economie/deficit?scenario=100&horizon=2035',
    )

    const ancienMacro = lireUrlComparateur('?vue=classement&domaine=macro')
    expect(ancienMacro.rankingDomain).toBe('economie')
    expect(ancienMacro.rankingCriterion).toBe('global')
  })

  it('lit et sérialise proprement la page Programmes avec catégorie et 1 à 7 candidats triés de gauche à droite', () => {
    const defaut = lireUrlComparateur('?vue=programmes')
    expect(defaut.view).toBe('programmes')
    expect(defaut.programCategory).toBe('economie')
    expect(buildComparatorUrl(defaut)).toBe('/')

    const perso = lireUrlComparateur(
      '?vue=programmes&categorie=ecologie&compare=philippe,retailleau,lepen,melenchon,glucksmann,polony,lisnard&scenario=100',
    )
    expect(perso.view).toBe('programmes')
    expect(perso.scenario).toBe('100')
    expect(perso.programCategory).toBe('ecologie')
    expect(perso.comparedCandidates).toEqual([
      'melenchon',
      'glucksmann',
      'polony',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])
    // Les 7 candidats dans l'ordre par défaut ne polluent plus la query string
    expect(buildComparatorUrl(perso)).toBe('/programmes/ecologie?scenario=100')
  })

  it('déduplique, filtre les IDs invalides, trie de gauche à droite et retombe sur défaut si tous invalides', () => {
    const avecDoublons = lireUrlComparateur(
      '?vue=programmes&categorie=inconnue&compare=philippe,glucksmann,philippe,retailleau,lisnard',
    )
    expect(avecDoublons.programCategory).toBe('economie')
    expect(avecDoublons.comparedCandidates).toEqual([
      'glucksmann',
      'philippe',
      'lisnard',
      'retailleau',
    ])
    expect(buildComparatorUrl(avecDoublons)).toBe(
      '/?compare=glucksmann%2Cphilippe%2Clisnard%2Cretailleau',
    )

    const tousInvalides = lireUrlComparateur('?vue=programmes&compare=inconnu,autre')
    expect(tousInvalides.comparedCandidates).toEqual([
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
    expect(etatMentions.view).toBe('mentions-legales')
    expect(buildComparatorUrl(etatMentions)).toBe('/mentions-legales')

    const etatMethode = lireUrlComparateur('?vue=methode')
    expect(etatMethode.view).toBe('methode')
    expect(buildComparatorUrl(etatMethode)).toBe('/methode')

    const etatSources = lireUrlComparateur('?vue=sources')
    expect(etatSources.view).toBe('sources')
    expect(buildComparatorUrl(etatSources)).toBe('/sources')
  })

  it('lit et sérialise modeEval=forme sans altérer les URLs par défaut en mode fond', () => {
    const defautProg = lireUrlComparateur('?vue=programmes')
    expect(defautProg.evaluationMode).toBe('fond')
    expect(buildComparatorUrl(defautProg)).not.toContain('modeEval')

    const formeProg = lireUrlComparateur('?vue=programmes&categorie=ecologie&modeEval=forme')
    expect(formeProg.evaluationMode).toBe('forme')
    expect(buildComparatorUrl(formeProg)).toBe('/programmes/ecologie?modeEval=forme')

    const formeClass = lireUrlComparateur('?vue=classement&domaine=sante&modeEval=forme')
    expect(formeClass.evaluationMode).toBe('forme')
    expect(buildComparatorUrl(formeClass)).toBe('/classement/sante?modeEval=forme')
  })

  it('lit et écrit la vue Appréciation avec le candidat concerné (valeur invalide ignorée)', () => {
    const etat = lireUrlComparateur('?vue=appreciation&candidat=lisnard&modeEval=forme')
    expect(etat.view).toBe('appreciation')
    expect(etat.reportCardCandidate).toBe('lisnard')
    const url = buildComparatorUrl(etat)
    expect(url).toBe('/candidats/david-lisnard?modeEval=forme')
    expect(readComparatorRoute('/candidats/david-lisnard', '?modeEval=forme').reportCardCandidate).toBe(
      'lisnard',
    )
    expect(lireUrlComparateur('?vue=appreciation&candidat=inconnu').reportCardCandidate).toBe('melenchon')
  })

  it('impose Rupture en mode Fond et Médian en mode Qualité formelle (programmes, classement, bulletin), pas ailleurs', () => {
    expect(resolveScenario('median', 'fond', 'classement', 'global-domaines', 'programme')).toEqual({
      scenario: 'rupture',
      locked: true,
    })
    for (const vue of ['programmes', 'classement', 'appreciation'] as const) {
      expect(resolveScenario('rupture', 'forme', vue, 'global-domaines', 'programme')).toEqual({
        scenario: 'median',
        locked: true,
      })
      expect(resolveScenario('median', 'fond', vue, 'global-domaines', 'programme')).toEqual({
        scenario: 'rupture',
        locked: true,
      })
    }
    expect(resolveScenario('median', 'forme', 'classement', 'economie', 'global')).toEqual({
      scenario: 'median',
      locked: false,
    })
    expect(resolveScenario('median', 'forme', 'comparateur', 'global-domaines', 'programme').scenario).toBe('median')
    expect(resolveScenario('100', 'forme', 'appreciation', 'ecologie', 'programme')).toEqual({
      scenario: 'median',
      locked: true,
    })
  })

  it('lit et sérialise proprement les scénarios ?scenario=rupture (défaut omis) et ?scenario=median sur toutes les vues', () => {
    const comp = lireUrlComparateur('?vue=comparateur&scenario=rupture&annee=2035')
    expect(comp.scenario).toBe('rupture')
    expect(buildComparatorUrl(comp)).toBe('/comparateur?annee=2035')
    expect(writeComparatorUrl(comp)).toBe('annee=2035')

    const compMed = lireUrlComparateur('?vue=comparateur&scenario=median&annee=2035')
    expect(compMed.scenario).toBe('median')
    expect(buildComparatorUrl(compMed)).toBe('/comparateur?scenario=median&annee=2035')
    expect(writeComparatorUrl(compMed)).toBe('scenario=median&annee=2035')

    const prog = lireUrlComparateur('?vue=programmes&scenario=median&categorie=finances_publiques')
    expect(prog.scenario).toBe('median')
    expect(buildComparatorUrl(prog)).toBe('/programmes/finances-publiques?scenario=median')

    const invalide = lireUrlComparateur('?vue=comparateur&scenario=inconnu')
    expect(invalide.scenario).toBe('rupture')

    expect(resolveScenario('rupture', 'fond', 'programmes', 'global-domaines', 'programme')).toEqual({
      scenario: 'rupture',
      locked: true,
    })
    expect(resolveScenario('rupture', 'forme', 'programmes', 'global-domaines', 'programme')).toEqual({
      scenario: 'median',
      locked: true,
    })
  })

  it('gère /qui-veut-etre-mon-president (et alias /mon-candidat, /p/:token) sans donnée personnelle ni modeEval', () => {
    const defaut = readComparatorRoute('/qui-veut-etre-mon-president', '')
    expect(defaut.view).toBe('mon-candidat')
    expect(defaut.scenario).toBe('rupture')
    expect(defaut.evaluationMode).toBe('fond')
    expect(buildComparatorUrl(defaut)).toBe('/qui-veut-etre-mon-president')

    // Rétro-compatibilité de l'ancien slug et des sous-chemins de partage Open Graph
    const ancienAlias = readComparatorRoute('/mon-candidat', '')
    expect(ancienAlias.view).toBe('mon-candidat')
    expect(buildComparatorUrl(ancienAlias)).toBe('/qui-veut-etre-mon-president')

    const partageLong = readComparatorRoute(
      '/qui-veut-etre-mon-president/me577-gl556-ph523-m32-eldmsaedem',
      '',
    )
    expect(partageLong.view).toBe('mon-candidat')
    expect(buildComparatorUrl(partageLong)).toBe('/qui-veut-etre-mon-president')

    const partageCourt = readComparatorRoute('/p/me577-gl556-ph523-m32-eldmsaedem', '')
    expect(partageCourt.view).toBe('mon-candidat')
    expect(buildComparatorUrl(partageCourt)).toBe('/qui-veut-etre-mon-president')

    const avecOptions = readComparatorRoute(
      '/qui-veut-etre-mon-president',
      '?scenario=median&modeEval=forme&revenu=56000&enfants=2&age=41',
    )
    expect(avecOptions.view).toBe('mon-candidat')
    expect(avecOptions.scenario).toBe('median')
    // Aucune donnée personnelle ni modeEval ne doit être sérialisé
    const url = buildComparatorUrl(avecOptions)
    expect(url).toBe('/qui-veut-etre-mon-president?scenario=median')
    expect(url).not.toContain('modeEval')
    expect(url).not.toContain('revenu')
    expect(url).not.toContain('enfants')
    expect(url).not.toContain('age')

    expect(
      resolveScenario('median', 'forme', 'mon-candidat', 'global-domaines', 'programme'),
    ).toEqual({ scenario: 'median', locked: false })
    expect(
      resolveScenario('rupture', 'fond', 'mon-candidat', 'global-domaines', 'programme'),
    ).toEqual({ scenario: 'rupture', locked: false })
  })
})
