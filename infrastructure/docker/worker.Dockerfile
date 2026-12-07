# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
WORKDIR /repo

FROM base AS build
COPY . .
RUN pnpm install --frozen-lockfile --filter @taskflow/worker... \
 && pnpm --filter @taskflow/database generate \
 && pnpm --filter @taskflow/worker build

FROM node:22-alpine AS runner
RUN addgroup -S nodejs -g 1001 && adduser -S worker -u 1001
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /repo/node_modules ./node_modules
COPY --from=build /repo/apps/worker/dist ./dist
USER worker
CMD ["node", "dist/index.js"]
