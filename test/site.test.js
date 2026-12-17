import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import { createBooking, availability } from '../src/booking.js';
import { render, paths } from '../src/views.js';
import { createApp } from '../server.js';
import { team } from '../src/content.js';

const NOW = new Date('2027-03-01T04:00:00Z'); // 9:30 am India time
const good = { service: 'bridal-makeup', stylist: 'stylist-1', date: '2027-03-05', time: '10:00', name: 'Test Guest', phone: '98765 43210' };

test('every page renders and every internal link resolves', () => {
  const known = new Set(paths());
  for (const p of paths()) {
    const { status, html } = render(p);
    assert.equal(status, 200, p);
    for (const [, href] of html.matchAll(/href="(\/[^"]*)"/g)) {
      const path = href.split(/[?#]/)[0];
      if (!/\.\w+$/.test(path)) assert.ok(known.has(path), `${p} links to ${href}`);
    }
  }
  assert.equal(render('/nope').status, 404);
  assert.equal(render('/constructor').status, 404);
});

test('overlapping bookings for one stylist are refused', () => {
  const db = openDb(':memory:');
  assert.equal(createBooking(db, good, NOW).status, 201);
  assert.equal(createBooking(db, { ...good, time: '11:00' }, NOW).status, 409);
  assert.equal(createBooking(db, { ...good, time: '13:00' }, NOW).status, 201);
});

test('"any" fills each stylist once, and cancelling frees the time', () => {
  const db = openDb(':memory:');
  for (const _ of team) assert.equal(createBooking(db, { ...good, stylist: 'any' }, NOW).status, 201);
  assert.equal(createBooking(db, { ...good, stylist: 'any' }, NOW).status, 409);
  db.prepare("UPDATE bookings SET status='cancelled' WHERE id=1").run();
  assert.equal(createBooking(db, { ...good, stylist: 'any' }, NOW).status, 201);
});

test('invalid input is rejected', () => {
  const db = openDb(':memory:');
  const r = createBooking(db, { service: 'x', date: '2027-02-30', time: '', name: '', phone: '123' }, NOW);
  assert.equal(r.status, 400);
  assert.deepEqual(Object.keys(r.body.fields).sort(), ['date', 'name', 'phone', 'service', 'time']);
  assert.equal(createBooking(db, { ...good, date: '2027-02-01' }, NOW).status, 400);
  assert.equal(createBooking(db, { ...good, time: '18:00' }, NOW).status, 409); // would run past closing
  assert.ok(!availability(db, { service: 'threading', date: '2027-03-01' }, NOW).slots.includes('10:00'));
});

test('HTTP: saves, protects admin, escapes, blocks traversal', async () => {
  const db = openDb(':memory:');
  const server = createApp(db, { adminPassword: 'secret' });
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const post = (p, b) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  try {
    assert.equal((await post('/api/enquiries', { name: '<script>x</script>', phone: '9876543210', message: 'Hello there' })).status, 201);
    assert.equal((await fetch(base + '/admin')).status, 401);
    const auth = { Authorization: 'Basic ' + Buffer.from('owner:secret').toString('base64') };
    const admin = await (await fetch(base + '/admin', { headers: auth })).text();
    assert.ok(admin.includes('&lt;script&gt;') && !admin.includes('<script>x'));
    const cross = await fetch(base + '/admin/status', { method: 'POST', headers: { ...auth, Origin: 'https://evil.example' }, body: 'id=1&status=cancelled' });
    assert.equal(cross.status, 403);
    for (const p of ['/..%2fserver.js', '/%2e%2e%2fsrc%2fdb.js', '/data/salon.db']) assert.notEqual((await fetch(base + p)).status, 200, p);
    assert.equal((await post('/api/bookings', { website: 'spam' })).status, 400);
    assert.equal((await post('/api/bookings', { notes: 'x'.repeat(20000) }).catch(() => ({ status: 413 }))).status, 413);
  } finally { server.closeAllConnections(); server.close(); }
});

test('search index links resolve and covers services and packages', async () => {
  const { searchIndex } = await import('../src/views.js');
  const known = new Set(paths());
  const index = searchIndex();
  for (const item of index) assert.ok(known.has(item.url.split('#')[0]), item.url);
  for (const type of ['Service', 'Package', 'Question', 'Page']) assert.ok(index.some(i => i.type === type), type);
});

test('every referenced image and asset exists', async () => {
  const { existsSync } = await import('node:fs');
  for (const p of paths())
    for (const [, url] of render(p).html.matchAll(/(?:src|href|data-img|data-full)="(\/[^"?#]+\.\w+)"/g))
      assert.ok(existsSync(new URL('../public' + url, import.meta.url)), `${p}: ${url}`);
});
