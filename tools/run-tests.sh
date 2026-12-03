#!/usr/bin/env bash
# v98.1334 · run every tools/test-*.cjs with what they need (TODO 48.11):
#   static servers on the ports the browser tests use (8765 8767 8768 8810) · @napi-rs/canvas for the 4 raster tests
#   (set NAPI_DIR=<folder with node_modules/@napi-rs/canvas>, or install it once:  mkdir -p /tmp/napi && cd /tmp/napi && npm i @napi-rs/canvas)
# Usage: bash tools/run-tests.sh            → prints FAIL lines and a summary; exit 1 if any test fails
cd "$(dirname "$0")/.." || exit 1
NAPI_DIR=${NAPI_DIR:-/tmp/napi}; [ -d "$NAPI_DIR/node_modules" ] && export NODE_PATH="$NAPI_DIR/node_modules${NODE_PATH:+:$NODE_PATH}"
pids=(); for p in 8765 8767 8768 8810; do (exec python3 -m http.server "$p" >/dev/null 2>&1) & pids+=($!); done
trap 'kill "${pids[@]}" 2>/dev/null' EXIT; sleep 1
pass=0; fail=0; skip=0
canvas=0; node -e "require('@napi-rs/canvas')" >/dev/null 2>&1 && canvas=1
for f in tools/test-*.cjs; do
  if [ "$canvas" = 0 ] && grep -q "^const.*require('@napi-rs/canvas')" "$f"; then skip=$((skip+1)); echo "SKIP $f (no @napi-rs/canvas)"; continue; fi
  if timeout 300 node "$f" >/tmp/run-tests-last.log 2>&1; then pass=$((pass+1)); else fail=$((fail+1)); echo "FAIL $f"; tail -3 /tmp/run-tests-last.log | sed 's/^/     /'; fi
done
echo "pass $pass · fail $fail · skip $skip"; [ "$fail" = 0 ]
