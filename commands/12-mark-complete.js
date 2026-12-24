#!/usr/bin/env node
// Mark a specific level (1-20) as completed for a player locally.
const fs = require("fs");
const path = require("path");

const player = String(process.argv[2] || "player1").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
const level = Number(process.argv[3]);
if (!player || !Number.isInteger(level) || level < 1 || level > 20) {
  console.error("Usage: node commands/12-mark-complete.js <player> <level 1-20>");
  process.exit(1);
}

const dataDir = path.join(__dirname, "..", "server", "data");
const saveFile = path.join(dataDir, "progress.json");
const all = fs.existsSync(saveFile) ? JSON.parse(fs.readFileSync(saveFile, "utf8")) : {};
const existing = all[player] || { unlockedLevel: 1, completed: [] };
const completedSet = new Set(Array.isArray(existing.completed) ? existing.completed : []);
completedSet.add(level);

existing.completed = [...completedSet].sort((a, b) => a - b);
existing.unlockedLevel = Math.min(20, Math.max(existing.unlockedLevel || 1, level + 1));
all[player] = existing;

fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(saveFile, JSON.stringify(all, null, 2));
console.log(JSON.stringify({ updated: true, player, progress: existing }, null, 2));
