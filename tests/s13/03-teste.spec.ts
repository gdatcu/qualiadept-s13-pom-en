import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

let tracker: TaskTrackerPage;

test.beforeEach(async ({ page }) => {
  tracker = new TaskTrackerPage(page);
  await tracker.goto();
  await expect(tracker.rows).toHaveCount(5);
});

test.describe('3.1 Suite structure on the class', () => {
  test('the page starts with 5 tasks and an empty form', async () => {
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
    await expect(tracker.errorMessage).toBeHidden();
  });

  test('a new task appears in the list', async () => {
    await tracker.addTask('Test PDF export', 'high');

    await expect(tracker.rows).toHaveCount(6);
    await expect(tracker.taskTitle('Test PDF export')).toBeVisible();
  });
});

test('low-priority task and a reset form', async () => {
  await tracker.addTask('Check CSV export', 'low');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskTitle('Check CSV export')).toBeVisible();
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.prioritySelect).toHaveValue('medium');
});

test.describe('3.2 Web-first assertions on the class locators', () => {
  test('the form returns to its default values', async () => {
    const name = 'Check form reset';
    await tracker.addTask(name, 'low');

    await expect(tracker.taskRow(name)).toBeVisible();
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
  });

  test('completing adds the completed class to the title', async () => {
    const name = 'delectus aut autem';
    await expect(tracker.taskTitle(name)).not.toContainClass('completed');

    await tracker.completeTask(name);
    await expect(tracker.taskTitle(name)).toContainClass('completed');
  });

  test('deleting removes the row from the list', async () => {
    const name = 'fugiat veniam minus';
    await expect(tracker.taskRow(name)).toBeVisible();

    await tracker.deleteTask(name);
    await expect(tracker.taskRow(name)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(4);
  });
});

test('two tasks completed, the third left untouched', async () => {
  await tracker.completeTask('delectus aut autem');
  await tracker.completeTask('et porro tempora');

  await expect(tracker.taskTitle('delectus aut autem'))
    .toContainClass('completed');
  await expect(tracker.taskTitle('et porro tempora'))
    .toContainClass('completed');
  await expect(tracker.taskTitle('fugiat veniam minus'))
    .not.toContainClass('completed');
});

test('delete checked only through the class', async () => {
  const name = 'et porro tempora';
  await expect(tracker.taskRow(name)).toBeVisible();

  await tracker.deleteTask(name);
  await expect(tracker.taskRow(name)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(4);
});

test('checkbox on et porro tempora via the class', async () => {
  const name = 'et porro tempora';
  await expect(tracker.taskTitle(name)).not.toContainClass('completed');

  await tracker.completeTask(name);
  await expect(tracker.taskTitle(name)).toContainClass('completed');
});

test.describe('3.4 Unique data and isolation', () => {
  test('two tasks with unique names are deleted separately', async () => {
    const id = Date.now();
    const first = `Export ${id}`;
    const second = `Import ${id}`;

    await tracker.addTask(first);
    await expect(tracker.taskRow(first)).toBeVisible();
    await tracker.addTask(second, 'high');
    await expect(tracker.taskRow(second)).toBeVisible();
    await expect(tracker.rows).toHaveCount(7);

    await tracker.deleteTask(first);
    await expect(tracker.taskRow(first)).toHaveCount(0);
    await expect(tracker.taskRow(second)).toHaveCount(1);
  });

  test('every test starts from the initial list', async () => {
    await expect(tracker.taskRow('Export')).toHaveCount(0);
    await expect(tracker.taskTitle('delectus aut autem')).toBeVisible();
  });
});

test('the substring Test matches two rows', async () => {
  await tracker.addTask('Test');
  await expect(tracker.rows).toHaveCount(6);
  await tracker.addTask('Test 2');
  await expect(tracker.rows).toHaveCount(7);

  await expect(tracker.taskRow('Test')).toHaveCount(2);
  await expect(tracker.taskRow('Test 2')).toHaveCount(1);
});

import { verifyTask } from '../helpers/verifica-task';

test.describe('3.5 The verifyTask helper', () => {
  test('the helper checks an initial task', async () => {
    await verifyTask(tracker, 'quis ut nam facilis et officia qui', {
      priority: 'Medie',
      completed: false,
    });
  });

  test('the helper checks a completed urgent task', async () => {
    const name = `Urgent ${Date.now()}`;
    await tracker.addTask(name, 'high');
    await expect(tracker.rows).toHaveCount(6);
    await tracker.completeTask(name);

    await verifyTask(tracker, name, {
      priority: 'Ridicată',
      completed: true,
    });
  });
});

test('the helper on a low, not completed task', async () => {
  const name = `Minor ${Date.now()}`;
  await tracker.addTask(name, 'low');
  await expect(tracker.rows).toHaveCount(6);

  await verifyTask(tracker, name, {
    priority: 'Scăzută',
    completed: false,
  });
});

test.describe('Exercise 1 – validation', () => {
  test('Salvează is enabled only with text', async () => {
    await expect(tracker.saveButton).toBeDisabled();

    await tracker.taskInput.fill('Button validation');
    await expect(tracker.saveButton).toBeEnabled();

    await tracker.taskInput.clear();
    await expect(tracker.saveButton).toBeDisabled();
  });

  test('the error appears on clearing and goes on typing', async () => {
    await expect(tracker.errorMessage).toBeHidden();

    await tracker.taskInput.fill('A');
    await tracker.taskInput.clear();
    await expect(tracker.errorMessage).toBeVisible();
    await expect(tracker.errorMessage)
      .toHaveText('Numele task-ului nu poate fi gol!');

    await tracker.taskInput.fill('Valid login');
    await expect(tracker.errorMessage).toBeHidden();
  });
});

test('deleting a new task with a unique name', async () => {
  const name = `To delete ${Date.now()}`;

  await tracker.addTask(name);
  await expect(tracker.taskRow(name)).toHaveCount(1);
  await expect(tracker.rows).toHaveCount(6);

  await tracker.deleteTask(name);
  await expect(tracker.taskRow(name)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(5);
});

test.describe('Exercise 3 – review', () => {
  test('review: new task checked through the class', async () => {
    await tracker.addTask('Code review');

    await expect(tracker.rows).toHaveCount(6);
    await expect(tracker.taskTitle('Code review')).toBeVisible();
  });

  test('review: delete checked through the class', async () => {
    const name = 'et porro tempora';
    await expect(tracker.taskRow(name)).toBeVisible();

    await tracker.deleteTask(name);
    await expect(tracker.taskRow(name)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(4);
  });
});

test('full flow checked with the helper', async () => {
  const id = Date.now();
  const urgent = `Urgent ${id}`;
  const minor = `Minor ${id}`;

  await tracker.addTask(urgent, 'high');
  await expect(tracker.taskRow(urgent)).toBeVisible();
  await tracker.addTask(minor, 'low');
  await expect(tracker.taskRow(minor)).toBeVisible();
  await tracker.completeTask(urgent);

  await verifyTask(tracker, urgent, {
    priority: 'Ridicată',
    completed: true,
  });
  await verifyTask(tracker, minor, {
    priority: 'Scăzută',
    completed: false,
  });
  await verifyTask(tracker, 'delectus aut autem', {
    priority: 'Medie',
    completed: false,
  });
  await expect(tracker.rows).toHaveCount(7);
});
