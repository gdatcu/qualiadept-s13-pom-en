import { test, expect } from '@playwright/test';
import { TaskTrackerPage, type Priority } from '../pages/TaskTrackerPage';

let tracker: TaskTrackerPage;

test.beforeEach(async ({ page }) => {
  tracker = new TaskTrackerPage(page);
  await tracker.goto();
  await expect(tracker.rows).toHaveCount(5);
});

test('the first class instance sees the five tasks', async () => {
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.taskInput).toBeVisible();
});

test('the class fields describe the empty form', async () => {
  await expect(tracker.taskInput).toBeEmpty();
  await expect(tracker.taskInput).toBeEditable();
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
  await expect(tracker.errorMessage).toBeAttached();
  await expect(tracker.errorMessage).toBeHidden();
});

test('the error appears when you clear the name field', async () => {
  await tracker.taskInput.fill('Login');
  await expect(tracker.saveButton).toBeEnabled();

  await tracker.taskInput.fill('');
  await expect(tracker.errorMessage).toBeVisible();
  await expect(tracker.saveButton).toBeDisabled();
});

test('rows is not a snapshot: 5, then 6 rows', async () => {
  const name = `Lazy ${Date.now()}`;
  const second = new TaskTrackerPage(tracker.page);

  await expect(tracker.rows).toHaveCount(5);
  await tracker.taskInput.fill(name);
  await tracker.saveButton.click();

  await expect(tracker.rows).toHaveCount(6);
  await expect(second.rows).toHaveCount(6);
});

test('after goto a task can be saved right away', async () => {
  const name = `Immediate ${Date.now()}`;

  await expect(tracker.spinner).toBeAttached();
  await expect(tracker.spinner).toBeHidden();

  await tracker.taskInput.fill(name);
  await tracker.saveButton.click();
  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
});

test('addTask without a priority then clears the form', async () => {
  const name = `Default ${Date.now()}`;
  await tracker.addTask(name);

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
});

test('addTask with high then resets the priority', async () => {
  const name = `Important ${Date.now()}`;
  await tracker.addTask(name, 'high');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.prioritySelect).toHaveValue('medium');
});

test('addTask accepts all three priorities', async () => {
  const priorities: Priority[] = ['low', 'medium', 'high'];
  const base = Date.now();

  for (const [i, priority] of priorities.entries()) {
    await tracker.addTask(`Priority ${priority} ${base}`, priority);
    await expect(tracker.rows).toHaveCount(6 + i);
  }

  await expect(tracker.rows).toHaveCount(8);
});

test('taskRow finds the new row, with the Medie badge', async () => {
  const name = `Row ${Date.now()}`;
  await tracker.addTask(name);

  await expect(tracker.taskRow(name)).toBeVisible();
  await expect(tracker.taskRow(name)).toContainText('Medie');
  await expect(tracker.taskTitle(name)).toHaveText(name);
});

test('completeTask strikes through an initial task title', async () => {
  await tracker.completeTask('fugiat veniam minus');

  await expect(tracker.taskTitle('fugiat veniam minus'))
    .toHaveClass(/completed/);
  await expect(tracker.taskTitle('delectus aut autem'))
    .not.toHaveClass(/completed/);
});

test('deleteTask deletes only the requested row', async () => {
  await tracker.deleteTask('et porro tempora');

  await expect(tracker.taskRow('et porro tempora')).toHaveCount(0);
  await expect(tracker.taskRow('fugiat veniam minus')).toBeVisible();
  await expect(tracker.rows).toHaveCount(4);
});

test('a Scăzută task is added and then completed', async () => {
  const name = `Minor ${Date.now()}`;
  await tracker.addTask(name, 'low');

  await expect(tracker.taskRow(name)).toContainText('Scăzută');
  await tracker.completeTask(name);
  await expect(tracker.taskTitle(name)).toHaveClass(/completed/);
  await expect(tracker.rows).toHaveCount(6);
});

import { TrackerWithReport } from '../pages/TrackerExtins';

test('the Raport link counts the tasks in the list', async () => {
  const report = new TrackerWithReport(tracker.page);
  await expect(report.reportLink)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');

  await report.addTask(`Report ${Date.now()}`);
  await expect(report.rows).toHaveCount(6);
  await expect(report.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');
});

import { TrackerWithClear } from '../pages/TrackerExtins';

test('clearInput clears the field and shows the error', async () => {
  const form = new TrackerWithClear(tracker.page);
  await form.taskInput.fill('Valid login');
  await expect(form.saveButton).toBeEnabled();

  await form.clearInput();
  await expect(form.taskInput).toHaveValue('');
  await expect(form.errorMessage).toBeVisible();
  await expect(form.saveButton).toBeDisabled();
});

import { TrackerWithCheckbox } from '../pages/TrackerExtins';

test('clicking the title checks the row checkbox', async () => {
  const list = new TrackerWithCheckbox(tracker.page);
  const name = 'quis ut nam facilis et officia qui';

  await expect(list.taskCheckbox(name)).not.toBeChecked();
  await list.taskTitle(name).click();
  await expect(list.taskCheckbox(name)).toBeChecked();
  await expect(list.taskTitle(name)).toHaveClass(/completed/);
});

test('save with high priority, through the class', async () => {
  const name = `Card payment ${Date.now()}`;
  await tracker.addTask(name, 'high');

  await expect(tracker.taskRow(name)).toContainText('Ridicată');
  await expect(tracker.prioritySelect).toHaveValue('medium');
});
