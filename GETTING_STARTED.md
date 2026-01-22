# 🚀 SSO Platform - Complete Setup Guide

> **Target Audience:** Developers setting up the SSO platform for the first time  
> **Estimated Time:** 30-45 minutes

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start (TL;DR)](#quick-start-tldr)
3. [Detailed Setup Steps](#detailed-setup-steps)
4. [First Login & Configuration](#first-login--configuration)
5. [Verifying the Installation](#verifying-the-installation)
6. [Architecture Overview](#architecture-overview)
7. [Common Issues & Troubleshooting](#common-issues--troubleshooting)
8. [Next Steps](#next-steps)

---

## Prerequisites

### Required Software

| Software       | Minimum Version | Check Command            | Install Guide                                          |
| -------------- | --------------- | ------------------------ | ------------------------------------------------------ |
| Docker         | 24.0+           | `docker --version`       | [docs.docker.com](https://docs.docker.com/get-docker/) |
| Docker Compose | 2.20+           | `docker compose version` | Included with Docker Desktop                           |
| Git            | 2.30+           | `git --version`          | [git-scm.com](https://git-scm.com/)                    |
| OpenSSL        | 1.1+            | `openssl version`        | Usually pre-installed                                  |

### System Requirements

- **RAM:** Minimum 8GB (16GB recommended)
- **Disk:** 10GB free space
- **Ports:** 80, 443 must be available

### Verify Prerequisites

Run this command to check all prerequisites:

```bash
echo "Checking prerequisites..."
echo "Docker: $(docker --version 2>/dev/null || echo 'NOT INSTALLED')"
echo "Docker Compose: $(docker compose version 2>/dev/null || echo 'NOT INSTALLED')"
echo "Git: $(git --version 2>/dev/null || echo 'NOT INSTALLED')"
echo "OpenSSL: $(openssl version 2>/dev/null || echo 'NOT INSTALLED')"
```

---

## Quick Start (TL;DR)

For experienced developers who want to get running fast:

```bash
# 1. Clone and enter directory
cd /path/to/SSO

# 2. Create environment file
cp .env.example .env

# 3. Generate secrets (copy each output to .env)
echo "KC_DB_PASSWORD=$(openssl rand -base64 24)"
echo "AUTH_DB_PASSWORD=$(openssl rand -base64 24)"
echo "SESSION_SECRET=$(openssl rand -base64 32)"
echo "KC_ADMIN_PASSWORD=$(openssl rand -base64 16)"
echo "FP_SALT=$(openssl rand -base64 16)"

# 4. Edit .env and paste the generated secrets

# 5. Build and start
docker compose build
docker compose up -d

# 6. Wait for services to be healthy (2-3 minutes)
docker compose ps

# 7. Access the application
# Admin UI: https://localhost/admin/
# Login Portal: https://localhost/account/
# Keycloak Admin: https://localhost/kc/
```

---

## Detailed Setup Steps

### Step 1: Clone the Repository

```bash
git clone <repository-url> SSO
cd SSO
```

### Step 2: Create Environment Configuration

```bash
# Copy the template
cp .env.example .env
```

### Step 3: Generate Secure Secrets

> ⚠️ **IMPORTANT:** Never use default or weak passwords in production!

Run each command and copy the output into your `.env` file:

```bash
# Database password for Keycloak
echo "KC_DB_PASSWORD: $(openssl rand -base64 24)"

# Database password for Auth Service  
echo "AUTH_DB_PASSWORD: $(openssl rand -base64 24)"

# Session encryption key
echo "SESSION_SECRET: $(openssl rand -base64 32)"

# Keycloak admin password
echo "KC_ADMIN_PASSWORD: $(openssl rand -base64 16)"

# Fingerprint salt for device trust
echo "FP_SALT: $(openssl rand -base64 16)"
```

### Step 4: Configure Environment Variables

Open `.env` in your editor and update these **required** values:

```bash
# Required - paste your generated secrets
KC_DB_PASSWORD=<paste-generated-value>
AUTH_DB_PASSWORD=<paste-generated-value>
SESSION_SECRET=<paste-generated-value>
KC_ADMIN_PASSWORD=<paste-generated-value>
FP_SALT=<paste-generated-value>

# Required - Keycloak admin username
KC_ADMIN_USER=admin
```

**Optional configuration for production:**

```bash
# Change these for production deployments
GATEWAY_URL=https://your-domain.com
KC_HOSTNAME=your-domain.com
SESSION_COOKIE_DOMAIN=.your-domain.com
REFRESH_COOKIE_DOMAIN=.your-domain.com
```

### Step 5: Keycloak Database (Auto-Initialized)

> **ℹ️ New in this version:** Keycloak realm and client configurations are automatically imported from `keycloak-setup/init-sql/01-keycloak-data.sql` on first startup.

**What gets auto-created:**
- `my-projects` realm with full configuration
- `account-ui` and `admin-ui` clients
- All roles, scopes, and identity provider settings

**No manual setup required!** Simply run `docker compose up -d` and the database will be initialized automatically.

> **Note:** Auto-import only runs on first startup (when the postgres-keycloak volume is empty). To re-import, delete the volume first: `docker volume rm sso-postgres-keycloak-data`

### Step 6: Build Docker Images

```bash
docker compose build
```

This will take 5-10 minutes on first run. Expected output:

```
✔ auth-service Built
✔ auth-ui Built  
✔ centralized-login Built
✔ nginx-gateway Built
```

### Step 7: Start the Stack

```bash
docker compose up -d
```

### Step 8: Monitor Startup

Watch the services come up:

```bash
# Watch all logs
docker compose logs -f

# Or check status
docker compose ps
```

**Expected healthy state (after 2-3 minutes):**

```
NAME                    STATUS              PORTS
sso-nginx-gateway       Up (healthy)        0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp
sso-keycloak           Up (healthy)        8080/tcp
sso-auth-service       Up (healthy)        4000/tcp
sso-auth-ui            Up (healthy)        80/tcp
sso-centralized-login  Up (healthy)        80/tcp
sso-postgres-keycloak  Up (healthy)        5432/tcp
sso-postgres-auth      Up (healthy)        5432/tcp
```

---

## First Login & Configuration

### 1. Accept Self-Signed Certificate

Since we're using self-signed SSL certificates for development:

1. Open https://localhost in your browser
2. You'll see a security warning - click "Advanced"
3. Click "Proceed to localhost (unsafe)"

### 2. Access Keycloak Admin Console

1. Navigate to: **https://localhost/kc/**
2. Click "Administration Console"
3. Login with:
   - Username: `admin` (or your `KC_ADMIN_USER`)
   - Password: (your `KC_ADMIN_PASSWORD`)

### 3. Verify Realm Import

After login, verify the `my-projects` realm exists:

1. Click the realm dropdown (top-left, shows "master")
2. You should see `my-projects` realm in the list
3. Select it to view the imported configuration

### 4. Get Client Secrets

For the auth-service to communicate with Keycloak, you need the client secrets:

1. Go to **Clients → account-ui → Credentials**
2. Copy the Client Secret
3. Add to `.env`: `KEYCLOAK_ACCOUNT_UI_CLIENT_SECRET=<secret>`

Repeat for `admin-ui` client.

### 5. Update Redirect URIs (If Needed)

The SQL import includes default redirect URIs. If your gateway URL is different from `https://localhost`, update them:

1. Go to **Clients → account-ui → Settings**
2. Update "Valid redirect URIs" to include your domain
3. Example: `https://your-domain.com/*`

### 6. Run Initial Database Seed

The auth-service needs client data (account-ui, admin-ui) to work. You have two options:

#### Option A: Automatic Seeding (Recommended for first deployment)

1. Edit `.env` and enable seeding:
   ```bash
   SEED_ON_FIRST_RUN=true
   KEYCLOAK_ACCOUNT_UI_CLIENT_SECRET=<your-account-ui-secret>
   KEYCLOAK_ADMIN_UI_CLIENT_SECRET=<your-admin-ui-secret>
   ```

2. Restart auth-service:
   ```bash
   docker compose restart auth-service
   ```

3. Check logs for successful seeding:
   ```bash
   docker compose logs auth-service | grep -i seed
   ```

4. **Important:** Set back to `false` after first run:
   ```bash
   SEED_ON_FIRST_RUN=false
   ```

#### Option B: Manual Seeding (Quick fix)

Run the seeder directly without changing `.env`:

```bash
# Run the initial setup seeder
docker exec -it sso-auth-service npx sequelize-cli db:seed --seed 00000000000001-initial-setup.js

# Verify clients were created
docker exec -it sso-auth-service npx sequelize-cli db:seed:status
```

> **Note:** You still need to set `KEYCLOAK_ACCOUNT_UI_CLIENT_SECRET` and `KEYCLOAK_ADMIN_UI_CLIENT_SECRET` in `.env` for the secrets to match Keycloak.

### 7. Create Your First Admin User

1. In Keycloak Admin, go to **Users → Create user**
2. Fill in username, email, first/last name
3. Go to **Credentials** tab → Set password
4. Go to **Role mappings** → Assign appropriate roles

---

## Verifying the Installation

### Service Health Check

```bash
# All services should show "healthy"
docker compose ps

# Check individual service health endpoints
curl -k https://localhost/health
curl -k https://localhost/api/health
```

### Access Test

| URL                          | Expected Result        |
| ---------------------------- | ---------------------- |
| https://localhost/admin/     | Auth UI login page     |
| https://localhost/account/   | Centralized login page |
| https://localhost/kc/        | Keycloak welcome page  |
| https://localhost/api/health | `{"status":"ok"}`      |

### Database Verification

```bash
# Check auth-service database
docker compose exec postgres-auth psql -U postgres -d authzotion_db -c "\dt"

# Check Keycloak database
docker compose exec postgres-keycloak psql -U keycloak -d keycloak -c "\dt"
```

---

## Architecture Overview

```
                    ┌──────────────────────────────────────────┐
                    │            NGINX GATEWAY                  │
                    │      (SSL Termination & Routing)          │
                    │         https://localhost                 │
                    └─────────────────┬────────────────────────┘
                                      │
          ┌───────────────┬───────────┼───────────┬────────────┐
          │               │           │           │            │
          ▼               ▼           ▼           ▼            ▼
    ┌──────────┐   ┌───────────┐ ┌─────────┐ ┌─────────┐  ┌─────────┐
    │ /admin/  │   │ /account/ │ │  /api/  │ │  /kc/   │  │/realms/ │
    │ Auth UI  │   │Centralized│ │  Auth   │ │Keycloak │  │  OIDC   │
    │  React   │   │  Login    │ │ Service │ │  Admin  │  │Endpoints│
    └──────────┘   └───────────┘ └────┬────┘ └────┬────┘  └────┬────┘
                                      │           │            │
                                      │           └──────┬─────┘
                                      ▼                  ▼
                               ┌──────────────┐  ┌──────────────┐
                               │ PostgreSQL   │  │ PostgreSQL   │
                               │ (Auth Data)  │  │ (Keycloak)   │
                               └──────────────┘  └──────────────┘
```

### Service Descriptions

| Service           | Description                                                  | Internal Port |
| ----------------- | ------------------------------------------------------------ | ------------- |
| nginx-gateway     | Reverse proxy, SSL termination, routing                      | 80, 443       |
| auth-service      | Backend API - authentication, authorization, user management | 4000          |
| auth-ui           | Admin dashboard for managing realms, users, clients          | 80            |
| centralized-login | User-facing login portal                                     | 80            |
| keycloak          | Identity provider, OIDC/OAuth2 server                        | 8080          |
| postgres-auth     | Database for auth-service                                    | 5432          |
| postgres-keycloak | Database for Keycloak                                        | 5432          |

---

## Common Issues & Troubleshooting

### Container Won't Start

```bash
# Check logs for specific service
docker compose logs <service-name>

# Common causes:
# - Port already in use: lsof -i :80 -i :443
# - Missing environment variable: check .env file
# - Database not ready: wait and retry
```

### "Connection Refused" Errors

```bash
# Ensure all healthchecks pass
docker compose ps

# If a service is unhealthy, check its logs
docker compose logs keycloak
```

### Database Connection Issues

```bash
# Verify database is accepting connections
docker compose exec postgres-auth pg_isready -U postgres

# Check database exists
docker compose exec postgres-auth psql -U postgres -l
```

### Keycloak Not Ready

Keycloak takes 1-2 minutes to start. Check progress:

```bash
docker compose logs keycloak | grep -i "started"
```

### SSL Certificate Errors

For development, accept the self-signed certificate in your browser. For production, mount real certificates:

```bash
# In .env
SSL_CERT_PATH=/path/to/your/certificates
```

### Clear Everything and Start Fresh

```bash
# Stop all services and remove volumes (DELETES ALL DATA)
docker compose down -v

# Remove built images
docker compose down --rmi local

# Start fresh
docker compose build --no-cache
docker compose up -d
```

---

## Next Steps

### For Development

1. **Enable hot-reload** - Mount source code as volumes for faster development
2. **Set up IDE** - Install ESLint, Prettier for code quality
3. **Run tests** - `npm test` in each service directory

### For Production

1. **Get real SSL certificates** - Use Let's Encrypt or your CA
2. **Configure SMTP** - Enable email notifications
3. **Set up backups** - Schedule regular database backups
4. **Enable monitoring** - Add Prometheus/Grafana
5. **Review security** - See [walkthrough.md](./walkthrough.md) for security recommendations

### Useful Commands

```bash
# View all logs
docker compose logs -f

# Restart a specific service
docker compose restart auth-service

# Execute command in container
docker compose exec auth-service sh

# View resource usage
docker stats

# Update and rebuild
git pull
docker compose build
docker compose up -d
```

---

## Support

- **Issues:** Check the troubleshooting section above
- **Logs:** Always check `docker compose logs <service>` first
- **Documentation:** See individual README files in each service directory

---

*Last updated: January 2026*
