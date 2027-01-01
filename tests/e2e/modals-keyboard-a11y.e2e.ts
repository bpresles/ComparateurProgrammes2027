import { expect, test } from '@playwright/test'
import {
  completeMyCandidateToResult,
  expectFocusInsideDialog,
  expectNoSeriousAxeViolations,
} from './helpers'

test.describe('Modales, clavier et accessibilité', () => {
  test('fiche candidat depuis l’accueil : focus initial, piège clavier, Échap, axe', async ({
    page,
  }) => {
    await page.goto('/')
    const trigger = page.getByRole('button', { name: 'Fiche chiffrée' }).first()
    await expect(trigger).toBeVisible()
    await trigger.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { level: 2 })).toBeFocused()

    for (let index = 0; index < 10; index += 1) {
      await page.keyboard.press('Tab')
      await expectFocusInsideDialog(page)
    }
    for (let index = 0; index < 5; index += 1) {
      await page.keyboard.press('Shift+Tab')
      await expectFocusInsideDialog(page)
    }

    await expectNoSeriousAxeViolations(page, 'Fiche candidat ouverte sur /')

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('dialogue des mesures depuis une fiche programme : focus, clavier, Échap, axe', async ({
    page,
  }) => {
    await page.goto('/programmes/emploi')
    const trigger = page.getByRole('button', { name: /Voir les mesures recensées/ }).first()
    await expect(trigger).toBeVisible()
    await trigger.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(
      dialog.getByRole('button', { name: 'Fermer la liste des mesures' }),
    ).toBeFocused()
    await expect(dialog.getByText('Chargement des mesures…')).toHaveCount(0)

    for (let index = 0; index < 10; index += 1) {
      await page.keyboard.press('Tab')
      await expectFocusInsideDialog(page)
    }
    for (let index = 0; index < 4; index += 1) {
      await page.keyboard.press('Shift+Tab')
      await expectFocusInsideDialog(page)
    }

    await expectNoSeriousAxeViolations(page, 'Dialogue mesures ouvert sur /programmes/emploi')

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('flèches sur les scénarios du header et les tabs du podium, axe sur la page résultat', async ({
    page,
  }) => {
    await page.goto('/comparateur')
    const scenarioGroup = page.getByRole('radiogroup', {
      name: 'Hypothèse d’exécution des programmes',
    })
    const rupture = scenarioGroup.getByRole('radio', {
      name: 'Chiffrage crédible (hors verrous juridiques)',
    })
    await expect(rupture).toHaveAttribute('aria-checked', 'true')
    await rupture.focus()

    await page.keyboard.press('ArrowRight')
    const median = scenarioGroup.getByRole('radio', {
      name: 'À traités et droit constants',
    })
    await expect(median).toHaveAttribute('aria-checked', 'true')
    await expect(median).toBeFocused()
    await expect(page).toHaveURL(/\?scenario=median$/)

    await page.keyboard.press('ArrowLeft')
    await expect(rupture).toHaveAttribute('aria-checked', 'true')
    await expect(rupture).toBeFocused()
    await expect(page).toHaveURL(/\/comparateur$/)

    await page
      .getByRole('navigation', { name: 'Navigation principale' })
      .getByRole('link', { name: 'Qui veut être mon président ?' })
      .click()
    await expect(page).toHaveURL(/\/qui-veut-etre-mon-president$/)

    await completeMyCandidateToResult(page)
    const tablist = page.getByRole('tablist', {
      name: 'Podium des trois premiers candidats',
    })
    await expect(tablist.getByRole('tab')).toHaveCount(3)
    const selectedTab = tablist.locator('[role="tab"][aria-selected="true"]')
    await expect(selectedTab).toHaveAttribute('data-roving-index', '0')
    await selectedTab.focus()

    await page.keyboard.press('ArrowRight')
    await expect(selectedTab).toHaveAttribute('data-roving-index', '1')
    await expect(selectedTab).toBeFocused()
    await expectNoSeriousAxeViolations(
      page,
      'Page /qui-veut-etre-mon-president (résultat)',
    )

    await page.keyboard.press('ArrowLeft')
    await expect(selectedTab).toHaveAttribute('data-roving-index', '0')
    await expect(selectedTab).toBeFocused()
  })
})
