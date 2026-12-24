#!/usr/bin/env node
// Run node --check syntax verification on server/server.js and public/game.js.
const { execFileSync } = require("child_process");
const path = require("path");

const root = path.join(__dirname, "..");
const targets = ["server/server.js", "public/game.js"];
let failed = 0;

for (const rel of targets) {
  const full = path.join(root, rel);
  try {
    execFileSync(process.execPath, ["--check", full], { stdio: "pipe" });
    console.log(`OK   ${rel}`);
  } catch (err) {
    console.error(`FAIL ${rel}: ${err.stderr ? err.stderr.toString().trim() : err.message}`);
    failed++;
  }
}

if (failed > 0) process.exit(1);
