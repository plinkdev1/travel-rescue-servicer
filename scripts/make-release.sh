#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
SLUG="travel-rescue-servicer"
VERSION="$(node -p "require('./package.json').version")"
OUT_DIR="$ROOT/releases"
OUT="$OUT_DIR/${SLUG}-v${VERSION}.zip"
mkdir -p "$OUT_DIR"
rm -f "$OUT"
command -v zip >/dev/null 2>&1 || { echo "error: 'zip' not found" >&2; exit 1; }
zip -r -q "$OUT" . \
  -x '*/node_modules/*' 'node_modules/*' -x '*/.git/*' '.git/*' \
  -x '*/.expo/*' '.expo/*' '*/dist/*' 'dist/*' '*/.turbo/*' \
  -x 'releases/*' -x '*.log' '.env' '.env.local'
echo "Created $OUT ($(du -h "$OUT" | cut -f1))"
