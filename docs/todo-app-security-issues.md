# Todo List App - Security Issues Report

## Summary
This document records the security issues discovered in the Todo List App MVP during a code and deployment review. The app is a simple Node.js backend serving a single-page frontend, and the most critical hardening updates have now been implemented.

The backend now uses strict CORS origin checks, HTTP security headers, request size limits, rate limiting, and tighter input validation.

## Issues identified

### 1. Open CORS policy
- The backend uses `app.use(cors())` with no origin restrictions.
- This means any external site can make requests to the API.
- Recommendation: restrict CORS to trusted frontend origins in production.

### 2. Missing HTTP security headers
- The backend does not use a header-hardening middleware such as `helmet`.
- Without security headers, the app is more vulnerable to clickjacking, MIME sniffing, and cross-site injection risks.
- Recommendation: add `helmet()` and configure it appropriately.

### 3. No request body size limits
- `bodyParser.json()` is used without a request size limit.
- Large payloads can be used to exhaust server memory or disk resources.
- Recommendation: set a limit such as `bodyParser.json({ limit: '8kb' })`.

### 4. Weak input validation
- The API only validates that `text` is a non-empty string.
- There is no maximum length, sanitization, or stricter payload validation.
- Recommendation: add maximum length checks (e.g. 256 chars), reject invalid or malicious input, and consider a validation library.

### 5. No rate limiting or abuse protection
- There are no protections against repeated API requests.
- This increases risk of brute-force or abusive traffic affecting availability.
- Recommendation: add rate limiting for API endpoints using middleware like `express-rate-limit`.

### 6. Public health endpoints
- `GET /health` and `GET /healthz` are publicly accessible.
- This is generally acceptable but can expose uptime information.
- Recommendation: consider restricting access to internal networks or protect health endpoints in production.

### 7. Environment variable injection risk
- The backend supports `DATA_FILE` via environment variable.
- If env vars are misconfigured or injected in a compromised environment, data may be redirected.
- Recommendation: in production, validate or restrict environment variable values and avoid unsafe remote injection.

### 8. Duplicate middleware registration
- `cors` and `bodyParser` are registered twice in `server.js`.
- This is not a direct security issue, but it can cause unexpected behavior.
- Recommendation: remove duplicate middleware registration to keep the codebase clean.

### 9. No authentication or authorization
- The API is open to any caller.
- This is acceptable for a local MVP but not for multi-user or production scenarios.
- Recommendation: add authentication and authorization if the app is exposed beyond a trusted environment.

### 10. Docker file and volume considerations
- Docker setup mounts host `./data` into the container.
- If the host directory is not secured, this can expose persistent data to the host environment.
- Recommendation: ensure host volume permissions are locked down, or use container-managed volumes for production.

### 11. Lighthouse audit findings
- A local Lighthouse audit identified accessibility, performance, and SEO issues.
- `color-contrast` failed, indicating frontend text and background contrast should be improved.
- `meta-description` is missing, so the page lacks a concise search result summary.
- `robots.txt` is invalid, which may prevent crawlers from respecting site indexing rules.
- `uses-text-compression` scored low, meaning text responses should be compressed in production.
- Recommendation: improve frontend contrast, add a `<meta name="description">`, provide a valid `robots.txt`, and enable compression for production responses.
- See `docs/todo-app-lighthouse-issues.md` for the full audit summary.

## Recommendations
1. Add `helmet` middleware for HTTP security headers.
2. Restrict CORS to approved origins.
3. Add request body size limits.
4. Implement stricter API input validation and maximum lengths.
5. Add API rate limiting.
6. Consider protecting public health endpoints in production.
7. Validate environment configuration values before use.
8. Clean duplicate middleware registration.
9. Add authentication/authorization before exposing the API publicly.
10. Harden Docker deployment and volume permissions.

## Production hardening checklist
- Commit `package-lock.json` to ensure consistent dependency resolution and support reproducible installs.
- Set `CORS_ALLOWED_ORIGINS` explicitly for the deployed frontend origin.
- Use environment-specific configuration and avoid exposing internal file paths via `DATA_FILE` if possible.
- Restrict or authenticate health endpoints for non-public deployments.
- Add authentication/authorization if the app is exposed beyond a trusted internal network.
- Define a Content Security Policy (CSP) when the frontend grows or loads external assets.
- Review Docker volume permissions and host path exposure in production.

## Notes
- The app is currently a good MVP for local use, but these issues should be addressed before deploying to a public or multi-user environment.
- Some recommendations depend on the intended deployment model and threat profile.
