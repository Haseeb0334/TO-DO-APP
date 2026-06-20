# To-Do App Presentation Slides

---

## Slide 1: Project Overview

**To-Do App (v2) — Full-Stack Task Manager**

- **What it is:** A complete REST API + web UI for managing tasks.
- **Tech stack:** Node.js, Express, Vue-like vanilla JavaScript, JSON file storage, Prometheus metrics.
- **Why this project?** Demonstrates real-world patterns:
  - Separation of concerns (routes → service → persistence).
  - Comprehensive testing (unit + integration).
  - Observability (Prometheus monitoring).
  - Containerization (Docker).
  - CI/CD pipeline (GitHub Actions).

---

## Slide 2: Architecture — Layered Design

**Four-tier separation of concerns:**

```
HTTP Routes (todoRoutes.js)
         ↓
Business Logic (todoService.js)
         ↓
Data Access (todoRepository.js)
         ↓
JSON File (data/todos.json)
```

**Entry point:**
- `server.js` → `createApp()` in `src/app.js` → Express app with routes.

**Key design pattern:**
- Dependency injection in `createApp()` makes it easy to swap storage (file → database) without modifying routes or service.

---

## Slide 3: Core Modules

| Module | Responsibility |
|--------|-----------------|
| `src/app.js` | App factory, Prometheus metrics, middleware setup |
| `src/todoRoutes.js` | HTTP routes → service calls; error handling |
| `src/todoService.js` | Validation, business rules, create/update/delete/clear logic |
| `src/todoRepository.js` | Read/write JSON file; ensures file/dir exist |
| `public/index.html` | Single-page frontend UI (vanilla JS, no framework) |

---

## Slide 4: REST API Endpoints

| Method | Endpoint | Action |
|--------|----------|--------|
| GET | `/api/todos` | Fetch all tasks |
| POST | `/api/todos` | Create new task (body: `title`, optional `priority`) |
| PATCH | `/api/todos/:id` | Update task (title, priority, completed status) |
| DELETE | `/api/todos/:id` | Delete specific task |
| DELETE | `/api/todos/completed/all` | Clear all completed tasks |
| GET | `/health` | Health check (uptime, timestamp) |
| GET | `/metrics` | Prometheus metrics (requests, duration) |

**Priority levels:** `low`, `medium`, `high` (validated on creation & update).

---

## Slide 5: Testing Strategy

**Unit Tests** (`tests/todoService.test.js`):
- Test business logic in isolation using a mock repository.
- ~20 test cases covering: valid/invalid input, edge cases, validation.

**Integration Tests** (`tests/api.test.js`):
- Test full HTTP stack using `supertest`.
- ~20 test cases covering: all endpoints, error handling, status codes, response format.
- **Key:** Tests use temporary JSON files, so live data is never modified.

**Coverage requirement:** 70% (enforced by Jest; fails build if below).

**Run:** `npm test`

---

## Slide 6: Data & Persistence

**Default storage:** `data/todos.json`
```json
{
  "todos": [
    {
      "id": "uuid",
      "title": "Buy groceries",
      "priority": "medium",
      "completed": false,
      "createdAt": "2026-06-17T10:00:00Z"
    }
  ]
}
```

**Why JSON file?**
- Simple, human-readable, no external DB needed.
- Easy to demonstrate and test.
- Easy to replace with database if needed (just reimplement `TodoRepository`).

---

## Slide 7: Monitoring & Observability

**Prometheus metrics** (via `prom-client`):
- `http_requests_total` — total requests by method, route, status.
- `http_request_duration_seconds` — request latency histogram.
- Default system metrics (memory, CPU, event loop).

**Endpoint:** `http://localhost:3000/metrics`

**Demo:** Use Prometheus to scrape `/metrics` and query `http_requests_total`.

---

## Slide 8: CI/CD & Deployment

**GitHub Actions pipeline** (mentioned in README):
- Runs `npm test` on every push.
- Fails if coverage < 70%.
- Auto-deploys to Render.com when all checks pass.

**Local enforcement:**
- `package.json` Jest config enforces thresholds.
- `npm test` returns exit code 1 if coverage drops.

---

## Slide 9: How to Run

**Local (development):**
```bash
cd todo-app-a2
npm install
npm start              # runs on http://localhost:3000
```

**Development mode (auto-reload):**
```bash
npm run dev            # uses nodemon
```

**Run tests:**
```bash
npm test               # Jest with coverage report
```

**Docker:**
```bash
docker build -t todo-app .
docker run -p 3000:3000 todo-app
```

---

## Slide 10: Quick Demo Script (60 seconds)

1. **Start app:** `npm start`
2. **Open UI:** http://localhost:3000
3. **Create a task:** Type "Learn REST APIs" → select priority → click "Add Task"
4. **Show API:** Open terminal → `curl http://localhost:3000/api/todos` → see created task in JSON
5. **Mark complete:** Check checkbox on UI
6. **Show metrics:** Open http://localhost:3000/metrics → point out `http_requests_total`

---

## Slide 11: Design Decisions

| Decision | Reason |
|----------|--------|
| File-based persistence | Simple, no DB setup, easy to demo & test |
| Dependency injection | Swappable storage, testable, follows SOLID |
| Separation of routes/service/repo | Each layer has one responsibility; easy to test & maintain |
| Prometheus metrics | Industry standard observability; learn monitoring early |
| Jest + Supertest | Standard Node.js testing stack; full coverage insights |

---

## Slide 12: Potential Extensions

- **Database:** Replace `TodoRepository` with PostgreSQL/MongoDB adapter.
- **Authentication:** Add JWT or session layer.
- **Real-time:** Use WebSockets to sync tasks across clients.
- **Advanced filtering:** Query API for date range, priority, tags.
- **Analytics:** Dashboard with Grafana + Prometheus.
- **Distributed tracing:** Add OpenTelemetry for request tracing.

---

## Q&A Talking Points

**Q: How would you add a database?**  
A: Reimplement `TodoRepository` (e.g., `MongoRepository`, `PostgresRepository`) to swap storage. No changes to routes or service needed — dependency injection handles it.

**Q: How is code quality maintained?**  
A: Jest coverage threshold (70%) + GitHub Actions CI pipeline enforces tests before merge. Failed coverage = failed build.

**Q: Why separate service and repository?**  
A: Single Responsibility Principle. Service owns business rules; repository owns persistence. Makes testing & maintenance easier and lets you swap storage without changing business logic.

**Q: How do you scale this?**  
A: Move storage to a real database, add caching (Redis), use load balancer, scale horizontally with Docker. Prometheus metrics help identify bottlenecks.

**Q: What's the biggest limitation?**  
A: File-based JSON doesn't scale for thousands of concurrent users. That's why real apps use databases. This project is educational—it shows the *pattern*, which works with any storage.

---

## File Reference Guide (for during presentation)

| File | Show when explaining |
|------|----------------------|
| [src/app.js](src/app.js) | App wiring, Prometheus setup |
| [src/todoService.js](src/todoService.js) | Validation rules, business logic |
| [src/todoRepository.js](src/todoRepository.js) | File I/O, persistence strategy |
| [src/todoRoutes.js](src/todoRoutes.js) | Endpoint handlers, error response |
| [tests/api.test.js](tests/api.test.js) | Integration test examples |
| [public/index.html](public/index.html) | Frontend UI logic |
| [package.json](package.json) | Dependencies, Jest config, test scripts |

---

## Presenter Notes

- **Time:** ~5–7 minutes for slides, +3 min demo = 10 min total.
- **Tone:** Explain each layer, show one code file per slide, live demo at the end.
- **Key message:** "This app shows production patterns (testing, separation of concerns, monitoring) at small scale. Same principles scale to Netflix."
- **Backup:** If live demo fails, show pre-recorded metrics screenshot or test output (`npm test` screenshot).
