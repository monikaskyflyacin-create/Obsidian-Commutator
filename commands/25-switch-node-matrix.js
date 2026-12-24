#!/usr/bin/env node
// Print commutator switch and energy node counts for all 20 levels.
console.log("Level | Switches | Energy Nodes");
console.log("------|----------|-------------");
for (let n = 1; n <= 20; n++) {
  const idx = n - 1;
  const switches = Math.min(8, 2 + Math.floor(idx / 2));
  const nodes = 1 + Math.floor(idx / 3);
  console.log(`  ${String(n).padStart(2, "0")}  |    ${String(switches).padStart(2)}    |      ${String(nodes).padStart(2)}`);
}
