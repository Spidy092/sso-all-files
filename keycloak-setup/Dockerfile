# ══════════════════════════════════════════════════════════════════════════════
# Keycloak Production Dockerfile
# ══════════════════════════════════════════════════════════════════════════════
# This Dockerfile extends the official Keycloak image to enable the 'scripts'
# feature, which allows JavaScript policies in realm exports/imports.
#
# The official Keycloak image comes pre-optimized. To add features, we need to
# rebuild the config with 'kc.sh build' before using 'start --optimized'.
# ══════════════════════════════════════════════════════════════════════════════

FROM quay.io/keycloak/keycloak:26.0 AS builder

# Enable script feature (for JS policies in realm exports)
ENV KC_FEATURES=scripts

# Enable health and metrics
ENV KC_HEALTH_ENABLED=true
ENV KC_METRICS_ENABLED=true

# Database type (configured at runtime, but needed for build)
ENV KC_DB=postgres

# Path prefix when accessed via gateway (/kc/*)
ENV KC_HTTP_RELATIVE_PATH=/kc

# Build the optimized configuration
RUN /opt/keycloak/bin/kc.sh build

# ─────────────────────────────────────────────────────────────────────────────
# Production image
# ─────────────────────────────────────────────────────────────────────────────
FROM quay.io/keycloak/keycloak:26.0

# Copy the built configuration from builder
COPY --from=builder /opt/keycloak/ /opt/keycloak/

# Expose port
EXPOSE 8080

# Healthcheck via management port
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=10 \
    CMD bash -c 'exec 3<>/dev/tcp/localhost/9000'

ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]

# Start in production mode with optimizations
CMD ["start", "--optimized", "--import-realm"]
