#!/usr/bin/env node
// Print local LAN IPv4 URLs for testing Obsidian Commutator on a phone or tablet.
const os = require("os");

const port = Number(process.argv[2] || process.env.PORT || 3000);
const interfaces = os.networkInterfaces();
const urls = [];

for (const [name, list] of Object.entries(interfaces)) {
  if (!list) continue;
  for (const addr of list) {
    if (addr.family === "IPv4" && !addr.internal) {
      urls.push({ interface: name, url: `http://${addr.address}:${port}` });
    }
  }
}

console.log(`Local URL: http://localhost:${port}`);
if (urls.length === 0) {
  console.log("No external LAN IPv4 interfaces detected.");
} else {
  urls.forEach((entry) => console.log(`LAN (${entry.interface}): ${entry.url}`));
}
