# Docker Setup - Keycloak

Complete Docker configuration for Keycloak identity provider.

## 🐳 Quick Start

```bash
docker-compose up -d
```

Access Keycloak at: http://localhost:8080

## 📁 Files

| File                 | Description                      |
| -------------------- | -------------------------------- |
| `docker-compose.yml` | Keycloak + PostgreSQL stack      |
| `Dockerfile`         | Custom Keycloak image (optional) |
| `setup-https.sh`     | SSL certificate generation       |
| `certs/`             | SSL certificates (gitignored)    |

## 🔧 Docker Compose Stack

```yaml
services:
  keycloak:
    image: quay.io/keycloak/keycloak:24.0
    ports:
      - "8080:8080"    # HTTP
      - "8443:8443"    # HTTPS
    depends_on:
      - postgres

  postgres:
    image: postgres:15-alpine
    ports:
      - "5433:5432"    # Different port to avoid conflicts
    volumes:
      - keycloak_db:/var/lib/postgresql/data
```

## 🚀 Commands

```bash
# Start Keycloak stack
docker-compose up -d

# View logs
docker-compose logs -f keycloak

# Stop all
docker-compose down

# Stop and remove volumes (clean start)
docker-compose down -v

# Access Keycloak CLI
docker-compose exec keycloak /opt/keycloak/bin/kcadm.sh
```

## 🔐 HTTPS Setup

Generate self-signed certificates:

```bash
./setup-https.sh
```

This creates certificates in `certs/` directory.

## 📋 Default Credentials

| Service        | Username | Password |
| -------------- | -------- | -------- |
| Keycloak Admin | admin    | admin    |
| PostgreSQL     | keycloak | keycloak |

> ⚠️ **Change these in production!**

## 🌐 Realm Configuration

After Keycloak starts:
1. Login to Admin Console
2. Create new realm
3. Configure clients for auth-service integration
4. Set up identity providers if needed

## 🏗️ Production Deployment

For production:

```bash
# Use production start command
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

Production considerations:
- Use proper SSL certificates
- Configure external database
- Set `KC_HOSTNAME` for proper URL generation
- Enable clustering for HA
