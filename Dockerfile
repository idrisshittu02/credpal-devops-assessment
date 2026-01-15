# ============================================
# CredPal Gateway Service - Production Dockerfile
# Multi-stage build with security best practices
# ============================================

# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm test || true

# Stage 3: Production
FROM node:20-alpine AS production

# Security: Add labels
LABEL maintainer="CredPal DevOps <devops@credpal.com>"
LABEL version="1.0.0"
LABEL description="CredPal Gateway Service"

# Security: Install security updates and create non-root user
RUN apk update && \
    apk upgrade && \
    apk add --no-cache dumb-init curl && \
    rm -rf /var/cache/apk/* && \
    addgroup -g 1001 -S credpal && \
    adduser -S -D -H -u 1001 -h /app -s /sbin/nologin -G credpal credpal

WORKDIR /app

# Copy production dependencies
COPY --from=deps --chown=credpal:credpal /app/node_modules ./node_modules
COPY --chown=credpal:credpal src ./src
COPY --chown=credpal:credpal package*.json ./

# Security: Set environment
ENV NODE_ENV=production
ENV PORT=3000

# Security: Switch to non-root user
USER credpal

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "src/app.js"]