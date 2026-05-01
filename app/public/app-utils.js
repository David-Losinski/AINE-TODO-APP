function formatCreatedAt(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function getActiveTaskCount(todos) {
  return todos.filter((todo) => !todo.completed).length;
}

function taskCountLabel(todos) {
  const activeCount = getActiveTaskCount(todos);
  return `${activeCount} active task${activeCount === 1 ? '' : 's'}`;
}

function isValidTodoText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

module.exports = {
  formatCreatedAt,
  getActiveTaskCount,
  taskCountLabel,
  isValidTodoText
};
