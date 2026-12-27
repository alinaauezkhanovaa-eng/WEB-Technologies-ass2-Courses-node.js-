# Assignment 2 - Courses API with Express (MVC)

- **Full name:** Auyezkhan Alina
- **Group:** SE-2535
- **Last digit of student ID:** 6
- **Variant:** 6 - Courses (`/api/courses`), filter by `level`

The Courses API from Assignment 1, rebuilt with Express 5 in an MVC structure with custom middleware. Data is stored in `data/courses.json`.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install     # installs Express 5
npm start       # node src/server.js (port 3000 or process.env.PORT)
npm run dev     # node --watch src/server.js (restarts on changes)
```

## Course fields

| Field | Required | Type / rule |
|-------|----------|-------------|
| `title` | yes | non-empty string |
| `instructor` | no | non-empty string |
| `level` | yes | `beginner`, `intermediate` or `advanced` |
| `credits` | no | integer from 1 to 10 |

Optional fields may be omitted, but if they are sent they are validated. `id`, `createdAt` and `updatedAt` are set by the server; values sent by the client are ignored.

## Endpoints

| Method | Path | Description | Success | Errors |
|--------|------|-------------|---------|--------|
| GET | `/` | API info | 200 | - |
| GET | `/api/courses` | List courses, optional `?level=` filter | 200 | - |
| GET | `/api/courses/:id` | Get one course | 200 | 404 |
| POST | `/api/courses` | Create a course | 201 + `Location` | 400 |
| PUT | `/api/courses/:id` | Replace a course (all required fields) | 200 | 400, 404 |
| PATCH | `/api/courses/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/courses/:id` | Delete a course | 204 | 404 |

An unsupported method on a known path returns 405 with an `Allow` header; an unknown path returns 404. Validation runs before the controller, so an invalid body returns 400 even when the id does not exist.

## Architecture

Every request first passes through the `requestId` middleware (sets `req.id` and the `X-Request-Id` header), the `logger` middleware (logs when the response finishes) and `express.json()` (parses the JSON body). The router mounted at `/api/courses` matches the method and path; for POST, PUT and PATCH the reusable `validateBody` middleware checks the body with the rules from the model and returns 400 with every problem found. The controller then calls the model, which reads and writes `data/courses.json` with `fs/promises`, chooses the status code and sends the JSON response. An error thrown anywhere, including async code, reaches the centralized `errorHandler`, which is registered last; paths that no route matches reach `notFound` first.

```
src/
  app.js          creates the app, registers middleware and routes, exports app
  server.js       reads PORT and starts the app
  config.js       port, data file path, student info
  routes/         method + path -> middleware + controller (no logic)
  controllers/    reads req, calls the model, sets the status, sends JSON (no fs)
  models/         data access with fs/promises and validation rules (no req/res)
  middleware/     requestId, logger, validate, methodNotAllowed, notFound, errorHandler
  errors/         HttpError (an error with a status code)
data/courses.json
postman/assignment2.postman_collection.json
```

## What Express replaced

| Written by hand in Assignment 1 | In Assignment 2 |
|---------------------------------|-----------------|
| Parsing `req.url` with `new URL` and matching method + path with a regular expression | `express.Router()`, `router.route()` and `:id` route parameters |
| Reading the body from the stream (`data`/`end` events) and `JSON.parse` | `express.json()` middleware, result in `req.body` |
| `res.writeHead(...)` + `JSON.stringify` + `res.end` in `sendJson` | `res.status(...).json(...)` and `res.set(...)` |
| Query string parsing with `url.searchParams` | `req.query` |
| One `try/catch` around the whole request and a manual 404/405 check | Error-handling middleware with four arguments; async errors reach it automatically in Express 5 |

## Postman

Import `postman/assignment2.postman_collection.json` (Collection v2.1). It has a request for every endpoint plus 5 error cases (invalid JSON, validation error, record not found, unsupported method, unknown path) with automatic status checks. Start the server, then run the requests in order: the POST request saves `courseId` for the following ones.

## AI usage statement

I used AI to help plan the project and explain Express, MVC and middleware concepts.