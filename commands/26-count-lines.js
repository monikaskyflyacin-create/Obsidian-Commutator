#!/usr/bin/env node
// Count lines across public/, server/, and commands/.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dirs = ["public", "server", "commands"];
let grandTotal = 0;

for (const dir of dirs) {
  const fullDir = path.join(root, dir);
  if (!fs.existsSync(fullDir)) continue;
  let dirTotal = 0;
  for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const content = fs.readFileSync(path.join(fullDir, entry.name), "utf8");
    dirTotal += content.split(/\r?\n/).length;
  }
  grandTotal += dirTotal;
  console.log(`${dir.padEnd(10)} : ${dirTotal} lines`);
}
console.log(`Total      : ${grandTotal} lines`);
