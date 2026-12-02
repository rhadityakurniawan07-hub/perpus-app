# Dockerfile for PERPUS API (NestJS + Bun)

# =============================================================================
# Base image
# =============================================================================
# Gunakan image yang memiliki Bun dan Node.js
FROM imbios/bun-node:1.4.0-20-slim AS base
WORKDIR /app

# =============================================================================
# Install dependencies
# =============================================================================
FROM base AS deps
# Copy package files (Mempertahankan struktur folder)
COPY package.json bun.lock* ./
COPY apps/api/package.json ./apps/api/
COPY packages/ ./packages/ 

# Install dependencies menggunakan Bun
RUN bun install

# =============================================================================
# Build the application
# =============================================================================
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Ganti menjadi ini (jalankan dari root menggunakan filter)
# Generate Prisma langsung dari root, tunjuk ke path schema
RUN bunx prisma@5.22.0 generate --schema=./packages/prisma-client/prisma/schema.prisma

# Build API application menggunakan Turborepo/Bun
RUN bun run build --filter=@perpus-app/api

# =============================================================================
# Production image
# =============================================================================
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy seluruh node_modules dari builder (karena Bun melakukan hoisting di monorepo)
COPY --from=builder /app/node_modules ./node_modules

# Copy hasil build API
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

# Copy folder prisma-client (karena ini workspace package)
COPY --from=builder /app/packages/prisma-client ./packages/prisma-client

EXPOSE 3001
ENV PORT=3001

# Jalankan aplikasi menggunakan Bun (menyesuaikan path dist yang baru)
CMD ["bun", "apps/api/dist/main.js"]