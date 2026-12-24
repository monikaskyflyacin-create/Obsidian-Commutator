#!/usr/bin/env node
// Print the wind strength curve across all 20 Obsidian Commutator levels.
console.log("Level | Wind Strength");
console.log("------|--------------");
for (let n = 1; n <= 20; n++) {
  const wind = n <= 2 ? 0 : Math.min(0.48, 0.1 + (n - 1) * 0.02);
  const bar = "#".repeat(Math.round(wind * 25));
  console.log(`  ${String(n).padStart(2, "0")}  | ${wind.toFixed(2)} ${bar}`);
}
