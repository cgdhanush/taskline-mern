import { mkdir } from 'node:fs/promises';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { chromium } from '@playwright/test';
import { connectDatabase } from '../server/src/db.js';
import { createApp } from '../server/src/app.js';
import { Task } from '../server/src/models/Task.js';

// Always use a disposable database; never screenshot or modify Atlas user data.
const mongo = await MongoMemoryServer.create();
let browser;
let server;
try {
  await connectDatabase(mongo.getUri());
  const date = (offset) =>
    new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
  await Task.insertMany([
    {
      title: 'Map the onboarding journey',
      description:
        'Outline the first five minutes for a new customer. Keep the steps clear and useful.',
      priority: 'high',
      status: 'in-progress',
      dueDate: date(2),
    },
    {
      title: 'Review mobile navigation',
      description: 'Check touch targets and keyboard access on the dashboard.',
      priority: 'medium',
      status: 'todo',
      dueDate: date(4),
    },
    {
      title: 'Write the release checklist',
      description:
        'Capture smoke tests, environment checks, and rollback steps.',
      priority: 'high',
      status: 'todo',
      dueDate: date(-1),
    },
    {
      title: 'Polish empty states',
      description: 'Give every empty screen a helpful next action.',
      priority: 'low',
      status: 'in-progress',
      dueDate: date(5),
    },
    {
      title: 'Connect the task database',
      description:
        'Persist task changes and verify they survive a page refresh.',
      priority: 'high',
      status: 'done',
      dueDate: date(-2),
    },
    {
      title: 'Share the project brief',
      description: 'Agree on the problem, scope, and what success looks like.',
      priority: 'medium',
      status: 'done',
      dueDate: date(-3),
    },
  ]);
  server = createApp({ serveClient: true }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page
    .getByRole('heading', { name: 'Map the onboarding journey' })
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
  await mkdir('docs/screenshots', { recursive: true });
  await page.screenshot({
    path: 'docs/screenshots/desktop.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'New task', exact: true }).click();
  await page.getByLabel('Task title').fill('Plan the next small step');
  await page.screenshot({
    path: 'docs/screenshots/create-task.png',
    fullPage: true,
  });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: 'docs/screenshots/mobile.png',
    fullPage: true,
  });
  if (
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
  )
    throw new Error('Mobile page overflows horizontally');
  if (errors.length) throw new Error(`Browser errors: ${errors.join('; ')}`);
  console.log(
    'Captured desktop, task form, and mobile screenshots from the production app. No browser errors or mobile overflow.',
  );
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongo.stop();
}
