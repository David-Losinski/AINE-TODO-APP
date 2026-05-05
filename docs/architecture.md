# Todo List App - Architecture Document

## System Overview
The app is a simple full-stack todo application with a static frontend and a Node.js backend. The backend serves both the UI assets and a REST API for creating, updating, deleting, and retrieving todos.

## Architecture Components

### Frontend
- `app/public/index.html` — main UI shell
- `app/public/app.js` — task management logic, API interactions, and DOM updates
- `app/public/styles.css` — minimal styling for task status, buttons, and layout
- Client-side behavior is lightweight and depends on the backend API to persist data.

### Backend
- `server.js` — Express server with static file serving and REST API routes
- API endpoints:
  - `GET /api/todos` — fetch the todo list
  - `POST /api/todos` — create a new todo
  - `PATCH /api/todos/:id` — update completion status
  - `DELETE /api/todos/:id` — delete a todo
- The backend handles validation, persistence, CORS configuration, and rate limiting.

### Persistence
- `data/todos.json` — simple JSON file store for todos
- Backend reads and writes this file on each API request that changes data
- This design supports simple persistence without a separate database

## Data Flow
1. User opens the app in a browser
2. Frontend loads and calls `GET /api/todos`
3. Backend reads `data/todos.json` and returns the todo list
4. User creates, completes, or deletes a todo
5. Frontend sends `POST`, `PATCH`, or `DELETE` to the API
6. Backend updates `data/todos.json` and returns the updated state
7. Frontend refreshes the visible list immediately

## Deployment and Environment
- The app is designed to run on Node.js and can be started with `npm start`
- Environment variables configure port, request limits, persistence file, and allowed origins
- Docker support is available via `Dockerfile` and `docker-compose.yml`

## Security and Reliability
- Uses request body size limits to mitigate large payloads
- Applies CORS restrictions through `CORS_ALLOWED_ORIGINS`
- Rate limiting protects the API from high request volumes
- The file-based store is simple and appropriate for local/demo usage, not for high-scale production workloads

## Extensibility
- Replace `data/todos.json` with a database for production scaling
- Add user authentication to support multiple users
- Enhance frontend UI for filtering, sorting, and task categories
- Add a build step or asset bundler if the UI grows beyond the current static design
