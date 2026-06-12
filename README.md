# ✅ My Tasks — To-Do List App (v2)

A To-Do List manager with full CI/CD pipeline, automated testing, Docker containerisation, and Prometheus monitoring.

---

## Quick Start

```bash
git clone <your-repo-url>
cd todo-app
npm install
npm start
# Open http://localhost:3000
```

---

## Run Tests

```bash
npm test              # run tests + coverage report
```

Coverage must stay at or above **70%** — the CI pipeline will fail if it drops.

---

## Docker

```bash
# Build
docker build -t todo-app .

# Run
docker run -p 3000:3000 todo-app

# Open http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint                    | Description                  |
|--------|-----------------------------|------------------------------|
| GET    | `/api/todos`                | Get all todos                |
| POST   | `/api/todos`                | Create a todo                |
| PATCH  | `/api/todos/:id`            | Update title/priority/status |
| DELETE | `/api/todos/:id`            | Delete a todo                |
| DELETE | `/api/todos/completed/all`  | Clear completed todos        |
| GET    | `/health`                   | Health check                 |
| GET    | `/metrics`                  | Prometheus metrics           |

---

## Project Structure

```
todo-app/
├── src/
│   ├── app.js              # App factory (dependency injection)
│   ├── todoRoutes.js       # HTTP route handlers
│   ├── todoService.js      # Business logic & validation
│   └── todoRepository.js   # Data persistence (JSON file)
├── tests/
│   ├── todoService.test.js # Unit tests
│   └── api.test.js         # Integration tests
├── public/
│   └── index.html          # Frontend UI
├── monitoring/
│   └── prometheus.yml      # Prometheus config
├── .github/workflows/
│   └── ci-cd.yml           # GitHub Actions pipeline
├── Dockerfile
├── server.js               # Entry point
└── README.md
```

---

## Deployment (Render)

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service → connect your repo
3. Set: Build command `npm install`, Start command `npm start`
4. Add GitHub Secrets: `RENDER_SERVICE_ID` and `RENDER_DEPLOY_KEY`
5. Every push to `main` auto-deploys via the CI/CD pipeline

---

## Monitoring

Start Prometheus locally:
```bash
docker run -p 9090:9090 \
  -v $(pwd)/monitoring/prometheus.yml:/etc/prometheus/prometheus.yml \
  prom/prometheus
```
Open http://localhost:9090 and query `http_requests_total`.
