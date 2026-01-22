#!/bin/sh
set -e

echo "[Auth Service] Starting..."

# Function to check if postgres is ready using environment variables
wait_for_db() {
  echo "[Auth Service] Waiting for database..."
  local max_attempts=30
  local attempt=1
  
  # Use environment variables for database connection
  DB_HOST="${DB_HOST:-localhost}"
  DB_PORT="${DB_PORT:-5432}"
  DB_NAME="${DB_NAME:-authzotion_db}"
  DB_USER="${DB_USER:-postgres}"
  DB_PASSWORD="${DB_PASSWORD:-postgres}"
  
  echo "[Auth Service] Connecting to $DB_HOST:$DB_PORT/$DB_NAME as $DB_USER"
  
  while [ $attempt -le $max_attempts ]; do
    if node -e "
      const { Sequelize } = require('sequelize');
      const sequelize = new Sequelize(
        '$DB_NAME',
        '$DB_USER', 
        '$DB_PASSWORD',
        { host: '$DB_HOST', port: $DB_PORT, dialect: 'postgres', logging: false }
      );
      sequelize.authenticate().then(() => process.exit(0)).catch(() => process.exit(1));
    " 2>/dev/null; then
      echo "[Auth Service] Database is ready!"
      return 0
    fi
    
    echo "   Attempt $attempt/$max_attempts - Database not ready, waiting..."
    sleep 2
    attempt=$((attempt + 1))
  done
  
  echo "[Auth Service] Database connection failed after $max_attempts attempts"
  exit 1
}

# Wait for database
wait_for_db

# Run migrations
echo "[Auth Service] Running database migrations..."
npx sequelize-cli db:migrate --env ${NODE_ENV:-development}

# Seed on first run (if enabled)
SEED_MARKER="/app/logs/.seeded"
if [ "${SEED_ON_FIRST_RUN:-false}" = "true" ] && [ ! -f "$SEED_MARKER" ]; then
  echo "[Auth Service] Running initial database seed..."
  npx sequelize-cli db:seed:all --env ${NODE_ENV:-development}
  touch "$SEED_MARKER"
  echo "[Auth Service] Seeding complete!"
elif [ -f "$SEED_MARKER" ]; then
  echo "[Auth Service] Seed marker exists, skipping seed..."
else
  echo "[Auth Service] SEED_ON_FIRST_RUN not enabled, skipping seed..."
fi

echo "[Auth Service] Ready!"

# Execute the main command (npm start)
exec "$@"
