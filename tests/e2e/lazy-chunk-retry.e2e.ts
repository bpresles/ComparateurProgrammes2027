import { expect, test } from '@playwright/test'

test.describe('Échec et nouvelle tentative de chargement d’un chunk lazy', () => {
  test('affiche une alerte accessible puis charge la vue après Réessayer', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('navigation', { name: 'Navigation principale' }),
    ).toBeVisible()

    const chunkPattern = '**/MethodologyPage.tsx*'
    let abortedRequests = 0
    await page.route(chunkPattern, (route) => {
      abortedRequests += 1
      return route.abort()
    })

    await page.getByRole('link', { name: 'Méthode et sources' }).click()

    const alert = page.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('Impossible de charger la page Méthode')
    await expect(page.getByRole('button', { name: 'Réessayer' })).toBeVisible()
    expect(abortedRequests).toBeGreaterThan(0)
    await expect(page).toHaveURL(/\/methode$/)

    await page.unroute(chunkPattern)
    await page.getByRole('button', { name: 'Réessayer' }).click()

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Méthode, validation historique et sources',
      }),
    ).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
  })
})
