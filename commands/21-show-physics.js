#!/usr/bin/env node
// Extract and print core physics constants from public/game.js.
const fs = require("fs");
const path = require("path");

const gameFile = path.join(__dirname, "..", "public", "game.js");
const src = fs.readFileSync(gameFile, "utf8");
const keys = ["W", "H", "PLAYER_R", "FIXED_DT", "GRAVITY", "JUMP_VY", "MOVE_SPEED"];

console.log("Obsidian Commutator — Physics Constants");
console.log("---------------------------------------");
for (const key of keys) {
  const match = src.match(new RegExp(`const\\s+${key}\\s*=\\s*([^;]+);`));
  console.log(`${key.padEnd(12)} = ${match ? match[1].trim() : "(not found)"}`);
}
