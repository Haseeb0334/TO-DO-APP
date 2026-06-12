// src/todoRepository.js
// Single Responsibility: handles all data persistence (read/write to JSON)

const fs   = require('fs');
const path = require('path');

class TodoRepository {
  constructor(dbPath) {
    this.dbPath = dbPath || path.join(__dirname, '..', 'data', 'todos.json');
    this._ensureFile();
  }

  _ensureFile() {
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir))          fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.dbPath))  fs.writeFileSync(this.dbPath, JSON.stringify({ todos: [] }, null, 2));
  }

  findAll() {
    const raw = fs.readFileSync(this.dbPath, 'utf-8');
    return JSON.parse(raw).todos;
  }

  findById(id) {
    return this.findAll().find(t => t.id === id) || null;
  }

  save(todo) {
    const todos = this.findAll();
    todos.push(todo);
    this._write(todos);
    return todo;
  }

  update(id, changes) {
    const todos = this.findAll();
    const idx   = todos.findIndex(t => t.id === id);
    if (idx === -1) return null;
    todos[idx] = { ...todos[idx], ...changes };
    this._write(todos);
    return todos[idx];
  }

  remove(id) {
    const todos  = this.findAll();
    const exists = todos.some(t => t.id === id);
    if (!exists) return false;
    this._write(todos.filter(t => t.id !== id));
    return true;
  }

  removeCompleted() {
    const todos = this.findAll().filter(t => !t.completed);
    this._write(todos);
    return todos;
  }

  _write(todos) {
    fs.writeFileSync(this.dbPath, JSON.stringify({ todos }, null, 2));
  }
}

module.exports = TodoRepository;
