import { describe, expect, it } from 'bun:test'
import { createCanvasCardRenderer } from '../../adapters/secondary/browser/canvasCardRenderer'
import { createTestModules } from '../../composition/testHelper'
import type { MyCandidateResult } from '../myCandidate/orchestration'
import { DEFAULT_SITE_URL } from '../publication/siteConstants'
import {
  buildShareCardContent as construireContenuPur,
  buildSocialShareUrl as construireUrlPur,
  formatAnonymousSummary as formaterResumePur,
  formatSocialShareText,
  getPodiumShareUrl as obtenirUrlPodiumPur,
  getShareSiteUrl as obtenirUrlSitePur,
  type SocialSharePlatform,
} from './shareCard'

const _t = createTestModules()
const categories = _t.programs.listCategories()
const { computeMyCandidate: computeMyCandidate, buildPriorityOrder: buildPriorityOrder } = _t.myCandidate
const renduCarte = createCanvasCardRenderer()

const buildShareCardContent = (r: MyCandidateResult) =>
  construireContenuPur(r, categories, DEFAULT_SITE_URL)
const formatAnonymousSummary = (r: MyCandidateResult) =>
  formaterResumePur(r, categories, DEFAULT_SITE_URL)
const getShareSiteUrl = () => obtenirUrlSitePur(DEFAULT_SITE_URL)
const getPodiumShareUrl = (r: MyCandidateResult) =>
  obtenirUrlPodiumPur(r, DEFAULT_SITE_URL)
const buildSocialShareUrl = (p: SocialSharePlatform, r: MyCandidateResult) =>
  construireUrlPur(p, r, DEFAULT_SITE_URL)
const genererPngCartePartage = (r: MyCandidateResult) =>
  renduCarte.generatePng(buildShareCardContent(r))

describe('cartePartage', () => {
  const resultatTest = computeMyCandidate({
    profile: {
      taxableNetIncome: 73_420,
      familyStatus: 'parent_isole',
      childCount: 3,
      age: 47,
      wealthExposure: 'patrimoine_sup_1_3m',
    },
    priorities: buildPriorityOrder(['education', 'sante', 'economie', 'famille', 'ecologie']),
    scenario: 'median',
    horizon: 2032,
  })

  it('exclut strictement toute donnée personnelle ou fiscale du résumé texte et inclut l’URL du site', () => {
    const resume = formatAnonymousSummary(resultatTest)
    expect(resume).toContain('🗳️')
    expect(resume).toContain('🏆 Podium :')
    expect(resume).toContain('🥇')
    expect(resume).toContain('🎯 Top 5 priorités :')
    expect(resume).toContain('🔒')
    expect(resume).toContain('Horizon 2032')
    expect(resume).toContain(' %')
    expect(resume).not.toContain('/ 100')
    expect(resume).toContain('#1 Éducation')
    expect(resume).toContain(getShareSiteUrl())

    expect(resume).not.toContain('73420')
    expect(resume).not.toContain('73 420')
    expect(resume).not.toContain('47')
    expect(resume).not.toContain('parent')
    expect(resume).not.toContain('enfant')
    expect(resume).not.toContain('patrimoine')
  })

  it('construit le contenu de la carte PNG avec podium enrichi, Top 5, URL du site et zéro donnée personnelle', () => {
    const url = getShareSiteUrl()
    expect(url).toBe(
      'https://comparateur-programmes-2027.balivernologie.info/qui-veut-etre-mon-president',
    )

    const contenu = buildShareCardContent(resultatTest)
    expect(contenu.podium.length).toBe(3)
    expect(contenu.scenarioBadge).toBe('Scénario médian · Horizon 2032')
    expect(contenu.top5Priorities.length).toBe(5)
    expect(contenu.top5Priorities[0]).toEqual({ rank: 1, label: 'Éducation' })
    expect(contenu.siteUrl).toBe(url)
    for (const ligne of contenu.podium) {
      expect(ligne.party.length).toBeGreaterThan(0)
      expect(ligne.accentColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(ligne.scoreValue).toMatch(/^-?\d+,\d$/)
      expect(ligne.scoreText).toBe(`${ligne.scoreValue} %`)
      expect(ligne.lastName.length).toBeGreaterThan(0)
    }
    expect(contenu.siteUrlNote).toContain(
      'comparateur-programmes-2027.balivernologie.info/qui-veut-etre-mon-president',
    )
    expect(contenu.siteUrlNote).not.toContain('73420')
    expect(contenu.siteUrlNote).not.toContain('parent')
    expect(contenu.siteUrlNote).not.toContain('patrimoine')
  })

  it('formate le texte et les URLs de partage social pour X, Bluesky, Instagram et TikTok', () => {
    const texte = formatSocialShareText(resultatTest)
    const attendu = [
      '🗳️ Qui veut être mon président ? 🇫🇷',
      '',
      '🏆 Mon podium :',
      '',
      `🥇 ${resultatTest.ranking[0].name}`,
      `🥈 ${resultatTest.ranking[1].name}`,
      `🥉 ${resultatTest.ranking[2].name}`,
      '',
      '#Presidentielle2027',
      '',
      'Vous aussi, découvrez vos candidats 👉',
    ].join('\n')
    expect(texte).toBe(attendu)
    expect(texte).not.toContain('73420')
    expect(texte).not.toContain('parent')
    expect(texte).not.toContain('patrimoine')

    const urlTest = getShareSiteUrl()
    const urlPodium = getPodiumShareUrl(resultatTest)
    expect(
      urlPodium.startsWith('https://comparateur-programmes-2027.balivernologie.info/p/'),
    ).toBe(true)
    expect(urlPodium).not.toContain('73420')
    expect(urlPodium).not.toContain('parent')
    expect(urlPodium).not.toContain('patrimoine')

    // X : lien image /p/<token> en première URL (aperçu), lien du test séparé à droite de 👉 en fin de tweet
    const urlX = buildSocialShareUrl('x', resultatTest)
    const contenuX = [
      '🗳️ Qui veut être mon président ? 🇫🇷',
      '',
      '🏆 Mon podium :',
      '',
      `🥇 ${resultatTest.ranking[0].name}`,
      `🥈 ${resultatTest.ranking[1].name}`,
      `🥉 ${resultatTest.ranking[2].name}`,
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
    const urlBsky = buildSocialShareUrl('bluesky', resultatTest)
    const contenuBsky = [
      '🗳️ Qui veut être mon président ? 🇫🇷',
      '',
      '🏆 Mon podium :',
      `🥇 ${resultatTest.ranking[0].name}`,
      `🥈 ${resultatTest.ranking[1].name}`,
      `🥉 ${resultatTest.ranking[2].name}`,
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

    expect(buildSocialShareUrl('instagram', resultatTest)).toBe('https://www.instagram.com/')
    expect(buildSocialShareUrl('tiktok', resultatTest)).toBe('https://www.tiktok.com/upload')
  })

  it('retourne null proprement en environnement SSR sans document', async () => {
    const blob = await genererPngCartePartage(resultatTest)
    expect(blob).toBeNull()
  })
})
