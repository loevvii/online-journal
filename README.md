# day2day

A responsive personal journaling and productivity app built with Laravel, React, TypeScript, Inertia.js, Tailwind CSS, and PostgreSQL.

## Features

- **Authentication** — registration, login, logout, session-based authentication, protected routes.
- **Notes** — create, edit, delete, pin, search, filter by category, sort, rich-text editing, and autosave.
- **To-do Lists** — lists and tasks with priorities, due dates, completion states, filters, and sorting.
- **Habits** — habit CRUD with schedules, daily completions, streaks, and a yearly GitHub-style contribution heatmap.
- **Sketchbook** — HTML canvas drawing with pen, eraser, brush size, palette/custom colors, undo/redo, clear, PNG export, and drawings persisted as structured JSON strokes in PostgreSQL.
- **Calendar** — real notes, due tasks, and habit activity with month navigation and selected-date agenda.
- **Dashboard** — quick note, quick task, most recently created note, to-do statistics, habit heatmap/statistics, and calendar.
- **Responsive UI** — mobile bottom navigation, desktop sidebar, light/dark theme.

All user content is stored in PostgreSQL. No user content relies on the local filesystem or browser local storage.

## Software and Versions

Observed in the development environment and configuration:

- PHP **8.5** (`composer.json` requires PHP `^8.3`; local runtime 8.5.12)
- Composer **2.x** (local 2.11.2)
- Laravel **13.x**
- Node.js **22+** (CI uses 22; local development used 26)
- npm **10+** (local 11.20.0)
- PostgreSQL **18** (local 18.7; Render managed PostgreSQL works)
- Docker (for container builds)

PHP extensions used by the application: `pdo_pgsql`, `pgsql`, `bcmath` (installed in the Docker image), plus `mbstring` and `opcache` (built into the official PHP 8.5 image), and Laravel's standard built-in extensions.

## Local Development Setup

1. Install PHP 8.3+, Composer, Node.js, npm, and PostgreSQL.
2. Create a PostgreSQL database (for example `virtual_journal`).
3. Copy the environment file and configure database credentials:

    ```bash
    cp .env.example .env
    php artisan key:generate
    ```

4. Install dependencies, run migrations, and build assets:

    ```bash
    composer install
    npm install
    php artisan migrate
    npm run build
    ```

5. Start the application:

    ```bash
    php artisan serve --host=127.0.0.1 --port=8000
    ```

    Or run the combined development command:

    ```bash
    composer run dev
    ```

Useful checks:

```bash
php artisan test --compact
composer types:check
vendor/bin/pint --dirty --format agent
npm run check
npm run types:check
npm run build
```

## Environment Variables

Local development defaults are documented in `.env.example`. For production/Render:

| Variable                                                          | Required | Value / Notes                                                                                                                                      |
| ----------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `APP_NAME`                                                        | Yes      | `day2day`                                                                                                                                          |
| `APP_ENV`                                                         | Yes      | `production`                                                                                                                                       |
| `APP_DEBUG`                                                       | Yes      | `false`                                                                                                                                            |
| `APP_KEY`                                                         | Yes      | Generate once locally with `php artisan key:generate --show`; paste the full `base64:...` value into Render. Do **not** regenerate per deployment. |
| `APP_URL`                                                         | Yes      | `https://<your-service>.onrender.com`                                                                                                              |
| `APP_LOCALE`                                                      | No       | `en`                                                                                                                                               |
| `DB_CONNECTION`                                                   | Yes      | `pgsql`                                                                                                                                            |
| `DB_URL` or `DATABASE_URL`                                        | Yes*     | Render PostgreSQL connection string. Laravel reads `DB_URL` and falls back to `DATABASE_URL`.                                                      |
| `DB_SSLMODE`                                                      | No       | `prefer` (use `require` for external Render connections if needed)                                                                                 |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Yes*     | Alternative individual DB variables if not using a URL.                                                                                            |
| `SESSION_DRIVER`                                                  | Yes      | `database`                                                                                                                                         |
| `SESSION_SECURE_COOKIE`                                           | Yes      | `true` over HTTPS                                                                                                                                  |
| `SESSION_HTTP_ONLY`                                               | No       | `true`                                                                                                                                             |
| `SESSION_SAME_SITE`                                               | No       | `lax`                                                                                                                                              |
| `CACHE_STORE`                                                     | Yes      | `database`                                                                                                                                         |
| `QUEUE_CONNECTION`                                                | No       | `database`                                                                                                                                         |
| `LOG_CHANNEL`                                                     | Yes      | `stderr`                                                                                                                                           |
| `LOG_LEVEL`                                                       | No       | `info`                                                                                                                                             |
| `BCRYPT_ROUNDS`                                                   | No       | `12`                                                                                                                                               |

\* Provide either `DB_URL`/`DATABASE_URL` or the individual `DB_*` variables.

Generate a production application key once locally:

```bash
php artisan key:generate --show
```

Copy the printed value into Render's `APP_KEY` environment variable. Never commit `.env`, `.env.production`, or keys to git. Keep the same key across deployments; changing it invalidates encrypted sessions and data encrypted with the old key.

## Docker

The project includes:

- `Dockerfile` — multi-stage build: Node/Vite asset build + Composer production install + PHP-FPM/Nginx runtime.
- `.dockerignore` — keeps secrets, local vendor/node_modules, build outputs, logs, and git history out of the build context.
- `docker/entrypoint.sh` — validates environment, prepares writable Laravel directories, renders Nginx port config, runs `php artisan migrate --force` with retries, caches config/views, starts PHP-FPM and Nginx.
- `docker/nginx.conf.template` — Nginx site config serving `public/` and forwarding PHP to PHP-FPM.
- `docker/php-fpm.conf` — PHP-FPM pool with `clear_env = no` so Render environment variables reach Laravel.
- `docker/production.ini` — production PHP settings.
- `render.yaml` — Render Blueprint with a Docker web service and managed PostgreSQL database.

### Build and test the image locally

```bash
docker build -t day2day .
```

Run the container against a PostgreSQL instance (example using `host.docker.internal` on macOS/Windows; on Linux add `--add-host=host.docker.internal:host-gateway`):

```bash
docker run --rm -p 8080:8080 \
  -e APP_KEY="base64:REPLACE_WITH_YOUR_KEY" \
  -e APP_URL="http://localhost:8080" \
  -e DB_CONNECTION=pgsql \
  -e DB_HOST=host.docker.internal \
  -e DB_PORT=5432 \
  -e DB_DATABASE=virtual_journal \
  -e DB_USERNAME=postgres \
  -e DB_PASSWORD="" \
  -e SESSION_SECURE_COOKIE=false \
  day2day
```

Then verify:

```bash
curl http://localhost:8080/health
```

Expected response: `{"status":"ok"}`. The container runs `php artisan migrate --force` automatically before starting Nginx/PHP-FPM and exits if migrations fail.

## Deploying to Render

### 1. Create the PostgreSQL database

**Option A — Blueprint (recommended):** `render.yaml` defines both the web service and a free PostgreSQL database.

**Option B — Manual dashboard:**

1. In Render, choose **New → PostgreSQL**.
2. Choose a name (for example `day2day-db`), database name `day2day`, user `day2day`, and the free plan.
3. After creation, copy the **Internal Database URL** (for services in the same Render region) or the **External Database URL** for tools running outside Render.

### 2. Create the web service

**With Blueprint:**

1. Push this repository to GitHub.
2. In Render choose **New → Blueprint** and select the repository.
3. Render reads `render.yaml` and asks for the `sync: false` values:
    - `APP_KEY`: output of `php artisan key:generate --show`
    - `APP_URL`: your service URL, typically `https://<service-name>.onrender.com`
4. Apply the Blueprint.

**Manually:**

1. Choose **New → Web Service**, connect the GitHub repository, and choose **Docker** as the environment.
2. Dockerfile path: `./Dockerfile`; Docker context: `.`.
3. Health check path: `/health`.
4. Add the environment variables from the table above. Set `DB_URL` to the Render PostgreSQL **Internal Database URL**.
5. Deploy.

### 3. Deploy

Render builds the Docker image from `Dockerfile` and starts the container. On startup the entrypoint:

1. Validates required environment variables.
2. Ensures `storage/` and `bootstrap/cache/` are writable.
3. Runs `php artisan migrate --force` (with retries).
4. Caches configuration and compiled views.
5. Starts PHP-FPM and Nginx on Render's `PORT`.

Migrations are additive and safe to run repeatedly. The entrypoint never runs `migrate:fresh`, never drops tables, and never runs seeders. Existing user data is preserved.

## Health Check

- `/health` — returns `200 {"status":"ok"}` when the app can reach PostgreSQL; returns `503 {"status":"unhealthy"}` without exposing error details if the database is unavailable.
- `/up` — Laravel's built-in application health route.

Render is configured to use `/health` via `render.yaml`.

## PostgreSQL: Back up and Restore

Use Render's **External Database URL** from the PostgreSQL dashboard for backup tools running locally. `pg_dump` and `psql` must be installed locally.

### Backup (custom format)

```bash
pg_dump "$RENDER_EXTERNAL_DATABASE_URL" --no-owner --no-acl -Fc -f day2day-backup.dump
```

Plain SQL backup:

```bash
pg_dump "$RENDER_EXTERNAL_DATABASE_URL" --no-owner --no-acl -f day2day-backup.sql
```

### Restore

For a plain SQL backup, restore into the target database (Render PostgreSQL external URL):

```bash
psql "$RENDER_EXTERNAL_DATABASE_URL" -v ON_ERROR_STOP=1 -f day2day-backup.sql
```

For a custom-format backup:

```bash
pg_restore --no-owner --no-acl --clean --if-exists \
  -d "$RENDER_EXTERNAL_DATABASE_URL" day2day-backup.dump
```

Notes:

- Back up before schema changes or when upgrading/deleting a Render database.
- Restoring with `--clean` drops/recreates objects in the target database; prefer restoring into a new database first if you need to preserve the current one.
- Do not use `php artisan migrate:fresh` or `db:wipe` in production.

## Production Security and Storage Notes

- `APP_DEBUG=false` hides stack traces from visitors; errors go to stderr (`LOG_CHANNEL=stderr`) and appear in Render logs.
- Sessions are stored in PostgreSQL and cookies are HTTP-only, `SameSite=lax`, and secure over HTTPS (`SESSION_SECURE_COOKIE=true`).
- Trusted proxies are enabled in `bootstrap/app.php` so HTTPS and forwarded headers work behind Render's proxy.
- Nginx sets basic security headers and denies dotfile access.
- Dependencies are installed with `composer install --no-dev`; Composer and Node/npm are not included in the final runtime image.
- No secrets or `.env` files are copied into the Docker image (`.dockerignore` excludes them).
- User data persists in PostgreSQL. The container filesystem only holds ephemeral Laravel caches, compiled views, and temporary runtime files.

## Known Render Free-Tier Limitations

- Free web services spin down after inactivity and cold-start on the next request; the first request may be slow.
- Free PostgreSQL instances are time-limited (Render's free database plans historically expire after about 30 days). Back up data regularly and check current Render limits; upgrade the database plan if you need long-term persistence.
- Free instances have limited CPU/RAM (about 512 MB RAM) and build minutes; PHP-FPM is configured conservatively (`pm.max_children = 8`).
- No persistent disk on free web services; this app does not need one because all user content is in PostgreSQL.
- The service URL is `https://<name>.onrender.com` unless a custom domain is configured.

## Troubleshooting

- **App exits on startup with an environment error** — check Render logs for missing `APP_KEY` or database variables.
- **502/503 from Render** — confirm `/health` works and the latest deploy logs show migrations and PHP-FPM/Nginx started.
- **Login redirects or session loop over HTTPS** — ensure `APP_URL` is `https://...`, `SESSION_SECURE_COOKIE=true`, and `TRUSTED` proxy handling is intact (`bootstrap/app.php` trusts Render's proxy headers).
- **Database connection failures** — verify `DB_URL` uses the Internal Database URL for a Render web service in the same region, or configure the individual `DB_*` variables.
- **Mixed content** — build assets with `npm run build` (done during Docker build) and ensure `APP_URL` is HTTPS.
