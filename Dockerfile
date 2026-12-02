# Dockerfile for PERPUS API (NestJS + Bun + Node binary)

# =============================================================================
# Base image (Bun)
# =============================================================================
FROM oven/bun:1.4.0 AS base
WORKDIR /app

# =============================================================================
# Install dependencies
# =============================================================================
FROM base AS deps
COPY package.json bun.lock* ./
COPY apps/api/package.json ./apps/api/
COPY packages/ ./packages/ 
RUN bun install

# =============================================================================
# Build the application
# =============================================================================
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Ambil binary Node.js dari image resmi Node untuk memenuhi kebutuhan Prisma
COPY --from=node:20-alpine /usr/local/bin/node /usr/local/bin/node

# Generate Prisma Client (sekarang Node.js sudah tersedia)
RUN bunx prisma@5.22.0 generate --schema=./packages/prisma-client/prisma/schema.prisma

# Build API application menggunakan Turborepo/Bun
RUN bun run build --filter=@perpus-app/api

# =============================================================================
# Production image
# =============================================================================
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

# Salin juga binary Node.js ke tahap runner untuk berjaga-jaga
COPY --from=node:20-alpine /usr/local/bin/node /usr/local/bin/node

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/packages/prisma-client ./packages/prisma-client

EXPOSE 3001
ENV PORT=3001
CMD ["bun", "apps/api/dist/main.js"]