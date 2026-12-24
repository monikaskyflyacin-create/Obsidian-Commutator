#!/usr/bin/env node
// List all Express API and static routes provided by server/server.js.
console.log("Obsidian Commutator — Express Routes");
console.log("------------------------------------");
console.log("GET  /api/health              -> Server health check ({ ok: true, game })");
console.log("GET  /api/progress/:player    -> Retrieve stored player progress");
console.log("POST /api/progress/:player    -> Save unlockedLevel (1-20) and completed[]");
console.log("GET  /*                       -> Serve public/index.html (SPA fallback)");
console.log("STATIC /                      -> Serve assets from public/");
