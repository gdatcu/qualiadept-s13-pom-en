import { test, expect } from '@playwright/test';
import { TaskTrackerApp } from '../pages/TaskTrackerApp';

let app: TaskTrackerApp;

test.beforeEach(async ({ page }) => {
  app = new TaskTrackerApp(page);
  await app.goto();
  await expect(app.rows).toHaveCount(5);
});

test('the report shows Finalizate: 1 after a check-off', async () => {
  const name = 'quis ut nam facilis et officia qui';
  await app.completeTask(name);
  await expect(app.taskTitle(name)).toContainClass('completed');

  const report = await app.openReport();
  await expect(report.total).toHaveText('Total: 5');
  await expect(report.done).toHaveText('Finalizate: 1');
  await report.close();

  await expect(app.taskTitle(name)).toContainClass('completed');
});

test('Ghid citit ✓ appears only after confirmation', async () => {
  const guide = app.guide;
  await expect(guide.heading).toBeVisible();
  await expect(guide.status).toBeHidden();
  await expect(guide.ackButton).toBeEnabled();

  await guide.acknowledge();

  await expect(guide.status).toBeVisible();
  await expect(guide.status).toHaveText('Ghid citit ✓');
  await expect(guide.ackButton).toBeDisabled();
  await expect(app.rows).toHaveCount(5);
});

test('the report shows Total: 6 after adding a task', async () => {
  const name = `Report task ${Date.now()}`;
  await app.addTask(name, 'high');
  await expect(app.taskRow(name)).toBeVisible();
  await expect(app.rows).toHaveCount(6);
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');

  const report = await app.openReport();
  await expect(report.page)
    .toHaveURL(/raport\.html\?total=6&finalizate=0$/);
  await expect(report.total).toHaveText('Total: 6');
  await expect(report.done).toHaveText('Finalizate: 0');
  await report.close();
});
