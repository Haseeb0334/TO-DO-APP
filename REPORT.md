# REPORT.md — Assignment 2 Improvements Summary

## What Was Improved

### 1. Code Quality & Refactoring
- Split monolithic `server.js` into four focused modules (`app.js`, `todoRoutes.js`, `todoService.js`, `todoRepository.js`) following the **Single Responsibility Principle**
- Used **dependency injection** in `createApp()` so the service and repository can be swapped (Open/Closed Principle) — this also makes testing straightforward
- Removed hardcoded paths and magic strings; all config flows through constructor parameters

### 2. Testing (36 tests, ~97% coverage)
- **Unit tests** (`tests/todoService.test.js`): test all business logic in isolation using a mock repository — no file system required
- **Integration tests** (`tests/api.test.js`): test every HTTP endpoint end-to-end using `supertest` and a temporary JSON file per test run
- Coverage enforced at 70% minimum via Jest's `coverageThreshold` setting — the CI pipeline fails if it drops

### 3. CI/CD Pipeline (`.github/workflows/ci-cd.yml`)
- **Job 1 — Test**: installs dependencies, runs `npm run test:ci`, uploads coverage artifact
- **Job 2 — Build**: builds the Docker image and verifies `/health` responds before proceeding
- **Job 3 — Deploy**: triggers a Render deploy hook — only runs on pushes to `main`
- Pull requests only run Jobs 1 & 2 (no deploy on PRs)

### 4. Docker
- Multi-stage `Dockerfile` — production image only contains runtime dependencies
- Runs as a non-root user (`appuser`) for security
- Built-in `HEALTHCHECK` using `wget` against `/health`

### 5. Monitoring
- `GET /health` returns `{ status, uptime, timestamp }`
- `GET /metrics` exposes Prometheus-format metrics: `http_requests_total` (by method, route, status) and `http_request_duration_seconds`
- Default Node.js metrics (memory, CPU, event loop lag) collected via `prom-client`
- `monitoring/prometheus.yml` config file ready to use with `docker run prom/prometheus`

### 6. Documentation
- `README.md` updated with Docker, testing, deployment, and monitoring instructions
- This `REPORT.md` summarises all changes
