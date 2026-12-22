#!/usr/bin/env bash
# Makes the pictures and sounds the demo reel uses. Needs ../3d-starter set up first (its own setup.sh).
# RUNNER=<file.mp4> reuses a runner clip you already rendered.
set -euo pipefail
cd "$(dirname "$0")"; here=$PWD; tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir -p public/loops public/sfx; node sfx.js
jobs=(); frames=$(seq -s, 0 20)
for l in person robot gold hologram bones; do
  ( mkdir "$tmp/$l"; cd "$tmp/$l"; OPT="look=$l&v=0.8" node "$here/../3d-starter/render.js" runner.html 4 x "$frames" >/dev/null
  cd "$here"; ffmpeg -loglevel error -y -start_number 0 -i "$tmp/$l/preview-%d.jpg" -vf scale=720:-2 -q:v 3 -start_number 0 "public/loops/$l-%d.jpg" ) &
  jobs+=($!)
done
for j in "${jobs[@]}"; do wait "$j"; done
[ -n "${RUNNER:-}" ] || { RUNNER="$tmp/runner.mp4"; (cd ../3d-starter && node render.js runner.html 4 "$RUNNER"); }
ffmpeg -loglevel error -y -i "$RUNNER" -an -c:v libx264 -crf 18 -g 15 -pix_fmt yuv420p public/runner.mp4
ffmpeg -loglevel error -y -i public/runner.mp4 -vf "select=eq(n\,60)" -frames:v 1 -q:v 2 public/fist.jpg
