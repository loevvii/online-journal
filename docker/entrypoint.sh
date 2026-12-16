#!/bin/sh
set -eu

cd /var/www/html

APP_ENV="${APP_ENV:-production}"
APP_DEBUG="${APP_DEBUG:-false}"
PORT="${PORT:-8080}"
LOG_CHANNEL="${LOG_CHANNEL:-stderr}"
export APP_ENV APP_DEBUG PORT LOG_CHANNEL

# Render exposes the external service URL automatically. Prefer APP_URL when set.
if [ -z "${APP_URL:-}" ] && [ -n "${RENDER_EXTERNAL_URL:-}" ]; then
    export APP_URL="${RENDER_EXTERNAL_URL}"
fi

if [ -z "${APP_KEY:-}" ]; then
    echo "ERROR: APP_KEY is not set. Generate one locally with 'php artisan key:generate --show' and add it to the Render environment." >&2
    exit 1
fi

if [ -z "${DB_URL:-}" ] && [ -z "${DATABASE_URL:-}" ] \
    && { [ -z "${DB_HOST:-}" ] || [ -z "${DB_DATABASE:-}" ] || [ -z "${DB_USERNAME:-}" ]; }; then
    echo "ERROR: Database configuration is missing. Set DB_URL/DATABASE_URL or DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME and DB_PASSWORD." >&2
    exit 1
fi

# Secure session cookie by default for HTTPS deployments; allow plain HTTP for local container tests.
if [ -z "${SESSION_SECURE_COOKIE:-}" ]; then
    case "${APP_URL:-}" in
        https://*) export SESSION_SECURE_COOKIE=true ;;
        *) export SESSION_SECURE_COOKIE=false ;;
    esac
fi

run_as_www() {
    if [ "$(id -u)" = "0" ]; then
        runuser -u www-data -- "$@"
    else
        "$@"
    fi
}

# Writable paths required by Laravel (temporary runtime storage only; user content lives in PostgreSQL).
mkdir -p \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

if [ "$(id -u)" = "0" ]; then
    chown -R www-data:www-data storage bootstrap/cache
fi

# Render the Nginx config with the port assigned by Render.
sed "s/__PORT__/${PORT}/g" /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf

# Run additive migrations safely (never migrate:fresh and never seed production data).
attempt=1
max_attempts="${MIGRATION_MAX_ATTEMPTS:-15}"

while ! run_as_www php artisan migrate --force --no-interaction; do
    if [ "$attempt" -ge "$max_attempts" ]; then
        echo "ERROR: Database migration failed after ${attempt} attempts. Aborting startup." >&2
        exit 1
    fi

    echo "Migration attempt ${attempt} failed; retrying in 3 seconds..." >&2
    attempt=$((attempt + 1))
    sleep 3
done

# Cache production configuration/views using the runtime environment.
run_as_www php artisan config:cache
run_as_www php artisan view:cache

# Start PHP-FPM in the background and keep Nginx in the foreground.
php-fpm -D
exec nginx -g 'daemon off;'
