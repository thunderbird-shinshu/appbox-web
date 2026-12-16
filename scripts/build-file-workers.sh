#!/usr/bin/env bash
set -euo pipefail

# ZIP mode: build a self-contained worker, then expose its source through an
# ordinary same-folder script. The app creates a blob: worker from that source;
# this avoids asking Chrome to load a worker directly from file://.
build_worker() {
  local entry="$1"
  local output="$2"
  local global_name="$3"
  local bundle
  bundle="$(mktemp)"

  npx --yes esbuild@0.25.12 "$entry" \
    --bundle --format=iife --platform=browser --target=chrome120 \
    --outfile="$bundle"

  node - "$bundle" "$output" "$global_name" <<'NODE'
const fs = require("node:fs");
const [bundlePath, outputPath, globalName] = process.argv.slice(2);
const source = fs.readFileSync(bundlePath, "utf8");
fs.writeFileSync(outputPath, `${globalName} = ${JSON.stringify(source)};\n`, "utf8");
NODE

  rm -f "$bundle"
}

build_worker apps/audioedit/audio-worker.js apps/audioedit/audio-worker-source.js "window.AppBoxAudioWorkerSource"
build_worker apps/videoedit/video-worker.js apps/videoedit/video-worker-source.js "window.AppBoxVideoWorkerSource"
