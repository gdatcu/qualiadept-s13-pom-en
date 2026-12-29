import { test, expect } from '@playwright/test';
import { TaskTrackerApp } from '../pages/TaskTrackerApp';

test.describe('Task Tracker – report and guide on POM', () => {
  let app: TaskTrackerApp;

  test.beforeEach(async ({ page }) => {
    app = new TaskTrackerApp(page);
    await app.goto();
    await expect(app.rows).toHaveCount(5);
  });

  test('the Raport link describes the initial list', async () => {
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=0',
    );
    await expect(app.reportLink).toHaveAttribute('target', '_blank');
  });

  test('the Raport link counts the completed task', async () => {
    await app.completeTask('delectus aut autem');
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=1',
    );
  });

  test('the quick guide confirms it was read', async () => {
    await expect(app.guide.heading).toBeVisible();
    await expect(app.guide.status).toBeHidden();

    await app.guide.acknowledge();
    await expect(app.guide.status).toHaveText('Ghid citit ✓');
    await expect(app.guide.ackButton).toBeDisabled();
  });
});
