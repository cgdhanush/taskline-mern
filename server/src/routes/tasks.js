import { Router } from 'express';
import { Task } from '../models/Task.js';
import { createTask, updateTask, listTasks, taskId } from '../validation.js';
export const taskRouter = Router();
const missing = (res) =>
  res.status(404).json({ error: { message: 'Task not found' } });
taskRouter.get('/summary', async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const [summary] = await Task.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        inProgress: {
          $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] },
        },
        done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ['$status', 'done'] },
                  { $ne: ['$dueDate', null] },
                  { $lt: ['$dueDate', today] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    { $project: { _id: 0 } },
  ]);
  res.json({
    data: summary || { total: 0, inProgress: 0, done: 0, overdue: 0 },
  });
});
taskRouter.get('/', async (req, res) => {
  const { search, status, priority, page, limit } = listTasks.parse(req.query);
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) {
    // Escape metacharacters: search is literal text, never a client-supplied regex.
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }
  const [data, total] = await Promise.all([
    Task.find(filter)
      .sort({ updatedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter),
  ]);
  res.json({
    data,
    meta: { total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) },
  });
});
taskRouter.post('/', async (req, res) => {
  const data = await Task.create(createTask.parse(req.body));
  res.status(201).location(`/api/tasks/${data._id}`).json({ data });
});
taskRouter.get('/:id', async (req, res) => {
  const data = await Task.findById(taskId.parse(req.params.id)).lean();
  if (!data) return missing(res);
  res.json({ data });
});
taskRouter.patch('/:id', async (req, res) => {
  const id = taskId.parse(req.params.id);
  const changes = updateTask.parse(req.body);
  const data = await Task.findByIdAndUpdate(
    id,
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  );
  if (!data) return missing(res);
  res.json({ data });
});
taskRouter.delete('/:id', async (req, res) => {
  const data = await Task.findByIdAndDelete(taskId.parse(req.params.id));
  if (!data) return missing(res);
  res.status(204).end();
});
