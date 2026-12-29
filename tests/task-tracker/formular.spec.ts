import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

test.describe('Task Tracker – the form on POM', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('the Salvează button follows the field content', async () => {
    await expect(tracker.saveButton).toBeDisabled();
    await tracker.taskInput.fill('A');
    await expect(tracker.saveButton).toBeEnabled();
    await tracker.taskInput.clear();
    await expect(tracker.saveButton).toBeDisabled();
  });

  test('the error message appears and disappears correctly', async () => {
    await expect(tracker.errorMessage).toBeHidden();
    await tracker.taskInput.fill('A');
    await tracker.taskInput.clear();
    await expect(tracker.errorMessage).toBeVisible();
    await tracker.taskInput.fill('B');
    await expect(tracker.errorMessage).toBeHidden();
  });

  test('after saving, the form returns to its initial state', async () => {
    const name = `Form reset ${Date.now()}`;
    await tracker.addTask(name, 'high');

    await expect(tracker.taskRow(name)).toBeVisible();
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
  });
});
