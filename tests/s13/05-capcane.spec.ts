import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

let tracker: TaskTrackerPage;

test.beforeEach(async ({ page }) => {
  tracker = new TaskTrackerPage(page);
  await tracker.goto();
  await expect(tracker.rows).toHaveCount(5);
});

test('class locators are ready right after the constructor', async () => {
  await expect(tracker.taskInput).toBeEmpty();
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
});

test('offline save does not add the row to the list', async ({ context }) => {
  const name = `Offline ${Date.now()}`;
  await context.setOffline(true);

  const dialogPromise = tracker.page.waitForEvent('dialog');
  await tracker.addTask(name);
  const dialog = await dialogPromise;
  expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
  await dialog.accept();

  await expect(tracker.taskRow(name)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.taskInput).toHaveValue(name);
  await context.setOffline(false);
});

test('completion is checked on the locator, not a boolean', async () => {
  const name = 'fugiat veniam minus';
  await tracker.completeTask(name);

  await expect(tracker.taskTitle(name)).toHaveClass(/completed/);
  await expect(tracker.taskTitle('et porro tempora'))
    .not.toHaveClass(/completed/);
});

test('the substring et matches three initial rows', async () => {
  await expect(tracker.taskRow('et')).toHaveCount(3);
});

test('a unique name finds exactly one row, no nth', async () => {
  const name = `Trap ${Date.now()}`;
  await tracker.addTask(name, 'high');

  await expect(tracker.taskRow(name)).toHaveCount(1);
  await expect(tracker.taskRow(name)).toContainText('Ridicată');
  await expect(tracker.rows).toHaveCount(6);
});

test('adding is verified in the test, not in the class', async () => {
  const name = `Moved out of the class ${Date.now()}`;
  await tracker.addTask(name, 'low');

  await expect(tracker.taskRow(name)).toBeVisible();
  await expect(tracker.taskRow(name)).toContainText('Scăzută');
  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
});

test('a new completed task has its title marked completed', async () => {
  const name = `To complete ${Date.now()}`;
  await tracker.addTask(name);
  await expect(tracker.taskRow(name)).toBeVisible();

  await tracker.completeTask(name);

  await expect(tracker.taskTitle(name)).toHaveClass(/completed/);
  await expect(tracker.rows).toHaveCount(6);
});
