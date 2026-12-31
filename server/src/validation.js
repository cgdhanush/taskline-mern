import { z } from 'zod';
import { statuses, priorities, validDate } from './models/Task.js';
const fields = {
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().max(2000),
  status: z.enum(statuses),
  priority: z.enum(priorities),
  dueDate: z
    .string()
    .nullable()
    .refine(validDate, 'Use a real date in YYYY-MM-DD format'),
};
export const createTask = z.strictObject({
  ...fields,
  description: fields.description.default(''),
  status: fields.status.default('todo'),
  priority: fields.priority.default('medium'),
  dueDate: fields.dueDate.default(null),
});
export const updateTask = z
  .strictObject(fields)
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'Provide at least one field',
  );
export const listTasks = z.strictObject({
  search: z.string().trim().max(100).default(''),
  status: z.enum(statuses).optional(),
  priority: z.enum(priorities).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});
export const taskId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid task ID');
