#!/usr/bin/env node
// List all command scripts inside commands/ with their descriptions.
const fs = require("fs");
const path = require("path");

const dir = __dirname;
const files = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".js"))
  .sort();

console.log(`Obsidian Commutator Commands (${files.length})`);
console.log("-----------------------------------");
for (const file of files) {
  const firstLines = fs.readFileSync(path.join(dir, file), "utf8").split(/\r?\n/);
  const comment = firstLines.find((l) => l.startsWith("// "));
  const desc = comment ? comment.slice(3) : "";
  console.log(`${file.padEnd(28)} ${desc}`);
}
