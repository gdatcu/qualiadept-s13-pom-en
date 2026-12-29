import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (button) => {
    await button.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('adds a task with priority Ridicată', async ({ page }) => {
  const name = `Export CSV ${Date.now()}`;
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const priority = page.getByLabel('Prioritate', { exact: true });
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const rows = page.getByRole('listitem');
  const row = rows.filter({ hasText: name });

  await input.fill(name);
  await priority.selectOption('high');
  await saveButton.click();

  await expect(rows).toHaveCount(6);
  await expect(row).toContainText('Ridicată');
  await expect(input).toHaveValue('');
});

test('completes a newly added task', async ({ page }) => {
  const name = `Monthly report ${Date.now()}`;
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const row = page.getByRole('listitem').filter({ hasText: name });

  await input.fill(name);
  await saveButton.click();
  await row.getByRole('checkbox').check();

  await expect(row.getByRole('checkbox')).toBeChecked();
  await expect(row.getByText(name)).toHaveClass(/completed/);
});

test('deletes a newly added task', async ({ page }) => {
  const name = `Temporary task ${Date.now()}`;
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const rows = page.getByRole('listitem');
  const row = rows.filter({ hasText: name });

  await input.fill(name);
  await saveButton.click();
  await expect(rows).toHaveCount(6);
  await row.getByRole('button', { name: 'Șterge' }).click();

  await expect(row).toHaveCount(0);
  await expect(rows).toHaveCount(5);
});

test('clearing the field shows the error message', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const errorMessage = page.getByText('Numele task-ului nu poate fi gol!');

  await input.fill('A');
  await input.clear();
  await expect(errorMessage).toBeVisible();
  await expect(saveButton).toBeDisabled();
});

test('a locator is a recipe, not a found element', async ({ page }) => {
  const name = `Lazy locator ${Date.now()}`;
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const saveButton = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const row = page.getByRole('listitem').filter({ hasText: name });

  // The recipe is created, but the row does not exist yet
  await expect(row).toHaveCount(0);

  await input.fill(name);
  await saveButton.click();

  // The same recipe now finds the new row
  await expect(row).toBeVisible();
  await expect(row).toContainText('Medie');
});
