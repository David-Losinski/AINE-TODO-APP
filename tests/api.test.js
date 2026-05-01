const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const app = require('../server');

const DATA_FILE = path.join(__dirname, '..', 'data', 'todos.json');

async function resetData(todos = []) {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8');
}

afterAll(async () => {
  await resetData([]);
});

describe('Todo API', () => {
  beforeEach(async () => {
    await resetData([
      { id: '1', text: 'Buy groceries', completed: false, createdAt: new Date().toISOString() }
    ]);
  });

  test('GET /api/todos returns existing todos', async () => {
    const response = await request(app).get('/api/todos');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].text).toBe('Buy groceries');
  });

  test('POST /api/todos creates a new todo', async () => {
    const response = await request(app)
      .post('/api/todos')
      .send({ text: 'Take out trash' });

    expect(response.status).toBe(201);
    expect(response.body.text).toBe('Take out trash');
    expect(response.body.completed).toBe(false);

    const getResponse = await request(app).get('/api/todos');
    expect(getResponse.body).toHaveLength(2);
  });

  test('POST /api/todos rejects too long text', async () => {
    const longText = 'a'.repeat(300);
    const response = await request(app)
      .post('/api/todos')
      .send({ text: longText });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/Todo text must be 1-256 characters/);
  });

  test('API responses include security headers', async () => {
    const response = await request(app).get('/api/todos');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-dns-prefetch-control']).toBe('off');
  });

  test('PATCH /api/todos/:id updates completion status', async () => {
    const response = await request(app)
      .patch('/api/todos/1')
      .send({ completed: true });

    expect(response.status).toBe(200);
    expect(response.body.completed).toBe(true);
  });

  test('DELETE /api/todos/:id removes the todo', async () => {
    const response = await request(app).delete('/api/todos/1');
    expect(response.status).toBe(204);

    const getResponse = await request(app).get('/api/todos');
    expect(getResponse.body).toHaveLength(0);
  });
});
