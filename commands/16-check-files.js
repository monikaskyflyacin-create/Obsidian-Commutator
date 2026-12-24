#!/usr/bin/env node
// Verify core Obsidian Commutator project files exist and report their sizes.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const requiredFiles = [
  "package.json",
  "package-lock.json",
  "README.md",
  ".gitignore",
  "public/index.html",
  "public/style.css",
  "public/game.js",
  "server/server.js"
];

let missing = 0;
for (const rel of requiredFiles) {
  const full = path.join(root, rel);
  if (fs.existsSync(full)) {
    const size = fs.statSync(full).size;
    console.log(`OK      ${rel.padEnd(22)} ${String(size).padStart(7)} bytes`);
  } else {
    console.error(`MISSING ${rel}`);
    missing++;
  }
}

if (missing > 0) {
  process.exit(1);
}
