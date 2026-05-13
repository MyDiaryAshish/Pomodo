import { expect, test } from '@playwright/test'

test('shows onboarding on first load', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByText('Meet the calmer way to push real work forward')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible()
})
