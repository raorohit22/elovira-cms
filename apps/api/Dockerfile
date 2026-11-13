# =============================================================================
# Multi-Stage Enterprise Dockerfile for Enterprise Core Platform
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Build & Compilation
# -----------------------------------------------------------------------------
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

# Install build dependencies and pnpm
RUN apk add --no-cache libc6-compat python3 make g++
RUN npm install -g pnpm@10

# Copy dependency manifests
COPY package.json pnpm-lock.yaml* package-lock.json* ./

# Install dependencies (including devDependencies for build)
RUN pnpm install || npm install

# Copy application source code and tsconfig
COPY tsconfig*.json nest-cli.json ./
COPY src/ ./src/
COPY scripts/ ./scripts/

# Build production bundle
RUN pnpm build || npm run build

# Prune devDependencies for production image
RUN pnpm prune --prod || npm prune --production

# -----------------------------------------------------------------------------
# Stage 2: Production Runtime
# -----------------------------------------------------------------------------
FROM node:22-alpine AS runner

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV PORT=3000

# Install dumb-init for proper PID 1 signal forwarding
RUN apk add --no-cache dumb-init curl

# Pre-create writable storage directories with node user ownership
RUN mkdir -p /usr/src/app/storage /usr/src/app/uploads && chown -R node:node /usr/src/app

# Copy production artifacts from builder
COPY --chown=node:node --from=builder /usr/src/app/package.json ./package.json
COPY --chown=node:node --from=builder /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=builder /usr/src/app/dist ./dist
COPY --chown=node:node --from=builder /usr/src/app/src/infrastructure/database/migrations ./dist/infrastructure/database/migrations

# Use non-root node user provided by the alpine base image
USER node

# Expose HTTP port
EXPOSE 3000

# Container health probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3000/health/liveness || exit 1

# Launch application via dumb-init
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "dist/main"]
