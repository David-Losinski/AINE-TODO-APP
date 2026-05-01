# Todo List App - Test Plan

## Purpose
This test plan defines the unit and end-to-end test strategy for the Todo List App MVP. It ensures the frontend, backend, and full user flows are covered for the core features.

## Test Approach
- Unit tests validate individual modules and functions in isolation.
- API tests validate backend endpoints and data persistence logic.
- End-to-end (E2E) tests validate the complete user experience in a browser-like environment.

## Testing Tools
- Unit tests: Jest
- API tests: Jest + Supertest
- E2E tests: Playwright or Cypress

## Unit Test Scope
### Frontend
- task list rendering from API data
- new todo input behavior
- todo creation request preparation
- completion toggle logic
- delete action logic
- UI state updates after successful operations
- error handling when API requests fail

### Backend
- `GET /api/todos` returns the current todo list
- `POST /api/todos` creates a todo and returns the created item
- `PATCH /api/todos/:id` updates completion status and other editable fields
- `DELETE /api/todos/:id` deletes the todo
- persistence layer saves and loads todos correctly
- invalid request bodies return proper errors

## E2E Test Scope
### Core flows
- Load the app and show an empty list or existing todos
- Add a new todo and verify it appears in the list
- Toggle a todo to complete and verify visual state
- Delete a todo and verify it disappears
- Reload the page and verify todos persist

### Additional scenarios
- Create multiple todos and verify ordering
- Verify completed todos remain completed after reload
- Verify delete action removes the correct todo

## Environment Setup
### Local development test mode
- Start backend server on a predictable port (e.g. `http://localhost:3000`)
- Start frontend app configured to call the local API
- Use a clean backend data store for each E2E run
- Optionally provide a test script to reset backend state before tests

## Test Data
### Example todos
- Active todo: `Buy groceries` with `completed: false`
- Completed todo: `Read a book` with `completed: true`

## Test Commands
- `npm test` — run unit tests
- `npm run test:api` — run backend API tests
- `npm run test:e2e` — run end-to-end tests

## Acceptance Criteria for Tests
- All unit tests pass successfully
- API tests validate the full CRUD contract
- E2E tests run cleanly against a fresh backend instance
- Tests cover the main user flows and guard core behaviors

## Maintenance Notes
- Keep E2E coverage focused on MVP scenarios to limit flakiness
- Add new validation tests only when features are stabilized
- Use seeded test data for repeatable E2E results
- Keep unit tests small and fast for developer feedback
