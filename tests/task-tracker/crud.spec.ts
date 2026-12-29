import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

test.describe('Task Tracker – CRUD on POM', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('creates a task with low priority', async () => {
    const name = `Minor task ${Date.now()}`;
    await tracker.addTask(name, 'low');

    await expect(tracker.taskRow(name)).toBeVisible();
    await expect(tracker.taskRow(name)).toContainText('Scăzută');
    await expect(tracker.rows).toHaveCount(6);
  });

  test('completes an existing task', async () => {
    const name = 'delectus aut autem';
    await tracker.completeTask(name);

    await expect(tracker.taskTitle(name)).toContainClass('completed');
  });

  test('clicking the title marks the task as completed', async () => {
    const name = 'fugiat veniam minus';
    await tracker.taskTitle(name).click();

    await expect(tracker.taskTitle(name)).toContainClass('completed');
  });

  test('deletes a task created in the test', async () => {
    const name = `Temporary task ${Date.now()}`;
    await tracker.addTask(name);
    await expect(tracker.taskRow(name)).toHaveCount(1);

    await tracker.deleteTask(name);
    await expect(tracker.taskRow(name)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(5);
  });
});
