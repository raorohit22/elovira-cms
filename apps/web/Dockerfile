# syntax=docker/dockerfile:1.7
# =============================================================================
# Elovira Web — Optimized Multi-Stage Enterprise Dockerfile
# =============================================================================
# Targets:
#   - deps   : Scoped dependency layer (development Vite container target)
#   - runner : Hardened non-root Nginx SPA server (default)
# Build from repository root:
#   docker build -f apps/web/Dockerfile --target runner .
# =============================================================================

ARG NODE_IMAGE=node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f
ARG NGINX_IMAGE=nginx:1.27-alpine@sha256:65645c7bb6a0661892a8b03b89d0743208a18dd2f3f17a54ef4b76fb8e2f2a10

# -- Stage 1: Base Node + pnpm ------------------------------------------------
FROM ${NODE_IMAGE} AS base

WORKDIR /usr/src/app

ENV PNPM_HOME="/pnpm"
ENV PNPM_STORE_DIR="/pnpm/store"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable && corepack prepare pnpm@11.20.0 --activate

# -- Stage 2: Scoped Frontend Dependency Layer --------------------------------
FROM base AS deps

COPY pnpm-workspace.yaml package.json tsconfig.base.json .npmrc ./
COPY pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/package.json
COPY apps/api/package.json apps/api/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/design-tokens/package.json packages/design-tokens/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
COPY packages/tooling/package.json packages/tooling/package.json
COPY packages/ui/package.json packages/ui/package.json

# Install only @elovira/web and workspace contract/UI dependencies (skip API deps)
RUN --mount=type=cache,id=elovira-pnpm-store,target=/pnpm/store \
    pnpm install --filter @elovira/web... --filter @elovira/contracts... --frozen-lockfile

# -- Stage 3: Build Shared Contracts & Vite Production Assets -----------------
FROM deps AS builder

COPY packages/shared-types packages/shared-types
COPY packages/contracts packages/contracts
COPY packages/design-tokens packages/design-tokens
COPY packages/config packages/config
COPY packages/ui packages/ui
COPY apps/web apps/web

ARG VITE_API_URL=/api
ARG VITE_ENABLE_DEV_GALLERY=false
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_ENABLE_DEV_GALLERY=${VITE_ENABLE_DEV_GALLERY}
ENV NODE_OPTIONS="--max-old-space-size=1536"

RUN pnpm run build:shared && pnpm --filter @elovira/web build

# -- Stage 4: Minimal Hardened Nginx Runtime ----------------------------------
FROM ${NGINX_IMAGE} AS runner

# Single ownership layer via COPY --chown (avoids duplicating full dist layer in chown RUN)
RUN rm -rf /usr/share/nginx/html/* \
    && mkdir -p /var/cache/nginx /var/log/nginx /var/run \
    && chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/log/nginx \
    && touch /var/run/nginx.pid \
    && chown nginx:nginx /var/run/nginx.pid

COPY --chown=nginx:nginx --from=builder /usr/src/app/apps/web/dist /usr/share/nginx/html
COPY --chown=nginx:nginx apps/web/nginx.conf /etc/nginx/conf.d/default.conf

USER nginx

EXPOSE 80

HEALTHCHECK --interval=20s --timeout=5s --retries=3 --start-period=5s \
  CMD wget --spider -q http://127.0.0.1/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
