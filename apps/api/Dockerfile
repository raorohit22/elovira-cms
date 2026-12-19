# =============================================================================
# Elovira API — Enterprise Multi-Stage Dockerfile (pnpm isolated deploy)
# =============================================================================
# Builds the NestJS backend from the monorepo root context.
# Uses `pnpm deploy` to create a production-grade, self-contained bundle.
# =============================================================================

# -- Stage 1: Build & Deploy --------------------------------------------------
FROM node:24-alpine AS builder

WORKDIR /usr/src/app

# Install build dependencies
RUN apk add --no-cache libc6-compat python3 make g++
# Enable pnpm matching root packageManager (11.20.0)
RUN corepack enable && corepack prepare pnpm@11.20.0 --activate

# Copy workspace configurations
COPY pnpm-workspace.yaml package.json tsconfig.base.json .npmrc ./
COPY pnpm-lock.yaml* ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/ packages/

# Install workspace dependencies strictly from lockfile (fail fast on drift)
RUN pnpm install --frozen-lockfile

# Copy API source and build configs
COPY apps/api/ apps/api/

# Build shared workspace contracts required by @elovira/api before nest build
RUN cd packages/shared-types && npx tsc -p tsconfig.json --incremental false \
    && cd ../contracts && npx tsc -p tsconfig.json --incremental false

# Build NestJS production bundle
RUN cd apps/api && npx nest build

# Deploy isolated self-contained production bundle with all dependencies resolved
RUN CI=true pnpm --filter @elovira/api --prod --legacy deploy /usr/src/app/deploy

# Guarantee SQL migrations are present in deploy distribution for runtime auto-migration
RUN mkdir -p /usr/src/app/deploy/dist/infrastructure/database/migrations \
    && cp -r apps/api/src/infrastructure/database/migrations/*.sql /usr/src/app/deploy/dist/infrastructure/database/migrations/ \
    && mkdir -p /usr/src/app/deploy/src/infrastructure/database/migrations \
    && cp -r apps/api/src/infrastructure/database/migrations/*.sql /usr/src/app/deploy/src/infrastructure/database/migrations/

# -- Stage 2: Production runtime -----------------------------------------------
FROM node:24-alpine AS runner

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV PORT=3000

# Install dumb-init for proper signal handling, curl for healthcheck, and pg_dump/psql client tools
RUN apk add --no-cache dumb-init curl postgresql17-client

# Pre-create writable storage directories with node user ownership
RUN mkdir -p /usr/src/app/storage /usr/src/app/uploads && chown -R node:node /usr/src/app

# Copy deployed standalone bundle from builder
COPY --chown=node:node --from=builder /usr/src/app/deploy ./

# Use non-root node user
USER node

EXPOSE 3000

# Container health probe
HEALTHCHECK --interval=20s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:3000/health/liveness || exit 1

ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "dist/main"]
