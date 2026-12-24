# syntax=docker/dockerfile:1.7
# =============================================================================
# Elovira API — Optimized Multi-Stage Enterprise Dockerfile
# =============================================================================
# Targets:
#   - deps   : Cached dependency layer (development Compose mount target)
#   - runner : Hardened minimal non-root production runtime (default)
# Build from repository root:
#   docker build -f apps/api/Dockerfile --target runner .
# =============================================================================

ARG NODE_IMAGE=node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f

# -- Stage 1: Base Node + pnpm Runtime ---------------------------------------
FROM ${NODE_IMAGE} AS base

WORKDIR /usr/src/app

ENV PNPM_HOME="/pnpm"
ENV PNPM_STORE_DIR="/pnpm/store"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable && corepack prepare pnpm@11.20.0 --activate

# -- Stage 2: Scoped Dependency Resolution (Cache-Friendly) -------------------
FROM base AS deps

# Build toolchain only needed if native modules compile; keep off runner stage
RUN apk add --no-cache libc6-compat

# Copy root manifests + all workspace importer package.json files (~12 KB total)
COPY pnpm-workspace.yaml package.json tsconfig.base.json .npmrc ./
COPY pnpm-lock.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/design-tokens/package.json packages/design-tokens/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
COPY packages/tooling/package.json packages/tooling/package.json
COPY packages/ui/package.json packages/ui/package.json

# Install only @elovira/api & @elovira/contracts dependency subgraphs using BuildKit cache
RUN --mount=type=cache,id=elovira-pnpm-store,target=/pnpm/store \
    pnpm install --filter @elovira/api... --filter @elovira/contracts... --frozen-lockfile

# -- Stage 3: Build & Isolated Production Deploy -----------------------------
FROM deps AS builder

# Compile shared TypeScript contracts first (only copy needed workspace packages)
COPY packages/shared-types packages/shared-types
COPY packages/contracts packages/contracts

RUN cd packages/shared-types && npx tsc -p tsconfig.json --incremental false \
    && cd ../contracts && npx tsc -p tsconfig.json --incremental false

# Copy API source and compile production JS bundle cleanly
COPY apps/api/tsconfig.json apps/api/tsconfig.build.json apps/api/nest-cli.json apps/api/
COPY apps/api/scripts/run-migrations.ts apps/api/scripts/run-seed.ts apps/api/scripts/
COPY apps/api/src apps/api/src

RUN cd apps/api && npx nest build

# Deploy isolated production bundle with BuildKit store mount
RUN --mount=type=cache,id=elovira-pnpm-store,target=/pnpm/store \
    CI=true pnpm --filter @elovira/api --prod --legacy deploy /usr/src/app/deploy

# Keep SQL migrations beside compiled MigrationRunner (__dirname/migrations),
# and strip TypeScript source, declaration files, source maps, and dev configs from deploy
RUN mkdir -p /usr/src/app/deploy/dist/infrastructure/database/migrations \
    && cp -r apps/api/src/infrastructure/database/migrations/*.sql /usr/src/app/deploy/dist/infrastructure/database/migrations/ \
    && rm -rf \
      /usr/src/app/deploy/src \
      /usr/src/app/deploy/storage \
      /usr/src/app/deploy/uploads \
      /usr/src/app/deploy/test \
      /usr/src/app/deploy/tsconfig*.json \
      /usr/src/app/deploy/nest-cli.json \
    && find /usr/src/app/deploy/dist -type f \( -name '*.d.ts' -o -name '*.d.ts.map' -o -name '*.js.map' \) -delete \
    && find /usr/src/app/deploy/node_modules -type f \( -name '*.d.ts' -o -name '*.d.ts.map' -o -name '*.md' -o -name '*.markdown' \) -delete

# -- Stage 4: Minimal Hardened Production Runtime -----------------------------
FROM ${NODE_IMAGE} AS runner

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV PORT=3000
ENV NODE_OPTIONS="--max-old-space-size=768"

# Keep dumb-init (PID 1 reaping) and postgresql17-client (in-app pg_dump/psql backup engine);
# remove npm, corepack, and yarn (~24 MB) to minimize image size and attack surface
RUN apk add --no-cache dumb-init postgresql17-client \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
      /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* \
    && mkdir -p /usr/src/app/storage /usr/src/app/uploads /tmp \
    && chown -R node:node /usr/src/app

COPY --chown=node:node --from=builder /usr/src/app/deploy ./

USER node

EXPOSE 3000

HEALTHCHECK --interval=20s --timeout=5s --start-period=25s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/health/liveness').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "dist/main"]
