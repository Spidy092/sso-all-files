#!/bin/bash
# ══════════════════════════════════════════════════════════════════════════════
# SSO Stack - Development Startup Script
# ══════════════════════════════════════════════════════════════════════════════
#
# This script loads the root .env file and starts all development services.
# All URL configuration is centralized in the root .env file.
#
# Usage:
#   ./dev.sh           # Start all services
#   ./dev.sh auth-ui   # Start only auth-ui
#   ./dev.sh login     # Start only centralized-login
#   ./dev.sh backend   # Start only auth-service
#
# ══════════════════════════════════════════════════════════════════════════════

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="$SCRIPT_DIR/.env"

# ─────────────────────────────────────────────────────────────────────────────
# Load environment variables
# ─────────────────────────────────────────────────────────────────────────────
if [ ! -f "$ENV_FILE" ]; then
    echo -e "${RED}❌ Error: .env file not found!${NC}"
    echo -e "${YELLOW}   Run: cp .env.example .env${NC}"
    echo -e "${YELLOW}   Then fill in required values.${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Loading environment from .env...${NC}"
set -a
source "$ENV_FILE"
set +a

# ─────────────────────────────────────────────────────────────────────────────
# Display configuration
# ─────────────────────────────────────────────────────────────────────────────
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  SSO Stack - Development Mode${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}Backend Services:${NC}"
echo -e "  Auth Service:    ${AUTH_SERVICE_URL:-http://localhost:4000}"
echo -e "  Keycloak:        ${KEYCLOAK_EXTERNAL_URL:-http://localhost:8080}"
echo -e "${BLUE}Frontend Apps:${NC}"
echo -e "  Auth UI:         ${AUTH_UI_URL:-https://localhost:5173}"
echo -e "  Account UI:      ${ACCOUNT_UI_URL:-https://localhost:5174}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo ""

# ─────────────────────────────────────────────────────────────────────────────
# Start services based on argument
# ─────────────────────────────────────────────────────────────────────────────
start_auth_service() {
    echo -e "${YELLOW}🚀 Starting Auth Service...${NC}"
    cd "$SCRIPT_DIR/auth-service"
    npm run dev
}

start_auth_ui() {
    echo -e "${YELLOW}🚀 Starting Auth UI...${NC}"
    cd "$SCRIPT_DIR/auth-ui"
    npm run dev
}

start_centralized_login() {
    echo -e "${YELLOW}🚀 Starting Centralized Login...${NC}"
    cd "$SCRIPT_DIR/centralized-login"
    npm run dev
}

case "${1:-all}" in
    "backend"|"auth-service")
        start_auth_service
        ;;
    "auth-ui"|"admin")
        start_auth_ui
        ;;
    "login"|"centralized-login"|"account")
        start_centralized_login
        ;;
    "all")
        echo -e "${YELLOW}Starting all services in background...${NC}"
        echo -e "${BLUE}Use separate terminals for each service, or run:${NC}"
        echo -e "  Terminal 1: ${GREEN}./dev.sh backend${NC}"
        echo -e "  Terminal 2: ${GREEN}./dev.sh auth-ui${NC}"
        echo -e "  Terminal 3: ${GREEN}./dev.sh login${NC}"
        echo ""
        echo -e "${YELLOW}Or start services individually with:${NC}"
        echo -e "  ${GREEN}cd auth-service && npm run dev${NC}"
        echo -e "  ${GREEN}cd auth-ui && npm run dev${NC}"
        echo -e "  ${GREEN}cd centralized-login && npm run dev${NC}"
        ;;
    *)
        echo -e "${RED}Unknown service: $1${NC}"
        echo "Usage: ./dev.sh [backend|auth-ui|login|all]"
        exit 1
        ;;
esac
