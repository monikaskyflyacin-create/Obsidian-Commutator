#!/usr/bin/env node
// Check whether the configured server port (default 3000) is free or in use.
const net = require("net");

const port = Number(process.argv[2] || process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("Usage: node commands/17-check-port.js [port]");
  process.exit(1);
}

const server = net.createServer();
server.once("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.log(`Port ${port} is currently IN USE.`);
  } else {
    console.error(`Port check error on ${port}: ${err.message}`);
    process.exitCode = 1;
  }
});
server.once("listening", () => {
  server.close(() => {
    console.log(`Port ${port} is AVAILABLE.`);
  });
});
server.listen(port, "127.0.0.1");
