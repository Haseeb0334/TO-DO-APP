// tests/api.test.js — Integration tests for all REST endpoints

const request    = require('supertest');
const path       = require('path');
const fs         = require('fs');
const os         = require('os');
const createApp  = require('../src/app');
const TodoRepository = require('../src/todoRepository');
const TodoService    = require('../src/todoService');

// Use a temp file per test run so tests don't interfere with real data
let tmpFile;
let app;

beforeEach(() => {
  tmpFile = path.join(os.tmpdir(), `todos-test-${Date.now()}.json`);
  const repo    = new TodoRepository(tmpFile);
  const service = new TodoService(repo);
  app = createApp({ service });
});

afterEach(() => {
  if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
});

// ── GET /api/todos ────────────────────────────────────────────────────────────
describe('GET /api/todos', () => {
  test('returns empty list initially', async () => {
    const res = await request(app).get('/api/todos');
    expect(res.status).toBe(200);
    expect(res.body.todos).toEqual([]);
  });

  test('returns todos after creation', async () => {
    await request(app).post('/api/todos').send({ title: 'Test task' });
    const res = await request(app).get('/api/todos');
    expect(res.body.todos).toHaveLength(1);
    expect(res.body.todos[0].title).toBe('Test task');
  });
});

// ── POST /api/todos ───────────────────────────────────────────────────────────
describe('POST /api/todos', () => {
  test('creates a todo with title and default priority', async () => {
    const res = await request(app).post('/api/todos').send({ title: 'New task' });
    expect(res.status).toBe(201);
    expect(res.body.todo.title).toBe('New task');
    expect(res.body.todo.priority).toBe('medium');
    expect(res.body.todo.completed).toBe(false);
    expect(res.body.todo.id).toBeDefined();
  });

  test('creates a todo with high priority', async () => {
    const res = await request(app).post('/api/todos').send({ title: 'Urgent', priority: 'high' });
    expect(res.status).toBe(201);
    expect(res.body.todo.priority).toBe('high');
  });

  test('returns 400 when title is missing', async () => {
    const res = await request(app).post('/api/todos').send({ priority: 'low' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  test('returns 400 when title is empty string', async () => {
    const res = await request(app).post('/api/todos').send({ title: '' });
    expect(res.status).toBe(400);
  });

  test('returns 400 when priority is invalid', async () => {
    const res = await request(app).post('/api/todos').send({ title: 'Task', priority: 'critical' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/priority/i);
  });
});

// ── PATCH /api/todos/:id ──────────────────────────────────────────────────────
describe('PATCH /api/todos/:id', () => {
  let todoId;

  beforeEach(async () => {
    const res = await request(app).post('/api/todos').send({ title: 'Original' });
    todoId = res.body.todo.id;
  });

  test('updates the title', async () => {
    const res = await request(app).patch(`/api/todos/${todoId}`).send({ title: 'Updated' });
    expect(res.status).toBe(200);
    expect(res.body.todo.title).toBe('Updated');
  });

  test('marks todo as completed', async () => {
    const res = await request(app).patch(`/api/todos/${todoId}`).send({ completed: true });
    expect(res.status).toBe(200);
    expect(res.body.todo.completed).toBe(true);
  });

  test('updates priority', async () => {
    const res = await request(app).patch(`/api/todos/${todoId}`).send({ priority: 'high' });
    expect(res.status).toBe(200);
    expect(res.body.todo.priority).toBe('high');
  });

  test('returns 404 for unknown id', async () => {
    const res = await request(app).patch('/api/todos/nonexistent').send({ title: 'X' });
    expect(res.status).toBe(404);
  });
});

// ── DELETE /api/todos/:id ─────────────────────────────────────────────────────
describe('DELETE /api/todos/:id', () => {
  test('deletes an existing todo', async () => {
    const create = await request(app).post('/api/todos').send({ title: 'Delete me' });
    const id     = create.body.todo.id;
    const del    = await request(app).delete(`/api/todos/${id}`);
    expect(del.status).toBe(200);

    const list = await request(app).get('/api/todos');
    expect(list.body.todos).toHaveLength(0);
  });

  test('returns 404 for unknown id', async () => {
    const res = await request(app).delete('/api/todos/ghost');
    expect(res.status).toBe(404);
  });
});

// ── DELETE /api/todos/completed/all ──────────────────────────────────────────
describe('DELETE /api/todos/completed/all', () => {
  test('removes only completed todos', async () => {
    await request(app).post('/api/todos').send({ title: 'Keep' });
    const c = await request(app).post('/api/todos').send({ title: 'Done' });
    await request(app).patch(`/api/todos/${c.body.todo.id}`).send({ completed: true });

    const res = await request(app).delete('/api/todos/completed/all');
    expect(res.status).toBe(200);
    expect(res.body.todos).toHaveLength(1);
    expect(res.body.todos[0].title).toBe('Keep');
  });
});

// ── GET /health ───────────────────────────────────────────────────────────────
describe('GET /health', () => {
  test('returns status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.uptime).toBeDefined();
    expect(res.body.timestamp).toBeDefined();
  });
});

// ── GET /metrics ──────────────────────────────────────────────────────────────
describe('GET /metrics', () => {
  test('returns Prometheus metrics', async () => {
    const res = await request(app).get('/metrics');
    expect(res.status).toBe(200);
    expect(res.text).toContain('http_requests_total');
  });
});
