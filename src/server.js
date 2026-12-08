// Tiny dashboard server (no dependencies). Serves public/ and
// /api/brief (latest run) + /api/health.
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { config } from "./config.js";

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const pub = new URL("../public/", import.meta.url).pathname;

export function startServer() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/brief") {
      const p = join(config.runsDir, "brief-latest.json");
      if (!existsSync(p)) { res.writeHead(404, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "no brief yet — run node src/run.js --once" })); return; }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(readFileSync(p, "utf8"));
      return;
    }
    if (url.pathname === "/api/health") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, mode: config.mock ? "mock" : "live", wallet: config.wallet }));
      return;
    }
    const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const path = join(pub, file);
    if (!existsSync(path) || !path.startsWith(pub)) { res.writeHead(404); res.end("not found"); return; }
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(readFileSync(path));
  });
  server.listen(config.port, () => console.log(`Dashboard: http://localhost:${config.port}`));
  return server;
}
