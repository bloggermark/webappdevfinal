# Contact Forms Website

This website provides simple, SendGrid-powered contact features:

- **Newsletter Signup** – Collects first name, last name, and email to subscribe users.
- **Contact Form** – Allows visitors to send a message by providing their name, email, and message.

All submissions are processed and emailed using **SendGrid**.

## Docker & GHCR (Single Image)

- Local build and run (single container serving API and SPA):

```bash
docker build -t webappdevfinal:local .
docker run --rm -p 3000:3000 --name webapp webappdevfinal:local
```

- GitHub Actions auto-build to GHCR:
	- Push to `main`/`master` and the workflow builds/pushes:
		- `ghcr.io/<owner>/<repo>:latest`

- Run prebuilt image with Docker Compose:
	1. Copy `.env.example` to `.env` and set `IMAGE_PREFIX`:

```bash
cp .env.example .env
# edit .env to set IMAGE_PREFIX=ghcr.io/<owner>/<repo>
```

	2. Start:

```bash
docker compose pull
docker compose up -d
```

- Open:
	- App (API + SPA): http://localhost:3000

Notes:
- Frontend build is served at `/app` by the backend. Navigate to http://localhost:3000/app for the SPA.
- Password reset links use `APP_URL` (defaults to `http://localhost:3000`). Override via `.env` consumed by `docker-compose.yml`.

