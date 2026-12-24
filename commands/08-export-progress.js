#!/usr/bin/env node
// Export server/data/progress.json to stdout or an output file path.
const fs = require("fs");
const path = require("path");

const outPath = process.argv[2];
const saveFile = path.join(__dirname, "..", "server", "data", "progress.json");
const content = fs.existsSync(saveFile) ? fs.readFileSync(saveFile, "utf8") : "{}";

if (outPath) {
  const resolved = path.resolve(outPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, content);
  console.log(`Exported progress to ${resolved}`);
} else {
  console.log(content);
}
