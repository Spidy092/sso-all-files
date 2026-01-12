# Keycloak Setup

Docker-based Keycloak configuration for the SSO platform.

## 🚀 Features

- Pre-configured Keycloak with PostgreSQL
- HTTPS support with self-signed certificates
- Custom realm configurations
- Docker Compose for easy deployment

## 📋 Prerequisites

- Docker >= 20.x
- Docker Compose >= 2.x

## ⚙️ Quick Start

### 1. Generate SSL Certificates (Optional - for HTTPS)

```bash
./setup-https.sh
```

### 2. Start Keycloak

```bash
docker-compose up -d
```

### 3. Access Keycloak

- URL: http://localhost:8080
- Admin Console: http://localhost:8080/admin
- Default credentials: admin / admin

## 📁 Files

| File                 | Description                       |
| -------------------- | --------------------------------- |
| `docker-compose.yml` | Docker Compose configuration      |
| `Dockerfile`         | Custom Keycloak image             |
| `setup-https.sh`     | SSL certificate generation script |
| `keycloak.sql`       | Database initialization           |
| `certs/`             | SSL certificates (gitignored)     |

## 🔧 Configuration

### Environment Variables

| Variable                  | Default  | Description    |
| ------------------------- | -------- | -------------- |
| `KEYCLOAK_ADMIN`          | admin    | Admin username |
| `KEYCLOAK_ADMIN_PASSWORD` | admin    | Admin password |
| `KC_DB`                   | postgres | Database type  |
| `KC_DB_URL_HOST`          | postgres | Database host  |

### Docker Compose

```yaml
services:
  keycloak:
    ports:
      - "8080:8080"      # HTTP
      - "8443:8443"      # HTTPS
```

## 🔐 Production Notes

> [!WARNING]
> For production deployment:
> - Change default admin credentials
> - Use proper SSL certificates
> - Configure external database
> - Enable production mode

## 📄 License

MIT
