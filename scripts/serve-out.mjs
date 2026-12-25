// Sert le dossier out/ en local comme Hostinger : index.html, barre finale et page 404.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve('out');
const port = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
};
const info = (path) => stat(path).catch(() => null);

createServer(async (req, res) => {
  try {
    const { pathname, search } = new URL(req.url, 'http://localhost');
    let file = join(root, decodeURIComponent(pathname));
    if (file !== root && !file.startsWith(root + sep)) throw new Error('hors du dossier');
    if ((await info(file))?.isDirectory()) {
      if (!pathname.endsWith('/')) return res.writeHead(301, { Location: `${pathname}/${search}` }).end();
      file = join(file, 'index.html');
    }
    const found = (await info(file))?.isFile();
    if (!found) file = join(root, '404.html');
    const body = await readFile(file);
    res.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(400).end();
  }
}).listen(port, () => console.log(`Site exporté : http://localhost:${port}`));
