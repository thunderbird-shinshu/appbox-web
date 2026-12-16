#!/usr/bin/env bash
set -euo pipefail

# ZIP mode: bundle each media worker and all of its ES module dependencies into one
# classic-worker script. Classic workers can be loaded from file:// URLs.
npx --yes esbuild@0.25.12 apps/audioedit/audio-worker.js \
  --bundle --format=iife --platform=browser --target=chrome120 \
  --outfile=apps/audioedit/audio-worker.bundle.js

npx --yes esbuild@0.25.12 apps/videoedit/video-worker.js \
  --bundle --format=iife --platform=browser --target=chrome120 \
  --outfile=apps/videoedit/video-worker.bundle.js
