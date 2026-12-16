# syntax=docker/dockerfile:1

# -----------------------------------------------------------------------------
# Node helper image (used only to provide Node/npm during the asset build).
# -----------------------------------------------------------------------------
FROM node:22-bookworm-slim AS node

# -----------------------------------------------------------------------------
# Build stage: PHP extensions, Composer production dependencies, Vite assets.
# -----------------------------------------------------------------------------
FROM php:8.5-fpm-bookworm AS builder

WORKDIR /var/www/html

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        autoconf \
        dpkg-dev \
        file \
        g++ \
        gcc \
        libc-dev \
        make \
        pkg-config \
        re2c \
        git \
        unzip \
        libpq-dev \
        libonig-dev \
    && rm -rf /var/lib/apt/lists/*

RUN docker-php-ext-install -j2 \
        pdo_pgsql \
        pgsql \
        mbstring \
        bcmath \
        opcache

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
    && node --version \
    && npm --version

COPY composer.json composer.lock package.json package-lock.json .npmrc ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts --no-autoloader \
    && npm ci

COPY . .

# The Wayfinder Vite plugin runs PHP during the asset build, so PHP/vendor are
# available in this stage. Package discovery also needs the application files.
RUN composer dump-autoload --no-dev --optimize \
    && php artisan package:discover --ansi \
    && npm run build \
    && rm -rf node_modules .npm

# -----------------------------------------------------------------------------
# Runtime stage: Nginx + PHP-FPM serving the built application.
# -----------------------------------------------------------------------------
FROM php:8.5-fpm-bookworm AS runtime

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        nginx \
        libpq5 \
        libonig5 \
        ca-certificates \
        util-linux \
    && rm -rf /var/lib/apt/lists/* \
    && rm -f /etc/nginx/sites-enabled/default

# Copy compiled PHP extensions and their ini files from the matching build stage.
COPY --from=builder /usr/local/lib/php/extensions /usr/local/lib/php/extensions
COPY --from=builder /usr/local/etc/php/conf.d /usr/local/etc/php/conf.d

WORKDIR /var/www/html

COPY --from=builder /var/www/html /var/www/html
COPY docker/production.ini /usr/local/etc/php/conf.d/zz-production.ini
COPY docker/php-fpm.conf /usr/local/etc/php-fpm.d/zz-render.conf
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh \
    && mkdir -p \
        storage/framework/cache \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache /var/lib/nginx

ENV APP_ENV=production \
    APP_DEBUG=false \
    APP_NAME=day2day \
    APP_LOCALE=en \
    DB_CONNECTION=pgsql \
    LOG_CHANNEL=stderr \
    LOG_LEVEL=info \
    SESSION_DRIVER=database \
    CACHE_STORE=database \
    QUEUE_CONNECTION=database \
    PORT=8080

EXPOSE 8080

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
