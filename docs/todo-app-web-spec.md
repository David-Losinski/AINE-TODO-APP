# Todo List App - Web Implementation Spec

## Overview
This document defines a lightweight web implementation for the Todo List App. The web app should be fast, responsive, and immediately usable without onboarding. It should display the todo list on first load and allow users to create, complete, and delete todos with minimal friction.

## Platform
- Web application
- Single-page application (SPA)
- Works on desktop and mobile browsers

## Architecture
- UI: HTML + CSS + JavaScript
- Backend: minimal REST API service for todo CRUD operations
- Persistence: backend storage (JSON file or lightweight database such as SQLite)
- Frontend loads todos from backend on app start and syncs changes via API calls

## Backend
### Tech stack
- Node.js + Express for MVP backend
- Simple storage using a JSON file or SQLite database
- Single service running on the same origin or a simple CORS-enabled API endpoint

### API contract
- `GET /api/todos` — return list of todos
- `POST /api/todos` — create a new todo
- `PATCH /api/todos/:id` — update a todo (e.g. toggle completion)
- `DELETE /api/todos/:id` — delete a todo

### Backend data model
Each todo item should include:
- `id`: string or number, unique identifier
- `text`: string, short task description
- `completed`: boolean
- `createdAt`: ISO timestamp string

Example:
```json
{
  "id": "1",
  "text": "Buy groceries",
  "completed": false,
  "createdAt": "2026-05-01T10:00:00.000Z"
}
```

## Data Model
Each todo item should include:
- `id`: string or number, unique identifier
- `text`: string, short task description
- `completed`: boolean
- `createdAt`: ISO timestamp string

Example:
```json
{
  "id": "1",
  "text": "Buy groceries",
  "completed": false,
  "createdAt": "2026-05-01T10:00:00.000Z"
}
```

## Core Screens
### Main screen
- Visible immediately on load
- Shows current list of todos
- Contains inline input to add a new todo
- Displays each todo with description, timestamp, completion control, and delete action

## User Interface
### Header
- Title: `Todo List`
- Optional task count: `3 tasks` or `2 active, 1 completed`

### New todo input
- Always visible at the top of the screen
- Placeholder text: `Add a new task...`
- Submit on Enter or button click

### Todo list item
- Checkbox or toggle for completion
- Text description
- Created timestamp in smaller, muted text
- Delete button or icon on the right
- Completed item style:
  - text strike-through or dimmed text
  - completion state clearly visible

### Empty state
- If no todos exist, show a simple inline message such as:
  - `No tasks yet. Add a todo above.`
- Keep the message unobtrusive and avoid onboarding language

## Interaction Patterns
### Add todo
- User types a task and presses Enter or taps Add
- The task appears immediately in the list
- Input clears after submission

### Complete todo
- User toggles completion checkbox
- Task updates instantly in UI
- Completion state persists

### Delete todo
- User presses delete action
- Task removes immediately from the list

## Persistence
- Use backend storage to save todos across sessions
- Save on every change: add, complete, delete via API calls
- Load from backend on app start
- Optionally use `localStorage` or in-memory cache for quick UI refresh when the backend is available

## UX Details
- Prioritize immediate visibility of tasks on app load
- Avoid modals or onboarding overlays
- Minimize controls and keep the interface uncluttered
- Action affordances should be obvious on first use

## Accessibility
- Use semantic HTML elements where possible
- Ensure controls are keyboard-accessible
- Provide accessible labels for checkboxes and delete buttons
- Use sufficient color contrast for text and states

## Development Tasks
1. Scaffold a simple web page with HTML, CSS, and JS
2. Implement the backend service using Node.js and Express
3. Define the todo data model and backend persistence storage
4. Build the main UI layout with header, input, and task list
5. Add todo creation behavior and POST to the backend
6. Add completion toggle behavior and PATCH to the backend
7. Add delete behavior and DELETE to the backend
8. Implement backend data loading on app start with `GET /api/todos`
9. Add unit tests for frontend components and backend API routes
10. Add end-to-end tests for the full todo workflow
11. Add optional client-side UI caching for faster refresh
12. Style the app for mobile and desktop readability

## Testing
### Unit tests
- Frontend: test todo creation, rendering, completion toggle, delete behavior, and API integration logic
- Backend: test API routing, request validation, persistence behavior, and error handling
- Use a framework such as Jest for JavaScript unit tests
- Keep tests fast, deterministic, and isolated

### End-to-end tests
- Validate the complete user flow in a browser-like environment
- Cover: open app, load todos, add todo, mark complete, delete todo, and persistence across reloads
- Use a tool such as Playwright or Cypress
- Run E2E tests against a local development server with a clean backend state

## Acceptance Criteria
- AC1: The app loads directly to the todo list screen
- AC2: Users can add a todo in one interaction
- AC3: Users can toggle completion and see status update immediately
- AC4: Users can delete a todo and see it removed instantly
- AC5: Todos persist after page reload
- AC6: Each todo displays description, completion state, and creation time

## Optional Enhancements
- Show counts for active and completed todos
- Add filter buttons: All / Active / Completed
- Add a clear completed button
- Add a lightweight animation for item add/delete transitions

## Testing Considerations
- Use mocking for backend API unit tests and explicit integration tests for full route behavior
- Prefer tests that validate intended user behavior rather than implementation details
- Ensure the app can run in a test mode with a fresh backend dataset for E2E validation
- Keep E2E tests focused on core MVP flows to avoid maintenance overhead

## Notes
- Keep the MVP intentionally minimal
- Do not introduce onboarding or setup screens
- Focus on speed, clarity, and immediate usability
