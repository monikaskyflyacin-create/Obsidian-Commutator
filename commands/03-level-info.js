#!/usr/bin/env node
// Show detailed layout and hazard specs for a specific level (1-20).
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

const n = Number(process.argv[2] || 1);
if (!Number.isInteger(n) || n < 1 || n > 20) {
  console.error("Usage: node commands/03-level-info.js <level 1-20>");
  process.exit(1);
}

const idx = n - 1;
const nodes = 1 + Math.floor(idx / 3);
const switches = Math.min(8, 2 + Math.floor(idx / 2));
const windStrength = n <= 2 ? 0 : Number(Math.min(0.48, 0.1 + idx * 0.02).toFixed(2));
const rotors = [];
if (n === 7 || n === 13 || n === 16 || n >= 18) {
  rotors.push({ cx: 460, cy: 285, radius: 42, speed: Number((1.8 + idx * 0.08).toFixed(2)) });
}
if (n === 18 || n === 20) {
  rotors.push({ cx: 695, cy: 225, radius: 38, speed: Number((-2.1 - idx * 0.05).toFixed(2)) });
}

console.log(
  JSON.stringify(
    {
      level: n,
      name: levelNames[idx],
      archetype: archetypes[idx % 5],
      switches,
      nodes,
      windStrength,
      rotorCount: rotors.length,
      rotors
    },
    null,
    2
  )
);
