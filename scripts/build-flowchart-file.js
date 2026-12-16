#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const appDir = path.resolve("apps/flowchart");
const sourceDir = path.join(appDir, "assets");
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "appbox-flowchart-"));
const tempAssets = path.join(tempDir, "assets");

function patchJavaScript(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      patchJavaScript(file);
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      let source = fs.readFileSync(file, "utf8");
      source = source.replaceAll("import.meta.url", "window.location.href");
      if (path.basename(file) === "index-CgVcpP8y.js") {
        const before = source;
        source = source.replace('Jy=typeof Worker<"u"', "Jy=!1");
        if (source === before) {
          throw new Error("Could not locate Excalidraw's optional font-subsetting Worker switch.");
        }
      }
      fs.writeFileSync(file, source, "utf8");
    }
  }
}

try {
  fs.cpSync(sourceDir, tempAssets, { recursive: true });
  patchJavaScript(tempAssets);

  const entry = path.join(tempAssets, "index-CgVcpP8y.js");
  const output = path.join(appDir, "flowchart-file.js");
  execFileSync("npx", [
    "--yes", "esbuild@0.25.12", entry,
    "--bundle",
    "--format=iife",
    "--platform=browser",
    "--target=chrome120",
    "--minify",
    "--legal-comments=eof",
    "--loader:.css=empty",
    `--outfile=${output}`
  ], { stdio: "inherit" });

  const size = fs.statSync(output).size;
  console.log(`Built ZIP-compatible flowchart bundle: ${size} bytes`);
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
