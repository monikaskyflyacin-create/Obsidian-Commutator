#!/usr/bin/env node
// List all saved player IDs stored in server/data/progress.json.
const fs = require("fs");
const path = require("path");

const saveFile = path.join(__dirname, "..", "server", "data", "progress.json");
if (!fs.existsSync(saveFile)) {
  console.log("No progress file found at server/data/progress.json (0 players).");
  process.exit(0);
}

const all = JSON.parse(fs.readFileSync(saveFile, "utf8"));
const players = Object.keys(all);
if (players.length === 0) {
  console.log("No saved players yet.");
} else {
  players.forEach((p) => {
    const entry = all[p] || {};
    const done = Array.isArray(entry.completed) ? entry.completed.length : 0;
    console.log(`${p} — unlocked: ${entry.unlockedLevel || 1}/20, completed: ${done}/20`);
  });
}
