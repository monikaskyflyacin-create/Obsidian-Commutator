#!/usr/bin/env node
// Validate schema integrity of server/data/progress.json.
const fs = require("fs");
const path = require("path");

const saveFile = path.join(__dirname, "..", "server", "data", "progress.json");
if (!fs.existsSync(saveFile)) {
  console.log("OK: server/data/progress.json does not exist yet (default empty state).");
  process.exit(0);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(saveFile, "utf8"));
} catch (err) {
  console.error(`INVALID JSON: ${err.message}`);
  process.exit(1);
}

const errors = [];
if (!data || typeof data !== "object" || Array.isArray(data)) {
  errors.push("Root value must be a JSON object keyed by player ID.");
} else {
  for (const [player, entry] of Object.entries(data)) {
    if (!entry || typeof entry !== "object") {
      errors.push(`${player}: entry must be an object.`);
      continue;
    }
    if (!Number.isInteger(entry.unlockedLevel) || entry.unlockedLevel < 1 || entry.unlockedLevel > 20) {
      errors.push(`${player}: unlockedLevel must be an integer between 1 and 20.`);
    }
    if (!Array.isArray(entry.completed)) {
      errors.push(`${player}: completed must be an array.`);
    } else if (entry.completed.some((n) => !Number.isInteger(n) || n < 1 || n > 20)) {
      errors.push(`${player}: completed contains invalid level numbers.`);
    }
  }
}

if (errors.length) {
  console.error("Validation failed:");
  errors.forEach((e) => console.error(` - ${e}`));
  process.exit(1);
}

console.log(`OK: ${Object.keys(data).length} player record(s) validated.`);
