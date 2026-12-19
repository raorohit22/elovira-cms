# =============================================================================
# Elovira Web — Multi-Stage Dockerfile (pnpm workspace-aware)
# =============================================================================
# Builds the React/Vite frontend and serves via nginx.
# Build from repo root:  docker build -f apps/web/Dockerfile .
# =============================================================================

# -- Stage 1: Install dependencies & build ------------------------------------
FROM node:24-alpine AS builder

WORKDIR /usr/src/app

RUN apk add --no-cache libc6-compat
RUN corepack enable && corepack prepare pnpm@11.20.0 --activate

# Copy workspace manifests for layer caching
COPY pnpm-workspace.yaml package.json tsconfig.base.json .npmrc ./
COPY pnpm-lock.yaml* ./
COPY apps/web/package.json apps/web/package.json

# Copy stub package.json for workspace sibling packages
COPY packages/config/package.json packages/config/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/design-tokens/package.json packages/design-tokens/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
COPY packages/tooling/package.json packages/tooling/package.json
COPY packages/ui/package.json packages/ui/package.json

# Also need the api package.json for workspace resolution
COPY apps/api/package.json apps/api/package.json

# Install all dependencies strictly from lockfile (fail fast on drift)
RUN pnpm install --frozen-lockfile

# Copy web source code and config files
COPY apps/web/ apps/web/

# Copy shared packages source (web may import from them)
COPY packages/ packages/

# Set the API URL at build time (defaults to same-origin nginx /api reverse proxy)
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

# Prebuild shared contracts and validate web types + production bundle
RUN pnpm run build:shared && pnpm --filter @elovira/web build

# -- Stage 2: Serve with nginx -------------------------------------------------
FROM nginx:1.27-alpine AS runner

# Remove default nginx static content
RUN rm -rf /usr/share/nginx/html/*

# Copy built static assets from the builder stage
COPY --from=builder /usr/src/app/apps/web/dist /usr/share/nginx/html

# Custom nginx config for SPA routing (all paths → index.html)
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf

# Non-root user for security (nginx alpine includes nginx user)
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    touch /var/run/nginx.pid && chown nginx:nginx /var/run/nginx.pid

USER nginx

EXPOSE 80

HEALTHCHECK --interval=20s --timeout=5s --retries=3 --start-period=5s \
  CMD wget --spider -q http://127.0.0.1/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
