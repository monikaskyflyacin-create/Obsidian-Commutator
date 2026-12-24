#!/usr/bin/env node
// Print a clean project file tree excluding node_modules and .git.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const skip = new Set(["node_modules", ".git"]);

function walk(dir, prefix = "") {
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => !skip.has(e.name))
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));

  entries.forEach((entry, i) => {
    const last = i === entries.length - 1;
    const branch = last ? "└── " : "├── ";
    console.log(`${prefix}${branch}${entry.name}`);
    if (entry.isDirectory()) {
      walk(path.join(dir, entry.name), prefix + (last ? "    " : "│   "));
    }
  });
}

console.log(path.basename(root) + "/");
walk(root);
