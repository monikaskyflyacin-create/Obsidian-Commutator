#!/usr/bin/env node
// Display a player's completion summary from server/data/progress.json.
const fs = require("fs");
const path = require("path");

const player = String(process.argv[2] || "player1").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
const saveFile = path.join(__dirname, "..", "server", "data", "progress.json");
const all = fs.existsSync(saveFile) ? JSON.parse(fs.readFileSync(saveFile, "utf8")) : {};
const entry = all[player] || { unlockedLevel: 1, completed: [] };
const completed = Array.isArray(entry.completed) ? entry.completed : [];
const percent = Math.round((completed.length / 20) * 100);
const remaining = [];
for (let i = 1; i <= 20; i++) {
  if (!completed.includes(i)) remaining.push(i);
}

console.log(`Player: ${player}`);
console.log(`Unlocked: ${entry.unlockedLevel || 1} / 20`);
console.log(`Completed: ${completed.length} / 20 (${percent}%)`);
console.log(`Remaining stages: ${remaining.length ? remaining.join(", ") : "None — quarry restored!"}`);
