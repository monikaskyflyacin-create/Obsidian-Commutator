#!/usr/bin/env node
// Unlock levels up to a target stage (1-20) for a player locally.
const fs = require("fs");
const path = require("path");

const player = String(process.argv[2] || "player1").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
const target = Number(process.argv[3]);
if (!player || !Number.isInteger(target) || target < 1 || target > 20) {
  console.error("Usage: node commands/11-unlock-level.js <player> <level 1-20>");
  process.exit(1);
}

const dataDir = path.join(__dirname, "..", "server", "data");
const saveFile = path.join(dataDir, "progress.json");
const all = fs.existsSync(saveFile) ? JSON.parse(fs.readFileSync(saveFile, "utf8")) : {};
const existing = all[player] || { unlockedLevel: 1, completed: [] };
existing.unlockedLevel = Math.max(existing.unlockedLevel || 1, target);
all[player] = existing;

fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(saveFile, JSON.stringify(all, null, 2));
console.log(JSON.stringify({ updated: true, player, progress: existing }, null, 2));
