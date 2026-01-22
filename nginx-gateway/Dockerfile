# ══════════════════════════════════════════════════════════════════════════════
# Nginx Gateway Dockerfile
# ══════════════════════════════════════════════════════════════════════════════
# Enterprise-grade nginx reverse proxy gateway with:
# - SSL/TLS termination
# - Path-based routing
# - Security headers
# - Rate limiting
# ══════════════════════════════════════════════════════════════════════════════

FROM nginx:1.25-alpine

# Install openssl for certificate generation
RUN apk add --no-cache openssl

# Create directories
RUN mkdir -p /etc/nginx/ssl /etc/nginx/conf.d /var/log/nginx

# Copy configuration files
COPY nginx.conf /etc/nginx/nginx.conf
COPY conf.d/ /etc/nginx/conf.d/

# Copy SSL certificate generation script
COPY ssl/generate-certs.sh /docker-entrypoint.d/10-generate-certs.sh
RUN chmod +x /docker-entrypoint.d/10-generate-certs.sh

# Expose HTTP and HTTPS ports
EXPOSE 80 443

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80/health || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
