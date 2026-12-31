import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";

const root = resolve(process.cwd());
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
};
createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, "http://127.0.0.1").pathname;
    const localPath = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!(localPath === root || localPath.startsWith(root + sep))) {
      res.writeHead(403); res.end("Forbidden"); return;
    }
    const body = await readFile(localPath);
    res.writeHead(200, { "Content-Type": mime[extname(localPath)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404); res.end("Not found");
  }
}).listen(4173, "127.0.0.1", () => {
  console.log("Test server: http://127.0.0.1:4173");
});
