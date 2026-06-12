// tests/todoService.test.js — Unit tests for business logic

const TodoService    = require('../src/todoService');

// Mock repository — no file system needed
function mockRepo(initialTodos = []) {
  let todos = [...initialTodos];
  return {
    findAll:         ()     => [...todos],
    findById:        (id)   => todos.find(t => t.id === id) || null,
    save:            (todo) => { todos.push(todo); return todo; },
    update:          (id, changes) => {
      const idx = todos.findIndex(t => t.id === id);
      if (idx === -1) return null;
      todos[idx] = { ...todos[idx], ...changes };
      return todos[idx];
    },
    remove:          (id)   => {
      const exists = todos.some(t => t.id === id);
      todos = todos.filter(t => t.id !== id);
      return exists;
    },
    removeCompleted: ()     => {
      todos = todos.filter(t => !t.completed);
      return [...todos];
    },
  };
}

// ── createTodo ────────────────────────────────────────────────────────────────
describe('TodoService.createTodo', () => {
  let service;
  beforeEach(() => { service = new TodoService(mockRepo()); });

  test('creates a todo with valid title and default priority', () => {
    const todo = service.createTodo('Buy groceries');
    expect(todo.title).toBe('Buy groceries');
    expect(todo.priority).toBe('medium');
    expect(todo.completed).toBe(false);
    expect(todo.id).toBeDefined();
    expect(todo.createdAt).toBeDefined();
  });

  test('creates a todo with explicit high priority', () => {
    const todo = service.createTodo('Urgent task', 'high');
    expect(todo.priority).toBe('high');
  });

  test('trims whitespace from title', () => {
    const todo = service.createTodo('  Clean house  ');
    expect(todo.title).toBe('Clean house');
  });

  test('throws if title is empty', () => {
    expect(() => service.createTodo('')).toThrow('Title is required.');
  });

  test('throws if title is only whitespace', () => {
    expect(() => service.createTodo('   ')).toThrow('Title is required.');
  });

  test('throws if title is missing', () => {
    expect(() => service.createTodo()).toThrow('Title is required.');
  });

  test('throws if priority is invalid', () => {
    expect(() => service.createTodo('Task', 'urgent')).toThrow('Priority must be low, medium, or high.');
  });
});

// ── getAllTodos ───────────────────────────────────────────────────────────────
describe('TodoService.getAllTodos', () => {
  test('returns empty array when no todos', () => {
    const service = new TodoService(mockRepo());
    expect(service.getAllTodos()).toEqual([]);
  });

  test('returns all todos from repository', () => {
    const existing = [{ id: '1', title: 'Task 1', priority: 'low', completed: false }];
    const service  = new TodoService(mockRepo(existing));
    expect(service.getAllTodos()).toHaveLength(1);
    expect(service.getAllTodos()[0].title).toBe('Task 1');
  });
});

// ── updateTodo ────────────────────────────────────────────────────────────────
describe('TodoService.updateTodo', () => {
  let service;
  const existing = [{ id: 'abc', title: 'Old title', priority: 'low', completed: false }];

  beforeEach(() => { service = new TodoService(mockRepo(existing)); });

  test('updates title', () => {
    const updated = service.updateTodo('abc', { title: 'New title' });
    expect(updated.title).toBe('New title');
  });

  test('updates priority', () => {
    const updated = service.updateTodo('abc', { priority: 'high' });
    expect(updated.priority).toBe('high');
  });

  test('toggles completed to true', () => {
    const updated = service.updateTodo('abc', { completed: true });
    expect(updated.completed).toBe(true);
  });

  test('returns null if todo not found', () => {
    const result = service.updateTodo('nonexistent', { title: 'X' });
    expect(result).toBeNull();
  });

  test('throws on invalid priority', () => {
    expect(() => service.updateTodo('abc', { priority: 'critical' }))
      .toThrow('Priority must be low, medium, or high.');
  });

  test('throws if id is missing', () => {
    expect(() => service.updateTodo(null, { title: 'X' })).toThrow('ID is required.');
  });
});

// ── deleteTodo ────────────────────────────────────────────────────────────────
describe('TodoService.deleteTodo', () => {
  test('returns true when todo deleted', () => {
    const service = new TodoService(mockRepo([{ id: '1', title: 'T', priority: 'low', completed: false }]));
    expect(service.deleteTodo('1')).toBe(true);
  });

  test('returns false when todo not found', () => {
    const service = new TodoService(mockRepo());
    expect(service.deleteTodo('ghost')).toBe(false);
  });

  test('throws if id is missing', () => {
    const service = new TodoService(mockRepo());
    expect(() => service.deleteTodo()).toThrow('ID is required.');
  });
});

// ── clearCompleted ────────────────────────────────────────────────────────────
describe('TodoService.clearCompleted', () => {
  test('removes only completed todos', () => {
    const todos = [
      { id: '1', title: 'Done',    completed: true  },
      { id: '2', title: 'Pending', completed: false },
    ];
    const service = new TodoService(mockRepo(todos));
    const result  = service.clearCompleted();
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Pending');
  });

  test('returns all todos if none are completed', () => {
    const todos   = [{ id: '1', title: 'Active', completed: false }];
    const service = new TodoService(mockRepo(todos));
    expect(service.clearCompleted()).toHaveLength(1);
  });
});
