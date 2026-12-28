import { expect, test } from '@playwright/test'

test.describe('Affichage mobile sans erreur', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })

  test('accueil et page programme sans erreur console ni erreur page', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => {
      errors.push(`pageerror: ${error.message}`)
    })
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(`console: ${message.text()}`)
      }
    })

    await page.goto('/')
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Comparateur de programmes — Présidentielle 2027 : Économie',
      }),
    ).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Navigation principale' }),
    ).toBeVisible()
    await expect.poll(() => errors).toEqual([])

    await page.goto('/programmes/emploi')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Programmes Présidentielle 2027 : Emploi' }),
    ).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Catégories thématiques des programmes' }),
    ).toBeVisible()
    await expect(page.getByText('Registre des mesures indisponible.')).toHaveCount(0)
    await expect.poll(() => errors).toEqual([])
  })
})
