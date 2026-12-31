FROM php:8.4-apache

ENV PORT=10000

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        libjpeg62-turbo-dev \
        libpng-dev \
        libpq-dev \
        libwebp-dev \
    && docker-php-ext-configure gd --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" gd pdo_pgsql \
    && rm -rf /var/lib/apt/lists/* \
    && php -r '$gd = gd_info(); exit(extension_loaded("pdo_pgsql") && $gd["JPEG Support"] && $gd["WebP Support"] ? 0 : 1);'

RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && printf '%s\n' 'upload_max_filesize=5M' 'post_max_size=8M' > "$PHP_INI_DIR/conf.d/uploads.ini" \
    && sed -i 's/^Listen 80$/Listen ${PORT}/' /etc/apache2/ports.conf \
    && sed -i 's/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/' /etc/apache2/sites-available/000-default.conf

WORKDIR /var/www/html
COPY index.html style.css add-photo.js get-photo.js add-photo.php get-photo.php edit-photo.php hero.JPG hamburger-menu.svg ./

EXPOSE 10000
CMD ["apache2-foreground"]
