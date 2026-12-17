import { randomBytes } from 'node:crypto';
import { hours, team, packages, findService } from './content.js';

const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

// Salon time is always India time, wherever the server runs.
export function nowIST(now = new Date()) {
  const s = new Date(now.getTime() + 330 * 60000).toISOString();
  return { date: s.slice(0, 10), minutes: toMin(s.slice(11, 16)) };
}
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
export const calendar = now => { const { date } = nowIST(now); return { min: date, max: addDays(date, hours.bookAheadDays), closedDays: hours.closedDays, holidays: hours.holidays }; };

// Packages block a fixed slot of 3 hours unless the package sets `minutes`.
export function bookable(id) {
  if (typeof id !== 'string') return null;
  if (id.startsWith('pkg-')) { const p = packages.find(x => x.id === id.slice(4)); return p ? { name: p.name, minutes: p.minutes || 180 } : null; }
  return findService(id) || null;
}

function dateProblem(date, now) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || Number.isNaN(Date.parse(date)) || addDays(date, 0) !== date) return 'Please choose a valid date.';
  const c = calendar(now);
  if (date < c.min) return 'That date has passed.';
  if (date > c.max) return `Bookings open ${hours.bookAheadDays} days ahead.`;
  if (hours.closedDays.includes(new Date(date + 'T00:00:00Z').getUTCDay()) || hours.holidays.includes(date)) return 'The salon is closed on that day.';
  return '';
}

// Stylists free for [start, finish). "any" bookings are assigned to a real stylist when saved.
function freeStylists(db, date, start, finish) {
  const busy = new Set(db.prepare(`SELECT stylist FROM bookings WHERE date=? AND status!='cancelled' AND start<? AND finish>?`).all(date, finish, start).map(r => r.stylist));
  return team.map(t => t.id).filter(id => !busy.has(id));
}

export function availability(db, { service, stylist = 'any', date }, now = new Date()) {
  const item = bookable(service);
  if (!item) return { error: 'Please choose a service.' };
  if (stylist !== 'any' && !team.some(t => t.id === stylist)) return { error: 'Unknown stylist.' };
  const problem = dateProblem(date, now);
  if (problem) return { error: problem };
  const today = nowIST(now);
  const slots = [];
  for (let s = toMin(hours.open); s + item.minutes <= toMin(hours.close); s += hours.slotMinutes) {
    if (date === today.date && s < today.minutes + 60) continue; // one hour notice
    const free = freeStylists(db, date, s, s + item.minutes);
    if (stylist === 'any' ? free.length : free.includes(stylist)) slots.push(toTime(s));
  }
  return { slots };
}

const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max) : '');
export function cleanPhone(v) {
  const d = clean(v, 20).replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}

export function createBooking(db, body, now = new Date()) {
  const fields = {};
  const name = clean(body.name, 60), phone = cleanPhone(body.phone), notes = clean(body.notes, 500);
  if (name.length < 2) fields.name = 'Please enter your name.';
  if (!phone) fields.phone = 'Enter a valid 10-digit Indian mobile number.';
  const item = bookable(body.service);
  if (!item) fields.service = 'Please choose a service.';
  const dp = dateProblem(body.date, now);
  if (dp) fields.date = dp;
  if (!/^\d{2}:\d{2}$/.test(body.time || '')) fields.time = 'Please choose a time.';
  if (Object.keys(fields).length) return { status: 400, body: { error: 'Please check the highlighted fields.', fields } };

  const stylist = body.stylist || 'any';
  // Check and insert inside one transaction so a slot cannot be taken twice.
  db.exec('BEGIN IMMEDIATE');
  try {
    const open = availability(db, { service: body.service, stylist, date: body.date }, now);
    if (!open.slots?.includes(body.time)) { db.exec('ROLLBACK'); return { status: 409, body: { error: 'Sorry, that time is no longer available. Please choose another.' } }; }
    const start = toMin(body.time), finish = start + item.minutes;
    const assigned = stylist === 'any' ? freeStylists(db, body.date, start, finish)[0] : stylist;
    const reference = 'BK-' + randomBytes(4).toString('hex').toUpperCase();
    db.prepare('INSERT INTO bookings(reference,service,service_name,stylist,date,start,finish,name,phone,notes) VALUES(?,?,?,?,?,?,?,?,?,?)')
      .run(reference, body.service, item.name, assigned, body.date, start, finish, name, phone, notes);
    db.exec('COMMIT');
    return { status: 201, body: { reference } };
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

export function createEnquiry(db, body) {
  const name = clean(body.name, 60), phone = cleanPhone(body.phone), message = clean(body.message, 1000), fields = {};
  if (name.length < 2) fields.name = 'Please enter your name.';
  if (!phone) fields.phone = 'Enter a valid 10-digit Indian mobile number.';
  if (message.length < 5) fields.message = 'Please write a short message.';
  if (Object.keys(fields).length) return { status: 400, body: { error: 'Please check the highlighted fields.', fields } };
  db.prepare('INSERT INTO enquiries(name,phone,message) VALUES(?,?,?)').run(name, phone, message);
  return { status: 201, body: { ok: true } };
}
export { toTime };
