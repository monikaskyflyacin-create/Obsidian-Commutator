#!/usr/bin/env node
// Verify that the local Node.js version satisfies package.json engines.node (>=18).
const major = Number(process.versions.node.split(".")[0]);
const required = 18;
const ok = major >= required;
console.log(`Node.js version: ${process.version} (required: >=${required}.0.0)`);
if (!ok) {
  console.error("Please upgrade Node.js to version 18 or newer.");
  process.exit(1);
}
console.log("OK: Node.js version meets project requirements.");
