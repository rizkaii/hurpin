#!/usr/bin/env bash
# =============================================================================
#  scripts/deploy-prod.sh — Automated Deployment Script for Hurpin
#  Used by GitHub Actions CD and manual server updates.
# =============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "=== [1/5] Pulling latest code from main ==="
git fetch origin main
git reset --hard origin/main

echo "=== [2/5] Verifying production environment ==="
if [ ! -f ".env.prod" ]; then
    echo "ERROR: .env.prod not found in $ROOT_DIR!" >&2
    exit 1
fi

echo "=== [3/5] Rebuilding and restarting containers ==="
DOCKER_BUILDKIT=1 COMPOSE_DOCKER_CLI_BUILD=1 \
  docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build --remove-orphans

echo "=== [4/5] Verifying health checks ==="
MAX_WAIT=90
ELAPSED=0
printf "Waiting for backend healthcheck"
until docker inspect --format='{{.State.Health.Status}}' hurpin-backend 2>/dev/null | grep -q "healthy"; do
    if [ "$ELAPSED" -ge "$MAX_WAIT" ]; then
        echo ""
        echo "ERROR: Backend container is not healthy after ${MAX_WAIT}s!" >&2
        docker logs hurpin-backend --tail 50
        exit 1
    fi
    printf "."
    sleep 3
    ELAPSED=$((ELAPSED + 3))
done
echo ""
echo "✅ Backend is healthy!"

if ! docker ps --filter "name=hurpin-frontend" --filter "status=running" | grep -q hurpin-frontend; then
    echo "ERROR: hurpin-frontend container is not running!" >&2
    docker logs hurpin-frontend --tail 50
    exit 1
fi
echo "✅ Frontend is running!"

echo "=== [5/5] Cleaning up old unused Docker images ==="
docker image prune -f

echo "🎉 Hurpin deployment successfully completed!"
