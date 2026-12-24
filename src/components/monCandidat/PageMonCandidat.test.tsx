import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { PROFILS_TYPES } from '../../data/fiscaliteReference'
import { calculerMonCandidat, ORDRE_PRIORITES_DEFAUT } from '../../model/monCandidat'
import { EnTete } from '../layout/EnTete'
import { basculerSelectionPodium, CarteHeroResultat } from './CarteHeroResultat'
import { ClassementPersonnalise } from './ClassementPersonnalise'
import {
  construireProfilFoyer,
  SAISIE_FOYER_VIDE,
  type SaisieFoyer,
} from './FormulaireFoyer'
import { PageMonCandidat } from './PageMonCandidat'
import { RadarPrioritesSvg } from './RadarPrioritesSvg'
import { SectionChoixSociete } from './SectionChoixSociete'
import { calculerIndexCibleInsertion, SelecteurPriorites } from './SelecteurPriorites'

describe('PageMonCandidat & composants UI (parcours unifié 4 étapes)', () => {
  const noop = () => {}

  it('rend l’étape 1 SSR vierge (> 500 car., h1, chemin de fer, 5 profils, 0 id dupliqué, 0 résultat/candidat, 0 Qualité formelle)', () => {
    const html = renderToStaticMarkup(
      <PageMonCandidat
        scenario="median"
        onChangerScenario={noop}
        onNaviguer={noop}
      />,
    )
    expect(html.length).toBeGreaterThan(500)
    expect(html).toContain('<h1')
    expect(html).toContain('Qui veut être mon président ?')
    expect(html).not.toContain('Qualité formelle')

    // Chemin de fer 4 étapes (Vos priorités sans « 5 »)
    expect(html).toContain('Votre foyer')
    expect(html).toContain('Vos priorités')
    expect(html).not.toContain('Vos 5 priorités')
    expect(html).toContain('Vos souhaits &amp; choix')
    expect(html).toContain('Votre résultat')
    expect(html).toContain('aria-current="step"')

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

  it('rend SectionChoixSociete avec exactement les 5 boutons Likert dans l’ordre (Pas d’avis en dernier)', () => {
    const html = renderToStaticMarkup(
      <SectionChoixSociete
        priorites={PROFILS_TYPES[2].priorites.slice(0, 5)}
        reponses={{}}
        onRepondre={noop}
        onReinitialiser={noop}
      />,
    )
    const texte = html.replace(/<[^>]+>/g, ' ')
    expect(texte.toLowerCase()).not.toContain('optionnel')

    const interdits =
      /\b(glucksmann|le\s*pen|lisnard|m[eé]lenchon|philippe|polony|retailleau|lfi|france insoumise|rassemblement national|horizons|les\s+r[eé]publicains|parcoursup|zfe|sru|rsa|otan|ric)\b/i
    expect(interdits.test(texte)).toBe(false)

    const radios = [...html.matchAll(/<button[^>]*role="radio"[^>]*>([\s\S]*?)<\/button>/g)].map(
      (m) => m[1].replace(/<[^>]+>/g, ' ').trim(),
    )
    expect(radios).toEqual([
      'Totalement d’accord',
      'Plutôt d’accord',
      'Plutôt pas d’accord',
      'Pas d’accord du tout',
      'Pas d’avis',
    ])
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

  it('rend ClassementPersonnalise sans curseur range avec poids fixes et badge Polony', () => {
    const resultat = calculerMonCandidat({
      profil: PROFILS_TYPES[2],
      priorites: PROFILS_TYPES[2].priorites,
      scenario: 'median',
    })
    const html = renderToStaticMarkup(
      <ClassementPersonnalise
        resultat={resultat}
        onChangerScenario={noop}
        onSelectionnerCandidat={noop}
      />,
    )
    expect(html).toContain('Périmètre partiel')
    expect(html).toContain('Pondération du modèle')
    expect(html).toContain('40 % Impact foyer')
    expect(html).not.toContain('type="range"')
  })

  it('rend le podium visuel 3 marches et le sélecteur 2 candidats sur Économie dans CarteHeroResultat', () => {
    // Helper basculerSelectionPodium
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
    const html = renderToStaticMarkup(
      <CarteHeroResultat resultat={resultat} onNaviguer={noop} />,
    )
    // Podium 3 marches (hauteurs 16 > 11 > 7)
    expect(html).toContain('h-16')
    expect(html).toContain('h-11')
    expect(html).toContain('h-7')

    // 3 boutons aria-pressed (#1 et #2 actifs par défaut)
    const pressedTrue = html.match(/aria-pressed="true"/g) ?? []
    const pressedFalse = html.match(/aria-pressed="false"/g) ?? []
    expect(pressedTrue.length).toBe(2)
    expect(pressedFalse.length).toBe(1)

    // Lien Comparer pointe vers /?compare=<id1>,<id2> (Économie)
    const id1 = resultat.classement[0].candidatId
    const id2 = resultat.classement[1].candidatId
    expect(html).toContain(`href="/?compare=${id1},${id2}"`)
    expect(html).not.toContain('/programmes/')
  })

  it('valide calculerIndexCibleInsertion (insertIndex=0 -> toujours 0) et tous les 18 badges bleus', () => {
    expect(calculerIndexCibleInsertion(0, 0, 18)).toBe(0)
    expect(calculerIndexCibleInsertion(5, 0, 18)).toBe(0)
    expect(calculerIndexCibleInsertion(17, 0, 18)).toBe(0)
    expect(calculerIndexCibleInsertion(2, 5, 18)).toBe(4)
    expect(calculerIndexCibleInsertion(2, 18, 18)).toBe(17)

    const html = renderToStaticMarkup(
      <SelecteurPriorites priorites={ORDRE_PRIORITES_DEFAUT} onChange={noop} />,
    )
    expect(html).toContain('2. Vos priorités (18 domaines classés)')
    expect(html).toContain('draggable="true"')
    expect(html).toContain('en tête (#1)')
    expect(html).toContain('Monter ')
    expect(html).toContain('Descendre ')
    expect(html).toContain('10,5')
    expect(html).toContain('0,6')
    const items = html.match(/<li\b/g) ?? []
    expect(items.length).toBe(18)
    // Tous les 18 badges #1..#18 ont bg-brand text-on-brand
    const badgesBleus = html.match(/bg-brand px-1\.5 py-0\.5 text-center text-\[11px\] font-bold text-on-brand/g) ?? []
    expect(badgesBleus.length).toBe(18)
  })

  it('rend RadarPrioritesSvg accessible avec 5 axes même sur 18 priorités', () => {
    const resultat = calculerMonCandidat({
      profil: PROFILS_TYPES[2],
      priorites: PROFILS_TYPES[2].priorites,
      scenario: 'median',
    })
    const html = renderToStaticMarkup(
      <RadarPrioritesSvg premier={resultat.classement[0]} second={resultat.classement[1]} />,
    )
    expect(html).toContain('role="img"')
    expect(html).toContain('<title')
    expect(html).toContain('<desc')
    expect(html).toContain('viewBox="0 0 320 280"')
    expect(html).toContain('stroke-dasharray="5 3"')
    expect((html.match(/<line\b/g) ?? []).length).toBe(5)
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
    expect(html).toContain('href="/mon-candidat"')
    expect(html).toContain('Qui veut être mon président ?')
    expect(html).toContain('aria-current="page"')
  })
})
