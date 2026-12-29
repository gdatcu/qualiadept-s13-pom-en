import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

test.describe('Task Tracker – smoke on POM', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('the list starts with the first and last initial task', async () => {
    await expect(tracker.taskTitle('delectus aut autem')).toBeVisible();
    await expect(
      tracker.taskTitle('laboriosam mollitia et enim quasi adipisci'),
    ).toBeVisible();
  });

  test('the spinner disappears after the list loads', async () => {
    await expect(tracker.spinner).toBeHidden();
  });

  test('the form starts empty, with priority Medie', async () => {
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
  });
});
