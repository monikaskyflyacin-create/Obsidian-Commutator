#!/usr/bin/env node
// Print project metadata, scripts, and dependencies from package.json.
const fs = require("fs");
const path = require("path");

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
console.log(
  JSON.stringify(
    {
      name: pkg.name,
      version: pkg.version,
      description: pkg.description,
      main: pkg.main,
      engines: pkg.engines,
      scripts: pkg.scripts,
      dependencies: pkg.dependencies
    },
    null,
    2
  )
);
