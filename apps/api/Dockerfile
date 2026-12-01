# Dockerfile for PERPUS API (NestJS + Bun)

# =============================================================================
# Base image
# =============================================================================
FROM oven/bun:1.4.0 AS base
WORKDIR /app

# =============================================================================
# Install dependencies
# =============================================================================
FROM base AS deps
# Copy package files
COPY package.json bun.lockb* ./
COPY apps/api/package.json ./apps/api/
COPY packages/*/package.json ./packages/

# Install dependencies menggunakan Bun
RUN bun install

# =============================================================================
# Build the application
# =============================================================================
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client
RUN cd packages/prisma-client && bunx prisma generate

# Build API application menggunakan Turborepo/Bun
RUN bun run build --filter=@perpus-app/api

# =============================================================================
# Production image
# =============================================================================
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy built application
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/node_modules ./node_modules
COPY --from=builder /app/apps/api/package.json ./package.json
COPY --from=builder /app/packages/prisma-client/prisma ./prisma

EXPOSE 3001
ENV PORT=3001

# Jalankan menggunakan Bun
CMD ["bun", "dist/main.js"]