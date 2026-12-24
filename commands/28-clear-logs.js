#!/usr/bin/env node
// Remove *.log files from the project root directory.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const removed = [];

for (const name of fs.readdirSync(root)) {
  if (!name.endsWith(".log")) continue;
  const full = path.join(root, name);
  if (fs.statSync(full).isFile()) {
    fs.unlinkSync(full);
    removed.push(name);
  }
}

if (removed.length === 0) {
  console.log("No .log files found to remove.");
} else {
  console.log(`Removed ${removed.length} log file(s): ${removed.join(", ")}`);
}
