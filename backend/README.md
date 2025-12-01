# Backend: webappdevfinal

This folder contains the Express backend for the `webappdevfinal` project. It provides server-rendered pages (Handlebars), a small JSON-backed database, file upload handling, and a few API routes used by the front-end app.

This README explains how to set up, run, and understand the backend portion of the project.

## Features
- Express server with `express-handlebars` view templates
- Small JSON-based data store (LowDB) and an in-memory alternative for tests/dev
- File uploads (using `multer`) saved to `uploads/`
- Simple route handlers located in `lib/route-handlers.js`

## Requirements
- Node.js 18+ (recommended)
- npm

## Setup
From the `backend` folder run:

```powershell
npm install
```

Environment variables (optional):
- You can use a `.env` file to configure things used by `server.js` (for example a port). Check `lib/server.js` for supported env vars.

## Run
- Development (auto-restart using Node's `--watch`):

```powershell
npm run dev
```

- Production / normal run:

```powershell
npm start
```

The server will log the port it's listening on. By default the frontend is served separately (see the top-level `frontend/` folder) — open both locally when developing the full app.

## Important Files & Structure

- `lib/server.js` — application entrypoint and Express server setup.
- `lib/route-handlers.js` — main route handlers and express routes.
- `lib/in-memory-database.js` — lightweight in-memory DB for testing/dev.
- `lib/persistent-database.js` — LowDB-based JSON file DB (`db.json`) used for persistence.
- `public/` — static assets (e.g., `styles.css`).
- `views/` — Handlebars templates rendered by the server (`home.hbs`, `signup.hbs`, `users.hbs`).
- `uploads/` — directory where uploaded files are saved (ensure this is writable).
- `db.json` — JSON file used by the persistent DB (created/updated at runtime).

## Routes (examples)
The exact routes are implemented in `lib/route-handlers.js`. Typical endpoints include:
- `GET /` — home page
- `GET /users` — list users
- `GET /signup` and `POST /signup` — signup page + form handler
- Static files are served from `/public` (configured in `server.js`)

Check `lib/route-handlers.js` for the current route list and request behavior.

## Development tips
- Run the frontend dev server from `../frontend` with `npm run dev` to use Vite's fast reload.
- When editing views in `views/` you may need to restart the backend server depending on your setup; `npm run dev` with `node --watch` will help.
- If you need a clean DB for testing, delete or move `db.json` and the server will recreate it (see the DB implementation files).

## Contributing / Notes
- Keep server-side templates focused and move interactive UI into the React frontend when possible.
- For larger apps, consider replacing LowDB with a proper DB (SQLite/Postgres) and add proper validation and authentication.

