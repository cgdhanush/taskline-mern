import { test, expect } from '@playwright/test';
test('create, edit, move, search, filter, reload, and delete a persisted task', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByText('Getting your workspace ready…'),
  ).not.toBeVisible();
  await page.getByRole('button', { name: 'New task', exact: true }).click();
  await page.getByLabel('Task title').fill('Prepare customer demo');
  await page
    .getByLabel('Description', { exact: true })
    .fill('Walk through the task lifecycle.');
  await page
    .getByRole('combobox', { name: 'Priority', exact: true })
    .selectOption('high');
  await page.getByRole('button', { name: 'Create task', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Prepare customer demo' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Edit Prepare customer demo', exact: true })
    .click();
  await page.getByLabel('Task title').fill('Customer demo ready');
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Customer demo ready' }),
  ).toBeVisible();
  await page.getByLabel('Status for Customer demo ready').selectOption('done');
  await expect(
    page
      .getByRole('region', { name: 'Done', exact: true })
      .getByRole('heading', { name: 'Customer demo ready' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Status for Customer demo ready')).toHaveValue(
    'done',
  );
  await page.getByLabel('Search tasks').fill('does not exist');
  await expect(
    page.getByRole('heading', { name: 'Customer demo ready' }),
  ).not.toBeVisible();
  await page.getByLabel('Search tasks').fill('Customer');
  await expect(
    page.getByRole('heading', { name: 'Customer demo ready' }),
  ).toBeVisible();
  await page.getByLabel('Filter by priority').selectOption('low');
  await expect(
    page.getByRole('heading', { name: 'Customer demo ready' }),
  ).not.toBeVisible();
  await page.getByLabel('Filter by priority').selectOption('high');
  await expect(
    page.getByRole('heading', { name: 'Customer demo ready' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Delete Customer demo ready', exact: true })
    .click();
  await page.getByRole('button', { name: 'Keep task', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Customer demo ready' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Delete Customer demo ready', exact: true })
    .click();
  await page.getByRole('button', { name: 'Delete task', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Customer demo ready' }),
  ).not.toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Customer demo ready' }),
  ).not.toBeVisible();
});
test('mobile layout and keyboard dialog dismissal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'New task', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
