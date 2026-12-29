import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/saucedemo/LoginPage';

test.describe('SauceDemo – chained page objects', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    await login.goto();
  });

  test('the standard user reaches the inventory', async () => {
    const inventory = await login.login();
    await expect(inventory.product('Sauce Labs Backpack')).toBeVisible();
  });

  test('the locked-out user sees the error message', async () => {
    await login.submit('locked_out_user');
    await expect(login.errorMessage).toBeVisible();
  });

  test('the added product switches its button to Remove', async () => {
    const inventory = await login.login();
    await inventory.addToCart('Sauce Labs Backpack');

    await expect(inventory.removeButton('Sauce Labs Backpack')).toBeVisible();
    await expect(inventory.cartBadge).toHaveText('1');
  });

  test('two products in the cart show badge 2', async () => {
    const inventory = await login.login();
    await inventory.addToCart('Sauce Labs Backpack');
    await inventory.addToCart('Sauce Labs Bike Light');

    await expect(inventory.cartBadge).toHaveText('2');
  });

  test('sorting by price ascending starts with 7.99', async () => {
    const inventory = await login.login();
    await inventory.sortBy('Price (low to high)');

    await expect(inventory.firstItem).toContainText('$7.99');
  });
});
