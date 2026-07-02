FROM node:22-slim AS base
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# --- Build stage ---
FROM base AS build
WORKDIR /app

# Copy root workspace files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./

# Copy all workspace packages needed for the build
COPY apps/api ./apps/api
COPY packages ./packages

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build the api (turbo handles workspace dependency builds)
RUN pnpm turbo run build --filter=api

# --- Production stage ---
FROM base AS production
WORKDIR /app/apps/api

# Copy the self-contained esbuild bundle. Use .cjs so Node treats it as
# CommonJS (esbuild's default), even though api/package.json declares
# "type": "module" for the dev/source side.
COPY --from=build /app/apps/api/dist/index.cjs ./index.cjs

ENV NODE_ENV=production
# index.ts honors $PORT, defaulting to 3001.
ENV PORT=3001
EXPOSE 3001

CMD ["node", "index.cjs"]
