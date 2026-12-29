import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

test.describe('Ex 1 – the M12 suite inventory', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('Ex 1 – each inventory locator has a field', async () => {
    const first = 'delectus aut autem';

    await expect.soft(tracker.spinner, 'Spinner hidden').toBeHidden();
    await expect.soft(tracker.taskInput, 'Empty field').toBeEmpty();
    await expect
      .soft(tracker.prioritySelect, 'Default priority')
      .toHaveValue('medium');
    await expect.soft(tracker.saveButton, 'Save disabled').toBeDisabled();
    await expect.soft(tracker.errorMessage, 'No error').toBeHidden();
    await expect.soft(tracker.taskRow(first), 'Row 1').toBeVisible();
    await expect
      .soft(tracker.taskTitle(first), 'Title not checked')
      .not.toContainClass('completed');
  });
});

import type { Page } from '@playwright/test';
import { WorkbookTracker } from '../pages/WorkbookTracker';

async function openWorkbook(page: Page): Promise<WorkbookTracker> {
  const tracker = new WorkbookTracker(page);
  await tracker.goto();
  return tracker;
}

test('Ex 2 – minimal class opens the list', async ({ page }) => {
  const tracker = await openWorkbook(page);

  await expect(tracker.spinner).toBeHidden();
  await expect(tracker.rows).toHaveCount(5);
});

test('Ex 3 – addTask saves an urgent task', async ({ page }) => {
  const tracker = await openWorkbook(page);
  const name = `Workbook urgent ${Date.now()}`;

  await tracker.addTask(name, 'high');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
});

test('Ex 4 – completing an initial task', async ({ page }) => {
  const tracker = await openWorkbook(page);

  await tracker.completeTask('delectus aut autem');

  await expect(tracker.taskTitle('delectus aut autem')).toContainClass(
    'completed',
  );
  await expect(tracker.taskTitle('fugiat veniam minus')).not.toContainClass(
    'completed',
  );
});

test('Ex 4 – completing a new task', async ({ page }) => {
  const tracker = await openWorkbook(page);
  const name = `Workbook checked ${Date.now()}`;

  await tracker.addTask(name);
  await expect(tracker.taskRow(name)).toBeVisible();

  await tracker.completeTask(name);

  await expect(tracker.taskTitle(name)).toContainClass('completed');
  await expect(tracker.rows).toHaveCount(6);
});

test('Ex 5 – deleting a task with a unique name', async ({ page }) => {
  const tracker = await openWorkbook(page);
  const name = `Workbook deleted ${Date.now()}`;

  await tracker.addTask(name);
  await expect(tracker.rows).toHaveCount(6);

  await tracker.deleteTask(name);

  await expect(tracker.taskRow(name)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(5);
});

test('Ex 5 – hasText also finds the substring', async ({ page }) => {
  const tracker = await openWorkbook(page);
  const base = `Duplicate ${Date.now()}`;
  const extended = `${base} 2`;

  await tracker.addTask(base);
  await expect(tracker.rows).toHaveCount(6);
  await tracker.addTask(extended);
  await expect(tracker.rows).toHaveCount(7);

  await expect(tracker.taskRow(base)).toHaveCount(2);
  await expect(tracker.taskRow(extended)).toHaveCount(1);

  await tracker.deleteTask(extended);

  await expect(tracker.taskRow(extended)).toHaveCount(0);
  await expect(tracker.taskRow(base)).toHaveCount(1);
});

import { TaskTrackerApp } from '../pages/TaskTrackerApp';

test.describe('Ex 6 – the report as a page object', () => {
  let app: TaskTrackerApp;

  test.beforeEach(async ({ page }) => {
    app = new TaskTrackerApp(page);
    await app.goto();
    await expect(app.rows).toHaveCount(5);
  });

  test('Ex 6 – the report after a completion', async () => {
    await app.completeTask('fugiat veniam minus');
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=1',
    );

    const report = await app.openReport();

    await expect(report.heading).toBeVisible();
    await expect(report.total).toHaveText('Total: 5');
    await expect(report.done).toHaveText('Finalizate: 1');
  });

  test('Ex 6 – the report after an addition', async () => {
    await app.addTask(`Workbook report ${Date.now()}`, 'low');
    await expect(app.rows).toHaveCount(6);
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=6&finalizate=0',
    );

    const report = await app.openReport();

    await expect(report.total).toHaveText('Total: 6');
    await expect(report.done).toHaveText('Finalizate: 0');
  });
});

import { verifyTask } from '../helpers/verifica-task';

test.describe('Ex 7 – the final POM suite', () => {
  let app: TaskTrackerApp;

  test.beforeEach(async ({ page }) => {
    app = new TaskTrackerApp(page);
    await app.goto();
    await expect(app.rows).toHaveCount(5);
  });

  test('Ex 7.1 – the page starts in its default state', async () => {
    await expect(app.spinner).toBeHidden();
    await expect(app.taskInput).toBeEmpty();
    await expect(app.prioritySelect).toHaveValue('medium');
    await expect(app.saveButton).toBeDisabled();
    await expect(app.errorMessage).toBeHidden();
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=0',
    );
  });

  test('Ex 7.2 – validating the name field', async () => {
    await test.step('Typed text → button enabled', async () => {
      await app.taskInput.fill('abc');
      await expect(app.saveButton).toBeEnabled();
      await expect(app.errorMessage).toBeHidden();
    });

    await test.step('Cleared field → error, button disabled', async () => {
      await app.taskInput.fill('');
      await expect(app.errorMessage).toBeVisible();
      await expect(app.saveButton).toBeDisabled();
    });
  });

  test('Ex 7.3 – add, complete and report', async () => {
    const urgent = `Export CSV ${Date.now()}`;
    const minor = `Footer typo fix ${Date.now()}`;

    await test.step('Add two new tasks', async () => {
      await app.addTask(urgent, 'high');
      await expect(app.rows).toHaveCount(6);
      await app.addTask(minor, 'low');
      await expect(app.rows).toHaveCount(7);
    });

    await test.step('Complete the urgent task', async () => {
      await app.completeTask(urgent);
    });

    await verifyTask(app, urgent, {
      priority: 'Ridicată',
      completed: true,
    });
    await verifyTask(app, minor, {
      priority: 'Scăzută',
      completed: false,
    });
    await verifyTask(app, 'delectus aut autem', {
      priority: 'Medie',
      completed: false,
    });

    await test.step('The report shows 7 and 1', async () => {
      await expect(app.reportLink).toHaveAttribute(
        'href',
        'raport.html?total=7&finalizate=1',
      );
      const report = await app.openReport();
      await expect(report.total).toHaveText('Total: 7');
      await expect(report.done).toHaveText('Finalizate: 1');
    });
  });

  test('Ex 7.4 – deleting a new task', async () => {
    const name = `To delete ${Date.now()}`;

    await test.step('Create the task', async () => {
      await app.addTask(name, 'high');
      await expect(app.rows).toHaveCount(6);
    });

    await verifyTask(app, name, {
      priority: 'Ridicată',
      completed: false,
    });

    await test.step('Delete it', async () => {
      await app.deleteTask(name);
      await expect(app.taskRow(name)).toHaveCount(0);
      await expect(app.rows).toHaveCount(5);
      await expect(app.reportLink).toHaveAttribute(
        'href',
        'raport.html?total=5&finalizate=0',
      );
    });
  });

  test('Ex 7.5 – Ghid rapid confirms the reading', async () => {
    await expect(app.guide.status).toBeHidden();
    await expect(app.guide.ackButton).toBeEnabled();

    await app.guide.acknowledge();

    await expect(app.guide.status).toHaveText('Ghid citit ✓');
    await expect(app.guide.ackButton).toBeDisabled();
    await expect(app.rows).toHaveCount(5);
  });
});
