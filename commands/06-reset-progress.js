#!/usr/bin/env node
// Reset a player's saved progress in server/data/progress.json.
const fs = require("fs");
const path = require("path");

const player = String(process.argv[2] || "player1").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
const dataDir = path.join(__dirname, "..", "server", "data");
const saveFile = path.join(dataDir, "progress.json");

if (!player) {
  console.error("Usage: node commands/06-reset-progress.js <player>");
  process.exit(1);
}

const all = fs.existsSync(saveFile) ? JSON.parse(fs.readFileSync(saveFile, "utf8")) : {};
all[player] = { unlockedLevel: 1, completed: [] };
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(saveFile, JSON.stringify(all, null, 2));
console.log(JSON.stringify({ reset: true, player, progress: all[player] }, null, 2));
