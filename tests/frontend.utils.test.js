const {
  formatCreatedAt,
  getActiveTaskCount,
  taskCountLabel,
  isValidTodoText
} = require('../app/public/app-utils');

describe('frontend utility functions', () => {
  test('formatCreatedAt returns a readable date string', () => {
    const result = formatCreatedAt('2026-05-01T10:00:00.000Z');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('getActiveTaskCount returns number of incomplete todos', () => {
    const todos = [
      { completed: false },
      { completed: true },
      { completed: false }
    ];
    expect(getActiveTaskCount(todos)).toBe(2);
  });

  test('taskCountLabel handles singular and plural correctly', () => {
    expect(taskCountLabel([{ completed: false }])).toBe('1 active task');
    expect(taskCountLabel([{ completed: false }, { completed: false }])).toBe('2 active tasks');
  });

  test('isValidTodoText returns false for empty or non-string input', () => {
    expect(isValidTodoText('')).toBe(false);
    expect(isValidTodoText('   ')).toBe(false);
    expect(isValidTodoText(null)).toBe(false);
    expect(isValidTodoText(42)).toBe(false);
  });

  test('isValidTodoText returns true for valid text', () => {
    expect(isValidTodoText('Buy milk')).toBe(true);
  });
});
