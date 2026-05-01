const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const app = require('../server');

const DATA_FILE = path.join(__dirname, '..', 'data', 'todos.json');

async function resetData(todos = []) {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8');
}

describe('Todo API edge cases', () => {
  beforeEach(async () => {
    await resetData([]);
  });

  afterAll(async () => {
    await resetData([]);
  });

  test('POST /api/todos returns 400 for invalid payload', async () => {
    const response = await request(app).post('/api/todos').send({ text: '   ' });
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/required/i);
  });

  test('PATCH /api/todos/:id returns 404 for missing todo', async () => {
    const response = await request(app).patch('/api/todos/unknown').send({ completed: true });
    expect(response.status).toBe(404);
    expect(response.body.error).toMatch(/not found/i);
  });

  test('PATCH /api/todos/:id preserves text when text is not provided', async () => {
    await resetData([
      { id: '1', text: 'Initial task', completed: false, createdAt: new Date().toISOString() }
    ]);

    const response = await request(app).patch('/api/todos/1').send({ completed: true });
    expect(response.status).toBe(200);
    expect(response.body.text).toBe('Initial task');
    expect(response.body.completed).toBe(true);
  });

  test('DELETE /api/todos/:id returns 404 when todo does not exist', async () => {
    const response = await request(app).delete('/api/todos/1');
    expect(response.status).toBe(404);
    expect(response.body.error).toMatch(/not found/i);
  });

  test('GET /health returns status ok and uptime', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(typeof response.body.uptime).toBe('number');
  });

  test('GET /healthz returns ok text', async () => {
    const response = await request(app).get('/healthz');
    expect(response.status).toBe(200);
    expect(response.text).toBe('ok');
  });

  test('GET / returns the frontend HTML shell', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.text).toMatch(/<title>Todo List<\/title>/i);
  });
});
