import { describe, expect, it } from 'bun:test'
import {
  construireContenuCartePartage,
  construireUrlPartageSocial,
  formaterResumeAnonyme,
  formaterTextePartageSocial,
  genererPngCartePartage,
  obtenirUrlSitePartage,
} from './cartePartage'
import { calculerMonCandidat, construireOrdrePriorites } from '../model/monCandidat'

describe('cartePartage', () => {
  const resultatTest = calculerMonCandidat({
    profil: {
      revenuNetImposable: 73_420,
      situationFamiliale: 'parent_isole',
      nbEnfants: 3,
      age: 47,
      expositionPatrimoine: 'patrimoine_sup_1_3m',
    },
    priorites: construireOrdrePriorites(['education', 'sante', 'economie', 'famille', 'ecologie']),
    scenario: 'median',
    horizon: 2032,
  })

  it('exclut strictement toute donnée personnelle ou fiscale du résumé texte et inclut l’URL du site', () => {
    const resume = formaterResumeAnonyme(resultatTest)
    expect(resume).toContain('Podium :')
    expect(resume).toContain('Horizon 2032')
    expect(resume).toContain('#1 Éducation')
    expect(resume).toContain(obtenirUrlSitePartage())

    expect(resume).not.toContain('73420')
    expect(resume).not.toContain('73 420')
    expect(resume).not.toContain('47')
    expect(resume).not.toContain('parent')
    expect(resume).not.toContain('enfant')
    expect(resume).not.toContain('patrimoine')
  })

  it('construit le contenu de la carte PNG avec podium enrichi, Top 5, URL du site et zéro donnée personnelle', () => {
    const url = obtenirUrlSitePartage()
    expect(url).toBe('https://comparateur-programmes-2027.balivernologie.info/mon-candidat')

    const contenu = construireContenuCartePartage(resultatTest)
    expect(contenu.podium.length).toBe(3)
    expect(contenu.badgeScenario).toBe('Scénario médian · Horizon 2032')
    expect(contenu.prioritesTop5.length).toBe(5)
    expect(contenu.prioritesTop5[0]).toEqual({ rang: 1, label: 'Éducation' })
    expect(contenu.urlSite).toBe(url)
    for (const ligne of contenu.podium) {
      expect(ligne.parti.length).toBeGreaterThan(0)
      expect(ligne.couleurAccent).toMatch(/^#[0-9a-f]{6}$/i)
      expect(ligne.scoreValeur).toMatch(/^-?\d+,\d$/)
      expect(ligne.nomFamille.length).toBeGreaterThan(0)
    }
    expect(contenu.noteUrlSite).toContain('comparateur-programmes-2027.balivernologie.info/mon-candidat')
    expect(contenu.noteUrlSite).not.toContain('73420')
    expect(contenu.noteUrlSite).not.toContain('parent')
    expect(contenu.noteUrlSite).not.toContain('patrimoine')
  })

  it('formate le texte et les URLs de partage social pour X, Bluesky, Instagram et TikTok', () => {
    const texte = formaterTextePartageSocial(resultatTest)
    expect(texte.length).toBeLessThanOrEqual(210)
    expect(texte).toContain('#1 ')
    expect(texte).toContain('#2 ')
    expect(texte).toContain('#3 ')
    expect(texte).not.toContain('73420')
    expect(texte).not.toContain('parent')
    expect(texte).not.toContain('patrimoine')

    const url = obtenirUrlSitePartage()

    const urlX = construireUrlPartageSocial('x', resultatTest)
    expect(urlX).toBe(
      `https://x.com/intent/post?text=${encodeURIComponent(texte)}&url=${encodeURIComponent(url)}`,
    )

    const urlBsky = construireUrlPartageSocial('bluesky', resultatTest)
    const texteCompletBsky = `${texte}\n${url}`
    expect(texteCompletBsky.length).toBeLessThanOrEqual(300)
    expect(urlBsky).toBe(
      `https://bsky.app/intent/compose?text=${encodeURIComponent(texteCompletBsky)}`,
    )

    expect(construireUrlPartageSocial('instagram', resultatTest)).toBe('https://www.instagram.com/')
    expect(construireUrlPartageSocial('tiktok', resultatTest)).toBe('https://www.tiktok.com/upload')
  })

  it('retourne null proprement en environnement SSR sans document', async () => {
    const blob = await genererPngCartePartage(resultatTest)
    expect(blob).toBeNull()
  })
})
