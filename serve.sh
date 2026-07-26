#!/usr/bin/env bash
# Restart local preview + cloudflared quick tunnel
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-8787}"
CF="${CLOUDFLARED:-/tmp/cloudflared}"

pkill -f "http.server ${PORT}" 2>/dev/null || true
pkill -f "cloudflared tunnel --url http://127.0.0.1:${PORT}" 2>/dev/null || true
sleep 0.5

cd "$ROOT"
python3 -m http.server "$PORT" --bind 127.0.0.1 &
echo $! > /tmp/gg-http.pid
sleep 0.4
"$CF" tunnel --url "http://127.0.0.1:${PORT}" --no-autoupdate
