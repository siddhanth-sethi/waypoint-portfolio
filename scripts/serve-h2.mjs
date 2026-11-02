// serve-h2 — `next start` behind the local HTTP/2 + TLS proxy, as one command for Lighthouse CI
// (lighthouserc.*.json → startServerCommand). Prints "Ready" once both are listening.
import { spawn } from "node:child_process";

const next = spawn("npx", ["next", "start", "-p", "3200"], {
  stdio: ["ignore", "pipe", "inherit"],
});
next.stdout.on("data", (d) => {
  process.stdout.write(d);
  if (!String(d).includes("Ready")) return;
  const proxy = spawn("node", ["scripts/h2-proxy.mjs", "3443", "3200"], {
    stdio: ["ignore", "pipe", "inherit"],
  });
  proxy.stdout.on("data", (p) => {
    process.stdout.write(p);
    if (String(p).includes("h2 proxy ready")) console.log("Ready (h2)");
  });
  const stop = () => (proxy.kill(), next.kill(), process.exit(0));
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
});
