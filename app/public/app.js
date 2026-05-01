const apiBase = '/api/todos';
const todoListEl = document.getElementById('todo-list');
const emptyStateEl = document.getElementById('empty-state');
const taskCountEl = document.getElementById('task-count');
const todoInputEl = document.getElementById('todo-input');
const addButton = document.getElementById('add-button');

function formatCreatedAt(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function updateTaskCount(todos) {
  const activeCount = todos.filter((todo) => !todo.completed).length;
  taskCountEl.textContent = `${activeCount} active task${activeCount === 1 ? '' : 's'}`;
}

function renderTodos(todos) {
  todoListEl.innerHTML = '';
  if (todos.length === 0) {
    emptyStateEl.style.display = 'block';
    taskCountEl.textContent = '0 tasks';
    return;
  }

  emptyStateEl.style.display = 'none';
  updateTaskCount(todos);

  todos.forEach((todo) => {
    const item = document.createElement('li');
    item.className = `todo-item${todo.completed ? ' completed' : ''}`;
    item.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('aria-label', `Mark ${todo.text} as ${todo.completed ? 'incomplete' : 'complete'}`);
    checkbox.addEventListener('change', () => toggleTodoCompletion(todo.id, checkbox.checked));

    const body = document.createElement('div');
    body.style.display = 'flex';
    body.style.flexDirection = 'column';

    const text = document.createElement('p');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const meta = document.createElement('p');
    meta.className = 'todo-meta';
    meta.textContent = `Created ${formatCreatedAt(todo.createdAt)}`;

    body.appendChild(text);
    body.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = '🗑';
    deleteButton.setAttribute('aria-label', `Delete ${todo.text}`);
    deleteButton.addEventListener('click', () => deleteTodo(todo.id));

    actions.appendChild(deleteButton);
    item.appendChild(checkbox);
    item.appendChild(body);
    item.appendChild(actions);

    todoListEl.appendChild(item);
  });
}

async function fetchTodos() {
  const response = await fetch(apiBase);
  if (!response.ok) {
    throw new Error('Unable to load todos');
  }
  return response.json();
}

async function loadTodos() {
  try {
    const todos = await fetchTodos();
    renderTodos(todos);
  } catch (error) {
    emptyStateEl.textContent = 'Unable to load tasks. Please try again later.';
    emptyStateEl.style.display = 'block';
    console.error(error);
  }
}

async function createTodo(text) {
  const response = await fetch(apiBase, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  if (!response.ok) {
    throw new Error('Unable to create todo');
  }
  return response.json();
}

async function toggleTodoCompletion(id, completed) {
  try {
    await fetch(`${apiBase}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed })
    });
    await loadTodos();
  } catch (error) {
    console.error(error);
  }
}

async function deleteTodo(id) {
  try {
    await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
    await loadTodos();
  } catch (error) {
    console.error(error);
  }
}

async function handleAddTodo() {
  const text = todoInputEl.value.trim();
  if (!text) {
    return;
  }

  try {
    await createTodo(text);
    todoInputEl.value = '';
    await loadTodos();
  } catch (error) {
    console.error(error);
  }
}

addButton.addEventListener('click', handleAddTodo);

todoInputEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    handleAddTodo();
  }
});

loadTodos();
