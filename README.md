# Taskline

[![Checks](https://github.com/cgdhanush/taskline-mern/actions/workflows/ci.yml/badge.svg)](https://github.com/cgdhanush/taskline-mern/actions/workflows/ci.yml)

Public repository: https://github.com/cgdhanush/taskline-mern

Live demo: https://taskline-mern.onrender.com/

A calm, practical task board for small teams that lose track of work across chats and notes. Capture a task, set its priority and due date, move it through To do → In progress → Done, and find it again with search and filters.

## Features

- Create, read, edit, and delete tasks stored in MongoDB.
- Three-column status board with explicit status controls, priority badges, due dates, and overdue indicators.
- Debounced literal-text search, priority/status filtering, and server-side pagination.
- Workspace-wide totals, completion progress, and overdue counts. Column counts refer to the current page.
- Responsive layout, keyboard-accessible native dialogs, delete confirmation, loading indicators, request timeouts, retry, and actionable validation errors.
- Non-destructive optional sample-data seeding, automated tests, and GitHub Actions CI.

## Stack and architecture

React 19 + Vite, Node.js + Express 5, MongoDB + Mongoose, Zod, plain CSS, and Lucide icons. Vitest/Testing Library cover forms, Supertest tests the API against a real isolated MongoDB process, and Playwright covers browser workflows.

```text
client/src/
  App.jsx                 Board state, filters, summary, task actions
  api.js                  JSON requests and normalized errors
  components/             TaskCard, TaskForm, accessible Dialog
server/src/
  index.js                Configuration, connection, startup/shutdown
  app.js                  Middleware, API routing, error responses
  routes/tasks.js         Task queries and mutations
  models/Task.js          Schema and database constraints
  validation.js           Strict request schemas
server/test/              API integration tests and isolated E2E server
e2e/                      Real-browser workflows
docs/                     Code0 log, verification, demonstration
```

Browser → Vite proxy (development) or Express (built application) → Express routes → Zod validation → Mongoose → MongoDB. The database URI stays on the server. Express serves the built React app from the same origin, so no cross-origin configuration is needed.

## Setup

Requirements: Node.js 22.12+ (Node 22 LTS recommended), npm, and MongoDB Atlas or local MongoDB.

```bash
npm ci
cp .env.example .env
```

Edit the root `.env`. For Atlas, set `MONGODB_URI` to the connection string supplied by Atlas, with a dedicated database name such as `/taskline` before `?`. Use a database user with access to that database, percent-encode reserved password characters, and allow your current IP in Atlas network access. Never put this URI into a `VITE_` variable. `.env` is ignored by Git.

For local MongoDB instead:

```bash
docker compose up -d
# Set MONGODB_URI=mongodb://127.0.0.1:27017/taskline in .env
```

```bash
npm run seed    # optional; skips if any tasks already exist
npm run dev
```

Open **http://127.0.0.1:5173**. The API listens on **http://127.0.0.1:4000**. The API exits with a helpful message if MongoDB is not configured or cannot be reached.

Build and run the application through Express:

```bash
npm run build
npm start
# Open http://127.0.0.1:4000
```

`PORT` defaults to `4000`; if changed during development, set `API_PROXY_TARGET` for the Vite process too. `HOST` defaults to loopback. The sample is a trusted, shared workspace without authentication; do not expose it as a public writable service without adding authentication and authorization.

## API

| Method | Path               | Behavior                                        |
| ------ | ------------------ | ----------------------------------------------- |
| GET    | /api/health        | 200 when MongoDB is connected, otherwise 503    |
| GET    | /api/tasks         | List with search, status, priority, page, limit |
| GET    | /api/tasks/summary | Workspace-wide totals                           |
| GET    | /api/tasks/:id     | Read one task                                   |
| POST   | /api/tasks         | Create; 201 plus Location header                |
| PATCH  | /api/tasks/:id     | Update specified fields                         |
| DELETE | /api/tasks/:id     | Delete; 204                                     |

Example create body:

```json
{
  "title": "Prepare customer demo",
  "description": "Show the task lifecycle",
  "priority": "high",
  "status": "todo",
  "dueDate": "2027-01-15"
}
```

Titles: 1–120 trimmed characters; descriptions: at most 2,000. Status is `todo`, `in-progress`, or `done`; priority is `low`, `medium`, or `high`. Due dates are valid `YYYY-MM-DD` calendar strings or null. Dates and overdue calculations use UTC calendar days. Unknown body/query fields are rejected. List limit defaults to 24, maximum 100. Successful data responses use `{data}`; lists include `{meta: {total,page,limit,pages}}`. Failures use `{error: {message, details?}}` with 400, 404, 413, 500, or 503 as appropriate.

## Testing

```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Tests do **not** touch Atlas or the configured application database. `mongodb-memory-server` downloads and runs a real disposable MongoDB binary, requiring network access on the first run. Playwright starts its own database/API on port 4100 and frontend on port 4173. On a fresh Linux machine, use `npx playwright install --with-deps chromium` if browser system dependencies are missing. See [verification notes](docs/VERIFICATION.md).

## Demonstration

![Taskline desktop board](docs/screenshots/desktop.png)

[Mobile screenshot](docs/screenshots/mobile.png) · [Create-task dialog](docs/screenshots/create-task.png) · [Demo walkthrough](docs/DEMO.md)

Screenshots show the actual production React/Express application backed by disposable MongoDB sample data. To regenerate them: `npm run build && npm run demo:screenshots`. Your Atlas data is never used by that command.

## AI development experience

Initial implementation was assisted by OpenAI Codex. On 1 January 2027, the developer supplied evidence of four Code0-assisted activities: API validation, database integration, React workflows, and test coverage. The [Code0 activity log](docs/CODE0.md) records the findings, accepted changes, verification, limitations, and all 19 screenshots. CodeZero Chat used Codex as its selected AI provider.

## Design decisions and limitations

- A single shared workspace keeps the project focused on a complete task lifecycle. Authentication, roles, and user accounts are not implemented.
- Status dropdowns work with keyboard and touch without drag-and-drop complexity.
- Date-only strings avoid shifting a due date across time zones; UTC defines the overdue boundary.
- Strict boundary validation and Mongoose validators provide two layers of input checks. Search metacharacters are escaped; raw MongoDB operators are never accepted from clients.
- Writes complete before the UI refreshes. Failed writes preserve the form and show an error. Updates are last-write-wins; real-time synchronization and conflict resolution are outside this scope.
- Pagination is across the filtered board; column counts are for the current page. Summary cards always reflect the whole workspace. Concurrent changes can make list and total momentarily differ.
- Literal substring search is appropriate for this small dataset; a large deployment would need a dedicated indexed search strategy.
- No attachments or notifications. Fonts are bundled locally; the interface works without third-party font requests.

## Submission status

Implementation, production build, desktop/mobile screenshots, and the previously recorded Atlas CRUD/reconnect verification are complete. The automated suites now contain 25 API/database tests, four React form tests, and two browser workflows; see [verification results](docs/VERIFICATION.md). The public repository is published at https://github.com/cgdhanush/taskline-mern. See the Checks badge for hosted CI status. All four Code0 review activities now have documented outcomes and linked evidence; see the activity log.

## Understanding the implementation

See [the implementation guide](docs/IMPLEMENTATION.md) for the request lifecycle, validation choices, state management, database behavior, and interview discussion points.
