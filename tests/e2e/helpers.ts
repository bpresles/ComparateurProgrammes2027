import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

export const DRAFT_STORAGE_KEY = 'comparateur2027:mon-candidat:v1'

const SOCIETY_DOMAINS_COUNT = 18
const PROPOSALS_PER_DOMAIN = 7

export interface DraftSummary {
  readonly step: number | null
  readonly firstPriority: string | null
  readonly income: number | null
  readonly responseCount: number
  readonly hasPriorities: boolean
}

/** Parse le brouillon localStorage (format wire v4) en résumé typé, sans supposer sa forme. */
export function parseDraft(raw: string | null | undefined): DraftSummary {
  const summary: DraftSummary = {
    step: null,
    firstPriority: null,
    income: null,
    responseCount: 0,
    hasPriorities: false,
  }
  if (!raw) return summary

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return summary
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return summary

  const step =
    'etape' in parsed && typeof parsed.etape === 'number' ? parsed.etape : summary.step
  const priorities = 'priorites' in parsed ? parsed.priorites : null
  const hasPriorities = Array.isArray(priorities)
  const firstPriority =
    Array.isArray(priorities) && typeof priorities[0] === 'string'
      ? priorities[0]
      : summary.firstPriority

  let income = summary.income
  if (
    'saisieFoyer' in parsed &&
    typeof parsed.saisieFoyer === 'object' &&
    parsed.saisieFoyer !== null &&
    !Array.isArray(parsed.saisieFoyer) &&
    'revenuNetImposable' in parsed.saisieFoyer &&
    typeof parsed.saisieFoyer.revenuNetImposable === 'number'
  ) {
    income = parsed.saisieFoyer.revenuNetImposable
  }

  let responseCount = summary.responseCount
  if (
    'reponsesSociete' in parsed &&
    typeof parsed.reponsesSociete === 'object' &&
    parsed.reponsesSociete !== null &&
    !Array.isArray(parsed.reponsesSociete)
  ) {
    responseCount = Object.keys(parsed.reponsesSociete).length
  }

  return { step, firstPriority, income, responseCount, hasPriorities }
}

export async function readRawDraft(page: Page): Promise<string | null> {
  return page.evaluate((key) => localStorage.getItem(key), DRAFT_STORAGE_KEY)
}

export async function readDraftSummary(page: Page): Promise<DraftSummary> {
  return parseDraft(await readRawDraft(page))
}

export async function readDraftWrites(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const raw: unknown = Reflect.get(window, '__draftWrites')
    if (!Array.isArray(raw)) return []
    return raw.filter((entry): entry is string => typeof entry === 'string')
  })
}

export async function fillHouseholdStepOne(page: Page): Promise<void> {
  await page.getByLabel(/Revenu net imposable annuel du foyer/).fill('42000')
  await page
    .getByRole('radiogroup', { name: 'Situation familiale' })
    .getByRole('radio', { name: 'Marié / Pacsé' })
    .click()
  await page
    .getByRole('radiogroup', { name: 'Nombre d’enfants à charge' })
    .getByRole('radio', { name: '2', exact: true })
    .click()
  await page
    .getByRole('radiogroup', { name: 'Tranche d’âge (déclarant principal)' })
    .getByRole('radio', { name: '30–49 ans' })
    .click()
  await expect(
    page.getByText('Profil foyer complet — vous pouvez passer à vos priorités.'),
  ).toBeVisible()
}

export async function answerAllSocietyProposals(page: Page): Promise<void> {
  const nextDomain = page.getByRole('button', { name: 'Domaine suivant' })
  for (let domainIndex = 0; domainIndex < SOCIETY_DOMAINS_COUNT; domainIndex += 1) {
    await page.evaluate(() => {
      const radios = Array.from(
        document.querySelectorAll<HTMLButtonElement>('button[role="radio"]'),
      )
      for (const radio of radios) {
        const label = radio.textContent?.trim()
        if (label === 'Totalement d’accord' && radio.getAttribute('aria-checked') !== 'true') {
          radio.click()
        }
      }
    })
    await expect
      .poll(async () =>
        page.locator('main button[role="radio"][aria-checked="true"]').count(),
      )
      .toBe(PROPOSALS_PER_DOMAIN)
    if (domainIndex < SOCIETY_DOMAINS_COUNT - 1) {
      await nextDomain.click()
    }
  }
  await expect(page.getByRole('progressbar')).toHaveAttribute(
    'aria-valuenow',
    String(SOCIETY_DOMAINS_COUNT * PROPOSALS_PER_DOMAIN),
  )
}

export async function completeMyCandidateToResult(page: Page): Promise<void> {
  await expect(
    page.getByRole('heading', { level: 1, name: 'Qui veut être mon président ?' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Famille 41a' }).click()
  await expect(
    page.getByText('Profil foyer complet — vous pouvez passer à vos priorités.'),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Suivant : Vos priorités' }).click()
  await expect(page.getByRole('heading', { name: /2\. Vos priorités/ })).toBeVisible()
  await page.getByRole('button', { name: 'Suivant : Vos souhaits & choix' }).click()
  await expect(page.getByRole('heading', { name: /3\. Vos souhaits & choix/ })).toBeVisible()
  await answerAllSocietyProposals(page)
  await page.getByRole('button', { name: /Voir mon résultat \(126 \/ 126\)/ }).click()
  await expect(
    page.getByRole('tablist', { name: 'Podium des trois premiers candidats' }),
  ).toBeVisible()
}

export async function expectFocusInsideDialog(page: Page): Promise<void> {
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const dialog = document.querySelector('[role="dialog"]')
        return Boolean(
          dialog &&
            document.activeElement instanceof HTMLElement &&
            dialog.contains(document.activeElement),
        )
      }),
    )
    .toBe(true)
}

export async function expectNoSeriousAxeViolations(
  page: Page,
  context: string,
  scopeSelector?: string,
): Promise<void> {
  const builder = new AxeBuilder({ page })
  if (scopeSelector) builder.include(scopeSelector)
  const results = await builder.analyze()
  const blocking = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  )
  const summary = blocking
    .map(
      (violation) =>
        `${violation.id} (${violation.impact}) : ${violation.nodes
          .map((node) => node.target.join(' '))
          .join(', ')}`,
    )
    .join('\n')
  expect(blocking, `${context} — violations axe serious/critical :\n${summary}`).toEqual([])
}
