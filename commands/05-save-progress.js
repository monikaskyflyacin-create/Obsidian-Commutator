#!/usr/bin/env node
// Save a player's unlockedLevel and completed levels via API or --local.
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const useLocal = args.includes("--local");
const positional = args.filter((a) => a !== "--local");

const player = String(positional[0] || "player1").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
const unlockedLevel = Math.max(1, Math.min(20, Number(positional[1]) || 1));
const completed = positional[2]
  ? [...new Set(positional[2].split(",").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 20))].sort((a, b) => a - b)
  : [];
const baseUrl = (process.env.OC_URL || "http://localhost:3000").replace(/\/+$/, "");
const dataDir = path.join(__dirname, "..", "server", "data");
const saveFile = path.join(dataDir, "progress.json");

if (!player) {
  console.error("Usage: node commands/05-save-progress.js <player> <unlockedLevel> [completedCsv] [--local]");
  process.exit(1);
}

function saveLocally() {
  const all = fs.existsSync(saveFile) ? JSON.parse(fs.readFileSync(saveFile, "utf8")) : {};
  all[player] = { unlockedLevel, completed };
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(saveFile, JSON.stringify(all, null, 2));
  console.log(JSON.stringify({ saved: true, source: "local", player, progress: all[player] }, null, 2));
}

async function main() {
  if (useLocal) return saveLocally();
  try {
    const res = await fetch(`${baseUrl}/api/progress/${encodeURIComponent(player)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unlockedLevel, completed })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    console.log(JSON.stringify({ source: "api", player, ...data }, null, 2));
  } catch (err) {
    console.error(`API unavailable (${err.message}); falling back to local file.`);
    saveLocally();
  }
}

main();
