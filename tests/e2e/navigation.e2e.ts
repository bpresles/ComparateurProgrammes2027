import { expect, test } from '@playwright/test'

test.describe('Navigation interne et historique', () => {
  test('liens internes, query strings et précédent/suivant navigateur', async ({ page }) => {
    await page.goto('/')
    const mainNav = page.getByRole('navigation', { name: 'Navigation principale' })
    await expect(mainNav).toBeVisible()
    await page.evaluate(() => {
      Reflect.set(window, '__spaMarker', 'kept')
    })

    await mainNav.getByRole('link', { name: 'Comparateur macro-économique' }).click()
    await expect(page).toHaveURL(/\/comparateur$/)
    const yearGroup = page.getByRole('group', {
      name: 'Choisir l’année du tableau comparatif',
    })
    await yearGroup.getByRole('button', { name: '2035', exact: true }).click()
    await expect(page).toHaveURL(/\/comparateur\?annee=2035$/)
    await expect(
      yearGroup.getByRole('button', { name: '2035', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')

    await mainNav.getByRole('link', { name: 'Classement', exact: true }).click()
    await expect(page).toHaveURL(/\/classement$/)
    const domainNav = page.getByRole('navigation', { name: 'Domaine de classement' })
    await domainNav.getByRole('link', { name: 'Emploi', exact: true }).click()
    await expect(page).toHaveURL(/\/classement\/emploi$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Classement des programmes 2027 : Emploi',
    )
    await expect(
      domainNav.getByRole('link', { name: 'Emploi', exact: true }),
    ).toHaveAttribute('aria-current', 'page')

    await page.goBack()
    await expect(page).toHaveURL(/\/classement$/)
    await expect(
      domainNav.getByRole('link', { name: 'Global', exact: true }),
    ).toHaveAttribute('aria-current', 'page')

    await page.goBack()
    await expect(page).toHaveURL(/\/comparateur\?annee=2035$/)
    await expect(
      yearGroup.getByRole('button', { name: '2035', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')

    await page.goForward()
    await expect(page).toHaveURL(/\/classement$/)
    await expect(
      domainNav.getByRole('link', { name: 'Global', exact: true }),
    ).toHaveAttribute('aria-current', 'page')

    await page.goForward()
    await expect(page).toHaveURL(/\/classement\/emploi$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Classement des programmes 2027 : Emploi',
    )
    await expect(
      domainNav.getByRole('link', { name: 'Emploi', exact: true }),
    ).toHaveAttribute('aria-current', 'page')

    const spaMarker = await page.evaluate(() => {
      const marker: unknown = Reflect.get(window, '__spaMarker')
      return typeof marker === 'string' ? marker : null
    })
    expect(spaMarker).toBe('kept')
  })
})
