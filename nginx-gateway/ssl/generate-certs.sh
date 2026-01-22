#!/bin/sh
# ══════════════════════════════════════════════════════════════════════════════
# SSL Certificate Generation Script
# ══════════════════════════════════════════════════════════════════════════════
# Generates self-signed certificates for local development if they don't exist.
# In production, mount real certificates instead.
# ══════════════════════════════════════════════════════════════════════════════

set -e

SSL_DIR="/etc/nginx/ssl"
CERT_FILE="$SSL_DIR/server.crt"
KEY_FILE="$SSL_DIR/server.key"

# Check if certificates already exist (mounted from host)
if [ -f "$CERT_FILE" ] && [ -f "$KEY_FILE" ]; then
    echo "SSL certificates found, using existing certificates"
    exit 0
fi

echo "Generating self-signed SSL certificates for development..."

# Generate private key and certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout "$KEY_FILE" \
    -out "$CERT_FILE" \
    -subj "/C=IN/ST=State/L=City/O=SSO-Dev/OU=Development/CN=localhost" \
    -addext "subjectAltName=DNS:localhost,DNS:*.localhost,IP:127.0.0.1"

# Set proper permissions
chmod 644 "$CERT_FILE"
chmod 600 "$KEY_FILE"

echo "Self-signed SSL certificates generated successfully"
echo "  Certificate: $CERT_FILE"
echo "  Private Key: $KEY_FILE"
echo ""
echo "NOTE: For production, mount real certificates to:"
echo "  - $CERT_FILE"
echo "  - $KEY_FILE"
