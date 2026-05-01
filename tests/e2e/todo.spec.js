const { test, expect } = require('@playwright/test');
const { injectAxe, checkA11y } = require('axe-playwright');

test('user can add, complete, and delete todos', async ({ page }) => {
  await page.goto('/');

  // Clear any existing todos before test
  let deleteButtons = page.locator('button', { hasText: '🗑' });
  while (await deleteButtons.first().isVisible().catch(() => false)) {
    await deleteButtons.first().click();
    await page.waitForTimeout(100);
  }

  const emptyState = page.locator('#empty-state');
  await expect(emptyState).toBeVisible();

  const input = page.locator('#todo-input');
  const addButton = page.locator('#add-button');

  await input.fill('Write unit tests');
  await addButton.click();

  const todoItem = page.locator('.todo-item').first();
  await expect(todoItem.locator('.todo-text')).toHaveText('Write unit tests');
  await expect(page.locator('#task-count')).toHaveText('1 active task');

  const checkbox = todoItem.locator('input[type="checkbox"]');
  await checkbox.check();
  await expect(todoItem).toHaveClass(/completed/);
  await expect(page.locator('#task-count')).toHaveText('0 active tasks');

  const deleteButton = todoItem.locator('button', { hasText: '🗑' });
  await deleteButton.click();
  await expect(page.locator('.todo-item')).toHaveCount(0);
  await expect(emptyState).toBeVisible();
});

test('page and todo controls are accessible', async ({ page }) => {
  await page.goto('/');

  // Clear any existing todos before test
  let deleteButtons = page.locator('button', { hasText: '🗑' });
  while (await deleteButtons.first().isVisible().catch(() => false)) {
    await deleteButtons.first().click();
    await page.waitForTimeout(100);
  }

  await expect(page.getByRole('heading', { name: 'Todo List' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Add a new task' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add' })).toBeVisible();

  await page.getByRole('textbox', { name: 'Add a new task' }).fill('Accessibility check');
  await page.getByRole('button', { name: 'Add' }).click();

  const todoItem = page.locator('.todo-item').first();
  await expect(todoItem.getByRole('checkbox')).toBeVisible();
  await expect(todoItem.getByRole('button', { name: /delete/i })).toBeVisible();

  // Verify aria labels and role attributes exist
  const checkbox = todoItem.locator('input[type="checkbox"]');
  const ariaLabel = await checkbox.getAttribute('aria-label');
  expect(ariaLabel).toBeTruthy();
});

test('axe scan passes WCAG AA compliance', async ({ page }) => {
  await page.goto('/');

  // Clear any existing todos before test
  let deleteButtons = page.locator('button', { hasText: '🗑' });
  while (await deleteButtons.first().isVisible().catch(() => false)) {
    await deleteButtons.first().click();
    await page.waitForTimeout(100);
  }

  await injectAxe(page);
  await checkA11y(page, null, {
    detailedReport: true,
    detailedReportOptions: { html: true }
  });
});
