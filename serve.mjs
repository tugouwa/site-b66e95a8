// Local test server for the built dist/ (mirrors the Worker's free-first /api states).
// Not part of the site: scratch infra for checks/verify-live.mjs runs.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("dist");
const port = 4173;
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".map": "application/json",
};

const json = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};

http
  .createServer((req, res) => {
    let p;
    try {
      p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    } catch {
      res.writeHead(400);
      return res.end();
    }
    // /api 状态桩：与 Worker 在免费首发状态下的应答一致（仅本地测试用，站点真实实现在后端/）。
    if (p === "/api/contact" && req.method === "POST") {
      let raw = "";
      req.on("data", (d) => (raw += d));
      req.on("end", () => json(res, 200, { ok: true, detail: "Message bien reçu : réponse sous deux jours ouvrés." }));
      return;
    }
    if (p === "/api/pay/plan") {
      return json(res, 200, { plans: [], salesPaused: true, reason: "payment_provider_not_connected" });
    }
    if (p === "/api/feedback" && req.method === "POST") {
      return json(res, 503, {
        error: "llm_not_connected",
        detail: "Le canal de correction n'est pas encore relié : aucune correction générée, aucun décompte.",
      });
    }
    if (p === "/api/auth/config") {
      return json(res, 200, { sign_in_ready: false });
    }
    let f = path.join(root, p);
    if (!f.startsWith(root)) {
      res.writeHead(403);
      return res.end();
    }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) {
      if (fs.existsSync(f + ".html")) f = f + ".html";
      else if (fs.existsSync(path.join(root, "404.html"))) {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        return fs.createReadStream(path.join(root, "404.html")).pipe(res);
      } else {
        res.writeHead(404);
        return res.end("nf");
      }
    }
    const ext = path.extname(f).toLowerCase();
    res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  })
  .listen(port, () => console.log("serving dist on", port));
