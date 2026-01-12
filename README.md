# SSO Platform

A comprehensive Single Sign-On (SSO) platform built with Keycloak integration, providing centralized authentication, authorization, and user management for multiple applications.

## 🏗️ Architecture

```
SSO/
├── auth-service/      # Backend API - Authentication & Authorization Server
├── auth-client/       # SDK - Frontend Auth Client Library (npm package)
├── auth-ui/           # Admin Dashboard - User & Realm Management
├── centalized-login/  # Centralized Login Portal
├── sso-cli-tools/     # CLI Tools for SSO Integration
└── keycloak-setup/    # Keycloak Docker Configuration
```

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.x
- Docker & Docker Compose
- PostgreSQL 15+
- Keycloak 24+

### 1. Clone & Setup

```bash
git clone <repository-url>
cd SSO
```

### 2. Start Infrastructure

```bash
cd keycloak-setup
docker-compose up -d
```

### 3. Configure Services

Each service has its own `.env.example` file. Copy and configure:

```bash
# Auth Service
cp auth-service/.env.example auth-service/.env

# Centralized Login
cp centalized-login/.env.example centalized-login/.env
```

### 4. Install Dependencies

```bash
# Install all services
cd auth-service && npm install && cd ..
cd auth-ui && npm install && cd ..
cd centalized-login && npm install && cd ..
cd sso-cli-tools && npm install && cd ..
```

### 5. Run Services

```bash
# Terminal 1: Auth Service (Backend)
cd auth-service && npm start

# Terminal 2: Auth UI (Admin Dashboard)
cd auth-ui && npm run dev

# Terminal 3: Centralized Login
cd centalized-login && npm run dev
```

## 📦 Services Overview

| Service                                          | Port | Description                                 |
| ------------------------------------------------ | ---- | ------------------------------------------- |
| [auth-service](./auth-service/README.md)         | 4000 | Backend API with Keycloak integration       |
| [auth-ui](./auth-ui/README.md)                   | 5173 | Admin dashboard for managing users & realms |
| [centalized-login](./centalized-login/README.md) | 5174 | Centralized login portal                    |
| [auth-client](./auth-client/README.md)           | -    | NPM package for frontend auth               |
| [sso-cli-tools](./sso-cli-tools/README.md)       | -    | CLI for SSO integration                     |
| [keycloak-setup](./keycloak-setup/README.md)     | 8080 | Keycloak Docker setup                       |

## 🔧 Development

### Running Tests
```bash
cd auth-service && npm test
cd centalized-login && npm test
cd sso-cli-tools && npm test
```

### Linting
```bash
cd auth-service && npm run lint
cd auth-ui && npm run lint
```

## 📄 License

MIT License - see [LICENSE](./LICENSE)
