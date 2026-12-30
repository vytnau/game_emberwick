#!/usr/bin/env bash
# Run on the home server, from a checkout of main: pulls, builds and restarts Emberwick.
set -euo pipefail
cd "$(dirname "$0")/.."

branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$branch" != "main" ]; then
  echo "Run this from the main branch (now on $branch)." >&2
  exit 1
fi

git pull --ff-only origin main
GIT_COMMIT=$(git rev-parse --short HEAD) docker compose up -d --build
echo "Emberwick v$(cat VERSION) ($(git rev-parse --short HEAD)) is running."
