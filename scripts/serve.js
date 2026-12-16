import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';

const types = {
  '.mp4': 'video/mp4',
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.png': 'image/png', '.avif': 'image/avif', '.gif': 'image/gif',
};
const root = resolve('dist');
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  const url = req.url.split('?')[0];
  const file = resolve(root, '.' + url + (url.endsWith('/') ? 'index.html' : ''));
  const stat = file.startsWith(root + sep) && statSync(file, { throwIfNoEntry: false });
  if (!stat?.isFile()) {
    return res.writeHead(404).end();
  }
  const headers = {
    'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'Content-Length': stat.size,
  };
  // Safari requests individual byte ranges for inline MP4 playback.
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (req.method === 'GET' && range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, stat.size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
    if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + stat.size }).end();
    res.writeHead(206, { ...headers, 'Content-Length': end - start + 1,
      'Content-Range': `bytes ${start}-${end}/${stat.size}` });
    return createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
