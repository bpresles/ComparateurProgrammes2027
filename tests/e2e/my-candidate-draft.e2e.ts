import { expect, test } from '@playwright/test'
import {
  DRAFT_STORAGE_KEY,
  answerAllSocietyProposals,
  fillHouseholdStepOne,
  parseDraft,
  readDraftSummary,
  readDraftWrites,
  readRawDraft,
} from './helpers'

const PRIORITY_LIST = 'ol[aria-label="Classement des 18 domaines par ordre d’importance"] > li'

test.describe('Reprise du brouillon Mon candidat', () => {
  test('restaure foyer, priorités et réponses sans écriture vide, puis Recommencer efface', async ({
    page,
  }) => {
    await page.goto('/qui-veut-etre-mon-president')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Qui veut être mon président ?' }),
    ).toBeVisible()
    expect(await readRawDraft(page)).toBeNull()

    await fillHouseholdStepOne(page)
    await page.getByRole('button', { name: 'Suivant : Vos priorités' }).click()
    await expect(page.getByRole('heading', { name: /2\. Vos priorités/ })).toBeVisible()

    await page.getByRole('button', { name: 'Placer Santé en tête (#1)' }).click()
    await expect(page.locator(PRIORITY_LIST).first()).toContainText('Santé')
    await expect
      .poll(async () => (await readDraftSummary(page)).firstPriority)
      .toBe('sante')

    // Espionne les écritures localStorage pour prouver qu'aucun état vide n'écrase
    // le brouillon pendant le rechargement (avant restauration).
    await page.addInitScript((key) => {
      const writes: string[] = []
      Object.defineProperty(window, '__draftWrites', { value: writes, configurable: true })
      const originalSetItem = Storage.prototype.setItem
      Storage.prototype.setItem = function (this: Storage, name: string, value: string) {
        if (name === key) writes.push(value)
        originalSetItem.call(this, name, value)
      }
    }, DRAFT_STORAGE_KEY)

    await page.reload()
    await expect(page.getByRole('heading', { name: /2\. Vos priorités/ })).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Étapes de la simulation' }).getByRole('button', {
        name: /Vos priorités/,
      }),
    ).toHaveAttribute('aria-current', 'step')
    await expect(page.locator(PRIORITY_LIST).first()).toContainText('Santé')

    await page.waitForTimeout(350)
    const draftAfterReload = await readDraftSummary(page)
    expect(draftAfterReload.step).toBe(2)
    expect(draftAfterReload.income).toBe(42000)
    const writes = await readDraftWrites(page)
    for (const raw of writes) {
      const write = parseDraft(raw)
      expect(write.income).toBe(42000)
      expect(write.hasPriorities).toBe(true)
    }

    // Retour étape 1 : les données du foyer sont restaurées.
    await page.getByRole('button', { name: 'Retour' }).click()
    await expect(page.getByRole('heading', { name: '1. Votre foyer' })).toBeVisible()
    await expect(page.getByLabel(/Revenu net imposable annuel du foyer/)).toHaveValue('42000')
    await expect(
      page
        .getByRole('radiogroup', { name: 'Situation familiale' })
        .getByRole('radio', { name: 'Marié / Pacsé' }),
    ).toHaveAttribute('aria-checked', 'true')

    // Étape 2 puis étape 3 : réponse à une proposition, rechargement → étape et réponse restaurées.
    await page.getByRole('button', { name: 'Suivant : Vos priorités' }).click()
    await page.getByRole('button', { name: 'Suivant : Vos souhaits & choix' }).click()
    await expect(page.getByRole('heading', { name: /3\. Vos souhaits & choix/ })).toBeVisible()
    await page
      .getByRole('main')
      .getByRole('radiogroup')
      .first()
      .getByRole('radio', { name: 'Totalement d’accord', exact: true })
      .click()
    await expect
      .poll(async () => (await readDraftSummary(page)).responseCount)
      .toBe(1)

    await page.reload()
    await expect(page.getByRole('heading', { name: /3\. Vos souhaits & choix/ })).toBeVisible()
    await expect(
      page
        .getByRole('main')
        .getByRole('radiogroup')
        .first()
        .getByRole('radio', { name: 'Totalement d’accord', exact: true }),
    ).toHaveAttribute('aria-checked', 'true')

    // Retour étape 2 puis rechargement → étape 2 restaurée avec l'ordre des priorités.
    await page.getByRole('button', { name: 'Retour' }).click()
    await expect(page.getByRole('heading', { name: /2\. Vos priorités/ })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name: /2\. Vos priorités/ })).toBeVisible()
    await expect(page.locator(PRIORITY_LIST).first()).toContainText('Santé')

    // Complète l'étape 3 pour atteindre le résultat et tester Recommencer.
    await page.getByRole('button', { name: 'Suivant : Vos souhaits & choix' }).click()
    await expect(page.getByRole('heading', { name: /3\. Vos souhaits & choix/ })).toBeVisible()
    await answerAllSocietyProposals(page)
    await page.getByRole('button', { name: /Voir mon résultat \(126 \/ 126\)/ }).click()
    await expect(
      page.getByRole('tablist', { name: 'Podium des trois premiers candidats' }),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Recommencer' }).click()
    await expect(page.getByRole('heading', { name: '1. Votre foyer' })).toBeVisible()
    await expect(page.getByLabel(/Revenu net imposable annuel du foyer/)).toHaveValue('')
    expect(await readRawDraft(page)).toBeNull()
    await page.waitForTimeout(400)
    expect(await readRawDraft(page)).toBeNull()

    await page.reload()
    await expect(page.getByRole('heading', { name: '1. Votre foyer' })).toBeVisible()
    expect(await readRawDraft(page)).toBeNull()
  })
})
