#!/usr/bin/env node
// Validate and import a JSON file into server/data/progress.json.
const fs = require("fs");
const path = require("path");

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: node commands/09-import-progress.js <input-json-file>");
  process.exit(1);
}

const resolved = path.resolve(inputPath);
if (!fs.existsSync(resolved)) {
  console.error(`File not found: ${resolved}`);
  process.exit(1);
}

const parsed = JSON.parse(fs.readFileSync(resolved, "utf8"));
if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
  console.error("Invalid progress format: expected a JSON object keyed by player ID.");
  process.exit(1);
}

const sanitized = {};
for (const [rawKey, value] of Object.entries(parsed)) {
  const key = String(rawKey).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
  if (!key || !value || typeof value !== "object") continue;
  const unlockedLevel = Math.max(1, Math.min(20, Number(value.unlockedLevel) || 1));
  const completed = Array.isArray(value.completed)
    ? [...new Set(value.completed.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 20))].sort((a, b) => a - b)
    : [];
  sanitized[key] = { unlockedLevel, completed };
}

const dataDir = path.join(__dirname, "..", "server", "data");
const saveFile = path.join(dataDir, "progress.json");
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(saveFile, JSON.stringify(sanitized, null, 2));
console.log(`Imported ${Object.keys(sanitized).length} player(s) into server/data/progress.json.`);
