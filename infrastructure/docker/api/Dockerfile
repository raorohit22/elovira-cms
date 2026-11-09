# =============================================================================
# Multi-Stage Enterprise Dockerfile for Elovira Backend API
# Architecture: Node.js 22 LTS, unprivileged non-root user, dumb-init PID 1
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Dependencies & Compilation
# -----------------------------------------------------------------------------
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

# Install build dependencies
RUN apk add --no-cache libc6-compat python3 make g++
RUN npm install -g pnpm@9.15.4

# Copy monorepo manifests
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/

# Install all workspace dependencies
RUN pnpm install --frozen-lockfile

# Build shared packages and API application
RUN pnpm --filter @elovira/shared-types build || true
RUN pnpm --filter @elovira/contracts build || true
RUN pnpm --filter @elovira/api build

# Prune devDependencies for minimal production layer
RUN pnpm --filter @elovira/api deploy --prod /usr/src/app/dist-deploy

# -----------------------------------------------------------------------------
# Stage 2: Hardened Production Runtime
# -----------------------------------------------------------------------------
FROM node:22-alpine AS runner

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV PORT=3000

# Install dumb-init for graceful POSIX signal forwarding (SIGTERM / SIGINT)
RUN apk add --no-cache dumb-init curl

# Create unprivileged application user and writable directories
RUN mkdir -p /usr/src/app/storage /usr/src/app/uploads && \
    chown -R node:node /usr/src/app

# Copy production artifacts from builder stage
COPY --chown=node:node --from=builder /usr/src/app/dist-deploy ./

# Switch to non-root execution context
USER node

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3000/health/liveness || exit 1

ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "dist/main.js"]
