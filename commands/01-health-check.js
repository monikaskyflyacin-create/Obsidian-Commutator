#!/usr/bin/env node
// Check the running Obsidian Commutator server health endpoint.
const baseUrl = (process.argv[2] || process.env.OC_URL || "http://localhost:3000").replace(/\/+$/, "");

async function main() {
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    const data = await res.json();
    console.log(JSON.stringify({ url: `${baseUrl}/api/health`, status: res.status, data }, null, 2));
    if (!res.ok || !data.ok) process.exitCode = 1;
  } catch (err) {
    console.error(`Health check failed for ${baseUrl}/api/health: ${err.message}`);
    process.exitCode = 1;
  }
}

main();
