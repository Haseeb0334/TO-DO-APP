// src/todoService.js
// Single Responsibility: contains all business logic and validation

const { v4: uuidv4 } = require('uuid');

const VALID_PRIORITIES = ['low', 'medium', 'high'];

class TodoService {
  constructor(repository) {
    this.repo = repository;
  }

  getAllTodos() {
    return this.repo.findAll();
  }

  createTodo(title, priority = 'medium') {
    if (!title || !title.trim()) {
      throw new Error('Title is required.');
    }
    if (!VALID_PRIORITIES.includes(priority)) {
      throw new Error('Priority must be low, medium, or high.');
    }

    const todo = {
      id:        uuidv4(),
      title:     title.trim(),
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    return this.repo.save(todo);
  }

  updateTodo(id, changes) {
    if (!id) throw new Error('ID is required.');

    const existing = this.repo.findById(id);
    if (!existing) return null;

    const allowed = {};
    if (changes.title     !== undefined) allowed.title     = changes.title.trim();
    if (changes.priority  !== undefined) {
      if (!VALID_PRIORITIES.includes(changes.priority)) {
        throw new Error('Priority must be low, medium, or high.');
      }
      allowed.priority = changes.priority;
    }
    if (changes.completed !== undefined) allowed.completed = Boolean(changes.completed);

    return this.repo.update(id, allowed);
  }

  deleteTodo(id) {
    if (!id) throw new Error('ID is required.');
    return this.repo.remove(id);
  }

  clearCompleted() {
    return this.repo.removeCompleted();
  }
}

module.exports = TodoService;
