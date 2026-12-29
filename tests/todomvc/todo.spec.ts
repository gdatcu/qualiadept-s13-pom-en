import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todomvc/TodoPage';

test.describe('TodoMVC – page object', () => {
  let todo: TodoPage;
  const milk = 'Buy milk';
  const bills = 'Pay the bills';

  test.beforeEach(async ({ page }) => {
    todo = new TodoPage(page);
    await todo.goto();
  });

  test('two new tasks appear in the list and the counter', async () => {
    await todo.addTodos(milk, bills);

    await expect(todo.items).toHaveCount(2);
    await expect(todo.counter).toContainText('2');
  });

  test('checking marks the row as completed', async () => {
    await todo.addTodo(milk);
    await todo.toggleTodo(milk);

    await expect(todo.todoItem(milk)).toHaveClass(/completed/);
  });

  test('the Active filter shows only the open tasks', async () => {
    await todo.addTodos(milk, bills);
    await todo.toggleTodo(milk);
    await todo.filterBy('Active');

    await expect(todo.items).toHaveCount(1);
    await expect(todo.todoItem(bills)).toBeVisible();
  });

  test('Clear completed removes the checked tasks', async () => {
    await todo.addTodos(milk, bills);
    await todo.toggleTodo(milk);
    await todo.clearCompleted();

    await expect(todo.todoItem(milk)).toHaveCount(0);
    await expect(todo.items).toHaveCount(1);
  });

  test('Mark all as complete checks all the tasks', async () => {
    await todo.addTodos(milk, bills);
    await todo.completeAll();

    await expect(todo.todoItem(milk)).toHaveClass(/completed/);
    await expect(todo.todoItem(bills)).toHaveClass(/completed/);
  });
});
