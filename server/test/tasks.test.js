import { beforeAll, afterAll, beforeEach, describe, it, expect } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Task } from '../src/models/Task.js';
import { connectDatabase } from '../src/db.js';
let mongo;
const app = createApp();
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
});
beforeEach(async () => {
  await Task.deleteMany({});
});
afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});
const create = (data = {}) =>
  request(app)
    .post('/api/tasks')
    .send({ title: 'Plan release', ...data });
describe('Task API with a real isolated MongoDB process', () => {
  it('creates, reads, updates, persists and deletes a task', async () => {
    const created = await create({
      title: '  Plan release  ',
      dueDate: '2027-02-28',
    }).expect(201);
    const id = created.body.data._id;
    expect(created.body.data.title).toBe('Plan release');
    expect(created.headers.location).toBe(`/api/tasks/${id}`);
    expect((await Task.findById(id)).status).toBe('todo');
    await request(app)
      .patch(`/api/tasks/${id}`)
      .send({ status: 'done', dueDate: null })
      .expect(200);
    expect(
      (await request(app).get(`/api/tasks/${id}`).expect(200)).body.data,
    ).toMatchObject({ status: 'done', dueDate: null });
    expect((await Task.findById(id)).status).toBe('done');
    await request(app).delete(`/api/tasks/${id}`).expect(204);
    expect(await Task.findById(id)).toBeNull();
    await request(app).get(`/api/tasks/${id}`).expect(404);
  });
  it.each([
    { title: '' },
    { title: '   ' },
    { title: 'x'.repeat(121) },
    { title: 3 },
    { status: 'invalid' },
    { priority: 'urgent' },
    { dueDate: '2027-02-30' },
    { dueDate: 'today' },
    { dueDate: 5 },
    { description: 'x'.repeat(2001) },
    { unexpected: true },
    { $set: { status: 'done' } },
  ])('rejects invalid input %j', async (data) => {
    const response = await create(data).expect(400);
    expect(response.body.error.details.length).toBeGreaterThan(0);
    expect(await Task.countDocuments()).toBe(0);
  });
  it('rejects invalid updates without changing stored data', async () => {
    const { body } = await create();
    for (const update of [
      {},
      { status: 'bad' },
      { title: ' ' },
      { dueDate: '2026-02-29' },
      { _id: '123' },
    ])
      await request(app)
        .patch(`/api/tasks/${body.data._id}`)
        .send(update)
        .expect(400);
    expect((await Task.findById(body.data._id)).title).toBe('Plan release');
  });
  it('filters, searches literally, and paginates', async () => {
    await create({ title: 'Fix [UI]', priority: 'high' });
    await create({ title: 'Write docs', status: 'done' });
    await create({ title: 'Build API', priority: 'high' });
    const search = await request(app)
      .get('/api/tasks')
      .query({ search: '[UI]', priority: 'high' })
      .expect(200);
    expect(search.body.meta.total).toBe(1);
    expect(search.body.data[0].title).toBe('Fix [UI]');
    const page = await request(app)
      .get('/api/tasks')
      .query({ limit: 1, page: 2 })
      .expect(200);
    expect(page.body.data).toHaveLength(1);
    expect(page.body.meta.pages).toBe(3);
    const done = await request(app).get('/api/tasks?status=done').expect(200);
    expect(done.body.meta.total).toBe(1);
  });
  it.each([
    'page=0',
    'limit=101',
    'status=bad',
    'search[$ne]=x',
    'page=1&page=2',
  ])('rejects malformed query %s', async (query) => {
    await request(app).get(`/api/tasks?${query}`).expect(400);
  });
  it('returns useful errors for malformed IDs, missing tasks and routes', async () => {
    await request(app).get('/api/tasks/nope').expect(400);
    const missing = new mongoose.Types.ObjectId().toString();
    await request(app).get(`/api/tasks/${missing}`).expect(404);
    await request(app)
      .patch(`/api/tasks/${missing}`)
      .send({ title: 'Missing' })
      .expect(404);
    await request(app).delete(`/api/tasks/${missing}`).expect(404);
    await request(app).get('/api/missing').expect(404);
    await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{broken')
      .expect(400);
    await create({ description: 'x'.repeat(20000) }).expect(413);
  });
  it('counts completion and overdue tasks, excluding completed and undated work', async () => {
    await create({ dueDate: '2020-01-01' });
    await create({ dueDate: '2020-01-01', status: 'done' });
    await create({ status: 'in-progress' });
    const { body } = await request(app).get('/api/tasks/summary').expect(200);
    expect(body.data).toEqual({ total: 3, done: 1, inProgress: 1, overdue: 1 });
  });
  it('returns zero counts when there are no tasks', async () => {
    const response = await request(app).get('/api/tasks/summary').expect(200);
    expect(response.body).toEqual({
      data: { total: 0, done: 0, inProgress: 0, overdue: 0 },
    });
  });
  it('validates at the database model layer too', async () => {
    await expect(
      Task.create({ title: 'Invalid', dueDate: '2027-02-30' }),
    ).rejects.toThrow();
    await expect(
      Task.create({ title: 'Invalid', status: 'unknown' }),
    ).rejects.toThrow();
  });
  it('reports database health and graceful unavailability', async () => {
    await request(app).get('/api/health').expect(200);
    await mongoose.disconnect();
    try {
      await request(app).get('/api/health').expect(503);
      await request(app).get('/api/tasks').expect(503);
    } finally {
      await connectDatabase(mongo.getUri());
    }
  });
});
