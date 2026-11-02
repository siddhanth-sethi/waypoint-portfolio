// h2-proxy — serves the local production build over HTTP/2 + TLS, like the real deployment (Vercel), so
// Lighthouse models the protocol visitors actually get. `next start` alone speaks HTTP/1.1, whose
// 6-connections-per-origin limit makes Lighthouse's simulation queue requests that production multiplexes.
// Usage: node scripts/h2-proxy.mjs <listenPort> <upstreamPort>   (self-signed cert, generated on start)
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import http from "node:http";
import http2 from "node:http2";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [listen = "3443", upstream = "3200"] = process.argv.slice(2);
const dir = mkdtempSync(join(tmpdir(), "h2-"));
execFileSync(
  "openssl",
  [
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-subj",
    "/CN=localhost",
    "-days",
    "1",
    "-keyout",
    join(dir, "key.pem"),
    "-out",
    join(dir, "cert.pem"),
  ],
  { stdio: "ignore" },
);

const HOP = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "proxy-connection",
]);
http2
  .createSecureServer(
    {
      key: readFileSync(join(dir, "key.pem")),
      cert: readFileSync(join(dir, "cert.pem")),
      allowHTTP1: true,
    },
    (req, res) => {
      const headers = Object.fromEntries(
        Object.entries(req.headers).filter(([k]) => !k.startsWith(":") && !HOP.has(k)),
      );
      headers.host = `localhost:${upstream}`;
      const up = http.request(
        { host: "localhost", port: upstream, path: req.url, method: req.method, headers },
        (u) => {
          res.writeHead(
            u.statusCode ?? 502,
            Object.fromEntries(Object.entries(u.headers).filter(([k]) => !HOP.has(k))),
          );
          u.pipe(res);
        },
      );
      up.on("error", () => (res.writeHead(502), res.end()));
      req.pipe(up);
    },
  )
  .listen(Number(listen), () =>
    console.log(`h2 proxy ready https://localhost:${listen} → http://localhost:${upstream}`),
  );
