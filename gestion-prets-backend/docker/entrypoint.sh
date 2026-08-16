#!/bin/sh
set -e

echo "🚀 Démarrage de l'application Laravel..."

echo "⏳ Attente de MySQL..."
until php -r "new PDO('mysql:host='.getenv('DB_HOST').';port='.getenv('DB_PORT'), getenv('DB_USERNAME'), getenv('DB_PASSWORD'));" 2>/dev/null; do
    echo "MySQL non disponible, nouvelle tentative dans 3 secondes..."
    sleep 3
done
echo "✅ MySQL est prêt !"

if [ -z "$APP_KEY" ] || [ "$APP_KEY" = "base64:" ]; then
    echo "🔑 Génération de la clé d'application..."
    php artisan key:generate --force
fi

echo "⚡ Optimisation Laravel..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "📦 Exécution des migrations..."
php artisan migrate --force

echo "🌱 Initialisation des données..."
php artisan db:seed --force

echo "✅ Application prête !"

exec /usr/bin/supervisord -c /etc/supervisord.conf