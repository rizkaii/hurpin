# syntax=docker/dockerfile:1
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --prefer-offline

COPY . .

# API URL is inlined into the client bundle at build time (NEXT_PUBLIC_*),
# so it MUST be provided when building the production image, e.g.
#   docker build --build-arg NEXT_PUBLIC_API_URL=https://api.hurpin.id/api/v1 .
# The localhost default only exists so a bare `docker build` doesn't fail; it
# is NOT suitable for a real deployment.
ARG NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NODE_ENV=production

RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000

CMD ["node", "server.js"]
