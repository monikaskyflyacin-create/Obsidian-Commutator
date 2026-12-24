#!/usr/bin/env node
// Create a timestamped backup of server/data/progress.json.
const fs = require("fs");
const path = require("path");

const dataDir = path.join(__dirname, "..", "server", "data");
const saveFile = path.join(dataDir, "progress.json");

if (!fs.existsSync(saveFile)) {
  console.log("No progress.json file exists yet; nothing to back up.");
  process.exit(0);
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupFile = path.join(dataDir, `progress.backup.${stamp}.json`);
fs.copyFileSync(saveFile, backupFile);
console.log(`Backup created: ${backupFile}`);
