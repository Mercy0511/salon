import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createHash, timingSafeEqual } from 'node:crypto';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { openDb } from './src/db.js';
import { render, paths, searchIndex } from './src/views.js';
import { availability, calendar, createBooking, createEnquiry } from './src/booking.js';
import { adminPage } from './src/admin.js';
import { business } from './src/content.js';

const PUBLIC = fileURLToPath(new URL('./public', import.meta.url));
const TYPES = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8' };

export function createApp(db, { adminPassword = process.env.ADMIN_PASSWORD || '' } = {}) {
  const hits = new Map(); // simple per-IP limiter for form posts and admin logins
  const limited = (req, bucket, max) => {
    const fwd = process.env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() : '';
    const key = bucket + (fwd || req.socket.remoteAddress), now = Date.now();
    const list = (hits.get(key) || []).filter(t => now - t < 600000);
    list.push(now); hits.set(key, list);
    if (hits.size > 5000) hits.clear();
    return list.length > max;
  };

  function send(req, res, status, type, body, extra = {}) {
    const headers = {
      'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src https://www.google.com https://maps.google.com; base-uri 'self'; form-action 'self'",
      'Cache-Control': 'no-cache', ...extra,
    };
    let data = Buffer.from(body);
    if (/text|json|javascript|svg|xml/.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] || '') && data.length > 900) { data = gzipSync(data); headers['Content-Encoding'] = 'gzip'; headers.Vary = 'Accept-Encoding'; }
    headers['Content-Length'] = data.length;
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : data);
  }
  const json = (req, res, status, obj) => send(req, res, status, 'application/json', JSON.stringify(obj), { 'Cache-Control': 'no-store' });

  const readBody = req => new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 10000) { reject(Object.assign(new Error('Request too large'), { status: 413 })); req.pause(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });

  const authorised = req => {
    const [scheme, token] = String(req.headers.authorization || '').split(' ');
    if (scheme !== 'Basic' || !token) return false;
    const given = Buffer.from(token, 'base64').toString().split(':').slice(1).join(':');
    const h = s => createHash('sha256').update(s).digest();
    return timingSafeEqual(h(given), h(adminPassword));
  };

  async function handle(req, res) {
    const url = new URL(req.url.replace(/^\/+/, '/'), 'http://localhost');
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : '/';

    if (path.startsWith('/admin') && path !== '/admin.css') {
      if (!adminPassword) return send(req, res, 503, 'text/plain; charset=utf-8', 'Admin is disabled. Start the server with ADMIN_PASSWORD set.');
      if (!authorised(req)) {
        if (req.headers.authorization && limited(req, 'login', 10)) return send(req, res, 429, 'text/plain', 'Too many attempts. Try later.');
        return send(req, res, 401, 'text/plain', 'Sign in required', { 'WWW-Authenticate': 'Basic realm="Salon admin"' });
      }
      if (req.method === 'POST' && path === '/admin/status') {
        // Block cross-site form posts that would reuse the browser's saved login.
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) return send(req, res, 403, 'text/plain', 'Forbidden');
        const f = new URLSearchParams(await readBody(req));
        if (['confirmed', 'cancelled'].includes(f.get('status'))) db.prepare(`UPDATE bookings SET status=? WHERE id=? AND status!='cancelled'`).run(f.get('status'), Number(f.get('id')));
        res.writeHead(303, { Location: '/admin' }); return res.end();
      }
      if (path === '/admin') return send(req, res, 200, 'text/html; charset=utf-8', adminPage(db), { 'Cache-Control': 'no-store' });
    }

    if (req.method === 'POST') {
      const create = { '/api/bookings': createBooking, '/api/enquiries': createEnquiry }[path];
      if (!create) return json(req, res, 404, { error: 'Not found' });
      if (!String(req.headers['content-type']).startsWith('application/json')) return json(req, res, 415, { error: 'JSON required' });
      if (limited(req, 'post', 10)) return json(req, res, 429, { error: 'Too many requests. Please wait a few minutes or call the salon.' });
      let body;
      try { body = JSON.parse(await readBody(req)); } catch (e) { return json(req, res, e.status || 400, { error: 'Invalid request' }); }
      if (!body || typeof body !== 'object' || body.website) return json(req, res, 400, { error: 'Invalid request' });
      const r = create(db, body);
      return json(req, res, r.status, r.body);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(req, res, 405, { error: 'Method not allowed' });

    if (path === '/api/search-index') return json(req, res, 200, searchIndex());
    if (path === '/api/calendar') return json(req, res, 200, calendar());
    if (path === '/api/availability') { const r = availability(db, Object.fromEntries(url.searchParams)); return json(req, res, r.error ? 400 : 200, r); }

    const site = business.siteUrl.replace(/\/$/, '');
    if (path === '/robots.txt') return send(req, res, 200, 'text/plain', `User-agent: *\nDisallow: /admin\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
    if (path === '/sitemap.xml') {
      if (!site) return send(req, res, 404, 'text/plain', 'Set business.siteUrl to enable the sitemap.');
      return send(req, res, 200, 'application/xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths().map(p => `<url><loc>${site}${p}</loc></url>`).join('')}</urlset>`);
    }

    const ext = extname(path).toLowerCase();
    if (TYPES[ext]) {
      let file;
      try { file = normalize(join(PUBLIC, decodeURIComponent(path))); } catch { return send(req, res, 400, 'text/plain', 'Bad request'); }
      if (file.startsWith(PUBLIC + sep)) {
        try { return send(req, res, 200, TYPES[ext], await readFile(file), { 'Cache-Control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=3600' }); }
        catch { /* not found */ }
      }
      return send(req, res, 404, 'text/plain', 'Not found');
    }
    const page = render(path, url.searchParams);
    send(req, res, page.status, 'text/html; charset=utf-8', page.html);
  }

  return http.createServer((req, res) => handle(req, res).catch(e => {
    console.error(e);
    if (!res.headersSent) json(req, res, e.status || 500, { error: 'Something went wrong. Please try again.' });
  }));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const port = Number(process.env.PORT) || 3000;
  createApp(openDb()).listen(port, () => console.log(`Salon website: http://localhost:${port}`));
}
