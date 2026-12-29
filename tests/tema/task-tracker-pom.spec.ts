// Modulul 13 – Page Object Model: suita M12 refactorizată
// Completează TODO-urile 8–13. Șterge toate TODO-urile înainte de Submit!
import { test, expect } from '@playwright/test';
// TODO 8: importă clasa TaskTrackerPage din fișierul ei.

test.describe('Task Tracker – suita din M12', () => {
  test.beforeEach(async ({ page }) => {
    // TODO 9: creează clasa de pagină și apelează goto() din ea.
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    await expect(page.getByText('Se încarcă datele de la server...')).toBeHidden();
    await expect(page.getByRole('listitem')).toHaveCount(5);
  });

  test('creează un task urgent', async ({ page }) => {
    const nume = 'Refactorizare în Page Object';
    await page.getByPlaceholder('ex: Testare validare login...').fill(nume);
    await page.getByLabel('Prioritate', { exact: true }).selectOption('high');
    await page.getByRole('button', { name: 'Salvează', exact: true }).click();

    const rand = page.getByRole('listitem').filter({ hasText: nume });
    await expect(rand).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(6);
  });

  test('finalizează un task existent', async ({ page }) => {
    const rand = page.getByRole('listitem').filter({ hasText: 'delectus aut autem' });
    await rand.getByRole('checkbox').check();
    await expect(rand.getByRole('checkbox')).toBeChecked();
  });

  // TODO 10: scenariile folosesc acțiunile clasei (addTask, taskRow, completeTask, deleteTask).
  // TODO 11: asertări pe locatorii clasei: rândul nou, 6 rânduri, clasa completed, rândul șters.
  // TODO 12: minimum 4 teste cu titluri descriptive.
  // TODO 13: niciun locator sau acțiune direct pe pagină în teste.
});
