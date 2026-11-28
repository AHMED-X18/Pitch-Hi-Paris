// Petit serveur pour out/ (le site construit par `npm run build`), sans dépendance ni connexion internet.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";

const racine = resolve(import.meta.dirname, "../out");
if (!existsSync(racine)) {
  console.error("Le dossier out/ n'existe pas : lancez d'abord « npm run build ».");
  process.exit(1);
}
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2" };
const port = Number(process.env.PORT) || 3000;

const serveur = createServer((req, res) => {
  let chemin;
  try { chemin = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end(); return; }
  let f = normalize(join(racine, chemin));
  if (f !== racine && !f.startsWith(racine + sep)) { res.writeHead(403).end(); return; }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { res.writeHead(404).end("Introuvable"); return; }
  res.writeHead(200, { "Content-Type": types[extname(f)] ?? "application/octet-stream" });
  createReadStream(f).pipe(res);
});
serveur.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? `Le port ${port} est déjà utilisé. Essayez : PORT=3001 npm start` : e.message);
  process.exit(1);
});
serveur.listen(port, () => console.log(`Présentation prête : http://localhost:${port}`));
