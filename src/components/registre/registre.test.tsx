import * as React from 'react'
import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as composition from './composition'
import { DialogueMesures } from './DialogueMesures'
import { ListeMesures } from './ListeMesures'
import { MesuresRecensees } from './MesuresRecensees'
import { TauxCouverture, TexteCouverture } from './TauxCouverture'
import * as chargement from './useChargement'

afterEach(() => mock.restore())

const { useChargement: executerChargement } = chargement

const mesure = {
  mesure: 'Rétablir X',
  citation: 'Nous rétablirons X',
  source: 'https://www.exemple.fr/programme',
  date: '01/12/2026',
  emplacement: 'p. 4',
  autresSources: ['https://autre.fr/b'],
}

type Element = ReactElement<Record<string, unknown> & { children?: ReactNode }>

function elements(noeud: ReactNode): Element[] {
  if (Array.isArray(noeud)) return noeud.flatMap(elements)
  if (!isValidElement(noeud)) return []
  const element = noeud as Element
  return [element, ...elements(element.props.children)]
}

describe('useChargement', () => {
  function monter(charger: () => Promise<number>, memoire: unknown) {
    const publier = mock<(etat: unknown) => void>(() => {})
    let nettoyer: () => void = () => {}
    spyOn(React, 'useState').mockImplementation((() => [memoire, publier]) as never)
    spyOn(React, 'useEffect').mockImplementation(((effet: () => () => void) => {
      nettoyer = effet()
    }) as never)
    const etat = executerChargement(charger)
    return { etat, publier, nettoyer: () => nettoyer() }
  }

  it.each([
    ['la valeur reçue', () => Promise.resolve(2), { statut: 'pret', valeur: 2 }],
    ['l’échec', () => Promise.reject(new Error('x')), { statut: 'erreur' }],
  ] as const)('publie %s', async (_, charger, attendu) => {
    const { etat, publier } = monter(charger, null)
    await Bun.sleep(0)
    expect(etat).toEqual({ statut: 'chargement' })
    expect(publier).toHaveBeenCalledTimes(1)
    expect(publier).toHaveBeenCalledWith({ charger, etat: attendu })
  })

  it('ne publie rien après démontage', async () => {
    const { publier, nettoyer } = monter(() => Promise.resolve(1), null)
    nettoyer()
    await Bun.sleep(0)
    expect(publier).not.toHaveBeenCalled()
  })

  it.each([
    ['rend l’état de la demande en cours', true, { statut: 'pret', valeur: 5 }],
    ['ignore l’état d’une demande précédente', false, { statut: 'chargement' }],
  ] as const)('%s', (_, meme, attendu) => {
    const charger = () => Promise.resolve(5)
    const autre = meme ? charger : () => Promise.resolve(0)
    expect(monter(charger, { charger: autre, etat: { statut: 'pret', valeur: 5 } }).etat).toEqual(attendu)
  })
})

describe('TexteCouverture', () => {
  it.each([
    [{ statut: 'chargement' }, 'Chargement du registre'],
    [{ statut: 'erreur' }, 'Registre des mesures indisponible'],
  ] as const)('signale l’état %o', (etat, texte) => {
    expect(renderToStaticMarkup(<TexteCouverture etat={etat} />)).toContain(texte)
  })

  it('affiche le taux, sa définition et ses limites', () => {
    const html = renderToStaticMarkup(
      <TexteCouverture etat={{ statut: 'pret', valeur: { taux: 75, fichesAdossees: 3, fichesDocumentees: 4 } }} />,
    )
    expect(html).toContain('75 %')
    expect(html).toContain('3 des 4 fiches')
    expect(html).toContain('n’est pas exhaustif')
    expect(html).toContain('n’est pas comparable')
  })
})

describe('ListeMesures', () => {
  it.each([
    [{ statut: 'chargement' }, 'Chargement des mesures'],
    [{ statut: 'erreur' }, 'n’ont pas pu être chargées'],
  ] as const)('signale l’état %o', (etat, texte) => {
    expect(renderToStaticMarkup(<ListeMesures etat={etat} />)).toContain(texte)
  })

  it('cite chaque mesure avec ses sources et repères', () => {
    const html = renderToStaticMarkup(<ListeMesures etat={{ statut: 'pret', valeur: [mesure] }} />)
    for (const texte of ['Rétablir X', 'Nous rétablirons X', 'Source : exemple.fr', 'Aussi : autre.fr', 'p. 4 · 01/12/2026', mesure.source]) {
      expect(html).toContain(texte)
    }
  })

  it('omet les repères absents', () => {
    const valeur = [{ ...mesure, date: '', emplacement: '', autresSources: [] }]
    const html = renderToStaticMarkup(<ListeMesures etat={{ statut: 'pret', valeur }} />)
    expect(html).not.toContain('·')
    expect(html).not.toContain('Aussi')
  })
})

const demande = { candidatId: 'lepen', categorieId: 'sante', axeId: 'san-1' } as const
const props = { ...demande, candidatNom: 'Nom', axeLibelle: 'Thème' }

/** Exécute le composant hors rendu : les hooks sont remplacés, le chargeur est capturé. */
function preparer(etat: chargement.Chargement<unknown>, ouvert = false) {
  const chargeurs: (() => Promise<unknown>)[] = []
  const setOuvert = mock<(ouvert: boolean) => void>(() => {})
  const effets: (() => () => void)[] = []
  spyOn(React, 'useCallback').mockImplementation(((f: unknown) => f) as never)
  spyOn(React, 'useState').mockImplementation((() => [ouvert, setOuvert]) as never)
  spyOn(React, 'useEffect').mockImplementation(((effet: () => () => void) => {
    effets.push(effet)
  }) as never)
  spyOn(chargement, 'useChargement').mockImplementation(((charger: () => Promise<unknown>) => {
    chargeurs.push(charger)
    return etat
  }) as never)
  return { chargeurs, setOuvert, effets }
}

describe('MesuresRecensees', () => {
  it.each([
    [{ statut: 'erreur' }, 'indisponible'],
    [{ statut: 'pret', valeur: 0 }, 'Aucune mesure recensée'],
  ] as const)('informe quand il n’y a rien à ouvrir (%o)', (etat, texte) => {
    preparer(etat)
    expect(renderToStaticMarkup(MesuresRecensees(props) as Element)).toContain(texte)
  })

  it('n’affiche rien pendant le chargement', () => {
    preparer({ statut: 'chargement' })
    expect(MesuresRecensees(props)).toBeNull()
  })

  it('compte les mesures et ouvre puis ferme la liste', async () => {
    const compter = spyOn(composition.compterMesuresAxe, 'execute').mockResolvedValue(3)
    const { chargeurs, setOuvert } = preparer({ statut: 'pret', valeur: 3 }, true)
    const [, bouton, dialogue] = elements(MesuresRecensees(props))

    expect(await chargeurs[0]()).toBe(3)
    expect(compter).toHaveBeenCalledTimes(1)
    expect(compter).toHaveBeenCalledWith({ candidatId: 'lepen', axeId: 'san-1' })
    expect(bouton.props.children).toEqual(['Voir les mesures recensées (', 3, ')'])
    expect(dialogue.type).toBe(DialogueMesures)
    ;(bouton.props.onClick as () => void)()
    ;(dialogue.props.onFermer as () => void)()
    expect(setOuvert.mock.calls).toEqual([[true], [false]])
  })
})

describe('TauxCouverture', () => {
  it('mesure la couverture du candidat', async () => {
    const mesurer = spyOn(composition.mesurerCouverture, 'execute').mockResolvedValue(null as never)
    const { chargeurs } = preparer({ statut: 'chargement' })
    const rendu = TauxCouverture({ candidatId: 'polony' })
    await chargeurs[0]()
    expect(rendu.type).toBe(TexteCouverture)
    expect(mesurer).toHaveBeenCalledTimes(1)
    expect(mesurer).toHaveBeenCalledWith('polony')
  })
})

describe('DialogueMesures', () => {
  it('consulte les mesures et se ferme au bouton, au fond et à la touche Échap', async () => {
    const consulter = spyOn(composition.consulterMesuresAxe, 'execute').mockResolvedValue([])
    const { chargeurs, effets } = preparer({ statut: 'chargement' })
    const onFermer = mock(() => {})
    const ecouteurs = new Map<string, (e: { key: string }) => void>()
    const retirer = mock(() => {})
    const fenetre = globalThis.window
    globalThis.window = {
      addEventListener: (type: string, f: (e: { key: string }) => void) => ecouteurs.set(type, f),
      removeEventListener: retirer,
    } as never
    try {
      const [fond, ...reste] = elements(DialogueMesures({ ...props, onFermer }))
      await chargeurs[0]()
      expect(consulter).toHaveBeenCalledTimes(1)
      expect(consulter).toHaveBeenCalledWith(demande)

      const nettoyer = effets[0]()
      const touche = ecouteurs.get('keydown')!
      touche({ key: 'a' })
      expect(onFermer).toHaveBeenCalledTimes(0)
      touche({ key: 'Escape' })
      const clic = fond.props.onClick as (e: unknown) => void
      clic({ target: 1, currentTarget: 2 })
      clic({ target: 1, currentTarget: 1 })
      ;(reste.find((e) => e.type === 'button')!.props.onClick as () => void)()
      expect(onFermer).toHaveBeenCalledTimes(3)
      nettoyer()
      expect(retirer).toHaveBeenCalledWith('keydown', touche)
    } finally {
      globalThis.window = fenetre
    }
  })
})
