import mongoose from 'mongoose';
import { readConfig } from './config.js';
import { connectDatabase } from './db.js';
import { Task } from './models/Task.js';
try {
  await connectDatabase(readConfig().uri);
  if (await Task.exists({})) {
    console.log('Seed skipped: the task collection already has data.');
  } else {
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
        description:
          'Check touch targets and keyboard access on the dashboard.',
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
        description:
          'Agree on the problem, scope, and what success looks like.',
        priority: 'medium',
        status: 'done',
        dueDate: date(-3),
      },
    ]);
    console.log('Created 6 sample tasks.');
  }
} catch {
  console.error('Seed failed. Check your MongoDB configuration.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
