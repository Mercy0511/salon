const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

/* ---------- theme ---------- */
const themeMeta = $('meta[name=theme-color]');
const paintMeta = () => themeMeta.setAttribute('content', root.dataset.theme === 'dark' ? '#141010' : '#FBF6EE');
paintMeta();
let themeTimer;
$('[data-theme-toggle]').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.classList.add('theming');
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { /* not persisted */ }
  paintMeta();
  clearTimeout(themeTimer); themeTimer = setTimeout(() => root.classList.remove('theming'), 600);
});

/* ---------- header, menu, nav indicator ---------- */
const head = $('.site-head'), menuBtn = $('.menu-btn'), menu = $('#menu'), line = $('.nav-line');
const setMenu = open => {
  menuBtn.setAttribute('aria-expanded', open); menu.classList.toggle('open', open);
  root.style.overflow = open ? 'hidden' : '';
  $('#main').inert = open; $('.site-foot').inert = open;
};
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
matchMedia('(min-width:1181px)').addEventListener('change', () => setMenu(false));
const current = $(':scope > a[aria-current]', menu);
const moveLine = a => { line.style.width = a ? a.offsetWidth + 'px' : '0'; if (a) line.style.transform = `translateX(${a.offsetLeft}px)`; };
$$(':scope > a:not(.btn)', menu).forEach(a => { a.addEventListener('mouseenter', () => moveLine(a)); a.addEventListener('focus', () => moveLine(a)); });
menu.addEventListener('mouseleave', () => moveLine(current));
document.fonts.ready.then(() => moveLine(current));
addEventListener('resize', () => moveLine(current));

/* ---------- reveal and parallax ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach(n => io.observe(n));
const layers = $$('[data-speed]');
let ticking = false;
function parallax() {
  ticking = false;
  head.classList.toggle('scrolled', scrollY > 30);
  if (still.matches || innerWidth < 961) return layers.forEach(n => (n.style.translate = ''));
  for (const n of layers) {
    const r = n.parentElement.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    n.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) * -n.dataset.speed).toFixed(1)}px`;
  }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
addEventListener('resize', parallax);
parallax();

/* ---------- home: service index, offers ---------- */
const items = $$('.index li');
items.forEach(li => ['mouseenter', 'focusin'].forEach(ev => li.addEventListener(ev, () => items.forEach(x => x.classList.toggle('on', x === li)))));
const offers = $$('.offer');
offers.forEach(o => $('.offer-tab', o).addEventListener('click', () => {
  offers.forEach(x => { x.classList.toggle('open', x === o); $('.offer-tab', x).setAttribute('aria-expanded', x === o); });
  $('a', o).focus({ preventScroll: true });
}));

/* ---------- tabs (before/after and booking categories) ---------- */
$$('.tabs').forEach(group => group.addEventListener('click', e => {
  const btn = e.target.closest('[data-tab]');
  if (!btn) return;
  const scope = group.closest('.step, .tf');
  $$('[data-tab]', group).forEach(b => b.setAttribute('aria-pressed', b === btn));
  $$('[data-pane]', scope).forEach(p => (p.hidden = p.dataset.pane !== btn.dataset.tab));
}));
$$('.ba input').forEach(r => r.addEventListener('input', () => r.parentElement.style.setProperty('--x', r.value + '%')));

/* ---------- services page: sticky image follows the hovered service, scrollspy ---------- */
$$('.chapter').forEach(ch => {
  const pic = $('.frame img', ch), original = pic.getAttribute('src');
  $$('.row', ch).forEach(row => row.addEventListener('mouseenter', () => {
    const src = row.dataset.img || original;
    if (pic.getAttribute('src') === src) return;
    pic.classList.add('swap'); setTimeout(() => { pic.src = src; pic.classList.remove('swap'); }, 200);
  }));
});
const spyLinks = $$('.subnav a');
if (spyLinks.length) {
  const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && spyLinks.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id))), { rootMargin: '-35% 0px -60% 0px' });
  $$('.chapter').forEach(c => spy.observe(c));
}

/* ---------- gallery ---------- */
const tiles = $$('.tile');
$$('[data-filter]').forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.filter;
  const apply = () => {
    $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
    tiles.forEach(t => { t.hidden = f !== 'all' && t.dataset.cat !== f; t.classList.add('in'); });
    $('.ba-set').hidden = f !== 'all' && f !== 'ba';
    $('.masonry').hidden = f === 'ba';
  };
  document.startViewTransition && !still.matches ? document.startViewTransition(apply) : apply();
}));
const box = $('.lightbox');
if (box) {
  let i = 0, startX = 0;
  const visible = () => tiles.filter(t => !t.hidden);
  const show = n => { const v = visible(); i = (n + v.length) % v.length; const t = v[i]; const pic = $('img', box); pic.src = t.dataset.full; pic.alt = t.dataset.caption; $('figcaption', box).textContent = `${t.dataset.caption} · ${i + 1} of ${v.length}`; };
  tiles.forEach(t => t.addEventListener('click', () => { show(visible().indexOf(t)); box.showModal(); }));
  $('[data-close]', box).onclick = () => box.close();
  $('[data-prev]', box).onclick = () => show(i - 1);
  $('[data-next]', box).onclick = () => show(i + 1);
  box.addEventListener('click', e => e.target === box && box.close());
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  box.addEventListener('touchstart', e => (startX = e.touches[0].clientX), { passive: true });
  box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - startX; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); });
}

/* ---------- search ---------- */
const search = $('.search'), input = $('input', search), results = $('.results', search), searchStatus = $('.search-status', search);
let index = null;
const norm = s => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N} ]/gu, ' ');
async function runSearch() {
  const words = norm(input.value).split(' ').filter(Boolean);
  results.textContent = ''; searchStatus.textContent = '';
  if (!words.length) return;
  if (!index) {
    searchStatus.textContent = 'Searching…';
    try { const r = await fetch('/api/search-index'); if (!r.ok) throw 0; index = await r.json(); }
    catch { searchStatus.textContent = 'Search is unavailable right now. Please try again.'; return; }
    return runSearch();
  }
  const found = index.map(item => {
    const title = norm(item.title), all = `${title} ${norm(item.text)} ${item.type.toLowerCase()}`;
    if (!words.every(w => all.includes(w))) return null;
    const score = words.reduce((s, w) => s + (title.includes(w) ? 10 : 1) + (title.startsWith(w) ? 5 : 0), item.type === 'Service' ? 2 : 0);
    return { ...item, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
  results.textContent = '';
  searchStatus.textContent = found.length ? `${found.length} result${found.length > 1 ? 's' : ''}` : 'No results';
  if (!found.length) return results.append(el('li', { className: 'empty' }, el('b', { textContent: 'Nothing matches, yet.' }), el('p', { className: 'note', textContent: 'Try “bridal”, “facial” or “hair”, or ask us directly.' }), el('a', { href: '/contact#enquiry', textContent: 'Send an enquiry' })));
  results.append(...found.map(r => el('li', {}, el('a', { href: r.url }, el('small', { textContent: r.type }), el('span', {}, el('b', { textContent: r.title }), el('span', { textContent: r.text }))))));
}
const openSearch = () => { if (search.open) return; setMenu(false); search.showModal(); root.style.overflow = 'hidden'; input.focus(); input.select(); };
const closeSearch = () => {
  if (!search.open) return;
  search.classList.add('closing');
  setTimeout(() => { search.close(); search.classList.remove('closing'); }, still.matches ? 0 : 230);
};
search.addEventListener('close', () => (root.style.overflow = ''));
search.addEventListener('cancel', e => { e.preventDefault(); closeSearch(); });
$('[data-search]').addEventListener('click', openSearch);
$('[data-search-close]').addEventListener('click', closeSearch);
results.addEventListener('click', e => e.target.closest('a') && closeSearch());
input.addEventListener('input', runSearch);
input.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeSearch(); } if (e.key === 'Enter') $('a', results)?.click(); if (e.key === 'ArrowDown') { e.preventDefault(); $('a', results)?.focus(); } });
$$('.suggest button', search).forEach(b => b.addEventListener('click', () => { input.value = b.textContent; runSearch(); input.focus(); }));
addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSearch(); }
});

/* ---------- WhatsApp not configured ---------- */
let toastTimer;
const noWa = () => { const t = $('.toast'); t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 5000); };
document.addEventListener('click', e => e.target.closest('[data-nowa]') && noWa());

/* ---------- forms ---------- */
const values = f => Object.fromEntries(new FormData(f));
const rules = {
  service: v => (v ? '' : 'Please choose a service.'),
  date: v => (v ? '' : 'Please choose a date.'),
  time: v => (v ? '' : 'Please choose a time.'),
  name: v => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
  phone: v => (/^(\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/.test(v.trim()) ? '' : 'Enter a valid 10-digit Indian mobile number.'),
  message: v => (v.trim().length >= 5 ? '' : 'Please write a short message.'),
};
function setError(form, name, msg) {
  const slot = $(`[data-field="${name}"] .err, [data-err="${name}"]`, form);
  if (slot) slot.textContent = msg;
  $(`[data-field="${name}"] :is(input,textarea)`, form)?.setAttribute('aria-invalid', !!msg);
}
function validate(form, names) {
  const v = values(form);
  const bad = names.filter(n => { const msg = rules[n](v[n] || ''); setError(form, n, msg); return msg; });
  if (bad.length) $(`[data-field="${bad[0]}"] :is(input,textarea)`, form)?.focus();
  return !bad.length;
}
const status = (form, text, ok) => { const s = $('.status', form); s.textContent = text; s.className = 'status ' + (ok ? 'ok' : 'bad'); };
async function post(url, data) {
  let res;
  try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(15000) }); }
  catch { throw { message: 'We could not reach the salon system. Nothing was saved. Please try again.' }; }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw { message: body.error || 'Something went wrong. Nothing was saved.', fields: body.fields, code: res.status };
  return body;
}
async function busy(btn, work) {
  const label = btn.textContent; btn.disabled = true; btn.classList.add('loading'); btn.textContent = 'Sending';
  try { await work(); } finally { btn.disabled = false; btn.classList.remove('loading'); btn.textContent = label; }
}

const enquiry = $('[data-enquiry]');
enquiry?.addEventListener('submit', e => {
  e.preventDefault();
  if (!validate(enquiry, ['name', 'phone', 'message'])) return;
  busy($('button', enquiry), async () => {
    try { await post('/api/enquiries', values(enquiry)); enquiry.reset(); status(enquiry, 'Thank you. Your enquiry has been saved and the salon will get back to you.', true); }
    catch (err) { Object.entries(err.fields || {}).forEach(([k, m]) => setError(enquiry, k, m)); status(enquiry, err.message, false); }
  });
});

/* ---------- booking wizard ---------- */
const booking = $('[data-booking]');
if (booking) {
  const steps = $$('.step', booking), dots = $$('.progress li'), slots = $('.slots', booking), dateField = booking.elements.date;
  const checks = { 1: ['service'], 2: ['date'], 3: ['time'], 4: ['name', 'phone'] };
  let at = 1, reached = 1, cal = null, month = '';
  const pad = n => String(n).padStart(2, '0');
  const fmtTime = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`; };
  const fmtDate = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const checked = n => $(`input[name=${n}]:checked`, booking);

  function go(n, scroll = true) {
    at = n; reached = Math.max(reached, n);
    steps.forEach(s => (s.hidden = +s.dataset.step !== n));
    dots.forEach((d, i) => {
      const step = i + 1;
      step === n ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current');
      d.classList.toggle('past', step < n);
      $('button', d).disabled = n === 6 || step >= 6 || step > reached || step === n;
    });
    if (n === 2) drawCalendar();
    if (n === 3) loadSlots();
    if (n === 5) drawReview($('.step[data-step="5"] .review', booking), true);
    if (scroll) {
      $('.progress').scrollIntoView({ block: 'start' });
      const target = n === 6 ? steps[5] : $('legend', steps[n - 1]);
      target.tabIndex = -1; target.focus({ preventScroll: true });
    }
  }
  // Moving forward is only allowed when every earlier step is complete.
  function advance(to) {
    for (let s = 1; s < to; s++) {
      if (!checks[s]) continue;
      const v = values(booking);
      if (checks[s].some(n => rules[n](v[n] || ''))) { if (at !== s) go(s); validate(booking, checks[s]); return; }
    }
    go(to);
  }
  booking.addEventListener('click', e => {
    if (e.target.closest('[data-next]')) advance(at + 1);
    if (e.target.closest('[data-back]')) go(at - 1);
    const edit = e.target.closest('[data-edit]'); if (edit) go(+edit.dataset.edit);
  });
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => advance(+b.dataset.goto)));

  booking.addEventListener('change', e => {
    const n = e.target.name;
    if (rules[n]) setError(booking, n, '');
    // A different service or stylist changes which times are free.
    if (n === 'service' || n === 'stylist') { slots.textContent = ''; reached = Math.min(reached, n === 'service' ? 1 : 2); go(at, false); }
  });

  async function loadCalendar() {
    try { const r = await fetch('/api/calendar'); if (!r.ok) throw 0; cal = await r.json(); month = (dateField.value || cal.min).slice(0, 7); }
    catch { cal = null; }
  }
  async function drawCalendar() {
    const grid = $('.cal-grid', booking);
    if (!cal) { await loadCalendar(); if (!cal) { grid.replaceChildren(el('p', { className: 'note', textContent: 'The calendar could not load. Check your connection and go back one step to retry.' })); return; } }
    const [y, m] = month.split('-').map(Number);
    $('.cal-head strong', booking).textContent = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    $('[data-month="-1"]', booking).disabled = month <= cal.min.slice(0, 7);
    $('[data-month="1"]', booking).disabled = month >= cal.max.slice(0, 7);
    const cells = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => el('abbr', { textContent: d }));
    for (let i = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); i > 0; i--) cells.push(el('span'));
    for (let d = 1; d <= new Date(Date.UTC(y, m, 0)).getUTCDate(); d++) {
      const date = `${month}-${pad(d)}`, weekday = new Date(date + 'T00:00:00Z').getUTCDay();
      const btn = el('button', { type: 'button', textContent: d, disabled: date < cal.min || date > cal.max || cal.closedDays.includes(weekday) || cal.holidays.includes(date) });
      btn.dataset.date = date;
      btn.setAttribute('aria-label', fmtDate(date)); btn.setAttribute('aria-pressed', date === dateField.value);
      btn.onclick = () => { dateField.value = date; setError(booking, 'date', ''); slots.textContent = ''; reached = 2; go(2, false); };
      cells.push(btn);
    }
    grid.replaceChildren(...cells);
    if (document.activeElement === document.body) $('[aria-pressed=true]', grid)?.focus({ preventScroll: true });
  }
  $$('[data-month]', booking).forEach(b => b.addEventListener('click', () => {
    if (!cal) return;
    const [y, m] = month.split('-').map(Number);
    month = new Date(Date.UTC(y, m - 1 + +b.dataset.month, 1)).toISOString().slice(0, 7);
    drawCalendar();
  }));

  let seq = 0;
  async function loadSlots() {
    const { service, stylist, date, time } = values(booking), mine = ++seq;
    const note = t => slots.replaceChildren(el('p', { className: 'note', textContent: t }));
    slots.replaceChildren(el('div', { className: 'slot-grid' }, ...Array.from({ length: 10 }, () => el('div', { className: 'skeleton' }))));
    slots.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch('/api/availability?' + new URLSearchParams({ service, stylist, date }));
      const body = await res.json();
      if (mine !== seq) return;
      if (!res.ok) return note(body.error);
      if (!body.slots.length) return note('No times are left on this date. Go back and try another day or stylist.');
      const groups = [['Morning', t => t < '12:00'], ['Afternoon', t => t >= '12:00' && t < '16:00'], ['Evening', t => t >= '16:00']];
      slots.replaceChildren(...groups.map(([name, test]) => {
        const list = body.slots.filter(test);
        if (!list.length) return '';
        return el('div', { className: 'slot-group' }, el('p', { textContent: name }), el('div', { className: 'slot-grid' }, ...list.map(t => el('label', {}, el('input', { type: 'radio', name: 'time', value: t, checked: t === time }), el('span', { textContent: fmtTime(t) })))));
      }).filter(Boolean));
    } catch { if (mine === seq) note('Times could not load. Check your connection, then go back and continue again.'); }
    finally { if (mine === seq) slots.removeAttribute('aria-busy'); }
  }

  function details() {
    const v = values(booking), s = checked('service');
    return { ...v, serviceName: s?.dataset.name, duration: s?.dataset.meta, stylistName: checked('stylist').dataset.name };
  }
  function drawReview(dl, editable, reference) {
    const d = details();
    const rows = [['Service', `${d.serviceName} · ${d.duration}`, 1], ['Date', fmtDate(d.date), 2], ['Stylist', d.stylistName, 2], ['Time', fmtTime(d.time), 3], ['Name', d.name, 4], ['Mobile', d.phone, 4], d.notes && ['Notes', d.notes, 4], reference && ['Reference', reference]].filter(Boolean);
    dl.replaceChildren(...rows.map(([k, val, step]) => {
      const row = el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: val }));
      if (editable) { const b = el('button', { type: 'button', textContent: 'Edit' }); b.dataset.edit = step; b.setAttribute('aria-label', `Edit ${k}`); row.append(b); }
      return row;
    }));
  }
  const message = d => [`Appointment request – ${booking.dataset.salon}`, d.reference && `Reference: ${d.reference}`, `Name: ${d.name}`, `Mobile: ${d.phone}`, `Service: ${d.serviceName}`, `Stylist: ${d.stylistName}`, `Date: ${fmtDate(d.date)}`, `Time: ${fmtTime(d.time)}`, d.notes && `Notes: ${d.notes}`].filter(Boolean).join('\n');
  const openWa = d => booking.dataset.wa ? window.open(`https://wa.me/${booking.dataset.wa}?text=${encodeURIComponent(message(d))}`, '_blank', 'noopener') : noWa();
  $('[data-wa-send]', booking).onclick = () => openWa(details());

  booking.addEventListener('submit', e => {
    e.preventDefault();
    if (at < 5) return advance(at + 1); // Enter key moves one step
    if (at !== 5) return;
    busy($('[type=submit]', booking), async () => {
      status(booking.querySelector('[data-step="5"]'), '', true);
      try {
        const { reference } = await post('/api/bookings', values(booking));
        const d = { ...details(), reference };
        drawReview($('.done .review', booking), false, reference);
        $('[data-wa-confirm]', booking).onclick = () => openWa(d);
        go(6);
      } catch (err) {
        if (err.code === 409) { const t = checked('time'); if (t) t.checked = false; reached = 3; go(3); setError(booking, 'time', err.message); return; }
        status(booking.querySelector('[data-step="5"]'), [err.message, ...Object.values(err.fields || {})].join(' '), false);
      }
    });
  });

  loadCalendar();
  if (checked('service')) go(2, false);
}
