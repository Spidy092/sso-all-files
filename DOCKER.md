# SSO Stack - Docker Deployment Guide

> 📖 **First-time setup?** See the complete [Getting Started Guide](./GETTING_STARTED.md) for detailed instructions, Keycloak configuration, and troubleshooting.

---

## Quick Start

```bash
# 1. Copy environment template
cp .env.example .env

# 2. Generate required secrets (run each and paste into .env)
openssl rand -base64 24  # For KC_DB_PASSWORD
openssl rand -base64 24  # For AUTH_DB_PASSWORD
openssl rand -base64 32  # For SESSION_SECRET

# 3. Build and start (Keycloak data auto-imports on first run!)
docker compose build
docker compose up -d

# 4. Verify (wait 2-3 minutes for healthy state)
docker compose ps
```

> **✨ New:** Keycloak realm and clients are automatically imported from `keycloak-setup/init-sql/01-keycloak-data.sql` on first startup.

## Services & URLs (via Gateway)

| Service           | Internal Port | Gateway URL                |
| ----------------- | ------------- | -------------------------- |
| Nginx Gateway     | 80, 443       | https://localhost          |
| Auth UI           | 80            | https://localhost/admin/   |
| Centralized Login | 80            | https://localhost/account/ |
| Keycloak          | 8080          | https://localhost/kc/      |
| Auth Service API  | 4000          | https://localhost/api/     |

## Architecture

```
                        ┌─────────────────────────────────┐
                        │      NGINX Gateway (SSL)        │
                        │    https://localhost:443        │
                        └───────────────┬─────────────────┘
                                        │
        ┌───────────────┬───────────────┼───────────────┬───────────────┐
        ▼               ▼               ▼               ▼               ▼
  ┌──────────┐   ┌───────────┐   ┌───────────┐   ┌───────────┐   ┌──────────┐
  │ /admin/  │   │ /account/ │   │   /api/   │   │   /kc/    │   │ /realms/ │
  │  Auth UI │   │Centralized│   │   Auth    │   │ Keycloak  │   │   OIDC   │
  └──────────┘   │   Login   │   │  Service  │   │   Admin   │   │Endpoints │
                 └───────────┘   └─────┬─────┘   └─────┬─────┘   └────┬─────┘
                                       │               │              │
                                       ▼               └──────┬───────┘
                              ┌───────────────┐        ┌──────▼──────┐
                              │ postgres-auth │        │  postgres-  │
                              │ (auth-service)│        │  keycloak   │
                              └───────────────┘        └─────────────┘
```

## Commands

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f auth-service

# Stop all services
docker compose down

# Stop and remove volumes (DELETES DATA)
docker compose down -v

# Rebuild specific service
docker compose build auth-service
docker compose up -d auth-service

# Check health
docker compose ps
```

## Keycloak Database Initialization

### Auto-Import (Default)

On first startup (empty postgres-keycloak volume), the SQL file at `keycloak-setup/init-sql/01-keycloak-data.sql` is automatically imported.

**What gets imported:**
- `my-projects` realm with full configuration
- `account-ui` and `admin-ui` clients
- All roles, scopes, and identity provider settings

### Re-Import Keycloak Data

To reset Keycloak and re-import:

```bash
# Stop services
docker compose down

# Delete Keycloak volume
docker volume rm sso-postgres-keycloak-data

# Restart (auto-imports on fresh volume)
docker compose up -d
```

### Manual SQL Import

If you need to import manually:

```bash
# Copy SQL file to container
docker cp keycloak-setup/init-sql/01-keycloak-data.sql sso-postgres-keycloak:/tmp/restore.sql

# Import (stop Keycloak first if it's running with active connections)
docker exec sso-postgres-keycloak psql -U keycloak -d keycloak -f /tmp/restore.sql
```

## Production Checklist

- [ ] Set strong passwords for `KC_DB_PASSWORD`, `AUTH_DB_PASSWORD`, `KC_ADMIN_PASSWORD`
- [ ] Generate secure `SESSION_SECRET` and `FP_SALT`
- [ ] Configure SMTP for email notifications
- [ ] Set `SESSION_COOKIE_SECURE=true` and `REFRESH_COOKIE_SECURE=true`
- [ ] Configure proper `KC_HOSTNAME` and `FRONTEND_URL`
- [ ] Set up TLS certificates for HTTPS
- [ ] Configure backup strategy for database volumes
- [ ] Review and restrict `CORS_FALLBACK_ORIGINS`

## Troubleshooting

### Service won't start
```bash
docker compose logs <service-name>
```

### Database connection issues
```bash
# Check if database is healthy
docker compose exec postgres-auth pg_isready

# Connect to database
docker compose exec postgres-auth psql -U postgres -d authzotion_db
```

### Keycloak Issues

#### "Liquibase checksum validation failed"
The SQL dump was from a different Keycloak version. Fix by clearing checksums:
```bash
docker exec sso-postgres-keycloak psql -U keycloak -d keycloak -c "UPDATE databasechangelog SET md5sum = NULL;"
docker restart sso-keycloak
```

#### "realm 'my-projects' not found"
Keycloak database wasn't initialized. Delete volume and restart:
```bash
docker compose down
docker volume rm sso-postgres-keycloak-data
docker compose up -d
```

#### Keycloak redirect timeout
Check if Keycloak is healthy:
```bash
docker compose logs sso-keycloak | tail -50
```

### Auth Service Issues

#### "Client account-ui not found"
Auth-service database wasn't seeded. Run seeder manually:
```bash
docker exec sso-auth-service npx sequelize-cli db:seed --seed 00000000000001-initial-setup.js
```

#### Browser redirects to internal hostname (keycloak:8080)
The `KEYCLOAK_EXTERNAL_URL` environment variable is not set. Check `docker-compose.yml` has:
```yaml
KEYCLOAK_EXTERNAL_URL: ${GATEWAY_URL:-https://localhost}/kc
```

### Reset everything
```bash
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

