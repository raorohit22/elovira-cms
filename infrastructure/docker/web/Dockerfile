# =============================================================================
# Multi-Stage Enterprise Dockerfile for Elovira Frontend Web Client
# Architecture: Vite build + Nginx Alpine reverse proxy / static server
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Build & Assets Bundle
# -----------------------------------------------------------------------------
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

RUN npm install -g pnpm@9.15.4

# Copy workspace dependencies
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json tsconfig.json ./
COPY packages/ ./packages/
COPY apps/web/ ./apps/web/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build static production bundle
RUN pnpm --filter @elovira/web build

# -----------------------------------------------------------------------------
# Stage 2: Nginx Static Serving & Reverse Proxy
# -----------------------------------------------------------------------------
FROM nginx:1.27-alpine AS runner

# Remove default nginx configurations
RUN rm -rf /etc/nginx/conf.d/* /usr/share/nginx/html/*

# Copy custom enterprise Nginx configuration
COPY infrastructure/docker/nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled static assets from builder stage
COPY --from=builder /usr/src/app/apps/web/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
