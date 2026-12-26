import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { CANDIDATS } from '../../data/candidats'
import { GRAINE_TIRAGE_DEFAUT } from '../../data/choixSociete'
import { PROFILS_TYPES, TRANCHES_AGE } from '../../data/fiscaliteReference'
import { genererTirageChoixSociete } from '../../model/choixSociete'
import { trancheAgeDepuisAge } from '../../model/fiscaliteFoyer'
import { calculerMonCandidat, ORDRE_PRIORITES_DEFAUT } from '../../model/monCandidat'
import { urlCategorieProgramme } from '../../seo/routes'
import { EnTete } from '../layout/EnTete'
import { basculerSelectionPodium, CarteHeroResultat } from './CarteHeroResultat'
import { ClassementPersonnalise } from './ClassementPersonnalise'
import { EncartImpactFoyer } from './EncartImpactFoyer'
import {
  construireProfilFoyer,
  FormulaireFoyer,
  listerChampsManquantsFoyer,
  SAISIE_FOYER_VIDE,
  type SaisieFoyer,
} from './FormulaireFoyer'
import { MatricePriorites } from './MatricePriorites'
import { PageMonCandidat } from './PageMonCandidat'
import { PonderationModele } from './PonderationModele'
import { RadarPrioritesSvg } from './RadarPrioritesSvg'
import { SectionChoixSociete } from './SectionChoixSociete'
import { calculerIndexCibleInsertion, SelecteurPriorites } from './SelecteurPriorites'
import { SimulateurVariantesVie } from './SimulateurVariantesVie'
import { TiroirTransparence } from './TiroirTransparence'

describe('PageMonCandidat & composants UI (parcours unifié 4 étapes)', () => {
  const noop = () => {}

  it('rend l’étape 1 SSR vierge (> 500 car., h1, chemin de fer, 5 profils, 6 tranches d’âge, 0 id dupliqué, 0 résultat/candidat, 0 Qualité formelle)', () => {
    const html = renderToStaticMarkup(
      <PageMonCandidat
        scenario="median"
        onNaviguer={noop}
      />,
    )
    expect(html.length).toBeGreaterThan(500)
    expect(html).toContain('<h1')
    expect(html).toContain('Qui veut être mon président ?')
    expect(html).not.toContain('Simulation personnalisée 2027')
    expect(html).toContain('Découvrez qui est le candidat qui vous correspond le plus')
    expect(html).not.toContain('Qualité formelle')

    // Chemin de fer 4 étapes
    expect(html).toContain('Votre foyer')
    expect(html).toContain('Vos priorités')
    expect(html).not.toContain('Vos 5 priorités')
    expect(html).toContain('Vos souhaits &amp; choix')
    expect(html).toContain('Votre résultat')
    expect(html).toContain('aria-current="step"')

    // 6 tranches d'âge à la place de l'input numérique
    expect(html).toContain('aria-label="Tranche d’âge (déclarant principal)"')
    for (const t of TRANCHES_AGE) {
      expect(html).toContain(t.label)
    }
    expect(html).not.toContain('Entre 18 et 95 ans.')

    // Affiner mon profil déplié par défaut
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('Statut professionnel principal')

    // 5 profils types disponibles comme raccourci optionnel
    for (const p of PROFILS_TYPES) {
      expect(html).toContain(p.labelCourt)
    }

    // Bouton Suivant désactivé tant que les 4 champs obligatoires sont vides
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>[\s\S]*?Suivant : Vos priorités/)

    // Aucun résultat, score ou nom de candidat affiché à l'étape 1
    expect(html).not.toContain('Candidat le plus favorable')
    expect(html).not.toContain('Classement complet')
    expect(html).not.toContain('Périmètre partiel')
    const nomsInterdits =
      /\b(glucksmann|le\s*pen|lisnard|m[eé]lenchon|philippe|polony|retailleau)\b/i
    expect(nomsInterdits.test(html)).toBe(false)

    // Zéro attribut id dupliqué
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
    expect(ids.length).toBe(new Set(ids).size)
  })

  it('gère les 6 tranches d’âge et trancheAgeDepuisAge dans FormulaireFoyer', () => {
    expect(trancheAgeDepuisAge(null)).toBeNull()
    expect(trancheAgeDepuisAge(17)).toBeNull()
    expect(trancheAgeDepuisAge(96)).toBeNull()
    expect(trancheAgeDepuisAge(21)?.id).toBe('18-24')
    expect(trancheAgeDepuisAge(25)?.id).toBe('25-29')
    expect(trancheAgeDepuisAge(41)?.id).toBe('30-49')
    expect(trancheAgeDepuisAge(57)?.id).toBe('50-64')
    expect(trancheAgeDepuisAge(69)?.id).toBe('65-74')
    expect(trancheAgeDepuisAge(79)?.id).toBe('75-plus')

    expect(listerChampsManquantsFoyer(SAISIE_FOYER_VIDE)).toContain('tranche d’âge')

    const html = renderToStaticMarkup(
      <FormulaireFoyer
        saisie={{
          revenuNetImposable: 35_000,
          situationFamiliale: 'couple',
          nbEnfants: 1,
          age: 57,
        }}
        diagnostic={null}
        onChange={noop}
        onEffacer={noop}
      />,
    )
    expect(html).toContain('A eu 3 enfants ou plus')
    expect(html).toMatch(/aria-checked="true"[^>]*>50–64 ans</)
  })

  it('rend SectionChoixSociete avec 18 domaines, 7 propositions empilées (1 par candidat) et les 5 boutons Likert à droite (Pas du tout d’accord, Pas d’avis en dernier)', () => {
    const tirage = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT)
    const html = renderToStaticMarkup(
      <SectionChoixSociete
        priorites={PROFILS_TYPES[2].priorites}
        tirage={tirage}
        reponses={{}}
        onRepondre={noop}
        onReinitialiser={noop}
        onNouveauTirageDomaine={noop}
      />,
    )
    expect(html).not.toContain('0 / 126')
    expect(html).toContain('0 / 18')
    expect(html).toContain('domaines complétés')
    expect(html).toContain('Nouveau tirage')
    expect(html).toContain('Progression des 126 propositions explorées')
    expect(html).toContain('Étape 1 / 18')
    expect(html.indexOf('Nouveau tirage')).toBeGreaterThan(html.indexOf('Étape 1 / 18'))

    // 18 étapes dans le navigateur des domaines
    const navMatch = html.match(/<nav aria-label="Domaines des souhaits et choix"[\s\S]*?<\/nav>/)
    expect(navMatch).not.toBeNull()
    expect((navMatch![0].match(/<li\b/g) ?? []).length).toBe(18)

    // 5 colonnes smileys alignées au-dessus des options Likert
    const smileys = [
      ...html.matchAll(/<div[^>]*data-smiley-colonne="([^"]+)"[^>]*>([\s\S]*?)<\/div>/g),
    ]
    expect(smileys.map((m) => m[1])).toEqual([
      'totalement_d_accord',
      'plutot_d_accord',
      'plutot_pas_d_accord',
      'pas_du_tout_d_accord',
      'pas_d_avis',
    ])
    for (const m of smileys) {
      expect(m[2]).toContain('<svg')
    }

    // Absence de guillemets autour des propositions et de la mention "sur ce domaine"
    const propositionsTextes = [
      ...html.matchAll(/<p id="[^"]+"[^>]*>([\s\S]*?)<\/p>/g),
    ]
      .map((m) => m[1])
      .filter((t) => t.includes('font-bold text-ink-soft'))
    expect(propositionsTextes.length).toBe(7)
    for (const p of propositionsTextes) {
      expect(p).not.toContain('«')
      expect(p).not.toContain('»')
    }
    expect(html).not.toContain('sur ce domaine')
    expect(html).not.toContain('anonymisées et reformulées')

    // Vérification du rendu des explications sous les 7 propositions du domaine actif
    const premierDomaine = PROFILS_TYPES[2].priorites[0]
    for (const p of tirage.parDomaine[premierDomaine]) {
      expect(p.explication.length).toBeGreaterThanOrEqual(60)
      expect(html).toContain(
        p.explication.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
      )
    }

    // 7 groupes de boutons radio (1 par proposition empilée)
    expect((html.match(/role="radiogroup"/g) ?? []).length).toBe(7)

    const texte = html.replace(/<[^>]+>/g, ' ')
    expect(texte.toLowerCase()).not.toContain('optionnel')

    const interdits =
      /\b(glucksmann|le\s*pen|lisnard|m[eé]lenchon|philippe|polony|retailleau|macron|lfi|france insoumise|rassemblement national|horizons|les\s+r[eé]publicains|zfe|sru|otan|ric)\b/i
    expect(interdits.test(texte)).toBe(false)

    const radios = [...html.matchAll(/<button[^>]*role="radio"[^>]*>([\s\S]*?)<\/button>/g)].map(
      (m) => m[1].replace(/<[^>]+>/g, ' ').trim(),
    )
    expect(radios.length).toBe(35)
    for (let i = 0; i < 7; i++) {
      expect(radios.slice(i * 5, i * 5 + 5)).toEqual([
        'Totalement d’accord',
        'Plutôt d’accord',
        'Plutôt pas d’accord',
        'Pas du tout d’accord',
        'Pas d’avis',
      ])
    }
  })

  it('rend TiroirTransparence en SSR avec l’effet miroir a posteriori et la source d’origine', () => {
    const tirage = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT)
    const prop = tirage.propositions.find((p) => Boolean(p.sourceUrl)) ?? tirage.propositions[0]
    const reponses = { [prop.id]: 'totalement_d_accord' as const }
    const resultat = calculerMonCandidat({
      profil: PROFILS_TYPES[2],
      priorites: PROFILS_TYPES[2].priorites,
      scenario: 'median',
      reponsesSociete: reponses,
      propositionsSociete: tirage.propositions,
    })

    const html = renderToStaticMarkup(
      <TiroirTransparence
        resultat={resultat}
        propositionsSociete={tirage.propositions}
        reponsesSociete={reponses}
        onNaviguer={noop}
        ouvertInitial={true}
      />,
    )

    expect(html).toContain('Effet miroir — Origine réelle des propositions évaluées (1)')
    expect(html).toContain('126')
    expect(html).toContain('propositions par')
    const cand = CANDIDATS.find((c) => c.id === prop.candidatId)!
    expect(html).toContain(cand.nom)
    const echapperHtml = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
    expect(html).toContain(echapperHtml(prop.affirmation))
    expect(html).toContain('Totalement d’accord')
    expect(html).toContain(echapperHtml(prop.mesureOriginale))
    expect(html).toContain(`href="${urlCategorieProgramme(prop.domaine)}"`)
    if (prop.sourceUrl) {
      expect(html).toContain(`href="${prop.sourceUrl}"`)
      expect(html).toContain('Source')
    }

    // Rejet défensif d'une sourceUrl non HTTP(S) (ex. javascript:)
    const propXss = { ...prop, id: 'prop-xss', sourceUrl: 'javascript:alert(1)' }
    const htmlXss = renderToStaticMarkup(
      <TiroirTransparence
        resultat={resultat}
        propositionsSociete={[propXss]}
        reponsesSociete={{ 'prop-xss': 'totalement_d_accord' }}
        onNaviguer={noop}
        ouvertInitial={true}
      />,
    )
    expect(htmlXss).not.toContain('javascript:alert(1)')
    expect(htmlXss).not.toContain('>Source<')
  })

  it('valide construireProfilFoyer (null si vide, 0 € valide, parent_isole 0 enfant invalide)', () => {
    expect(construireProfilFoyer(SAISIE_FOYER_VIDE)).toBeNull()

    const revenuZeroValide: SaisieFoyer = {
      revenuNetImposable: 0,
      situationFamiliale: 'celibataire',
      nbEnfants: 0,
      age: 26,
    }
    const profilZero = construireProfilFoyer(revenuZeroValide)
    expect(profilZero).not.toBeNull()
    expect(profilZero!.revenuNetImposable).toBe(0)

    const parentIsoleZeroEnfant: SaisieFoyer = {
      revenuNetImposable: 20_000,
      situationFamiliale: 'parent_isole',
      nbEnfants: 0,
      age: 32,
    }
    expect(construireProfilFoyer(parentIsoleZeroEnfant)).toBeNull()
  })

  it('rend PonderationModele et ClassementPersonnalise sans sélecteur de scénario ni curseur range', () => {
    const resultat = calculerMonCandidat({
      profil: PROFILS_TYPES[2],
      priorites: PROFILS_TYPES[2].priorites,
      scenario: 'median',
    })
    const htmlPond = renderToStaticMarkup(<PonderationModele resultat={resultat} />)
    expect(htmlPond).toContain('Pondération du modèle')
    expect(htmlPond).toContain('40 % Impact foyer')
    expect(htmlPond).not.toContain('Scénarios :')
    expect(htmlPond).not.toContain('type="range"')

    const html = renderToStaticMarkup(
      <ClassementPersonnalise
        resultat={resultat}
        onSelectionnerCandidat={noop}
      />,
    )
    expect(html).toContain('Classement complet')
    expect(html).toContain('Périmètre partiel')
    expect(html).toMatch(/-?\d+,\d %/)
    expect(html).not.toContain('/ 100')
    expect(html).not.toContain('Pondération du modèle')
    expect(html).not.toContain('Scénarios :')
    expect(html).not.toContain('type="range"')
  })

  it('rend le podium interactif (indexPodiumInitial 0/1/2), le sélecteur 2 candidats et les 4 boutons de partage social dans CarteHeroResultat', () => {
    expect(basculerSelectionPodium(['glucksmann', 'philippe'], 'lepen')).toEqual([
      'glucksmann',
      'lepen',
    ])
    expect(basculerSelectionPodium(['glucksmann', 'philippe'], 'glucksmann')).toEqual([
      'philippe',
    ])
    expect(basculerSelectionPodium(['philippe'], 'lepen')).toEqual(['philippe', 'lepen'])

    const resultat = calculerMonCandidat({
      profil: PROFILS_TYPES[2],
      priorites: PROFILS_TYPES[2].priorites,
      scenario: 'median',
    })

    const html1 = renderToStaticMarkup(
      <CarteHeroResultat resultat={resultat} onNaviguer={noop} indexPodiumInitial={0} />,
    )
    expect(html1).toContain('Candidat le plus favorable à votre profil et vos priorités')
    expect(html1).toContain(' %</span>')
    expect(html1).not.toContain(' / 100')
    expect(html1).toMatch(/Impact foyer :[\s\S]*?-?\d+,\d %/)
    expect(html1).toMatch(/Priorités \(18 domaines\) :[\s\S]*?-?\d+,\d %/)
    expect(html1).toContain('role="tablist"')
    expect(html1).toContain('h-16')
    expect(html1).toContain('h-11')
    expect(html1).toContain('h-7')

    const pressedTrue = html1.match(/aria-pressed="true"/g) ?? []
    const pressedFalse = html1.match(/aria-pressed="false"/g) ?? []
    expect(pressedTrue.length).toBe(2)
    expect(pressedFalse.length).toBe(1)

    const id1 = resultat.classement[0].candidatId
    const id2 = resultat.classement[1].candidatId
    expect(html1).toContain(`href="/?compare=${id1},${id2}"`)
    expect(html1).not.toContain('/programmes/')

    // 4 boutons de partage social avec logos SVG (Instagram et TikTok masqués sur desktop)
    expect(html1).toContain('Télécharger le résultat')
    expect(html1).toContain('Partager le résultat :')
    for (const reseau of ['X', 'Bluesky']) {
      const m = html1.match(
        new RegExp(`<button[^>]*aria-label="Partager le résultat sur ${reseau}"[^>]*><svg[^>]*aria-hidden="true"`),
      )
      expect(m).not.toBeNull()
      expect(m![0]).not.toContain('pointer-coarse:inline-flex')
    }
    for (const reseau of ['Instagram', 'TikTok']) {
      const m = html1.match(
        new RegExp(`<button[^>]*aria-label="Partager le résultat sur ${reseau}"[^>]*><svg[^>]*aria-hidden="true"`),
      )
      expect(m).not.toBeNull()
      expect(m![0]).toContain('hidden pointer-coarse:inline-flex')
    }

    // Index podium #2
    const html2 = renderToStaticMarkup(
      <CarteHeroResultat resultat={resultat} onNaviguer={noop} indexPodiumInitial={1} />,
    )
    expect(html2).toContain('2ème candidat le plus favorable à votre profil et vos priorités')
    expect(html2).toContain(`Bulletin de ${resultat.classement[1].nomFamille}`)
    expect(html2).toContain('Avance de +')
    expect(html2).toContain('pt vs #1')

    // Index podium #3
    const html3 = renderToStaticMarkup(
      <CarteHeroResultat resultat={resultat} onNaviguer={noop} indexPodiumInitial={2} />,
    )
    expect(html3).toContain('3ème candidat le plus favorable à votre profil et vos priorités')
    expect(html3).toContain(`Bulletin de ${resultat.classement[2].nomFamille}`)
    expect(html3).toContain('Avance de +')
    expect(html3).toContain('pt vs #1')
  })

  it('valide calculerIndexCibleInsertion, la poignée tactile touch-none / data-drag-handle et les 18 badges bleus', () => {
    expect(calculerIndexCibleInsertion(0, 0, 18)).toBe(0)
    expect(calculerIndexCibleInsertion(5, 0, 18)).toBe(0)
    expect(calculerIndexCibleInsertion(17, 0, 18)).toBe(0)
    expect(calculerIndexCibleInsertion(2, 5, 18)).toBe(4)
    expect(calculerIndexCibleInsertion(2, 18, 18)).toBe(17)

    const html = renderToStaticMarkup(
      <SelecteurPriorites priorites={ORDRE_PRIORITES_DEFAUT} onChange={noop} />,
    )
    expect(html).toContain('2. Vos priorités (18 domaines classés)')
    expect(html).not.toContain('draggable="true"')
    const poignees = html.match(/data-drag-handle="true"/g) ?? []
    expect(poignees.length).toBe(18)
    expect(html).toContain('touch-none')
    const actions = html.match(/data-prio-action="true"/g) ?? []
    expect(actions.length).toBe(54)

    const items = html.match(/<li\b/g) ?? []
    expect(items.length).toBe(18)
    const badgesBleus =
      html.match(/bg-brand px-1\.5 py-0\.5 text-center text-\[11px\] font-bold text-on-brand/g) ??
      []
    expect(badgesBleus.length).toBe(18)
  })

  it('rend EncartImpactFoyer avec les services publics adaptés, le titre contestation renommé et SimulateurVariantesVie', () => {
    const profil = PROFILS_TYPES[2]
    const resultat = calculerMonCandidat({
      profil,
      priorites: profil.priorites,
      scenario: 'median',
    })
    const html = renderToStaticMarkup(
      <EncartImpactFoyer
        resultat={resultat}
        profil={profil}
        candidatSelectionneId="glucksmann"
        retraiteSimuleeActive={false}
        onSelectionnerCandidat={noop}
        onChangerHorizon={noop}
        onAjusterEnfants={noop}
        onAjusterRevenu={noop}
        onBasculerRetraite={noop}
      />,
    )
    expect(html).toContain('Impacts sur les services publics (adaptés à votre profil)')
    expect(html).toContain('Voir les autres services publics (4)')
    expect(html).toContain(
      'Montant(s) annoncés dans le programme du candidat, contesté(s) factuellement, touchant votre foyer :',
    )

    const htmlSim = renderToStaticMarkup(
      <SimulateurVariantesVie
        profil={profil}
        retraiteSimuleeActive={false}
        onAjusterEnfants={noop}
        onAjusterRevenu={noop}
        onBasculerRetraite={noop}
      />,
    )
    expect(htmlSim).toContain('2 enfants à charge')
    expect(htmlSim).toMatch(/56[\s\u202f\u00a0]000 €\/an/)
    expect(htmlSim).toContain('Passage à la retraite')
    expect(htmlSim).toContain('aria-pressed="false"')

    const htmlRetraite = renderToStaticMarkup(
      <SimulateurVariantesVie
        profil={PROFILS_TYPES[4]}
        retraiteSimuleeActive={false}
        onAjusterEnfants={noop}
        onAjusterRevenu={noop}
        onBasculerRetraite={noop}
      />,
    )
    expect(htmlRetraite).toContain('Déjà retraité(e)')
  })

  it('rend MatricePriorites sans la bannière bleue choix de société et RadarPrioritesSvg (5 vs 18 branches, Top 3 vs 7, légende interactive)', () => {
    const resultat = calculerMonCandidat({
      profil: PROFILS_TYPES[2],
      priorites: PROFILS_TYPES[2].priorites,
      scenario: 'median',
    })

    const htmlMatrice = renderToStaticMarkup(<MatricePriorites resultat={resultat} />)
    expect(htmlMatrice).toContain('Vos priorités : Radar (18 domaines) &amp; Matrice')
    expect(htmlMatrice).toContain('Afficher le Top 5')
    expect(htmlMatrice).toContain('Afficher les 7 candidats')
    expect(htmlMatrice).toContain('viewBox="0 0 520 440"')
    expect((htmlMatrice.match(/<polygon\b/g) ?? []).length).toBe(4 + 3)
    expect(htmlMatrice).not.toContain('choix de société non notés objectivement')
    expect(htmlMatrice).toContain('aria-expanded="false"')
    expect(htmlMatrice).toContain('Afficher le tableau détaillé (18 domaines)')
    expect(htmlMatrice).not.toContain('<table')

    const htmlMatriceOuverte = renderToStaticMarkup(
      <MatricePriorites resultat={resultat} tableauOuvertInitial={true} />,
    )
    expect(htmlMatriceOuverte).toContain('aria-expanded="true"')
    expect(htmlMatriceOuverte).toContain('Masquer le tableau détaillé')
    expect(htmlMatriceOuverte).toContain('<table')
    expect((htmlMatriceOuverte.match(/<tbody[\s\S]*?<\/tbody>/)?.[0].match(/<tr\b/g) ?? []).length).toBe(18)

    const html5 = renderToStaticMarkup(
      <RadarPrioritesSvg candidats={resultat.classement.slice(0, 3)} nbDomaines={5} />,
    )
    expect(html5).toContain('role="img"')
    expect(html5).toContain('<title')
    expect(html5).toContain('<desc')
    expect(html5).toContain('viewBox="0 0 320 280"')
    expect(html5).toContain('stroke-dasharray="5 3"')
    expect(html5).toContain('stroke-dasharray="2 2"')
    // 5 axes + 3 tirets de légende
    expect((html5.match(/<polygon\b/g) ?? []).length).toBe(4 + 3)

    const html18 = renderToStaticMarkup(
      <RadarPrioritesSvg candidats={resultat.classement} nbDomaines={18} />,
    )
    expect(html18).toContain('viewBox="0 0 520 440"')
    expect((html18.match(/<polygon\b/g) ?? []).length).toBe(4 + 7)
    const legendeBoutons = html18.match(/aria-pressed="true"/g) ?? []
    expect(legendeBoutons.length).toBe(7)
  })

  it('affiche le 4e onglet Qui veut être mon président ? dans EnTete', () => {
    const html = renderToStaticMarkup(
      <EnTete
        vue="mon-candidat"
        onNaviguer={noop}
        scenario="median"
        scenarioVerrouille={false}
        onChangerScenario={noop}
        theme="light"
        onBasculerTheme={noop}
      />,
    )
    expect(html).toContain('href="/qui-veut-etre-mon-president"')
    expect(html).toContain('Qui veut être mon président ?')
    expect(html).toContain('aria-current="page"')
  })
})
