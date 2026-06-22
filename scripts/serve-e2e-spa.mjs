import http from 'http';
import fs from 'fs';
import path from 'path';

const port = Number(process.env.PLAYWRIGHT_WEB_PORT || process.env.PORT || '8081');
const host = process.env.PLAYWRIGHT_WEB_HOST || '127.0.0.1';
const root = path.resolve(process.cwd(), 'apps/web/dist');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

// In-memory cache of file buffers. The dist asset set is small and static, so
// caching avoids opening a new file descriptor per request, which previously
// exhausted descriptors (EMFILE) and crashed the server under Playwright's
// parallel workers.
const fileCache = new Map();

function readFileCached(filePath) {
  const cached = fileCache.get(filePath);
  if (cached !== undefined) {
    return cached;
  }
  const buffer = fs.readFileSync(filePath);
  fileCache.set(filePath, buffer);
  return buffer;
}

const server = http.createServer((request, response) => {
  try {
    const url = new URL(request.url ?? '/', `http://${host}:${port}`);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') {
      pathname = '/index.html';
    }

    let filePath = path.join(root, pathname);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath)) {
      filePath = path.join(root, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    response.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    response.end(readFileCached(filePath));
  } catch (error) {
    response.statusCode = 500;
    response.end(error instanceof Error ? error.message : String(error));
  }
});

server.listen(port, host, () => {
  console.log(`SPA E2E server listening on http://${host}:${port}`);
});
