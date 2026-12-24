#!/usr/bin/env node
// List which levels contain oscillating arc rotors and their speeds.
const levelNames = [
  "First Spark", "Glass Steps", "Twin Contacts", "Crosswind", "Basalt Bridge",
  "Split Circuit", "Rotor Alley", "Shatter Line", "Three Nodes", "Quarry Run",
  "Wind Tunnel", "Obsidian Maze", "Rotor Relay", "Broken Shelf", "Signal Chain",
  "Storm Quarry", "Glass Labyrinth", "Dual Rotor", "Final Ascent", "The Last Current"
];

console.log("Obsidian Commutator — Arc Rotor Stages");
console.log("--------------------------------------");
for (let n = 1; n <= 20; n++) {
  const idx = n - 1;
  const hasPrimary = n === 7 || n === 13 || n === 16 || n >= 18;
  const hasSecondary = n === 18 || n === 20;
  if (!hasPrimary && !hasSecondary) continue;
  const count = (hasPrimary ? 1 : 0) + (hasSecondary ? 1 : 0);
  const speeds = [];
  if (hasPrimary) speeds.push((1.8 + idx * 0.08).toFixed(2));
  if (hasSecondary) speeds.push((-2.1 - idx * 0.05).toFixed(2));
  console.log(`Level ${String(n).padStart(2, "0")} (${levelNames[idx]}) — ${count} rotor(s), speed: ${speeds.join(", ")}`);
}
