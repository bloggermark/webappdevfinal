# Backend: webappdevfinal

This folder contains the Express backend for the `webappdevfinal` project. It provides server-rendered pages (Handlebars), a small JSON-backed database, file upload handling, and a few API routes used by the front-end app.

This README explains how to set up, run, and understand the backend portion of the project.

## Features
- Express server with `express-handlebars` view templates
- Small JSON-based data store (LowDB) and an in-memory alternative for tests/dev
- File uploads (using `multer`) saved to `uploads/`
- Simple route handlers located in `lib/route-handlers.js`
- **User Authentication System** with admin/owner role support
- **Password Reset Feature** with email notifications (SendGrid integration)
- **CSRF Protection** on all forms
- **Session-Based Authentication** with secure cookies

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
- For password reset emails to work, you need to set up SendGrid API key:
  - `SENDGRID_API_KEY` — Your SendGrid API key
  - `SENDGRID_FROM_EMAIL` — Email address to send from (must be verified in SendGrid)
  - `APP_URL` — Base URL for password reset links (default: http://localhost:3000)
- Copy `.env.example` to `.env` and fill in your credentials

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
- `GET /login` and `POST /login` — admin login page + form handler
- `GET /forgot-password` and `POST /forgot-password` — password reset request page
- `GET /reset-password` and `POST /reset-password` — password reset confirmation page
- `GET /users` — admin panel to manage users (authenticated admins only)
- `POST /users/:id/admin` — toggle user admin status (admin only)
- `GET /api/current-user` — get current session user (API)
- `POST /api/login` — API login endpoint (used by frontend)
- `POST /api/signup` — API signup endpoint (used by frontend)
- `POST /api/forgot-password` — API password reset request
- `POST /api/reset-password` — API password reset confirmation
- `GET /api/reset-password/:token` — validate reset token
- Static files are served from `/public` (configured in `server.js`)

Check `lib/route-handlers.js` for the current route list and request behavior.

## Password Reset Feature

The application includes a complete password reset system that works for all users (including admins and owners).

### How it works:
1. User clicks "Forgot your password?" on login page
2. User enters their email address
3. A password reset link with a unique token is emailed to them (or logged to console in development)
4. User clicks the link and is taken to reset password page
5. User enters a new password and confirms it
6. Password is updated and user can log in with new credentials

### Backend Implementation:
- **Token Storage**: Reset tokens are stored in `db.json` with 1-hour expiration
- **Email Delivery**: Uses SendGrid (optional - logs to console if not configured)
- **Security**: 
  - Tokens are single-use and expire after 1 hour
  - Works for all users (admin/owner/user)
  - Frontend and backend both support password reset

### Database Functions (in `persistent-database.js`):
- `createPasswordResetToken(email)` — generates a reset token
- `validatePasswordResetToken(token)` — validates token and checks expiration
- `resetUserPassword(token, newPassword)` — updates password with token

### Testing Password Reset (Development):
If SendGrid is not configured, the reset link will be logged to the console:
```
Reset Link (development mode): http://localhost:3000/reset-password?token=abc123...
```

Copy this link to your browser to test the reset flow.

## Development tips
- Run the frontend dev server from `../frontend` with `npm run dev` to use Vite's fast reload.
- When editing views in `views/` you may need to restart the backend server depending on your setup; `npm run dev` with `node --watch` will help.
- If you need a clean DB for testing, delete or move `db.json` and the server will recreate it (see the DB implementation files).

## Contributing / Notes
- Keep server-side templates focused and move interactive UI into the React frontend when possible.
- For larger apps, consider replacing LowDB with a proper DB (SQLite/Postgres) and add proper validation and authentication.

