import { team, business } from './content.js';
import { nowIST, toTime } from './booking.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const stylistName = id => { const t = team.find(x => x.id === id); return t ? `${t.name} (${t.role})` : id; };

export function adminPage(db) {
  const rows = db.prepare('SELECT * FROM bookings WHERE date>=? ORDER BY date,start').all(nowIST().date);
  const enquiries = db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 100').all();
  const action = (id, status, label) => `<form method="post" action="/admin/status"><input type="hidden" name="id" value="${id}"><button name="status" value="${status}">${label}</button></form>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Bookings | ${esc(business.name)}</title><link rel="stylesheet" href="/admin.css"></head><body>
<h1>Upcoming bookings</h1><p>Call or WhatsApp the customer, then mark the request. Cancelling frees the time.</p>
<div class="scroll"><table><tr><th>Date &amp; time</th><th>Customer</th><th>Service</th><th>Stylist</th><th>Status</th><th></th></tr>
${rows.map(r => `<tr><td>${r.date}<br>${toTime(r.start)}–${toTime(r.finish)}</td><td>${esc(r.name)}<br><a href="tel:+91${r.phone}">${r.phone}</a> · <a href="https://wa.me/91${r.phone}" target="_blank" rel="noopener">WhatsApp</a><br><small>${esc(r.notes)}</small></td><td>${esc(r.service_name)}<br><small>${r.reference}</small></td><td>${esc(stylistName(r.stylist))}</td><td class="${r.status}">${r.status}</td><td>${r.status === 'pending' ? action(r.id, 'confirmed', 'Confirm') : ''}${r.status !== 'cancelled' ? action(r.id, 'cancelled', 'Cancel') : ''}</td></tr>`).join('') || '<tr><td colspan="6">No upcoming bookings.</td></tr>'}
</table></div><h2>Enquiries</h2><div class="scroll"><table><tr><th>Received (UTC)</th><th>Name</th><th>Mobile</th><th>Message</th></tr>
${enquiries.map(e => `<tr><td>${e.created}</td><td>${esc(e.name)}</td><td><a href="tel:+91${e.phone}">${e.phone}</a></td><td>${esc(e.message)}</td></tr>`).join('') || '<tr><td colspan="4">No enquiries yet.</td></tr>'}
</table></div></body></html>`;
}
