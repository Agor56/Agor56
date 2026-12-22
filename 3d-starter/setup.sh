#!/usr/bin/env bash
# Installs Three.js and downloads one statue scan plus one stone texture.
set -euo pipefail
cd "$(dirname "$0")"
npm install --silent
mkdir -p a/raw
curl -fsSL -o a/raw/statue.zip "${STATUE_URL:-https://threedscans.com/wp-content/uploads/2023/04/neptuneRaw.stl.zip}"
unzip -qo a/raw/statue.zip -d a/raw
TEX="${TEXTURE:-white_plaster_02}"
curl -fsSL -A video-starter/1.0 -o a/diff.jpg "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/$TEX/${TEX}_diff_1k.jpg"
node prep.js "$(find a/raw -iname '*.stl' ! -path '*__MACOSX*' | head -1)"
