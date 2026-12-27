FROM php:8.4-apache

# Render uses port 10000 by default.
ENV PORT=10000

# Use the production PHP configuration and the port supplied by Render.
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && sed -i 's/^Listen 80$/Listen ${PORT}/' /etc/apache2/ports.conf \
    && sed -i 's/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/' /etc/apache2/sites-available/000-default.conf

WORKDIR /var/www/html
COPY . .

EXPOSE 10000
CMD ["apache2-foreground"]
