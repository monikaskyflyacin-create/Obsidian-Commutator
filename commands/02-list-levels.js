#!/usr/bin/env node
// List all 20 Obsidian Commutator levels and their layout archetypes.
const levelNames = [
  "First Spark",
  "Glass Steps",
  "Twin Contacts",
  "Crosswind",
  "Basalt Bridge",
  "Split Circuit",
  "Rotor Alley",
  "Shatter Line",
  "Three Nodes",
  "Quarry Run",
  "Wind Tunnel",
  "Obsidian Maze",
  "Rotor Relay",
  "Broken Shelf",
  "Signal Chain",
  "Storm Quarry",
  "Glass Labyrinth",
  "Dual Rotor",
  "Final Ascent",
  "The Last Current"
];

const archetypes = [
  "Ascending Quarry Staircase",
  "Glass Steps / Narrow Shelf",
  "Twin Contacts / Split Bridge",
  "Zig-Zag Vertical Climb",
  "Basalt Bridge / High-Span Run"
];

console.log("Obsidian Commutator — 20 Quarry Levels");
console.log("--------------------------------------");
levelNames.forEach((name, idx) => {
  const n = String(idx + 1).padStart(2, "0");
  const archetype = archetypes[idx % 5];
  console.log(`${n}. ${name.padEnd(18)} | ${archetype}`);
});
