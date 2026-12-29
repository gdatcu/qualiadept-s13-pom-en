import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

let tracker: TaskTrackerPage;

test.beforeEach(async ({ page }) => {
  tracker = new TaskTrackerPage(page);
  await tracker.goto();
  await expect(tracker.rows).toHaveCount(5);
});

test('adds a task with priority Ridicată', async () => {
  const name = `Export CSV ${Date.now()}`;

  await tracker.addTask(name, 'high');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskRow(name)).toContainText('Ridicată');
  await expect(tracker.taskInput).toHaveValue('');
});

test('completes a newly added task', async () => {
  const name = `Monthly report ${Date.now()}`;

  await tracker.addTask(name);
  await tracker.completeTask(name);

  await expect(tracker.taskTitle(name)).toHaveClass(/completed/);
});

test('deletes a newly added task', async () => {
  const name = `Temporary task ${Date.now()}`;

  await tracker.addTask(name);
  await expect(tracker.rows).toHaveCount(6);
  await tracker.deleteTask(name);

  await expect(tracker.taskRow(name)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(5);
});

test('clearing the field shows the error message', async () => {
  await tracker.taskInput.fill('A');
  await tracker.taskInput.clear();

  await expect(tracker.errorMessage).toBeVisible();
  await expect(tracker.saveButton).toBeDisabled();
});

test('task with priority Scăzută resets the form', async () => {
  const name = `Footer proofreading ${Date.now()}`;
  const row = tracker.taskRow(name);

  await tracker.addTask(name, 'low');

  await expect(row).toHaveAttribute('data-priority', 'low');
  await expect(row).toContainText('Scăzută');
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
});

test('completes an initial task without locators in test', async () => {
  await tracker.completeTask('fugiat veniam minus');

  await expect(tracker.taskTitle('fugiat veniam minus')).toHaveClass(
    /completed/,
  );
  await expect(tracker.taskTitle('et porro tempora')).not.toHaveClass(
    /completed/,
  );
  await expect(tracker.rows).toHaveCount(5);
});

test('two new tasks, then deleting the first one', async () => {
  const first = `First scenario ${Date.now()}`;
  const second = `Second scenario ${Date.now()}`;

  await tracker.addTask(first, 'high');
  await expect(tracker.rows).toHaveCount(6);
  await tracker.addTask(second);
  await expect(tracker.rows).toHaveCount(7);

  await tracker.deleteTask(first);

  await expect(tracker.taskRow(first)).toHaveCount(0);
  await expect(tracker.taskRow(second)).toBeVisible();
  await expect(tracker.rows).toHaveCount(6);
});
