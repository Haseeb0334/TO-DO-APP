// src/todoRoutes.js
// Single Responsibility: maps HTTP requests to service calls

const express = require('express');

function createTodoRouter(todoService) {
  const router = express.Router();

  // GET /api/todos
  router.get('/', (req, res) => {
    const todos = todoService.getAllTodos();
    res.json({ todos });
  });

  // POST /api/todos
  router.post('/', (req, res) => {
    const { title, priority } = req.body;
    try {
      const todo = todoService.createTodo(title, priority);
      res.status(201).json({ message: 'Todo created.', todo });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // PATCH /api/todos/:id
  router.patch('/:id', (req, res) => {
    try {
      const updated = todoService.updateTodo(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: 'Todo not found.' });
      res.json({ message: 'Todo updated.', todo: updated });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // DELETE /api/todos/completed/all  ← must come before /:id
  router.delete('/completed/all', (req, res) => {
    const todos = todoService.clearCompleted();
    res.json({ message: 'Completed todos cleared.', todos });
  });

  // DELETE /api/todos/:id
  router.delete('/:id', (req, res) => {
    const deleted = todoService.deleteTodo(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Todo not found.' });
    res.json({ message: 'Todo deleted.' });
  });

  return router;
}

module.exports = createTodoRouter;
