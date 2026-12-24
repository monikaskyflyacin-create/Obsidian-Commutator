#!/usr/bin/env node
// Fetch a player's progress from the API or local server/data/progress.json.
const fs = require("fs");
const path = require("path");

const rawPlayer = process.argv[2] || "player1";
const player = String(rawPlayer).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
const baseUrl = (process.argv[3] || process.env.OC_URL || "http://localhost:3000").replace(/\/+$/, "");
const saveFile = path.join(__dirname, "..", "server", "data", "progress.json");

if (!player) {
  console.error("Invalid player id.");
  process.exit(1);
}

async function main() {
  try {
    const res = await fetch(`${baseUrl}/api/progress/${encodeURIComponent(player)}`);
    if (res.ok) {
      const data = await res.json();
      console.log(JSON.stringify({ source: "api", player, progress: data }, null, 2));
      return;
    }
  } catch (_) {
    // Fall back to local progress file below.
  }

  let progress = { unlockedLevel: 1, completed: [] };
  if (fs.existsSync(saveFile)) {
    const all = JSON.parse(fs.readFileSync(saveFile, "utf8"));
    progress = all[player] || progress;
  }
  console.log(JSON.stringify({ source: "local", player, progress }, null, 2));
}

main();
