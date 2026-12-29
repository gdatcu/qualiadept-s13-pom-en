import { test, expect } from '@playwright/test';
import { TaskTrackerApp } from '../pages/TaskTrackerApp';
import { GhidRapid } from '../pages/GhidRapid';

let app: TaskTrackerApp;

test.beforeEach(async ({ page }) => {
  app = new TaskTrackerApp(page);
  await app.goto();
  await expect(app.rows).toHaveCount(5);
});

test('openReport returns the report with the initial values', async () => {
  const report = await app.openReport();

  await expect(report.page)
    .toHaveURL(/raport\.html\?total=5&finalizate=0$/);
  await expect(report.page).toHaveTitle('Raport – QA Task Tracker');
  await expect(report.heading).toBeVisible();
  await expect(report.total).toHaveText('Total: 5');
  await expect(report.done).toHaveText('Finalizate: 0');

  await report.close();
  await expect(app.rows).toHaveCount(5);
});

test('after a delete the report shows Total: 4', async () => {
  const name = 'et porro tempora';
  await app.deleteTask(name);
  await expect(app.taskRow(name)).toHaveCount(0);
  await expect(app.rows).toHaveCount(4);

  const report = await app.openReport();
  await expect(report.page)
    .toHaveURL(/raport\.html\?total=4&finalizate=0$/);
  await expect(report.total).toHaveText('Total: 4');
  await expect(report.done).toHaveText('Finalizate: 0');
  await report.close();
});

test('confirmed guide shows the status and locks the button', async () => {
  await expect(app.guide.heading).toBeVisible();
  await expect(app.guide.status).toBeHidden();
  await expect(app.guide.ackButton).toBeEnabled();

  await app.guide.acknowledge();

  await expect(app.guide.status).toHaveText('Ghid citit ✓');
  await expect(app.guide.ackButton).toBeDisabled();
  await expect(app.rows).toHaveCount(5);
});

test('two GhidRapid instances see the same iframe', async () => {
  const secondGuide = new GhidRapid(app.page);
  await expect(secondGuide.status).toBeHidden();

  await app.guide.acknowledge();

  await expect(secondGuide.status).toHaveText('Ghid citit ✓');
  await expect(secondGuide.ackButton).toBeDisabled();
});

test('the Raport link counts completions via base methods', async () => {
  await app.completeTask('delectus aut autem');
  await app.completeTask('fugiat veniam minus');

  await expect(app.taskTitle('delectus aut autem'))
    .toContainClass('completed');
  await expect(app.taskTitle('fugiat veniam minus'))
    .toContainClass('completed');
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=2');
});

test('the Raport link follows adding and deleting', async () => {
  const name = `Report ${Date.now()}`;

  await app.addTask(name);
  await expect(app.taskRow(name)).toBeVisible();
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');

  await app.deleteTask(name);
  await expect(app.taskRow(name)).toHaveCount(0);
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');
});
