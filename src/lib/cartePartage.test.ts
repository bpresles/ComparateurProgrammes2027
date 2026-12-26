import { describe, expect, it } from 'bun:test'
import {
  construireContenuCartePartage,
  construireUrlPartageSocial,
  formaterResumeAnonyme,
  formaterTextePartageSocial,
  genererPngCartePartage,
  obtenirUrlPartagePodium,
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
    expect(resume).toContain('🗳️')
    expect(resume).toContain('🏆 Podium :')
    expect(resume).toContain('🥇')
    expect(resume).toContain('🎯 Top 5 priorités :')
    expect(resume).toContain('🔒')
    expect(resume).toContain('Horizon 2032')
    expect(resume).toContain(' %')
    expect(resume).not.toContain('/ 100')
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
    expect(url).toBe(
      'https://comparateur-programmes-2027.balivernologie.info/qui-veut-etre-mon-president',
    )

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
      expect(ligne.scoreTexte).toBe(`${ligne.scoreValeur} %`)
      expect(ligne.nomFamille.length).toBeGreaterThan(0)
    }
    expect(contenu.noteUrlSite).toContain(
      'comparateur-programmes-2027.balivernologie.info/qui-veut-etre-mon-president',
    )
    expect(contenu.noteUrlSite).not.toContain('73420')
    expect(contenu.noteUrlSite).not.toContain('parent')
    expect(contenu.noteUrlSite).not.toContain('patrimoine')
  })

  it('formate le texte et les URLs de partage social pour X, Bluesky, Instagram et TikTok', () => {
    const texte = formaterTextePartageSocial(resultatTest)
    const attendu = [
      '🗳️ Qui veut être mon président ? 🇫🇷',
      '',
      '🏆 Mon podium :',
      '',
      `🥇 ${resultatTest.classement[0].nom}`,
      `🥈 ${resultatTest.classement[1].nom}`,
      `🥉 ${resultatTest.classement[2].nom}`,
      '',
      '#Presidentielle2027',
      '',
      'Vous aussi, découvrez vos candidats 👉',
    ].join('\n')
    expect(texte).toBe(attendu)
    expect(texte).not.toContain('73420')
    expect(texte).not.toContain('parent')
    expect(texte).not.toContain('patrimoine')

    const urlTest = obtenirUrlSitePartage()
    const urlPodium = obtenirUrlPartagePodium(resultatTest)
    expect(
      urlPodium.startsWith('https://comparateur-programmes-2027.balivernologie.info/p/'),
    ).toBe(true)
    expect(urlPodium).not.toContain('73420')
    expect(urlPodium).not.toContain('parent')
    expect(urlPodium).not.toContain('patrimoine')

    // X : lien image /p/<token> en première URL (aperçu), lien du test séparé à droite de 👉 en fin de tweet
    const urlX = construireUrlPartageSocial('x', resultatTest)
    const contenuX = [
      '🗳️ Qui veut être mon président ? 🇫🇷',
      '',
      '🏆 Mon podium :',
      '',
      `🥇 ${resultatTest.classement[0].nom}`,
      `🥈 ${resultatTest.classement[1].nom}`,
      `🥉 ${resultatTest.classement[2].nom}`,
      '',
      `🖼️ ${urlPodium}`,
      '',
      '#Presidentielle2027',
      '',
      `Vous aussi, découvrez vos candidats 👉 ${urlTest}`,
    ].join('\n')
    expect(urlX).toBe(`https://x.com/intent/post?text=${encodeURIComponent(contenuX)}`)
    expect(contenuX.indexOf(urlPodium)).toBeLessThan(contenuX.indexOf(urlTest))
    expect(contenuX.endsWith(`Vous aussi, découvrez vos candidats 👉 ${urlTest}`)).toBe(true)

    const compterPoidsX = (msg: string): number => {
      const sansUrls = msg.replace(/https?:\/\/\S+/g, 'x'.repeat(23))
      const seg = new Intl.Segmenter('fr', { granularity: 'grapheme' })
      let total = 0
      for (const { segment } of seg.segment(sansUrls)) {
        total += segment.codePointAt(0)! > 0xfffe ? 2 : segment.length
      }
      return total
    }

    // Bluesky : lien image /p/<token> en premier (première URL = aperçu Bluesky), lien du test à droite de 👉
    const urlBsky = construireUrlPartageSocial('bluesky', resultatTest)
    const contenuBsky = [
      '🗳️ Qui veut être mon président ? 🇫🇷',
      '',
      '🏆 Mon podium :',
      `🥇 ${resultatTest.classement[0].nom}`,
      `🥈 ${resultatTest.classement[1].nom}`,
      `🥉 ${resultatTest.classement[2].nom}`,
      '',
      `🖼️ ${urlPodium}`,
      '',
      '#Presidentielle2027',
      `Vous aussi, faites le test 👉 ${urlTest}`,
    ].join('\n')
    expect(urlBsky).toBe(
      `https://bsky.app/intent/compose?text=${encodeURIComponent(contenuBsky)}`,
    )
    expect(contenuBsky.indexOf(urlPodium)).toBeLessThan(contenuBsky.indexOf(urlTest))
    expect(contenuBsky).toContain(`👉 ${urlTest}`)

    const compterGraphemesBsky = (msg: string): number => {
      // Le compositeur officiel Bluesky raccourcit visuellement chaque URL longue à host + 16 car.
      const avecUrlsRaccourcies = msg.replace(/https?:\/\/([^/\s]+)(\/\S*)/g, (_, host: string, path: string) =>
        path.length > 16 ? `${host}${path.slice(0, 15)}…` : `${host}${path}`,
      )
      const seg = new Intl.Segmenter('fr', { granularity: 'grapheme' })
      return Array.from(seg.segment(avecUrlsRaccourcies)).length
    }

    // Pire cas : les 3 noms les plus longs doivent rester <= 280 (X) et <= 300 graphèmes (Bluesky)
    const piresNoms = [
      'Raphaël Glucksmann',
      'Jean-Luc Mélenchon',
      'Édouard Philippe',
    ]
    const contenuXPireCas = [
      '🗳️ Qui veut être mon président ? 🇫🇷',
      '',
      '🏆 Mon podium :',
      '',
      `🥇 ${piresNoms[0]}`,
      `🥈 ${piresNoms[1]}`,
      `🥉 ${piresNoms[2]}`,
      '',
      `🖼️ ${urlPodium}`,
      '',
      '#Presidentielle2027',
      '',
      `Vous aussi, découvrez vos candidats 👉 ${urlTest}`,
    ].join('\n')
    expect(compterPoidsX(contenuXPireCas)).toBeLessThanOrEqual(280)

    const contenuBskyPireCas = [
      '🗳️ Qui veut être mon président ? 🇫🇷',
      '',
      '🏆 Mon podium :',
      `🥇 ${piresNoms[0]}`,
      `🥈 ${piresNoms[1]}`,
      `🥉 ${piresNoms[2]}`,
      '',
      `🖼️ ${urlPodium}`,
      '',
      '#Presidentielle2027',
      `Vous aussi, faites le test 👉 ${urlTest}`,
    ].join('\n')
    expect(compterGraphemesBsky(contenuBskyPireCas)).toBeLessThanOrEqual(300)

    expect(construireUrlPartageSocial('instagram', resultatTest)).toBe('https://www.instagram.com/')
    expect(construireUrlPartageSocial('tiktok', resultatTest)).toBe('https://www.tiktok.com/upload')
  })

  it('retourne null proprement en environnement SSR sans document', async () => {
    const blob = await genererPngCartePartage(resultatTest)
    expect(blob).toBeNull()
  })
})
