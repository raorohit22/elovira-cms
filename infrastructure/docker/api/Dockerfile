# =============================================================================
# Enterprise Dockerfile for Elovira Backend API
# Architecture: Node.js 22 LTS Alpine, dumb-init PID 1, automated migration/seed entrypoint
# =============================================================================

FROM node:22-alpine

WORKDIR /usr/src/app

# Install native dependencies and postgresql client for readiness probing
RUN apk add --no-cache libc6-compat dumb-init curl postgresql-client
RUN npm install -g pnpm@9.15.4

# Copy workspace definition files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json tsconfig.json ./
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/
COPY infrastructure/ ./infrastructure/

# Install workspace dependencies
RUN pnpm install --frozen-lockfile

# Expose API port
ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

# Healthcheck probe using the platform health endpoint
HEALTHCHECK --interval=10s --timeout=5s --start-period=45s --retries=5 \
  CMD curl -f http://localhost:4000/api/v1/health || exit 1

# Setup entrypoint script for automated migrations and seeds
COPY infrastructure/docker/api/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENTRYPOINT ["/usr/bin/dumb-init", "--", "/usr/local/bin/docker-entrypoint.sh"]
CMD ["pnpm", "--filter", "@elovira/api", "dev"]
