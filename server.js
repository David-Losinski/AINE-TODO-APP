require('dotenv').config();

const express = require('express');
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'todos.json');
const APP_PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const REQUEST_BODY_LIMIT = process.env.REQUEST_BODY_LIMIT || '10kb';
const MAX_TODO_TEXT_LENGTH = Number(process.env.MAX_TODO_TEXT_LENGTH || 256);
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX || 100);
const CORS_ALLOWED_ORIGINS = (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const app = express();

const apiLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});

const corsOptions = {
  origin(origin, callback) {
    if (!origin || CORS_ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS origin denied'));
  },
  optionsSuccessStatus: 200
};

app.use(helmet());
app.use(compression());
app.use(cors(corsOptions));
app.use(express.json({ limit: REQUEST_BODY_LIMIT }));
app.use(apiLimiter);
app.use(express.static(path.join(__dirname, 'app', 'public')));

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  if (err?.message === 'CORS origin denied') {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }
  return next(err);
});

async function readTodos() {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(content || '[]');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function writeTodos(todos) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8');
}

function isValidTodoText(text) {
  return (
    typeof text === 'string' &&
    text.trim().length > 0 &&
    text.trim().length <= MAX_TODO_TEXT_LENGTH
  );
}

function createTodoPayload(body) {
  if (!body || !body.text) {
    return { error: 'Todo text is required.' };
  }
  
  if (typeof body.text !== 'string') {
    return { error: 'Todo text must be a string.' };
  }
  
  const trimmedText = body.text.trim();
  if (trimmedText.length === 0) {
    return { error: 'Todo text is required.' };
  }
  
  if (trimmedText.length > MAX_TODO_TEXT_LENGTH) {
    return { error: `Todo text must be 1-${MAX_TODO_TEXT_LENGTH} characters.` };
  }

  return {
    id: Date.now().toString(),
    text: trimmedText,
    completed: false,
    createdAt: new Date().toISOString()
  };
}

app.get('/api/todos', async (req, res) => {
  const todos = await readTodos();
  res.json(todos);
});

app.post('/api/todos', async (req, res) => {
  const todo = createTodoPayload(req.body);
  if (todo.error) {
    return res.status(400).json({ error: todo.error });
  }
  const todos = await readTodos();
  todos.push(todo);
  await writeTodos(todos);
  res.status(201).json(todo);
});

app.patch('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  if ('text' in req.body && !isValidTodoText(req.body.text)) {
    return res.status(400).json({
      error: `Todo text must be 1-${MAX_TODO_TEXT_LENGTH} characters.`
    });
  }

  const todos = await readTodos();
  const index = todos.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found.' });
  }

  const existing = todos[index];
  const updated = {
    ...existing,
    text: typeof req.body.text === 'string' ? req.body.text.trim() : existing.text,
    completed: typeof req.body.completed === 'boolean' ? req.body.completed : existing.completed
  };
  todos[index] = updated;
  await writeTodos(todos);
  res.json(updated);
});

app.delete('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  const todos = await readTodos();
  const filtered = todos.filter((item) => item.id !== id);
  if (filtered.length === todos.length) {
    return res.status(404).json({ error: 'Todo not found.' });
  }
  await writeTodos(filtered);
  res.status(204).send();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/healthz', (req, res) => {
  res.send('ok');
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'app', 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(APP_PORT, () => {
    console.log(`Todo app listening on http://localhost:${APP_PORT} (${NODE_ENV})`);
    console.log(`Using data file: ${DATA_FILE}`);
  });
}

module.exports = app;
