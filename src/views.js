import { existsSync } from 'node:fs';
import { business as B, hours, categories, allServices, findService, team, packages, testimonials, faqs } from './content.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const safeUrl = u => (/^https:\/\//i.test(u || '') ? esc(u) : '');
const PUB = new URL('../public/', import.meta.url);

// ---------- images: owner's photos > downloaded stock > built-in imagery ----------
function photo(key) {
  for (const [dir, kind] of [['photos', 'own'], ['stock', 'stock']])
    for (const e of ['webp', 'jpg', 'jpeg', 'png']) if (existsSync(new URL(`${dir}/${key}.${e}`, PUB))) return { src: `/${dir}/${key}.${e}`, kind };
  return { src: `/img/${key}.jpg`, kind: 'demo' };
}
const NOTE = { own: '', stock: ' (stock photo)', demo: ' (illustrative image)' };
const img = (key, alt, extra = 'loading="lazy"') => { const p = photo(key); return `<img src="${p.src}" alt="${esc(alt + NOTE[p.kind])}" ${extra} decoding="async">`; };
const serviceImg = s => photo(`service-${s.slug}`).kind === 'own' ? `service-${s.slug}` : `cat-${(s.category || findService(s.slug).category).id}`;

// ---------- small parts ----------
const price = p => p == null ? '<span class="price ask">Price on request</span>' : `<span class="price">₹${Number(p).toLocaleString('en-IN')}</span>`;
const dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`;
const fmtTime = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hoursText = () => `${fmtTime(hours.open)} – ${fmtTime(hours.close)}${hours.closedDays.length ? `, closed ${hours.closedDays.map(d => DAYS[d]).join(', ')}` : ', all week'}${hours.confirmed ? '' : ' (to be confirmed)'}`;

const waDigits = () => (/^\d{11,15}$/.test(B.whatsapp) ? B.whatsapp : '');
const waLink = (text, label, cls = 'btn btn-line', extra = '') => waDigits()
  ? `<a class="${cls}" ${extra} href="https://wa.me/${waDigits()}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${label}</a>`
  : `<button type="button" class="${cls}" ${extra} data-nowa>${label}</button>`;
const directions = () => safeUrl(B.mapsDirectionsUrl) || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(B.address || `beauty parlour ${B.city}`)}`;

const ICON = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  sun: '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
  moon: '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.500-1.300A9 9 0 1 0 12 3z"/><path d="M8.500 8.200c.5-.8 1.200-.6 1.600.3l.6 1.500-.8 1c.8 1.600 1.700 2.500 3.300 3.200l.9-1 1.700.8c.2 1.300-1 2-2.100 1.800-3-.4-5.800-3.400-6-5.600 0-.8.300-1.500.8-2z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
};
const arrowLink = (href, label, extra = '') => `<a class="arrow" href="${href}" ${extra}><span>${label}</span>${ICON.arrow}</a>`;
const eyebrow = t => `<p class="eyebrow">${t}</p>`;
const seal = (text, href) => `<a class="seal" href="${href}" aria-label="${text}"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="c" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><text><textPath href="#c" textLength="270">${text} · ${text} ·</textPath></text></svg>${ICON.arrow}</a>`;

const social = () => [['Instagram', B.instagram], ['Facebook', B.facebook]].filter(([, u]) => safeUrl(u)).map(([n, u]) => `<a href="${safeUrl(u)}" target="_blank" rel="noopener">${n}</a>`).join('');

// Only details that have been filled in are listed.
const contactList = () => `<dl class="contact-list">${[
  ['Address', B.address ? esc(B.address) : `${B.city}, Tamil Nadu, India`],
  ['Phone', B.phone && `<a href="tel:${esc(B.phone.replace(/[^\d+]/g, ''))}">${esc(B.phone)}</a>`],
  ['WhatsApp', waDigits() && waLink('Hello, I would like to know more about your services.', '+' + waDigits(), 'text-btn')],
  ['Email', B.email && `<a href="mailto:${esc(B.email)}">${esc(B.email)}</a>`],
  ['Hours', hoursText()],
].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${B.phone || waDigits() || B.email ? '' : '<p class="note">To reach us, use the <a href="/contact#enquiry">enquiry form</a>.</p>'}`;

const map = () => safeUrl(B.mapsEmbedUrl)
  ? `<iframe class="map" src="${safeUrl(B.mapsEmbedUrl)}" title="Map to ${esc(B.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`
  : `<a class="map map-art" href="${directions()}" target="_blank" rel="noopener"><span><em>${B.city}</em>Open in Google Maps</span></a>`;

const pageHero = ({ kicker, title, text, image }) => `<section class="page-hero${image ? ' has-img' : ''}"><div class="wrap"><div class="ph-text">${eyebrow(kicker)}<h1>${title}</h1><p>${text}</p></div>${image ? `<div class="ph-img" data-speed="0.06">${img(image, kicker, 'fetchpriority="high"')}</div>` : ''}</div></section>`;

const cta = (title = 'Your hour <em>awaits.</em>') => `<section class="cta"><div class="cta-bg" data-speed="0.12">${img('cta', 'Studio atmosphere')}</div><div class="wrap reveal">${eyebrow('Reservations')}<h2>${title}</h2><p>Choose a service and a time. The salon will confirm with you.</p><div class="actions"><a class="btn btn-gold" href="/booking">Book Appointment</a>${waLink('Hello, I would like to book an appointment.', 'Ask on WhatsApp', 'btn btn-light')}</div></div></section>`;

const beforeAfter = (key, title) => `<figure class="ba"><div class="ba-frame">
${img(`after-${key}`, `${title} after`)}<div class="ba-before">${img(`before-${key}`, `${title} before`)}</div>
<span class="ba-tag left">Before</span><span class="ba-tag right">After</span>
<input type="range" min="0" max="100" value="50" aria-label="Reveal before and after: ${title}"><i class="ba-bar"></i></div>
<figcaption>${title}<span>${photo(`before-${key}`).kind === 'own' ? 'Shared with permission' : 'Demonstration only, not a client result'}</span></figcaption></figure>`;

const stars = n => `<span class="stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
const reviews = () => testimonials.length ? `<div class="quotes">${testimonials.map(t => `<blockquote class="reveal">${stars(Math.min(5, Math.max(1, t.rating | 0)))}<p>${esc(t.text)}</p><footer>${esc(t.name)}${t.service ? ` · ${esc(t.service)}` : ''}</footer></blockquote>`).join('')}</div>` : '';
const reviewLink = () => safeUrl(B.googleReviews) ? `<a class="btn btn-line" href="${safeUrl(B.googleReviews)}" target="_blank" rel="noopener">Read our Google Reviews</a>` : '';

const MOMENTS = [
  ['The welcome', 'You tell us about the occasion, your skin, your hair and what you have loved or disliked before.', 'cat-other'],
  ['The plan', 'We suggest what suits you and explain the time and cost before anything begins.', 'welcome'],
  ['The ritual', 'Clean tools, fresh linen and an unhurried pair of hands.', 'cat-skin'],
  ['The reveal', 'A look in good light, small adjustments, and care notes to take home.', 'cat-hair'],
];
const experience = () => `<section class="sec experience"><div class="wrap"><div class="sec-head split-head reveal"><div>${eyebrow('The experience')}<h2>A visit, in <em>four movements</em></h2></div><p>What every appointment is designed to feel like, from the door to the mirror.</p></div>
<ol class="moments">${MOMENTS.map(([t, d, k], i) => `<li class="reveal"><div class="moment-img">${img(k, t)}</div><b>0${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
${reviews()}${reviewLink() ? `<p class="center">${reviewLink()}</p>` : ''}</div></section>`;

const offersAccordion = () => `<div class="offers">${packages.map((p, i) => `<article class="offer${i ? '' : ' open'}">
<button type="button" class="offer-tab" aria-expanded="${!i}"><i>0${i + 1}</i><span>${p.name}</span></button>
<div class="offer-body"><span class="badge">${p.badge}</span>${eyebrow(p.group)}<h3>${p.name}</h3><ul>${p.items.map(x => `<li>${x}</li>`).join('')}</ul><div class="offer-buy">${price(p.price)}<a class="btn btn-gold" href="/booking?service=pkg-${p.id}">Request</a></div></div></article>`).join('')}</div>`;

const GALLERY = [['bridal', 'Bridal makeup'], ['hair', 'Hair transformations'], ['facial', 'Facial treatments'], ['nails', 'Nail art'], ['interior', 'Salon interior']];
const tile = (key, cat, label) => { const p = photo(key); return `<button type="button" class="tile reveal" data-cat="${cat}" data-full="${p.src}" data-caption="${label}${NOTE[p.kind]}">${img(key, label)}<span>${label}</span></button>`; };

const field = (id, name, label, input) => `<div class="field" data-field="${name}"><label for="${id}">${label}</label>${input}<small class="err"></small></div>`;
const enquiry = () => `<form class="form" data-enquiry novalidate id="enquiry">
${field('e-name', 'name', 'Your name', '<input id="e-name" name="name" autocomplete="name" required maxlength="60">')}
${field('e-phone', 'phone', 'Mobile number', '<input id="e-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="16">')}
<div class="wide">${field('e-msg', 'message', 'Message', '<textarea id="e-msg" name="message" rows="4" required maxlength="1000"></textarea>')}</div>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="wide"><button class="btn btn-gold">Send enquiry</button><p class="status" role="status"></p></div></form>`;

const faqList = list => `<div class="faq">${list.map(([q, a]) => `<details class="reveal"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const timeline = () => `<ol class="timeline">${[['2–3 months before', 'Consultation and the start of your skin-care plan.'], ['1 month before', 'Makeup and hair trial with your jewellery and colour references.'], ['1 week before', 'Facial, nails and grooming. No new treatments now.'], ['The day', 'Unhurried preparation, drape and a last look in natural light.']].map(([t, d]) => `<li class="reveal"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`;

const serviceRow = (s, i) => `<article class="row reveal" id="${s.slug}" data-img="${photo(serviceImg(s)).src}">
<span class="row-n">${String(i + 1).padStart(2, '0')}</span>
<div class="row-main"><h3><a href="/services/${s.slug}">${s.name}</a></h3><p>${s.summary}</p></div>
<div class="row-meta"><span>${dur(s.minutes)}</span>${price(s.price)}</div>
<a class="round" href="/booking?service=${s.slug}" aria-label="Book ${s.name}">Book</a></article>`;

// ---------- pages ----------
const pages = {
  '/': () => ({
    title: `Beauty Parlour in Tirunelveli | Bridal Makeup, Hair & Skin | ${B.name}`,
    desc: 'Premium beauty parlour in Tirunelveli for bridal makeup, hair care, facials and nails. Book your appointment online.',
    body: `<section class="hero"><div class="wrap">
<p class="hero-side" aria-hidden="true">Bridal · Hair · Skin · Nails</p>
<div class="hero-copy">${eyebrow(`The ${B.city} edit — N° 01`)}<h1><span>Discover</span> <span>your most</span> <span><em>beautiful</em> self.</span></h1><p>Bridal artistry, hair and skin rituals in a calm, unhurried studio.</p><div class="actions"><a class="btn btn-gold" href="/booking">Book Appointment</a><a class="btn btn-line" href="/services">Explore Services</a></div></div>
<div class="hero-art"><div class="hero-main" data-speed="0.05">${img('hero', 'Bridal beauty', 'fetchpriority="high"')}</div><div class="hero-oval" data-speed="-0.08">${img('hero-detail', 'Beauty detail')}</div>${seal('Reserve your date', '/booking')}</div>
</div></section>
<div class="ribbon" aria-hidden="true"><div>${Array(2).fill(['Muhurtham makeup', 'Hydra facial', 'Hair spa', 'Nail artistry', 'Saree draping', 'Reception looks'].map(x => `<span>${x}</span><i>✦</i>`).join('')).join('')}</div></div>
<section class="sec intro"><div class="wrap"><p class="statement reveal">A studio for <span class="pill">${img('cat-makeup', 'Makeup')}</span> brides, for <em>celebrations</em>, and for the quiet <span class="pill">${img('cat-skin', 'Skin care')}</span> afternoon that belongs only to you.</p>
<div class="intro-grid"><figure class="reveal i1">${img('welcome', 'The studio')}<figcaption>The studio, ${B.city}</figcaption></figure><div class="reveal i2">${eyebrow('Our house')}<h2>Beauty, with time taken over it.</h2><p>Every appointment begins with a conversation: what you like, what your skin and hair need, and what the occasion asks for.</p>${arrowLink('/about', 'Our story')}</div><figure class="reveal i3" data-speed="-0.05">${img('about', 'Products')}</figure></div></div></section>
<section class="sec atelier"><div class="wrap"><div class="sec-head reveal">${eyebrow('The services')}<h2>Choose your <em>ritual</em></h2></div>
<div class="index"><ul>${categories.map((c, i) => `<li class="${i ? '' : 'on'}" data-i="${i}"><a href="/services#${c.id}"><i>0${i + 1}</i><span>${c.name}</span></a><div class="index-card">${img(`cat-${c.id}`, c.name)}<p>${c.intro}</p><p class="chips">${c.services.slice(0, 4).map(s => `<a href="/services/${s.slug}">${s.name}</a>`).join('')}</p></div></li>`).join('')}</ul></div></div></section>
<section class="bridal-ed"><p class="giant" aria-hidden="true" data-speed="0.18">Muhurtham</p><div class="wrap"><div class="be-photos"><figure class="be-a reveal">${img('bridal', 'Bridal look')}</figure><figure class="be-b reveal" data-speed="-0.07">${img('bridal-detail', 'Bridal detail')}</figure></div>
<div class="be-copy reveal">${eyebrow('The bridal house')}<h2>For the day every photograph will <em>remember.</em></h2><p>Muhurtham, engagement and reception looks, planned with you from first trial to final pleat.</p><div class="actions"><a class="btn btn-gold" href="/bridal">Explore bridal</a><a class="btn btn-light" href="/booking?service=bridal-makeup">Enquire your date</a></div></div></div></section>
<section class="sec"><div class="wrap"><div class="sec-head reveal">${eyebrow('Treatment highlights')}<h2>Worth making time for</h2></div><div class="stack">${[['hydra-facial', 'Skin that looks rested', 'cat-skin'], ['hair-spa', 'An hour of quiet for your hair', 'cat-hair'], ['nail-art', 'Small canvases, hand painted', 'cat-nails']].map(([slug, line, key], i) => { const s = findService(slug); return `<article class="panel p${i + 1}"><div class="panel-img">${img(key, s.name)}</div><div class="panel-copy"><b>0${i + 1}</b>${eyebrow(s.name)}<h3>${line}</h3><p>${s.summary} ${s.detail}</p><p class="facts"><span>${dur(s.minutes)}</span>${price(s.price)}</p><div class="actions"><a class="btn btn-gold" href="/booking?service=${slug}">Book</a>${arrowLink(`/services/${slug}`, 'Read more')}</div></div></article>`; }).join('')}</div></div></section>
<section class="sec transform"><div class="wrap tf"><div class="reveal">${eyebrow('Transformations')}<h2>Before, <em>and after</em></h2><p>Drag the line to compare. Client results appear here only with permission.</p><div class="tabs" role="group" aria-label="Choose comparison"><button type="button" aria-pressed="true" data-tab="hair">Hair</button><button type="button" aria-pressed="false" data-tab="skin">Skin</button></div></div><div class="reveal"><div data-pane="hair">${beforeAfter('hair', 'Hair ritual')}</div><div data-pane="skin" hidden>${beforeAfter('skin', 'Skin ritual')}</div></div></div></section>
${experience()}
<section class="sec offers-sec"><div class="wrap"><div class="sec-head split-head reveal"><div>${eyebrow('Offers &amp; packages')}<h2>Gathered <em>together</em></h2></div>${arrowLink('/offers', 'All packages')}</div>${offersAccordion()}</div></section>
<section class="sec gram"><div class="wrap"><div class="sec-head reveal">${eyebrow('From the studio')}<h2>Moments &amp; details</h2></div><div class="mosaic">${['bridal-1', 'nails-1', 'hair-2', 'facial-1', 'interior-1', 'bridal-3', 'nails-2'].map(k => `<a class="reveal" href="${safeUrl(B.instagram) || '/gallery'}"${safeUrl(B.instagram) ? ' target="_blank" rel="noopener"' : ''}>${img(`gallery-${k}`, 'Studio moment')}</a>`).join('')}</div><p class="center">${safeUrl(B.instagram) ? arrowLink(safeUrl(B.instagram), 'Follow on Instagram', 'target="_blank" rel="noopener"') : arrowLink('/gallery', 'View the gallery')}</p></div></section>
<section class="sec visit"><div class="wrap two"><div class="reveal">${eyebrow('Visit')}<h2>Find us in <em>${B.city}</em></h2>${contactList()}<div class="actions"><a class="btn btn-gold" href="${directions()}" target="_blank" rel="noopener">Get Directions</a><a class="btn btn-line" href="/contact">Contact us</a></div></div>${map()}</div></section>
${cta()}`,
  }),

  '/about': () => ({
    title: `About Our Beauty Studio in Tirunelveli | ${B.name}`, desc: 'The story, mission and professional standards of our Tirunelveli beauty studio.',
    body: `${pageHero({ kicker: 'About', title: 'A calmer kind of <em>beauty studio</em>', text: `Rooted in ${B.city}, shaped around the women who visit.`, image: 'about' })}
<section class="sec"><div class="wrap essay"><h2 class="reveal">Our story</h2><div class="reveal"><p class="lead">A salon visit should feel like time given back to you.</p><p>This studio is a place where a bride can plan without hurry, and where a regular guest is remembered. We work with the textures, skin tones and traditions of the women of southern Tamil Nadu, from temple jewellery and flower-dressed braids to soft contemporary reception looks.</p></div></div>
<div class="wrap diptych"><figure class="reveal">${img('welcome', 'Studio interior')}</figure><figure class="reveal" data-speed="-0.06">${img('cat-other', 'Details')}</figure></div></section>
<section class="sec deep"><div class="wrap two mv"><div class="reveal">${eyebrow('Mission')}<p>To help every guest leave feeling like herself, only <em>more assured.</em></p></div><div class="reveal">${eyebrow('Vision')}<p>To be the studio ${B.city} families trust for their <em>most important days.</em></p></div></div></section>
<section class="sec"><div class="wrap"><div class="sec-head reveal">${eyebrow('Professional standards')}<h2>How we work</h2></div><ol class="timeline">${[['Before', 'Consultation, patch tests where needed, and an honest view of what will work.'], ['During', 'Sanitised tools, single-use items where appropriate, and no rushing.'], ['After', 'Home-care guidance, and a follow-up if something is not right.'], ['Always', 'The price and time are explained before we begin.']].map(([t, d]) => `<li class="reveal"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>
${experience()}${cta()}`,
  }),

  '/services': () => ({
    title: `Hair, Facial, Makeup & Nail Services in Tirunelveli | ${B.name}`, desc: 'Browse hair, skin and facial, makeup, nail and finishing services with durations and prices.',
    body: `${pageHero({ kicker: 'Services', title: 'The service <em>menu</em>', text: 'Durations are typical and can vary with hair length and skin needs.' })}
<nav class="subnav" aria-label="Service categories">${categories.map(c => `<a href="#${c.id}">${c.name}</a>`).join('')}</nav>
${categories.map((c, n) => `<section class="chapter${n % 2 ? ' flip' : ''}" id="${c.id}"><div class="wrap"><div class="chapter-art"><div class="sticky"><div class="frame">${img(`cat-${c.id}`, c.name)}</div></div></div>
<div class="chapter-list"><div class="reveal">${eyebrow(`Chapter 0${n + 1}`)}<h2>${c.name}</h2><p class="lead">${c.intro}</p></div>${c.services.map((s, i) => serviceRow({ ...s, category: c }, i)).join('')}</div></div></section>`).join('')}${cta()}`,
  }),

  '/bridal': () => ({
    title: `Bridal Makeup in Tirunelveli | Muhurtham & Reception | ${B.name}`, desc: 'Bridal, engagement and reception makeup in Tirunelveli with hair styling, saree draping and pre-bridal skin care.',
    body: `<section class="bride-hero"><div class="bride-bg" data-speed="0.1">${img('bridal-wide', 'Bridal beauty', 'fetchpriority="high"')}</div><div class="wrap">${eyebrow(`Bridal makeup · ${B.city}`)}<h1>Your wedding day, <em>beautifully yourself.</em></h1><div class="actions"><a class="btn btn-gold" href="/booking?service=bridal-makeup">Request your date</a>${waLink('Hello, I would like to enquire about bridal makeup.', 'Enquire on WhatsApp', 'btn btn-light')}</div></div></section>
<section class="sec"><div class="wrap looks">${[['bridal-makeup', 'The Muhurtham', 'bridal'], ['engagement-makeup', 'The Engagement', 'cat-makeup'], ['reception-makeup', 'The Reception', 'bridal-detail']].map(([slug, name, key], i) => { const s = findService(slug); return `<article class="look reveal"><figure>${img(key, name)}</figure><div><b>Look 0${i + 1}</b><h2>${name}</h2><p>${s.summary} ${s.detail}</p><p class="facts"><span>${dur(s.minutes)}</span>${price(s.price)}</p><div class="actions"><a class="btn btn-gold" href="/booking?service=${slug}">Book</a>${arrowLink(`/services/${slug}`, 'Details')}</div></div></article>`; }).join('')}</div></section>
<section class="sec alt"><div class="wrap"><div class="sec-head reveal">${eyebrow('Your timeline')}<h2>From first hello <em>to final pin</em></h2></div>${timeline()}</div></section>
<section class="sec"><div class="wrap"><div class="sec-head reveal">${eyebrow('Complete the look')}<h2>Beside the makeup</h2></div>${['hd-makeup', 'saree-draping', 'bridal-skin-care'].map((x, i) => serviceRow(findService(x), i)).join('')}</div></section>
<section class="sec alt"><div class="wrap two"><div class="reveal">${eyebrow('The bridal package')}<h2>${packages[0].name}</h2><ul class="ticks">${packages[0].items.map(x => `<li>${x}</li>`).join('')}</ul><p class="facts">${price(packages[0].price)}</p><a class="btn btn-gold" href="/booking?service=pkg-${packages[0].id}">Request package</a></div>${faqList(faqs.slice(2, 4))}</div></section>${cta('Is your date <em>free?</em>')}`,
  }),

  '/gallery': () => ({
    title: `Bridal, Hair & Nail Art Gallery | Tirunelveli | ${B.name}`, desc: 'Gallery of bridal makeup, hair, facials, nail art and our salon interior.',
    body: `${pageHero({ kicker: 'Gallery', title: 'A look <em>inside</em>', text: GALLERY.some(([k]) => photo(`gallery-${k}-1`).kind !== 'own') ? 'These are demonstration images, not this studio’s client work.' : 'Work and moments from our studio.' })}
<section class="sec tight"><div class="wrap"><div class="filters" role="group" aria-label="Filter gallery">${[['all', 'All'], ...GALLERY, ['ba', 'Before & after']].map(([k, n], i) => `<button type="button" data-filter="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
<div class="masonry">${[1, 2, 3].flatMap(i => GALLERY.map(([k, n]) => tile(`gallery-${k}-${i}`, k, n))).join('')}</div>
<div class="two ba-set">${beforeAfter('hair', 'Hair ritual')}${beforeAfter('skin', 'Skin ritual')}</div></div></section>
<dialog class="lightbox" aria-label="Image preview"><button type="button" data-close aria-label="Close">×</button><button type="button" data-prev aria-label="Previous image">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" data-next aria-label="Next image">›</button></dialog>${cta()}`,
  }),

  '/team': () => ({
    title: `Our Stylists | Beauty Parlour in Tirunelveli | ${B.name}`, desc: 'Meet the makeup artists and stylists at our Tirunelveli beauty studio.',
    body: `${pageHero({ kicker: 'Our team', title: 'The hands <em>behind the work</em>', text: 'Choose a specialist when you book, or let us match you.' })}
<section class="sec"><div class="wrap team">${team.map(t => { const named = !/^stylist name$/i.test(t.name); return `<article class="member reveal"><div class="frame">${img(t.id, `${t.role} portrait`)}</div>${eyebrow(named ? t.role : 'Specialist')}<h2>${esc(named ? t.name : t.role)}</h2>${/^add a short/i.test(t.bio) ? '' : `<p>${esc(t.bio)}</p>`}<ul class="tags">${t.skills.map(x => `<li>${x}</li>`).join('')}</ul>${arrowLink(`/booking?stylist=${t.id}`, 'Book')}</article>`; }).join('')}</div></section>${cta()}`,
  }),

  '/offers': () => ({
    title: `Bridal & Beauty Packages in Tirunelveli | ${B.name}`, desc: 'Bridal, party, hair, skin and monthly beauty packages.',
    body: `${pageHero({ kicker: 'Packages', title: 'Rituals, <em>gathered together</em>', text: 'Package contents can be adjusted. Ask us for current offers and terms.' })}<section class="sec"><div class="wrap">${packages.map((p, i) => `<article class="pack reveal" id="${p.id}"><b>0${i + 1}</b><div><span class="badge">${p.badge}</span>${eyebrow(p.group)}<h2>${p.name}</h2></div><ul class="ticks">${p.items.map(x => `<li>${x}</li>`).join('')}</ul><div class="pack-buy">${price(p.price)}<a class="btn btn-line" href="/booking?service=pkg-${p.id}">Request package</a></div></article>`).join('')}</div></section>${cta()}`,
  }),

  '/testimonials': () => ({
    title: `Customer Reviews | ${B.name}, Tirunelveli`, desc: 'Reviews from guests of our Tirunelveli beauty studio.',
    body: `${pageHero({ kicker: 'Testimonials', title: 'In our guests’ <em>words</em>', text: testimonials.length ? 'Published with each guest’s permission.' : 'We publish only genuine reviews, with permission. The first ones are still to come.' })}<section class="sec tight"><div class="wrap">${reviews()}<p class="center">${reviewLink() || arrowLink('/contact#enquiry', 'Share your experience')}</p></div></section>${experience()}${cta()}`,
  }),

  '/faq': () => ({
    title: `FAQ | Booking & Services | ${B.name}, Tirunelveli`, desc: 'Answers about booking, bridal makeup, patch tests, changes and prices.',
    body: `${pageHero({ kicker: 'FAQ', title: 'Good <em>to know</em>', text: 'If your question is not here, send us a message.' })}<section class="sec"><div class="wrap narrow">${faqList(faqs)}<p class="center"><a class="btn btn-line" href="/contact#enquiry">Ask a question</a></p></div></section>${cta()}`,
    ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  }),

  '/contact': () => ({
    title: `Contact Our Beauty Parlour in Tirunelveli | ${B.name}`, desc: 'Address, phone, WhatsApp, opening hours, directions and enquiry form.',
    body: `${pageHero({ kicker: 'Contact', title: 'Come and <em>see us</em>', text: `${B.city}, Tamil Nadu, India`, image: 'welcome' })}<section class="sec"><div class="wrap two"><div class="reveal">${contactList()}<div class="actions"><a class="btn btn-gold" href="${directions()}" target="_blank" rel="noopener">Get Directions</a>${waLink('Hello, I have a question.', 'WhatsApp us')}</div>${social() ? `<p class="social">${social()}</p>` : ''}</div><div class="reveal"><h2>Send an enquiry</h2>${enquiry()}</div></div></section><section class="wrap map-wrap">${map()}</section>`,
  }),

  '/booking': q => {
    const want = q.get('package') ? `pkg-${q.get('package')}` : q.get('service');
    const sel = allServices.some(s => s.slug === want) || packages.some(p => `pkg-${p.id}` === want) ? want : '';
    const stylist = team.some(t => t.id === q.get('stylist')) ? q.get('stylist') : 'any';
    const choice = (value, name, minutes, p, key) => `<label class="pick"><input type="radio" name="service" value="${value}" data-name="${esc(name)}" data-meta="${dur(minutes)}"${value === sel ? ' checked' : ''}><span>${img(key, name)}<b>${name}</b><small>${dur(minutes)} · ${p == null ? 'Price on request' : '₹' + Number(p).toLocaleString('en-IN')}</small></span></label>`;
    const groups = [...categories.map(c => [c.id, c.name, c.services.map(s => choice(s.slug, s.name, s.minutes, s.price, `cat-${c.id}`))]), ['pkg', 'Packages', packages.map(p => choice(`pkg-${p.id}`, p.name, p.minutes || 180, p.price, 'bridal-detail'))]];
    const openGroup = (groups.find(([, , l]) => l.some(x => x.includes(`value="${sel}"`))) || groups[0])[0];
    const nav = (back, next, label = 'Continue') => `<div class="step-nav">${back ? '<button type="button" class="arrow back" data-back><span>Back</span></button>' : '<i></i>'}${next ? `<button type="button" class="btn btn-gold" data-next>${label}</button>` : ''}</div>`;
    return {
      title: `Book an Appointment | Beauty Parlour Tirunelveli | ${B.name}`, desc: 'Request a salon appointment online: choose service, date and time.',
      body: `<section class="book-page"><div class="wrap">
<header class="book-head">${eyebrow('Appointment')}<h1>Reserve your <em>time</em></h1></header>
<ol class="progress" aria-label="Booking steps">${['Service', 'Date', 'Time', 'Details', 'Review', 'Confirm'].map((s, i) => `<li${i ? '' : ' aria-current="step"'}><button type="button" data-goto="${i + 1}" disabled><i>${i + 1}</i><span>${s}</span></button></li>`).join('')}</ol>
<form class="wizard" data-booking novalidate data-wa="${waDigits()}" data-salon="${esc(B.name)}">
<fieldset class="step" data-step="1"><legend>Choose a service</legend><div class="tabs" role="group" aria-label="Category">${groups.map(([id, n]) => `<button type="button" data-tab="${id}" aria-pressed="${id === openGroup}">${n}</button>`).join('')}</div>${groups.map(([id, , list]) => `<div class="picks" data-pane="${id}"${id === openGroup ? '' : ' hidden'}>${list.join('')}</div>`).join('')}<p class="err" data-err="service" role="alert"></p>${nav(false, true)}</fieldset>
<fieldset class="step" data-step="2" hidden><legend>Select a date</legend><div class="date-grid"><div class="cal"><div class="cal-head"><button type="button" data-month="-1" aria-label="Previous month">‹</button><strong aria-live="polite"></strong><button type="button" data-month="1" aria-label="Next month">›</button></div><div class="cal-grid"><p class="note">Loading calendar…</p></div></div>
<div class="stylists"><p class="label">Preferred stylist</p>${[{ id: 'any', name: 'No preference', role: 'First available' }, ...team].map(t => { const named = !/^stylist name$/i.test(t.name); const n = named ? t.name : t.role; return `<label><input type="radio" name="stylist" value="${t.id}" data-name="${esc(n)}"${t.id === stylist ? ' checked' : ''}><span><b>${esc(n)}</b>${named ? `<small>${t.role}</small>` : ''}</span></label>`; }).join('')}</div></div><input type="hidden" name="date"><p class="err" data-err="date" role="alert"></p>${nav(true, true)}</fieldset>
<fieldset class="step" data-step="3" hidden><legend>Choose a time</legend><div class="slots" aria-live="polite"></div><p class="err" data-err="time" role="alert"></p>${nav(true, true)}</fieldset>
<fieldset class="step" data-step="4" hidden><legend>Your details</legend><div class="form">
${field('name', 'name', 'Your name', '<input id="name" name="name" autocomplete="name" maxlength="60">')}
${field('phone', 'phone', 'Mobile number', '<input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="16" placeholder="10-digit mobile">')}
<div class="wide">${field('notes', 'notes', 'Notes (optional)', '<textarea id="notes" name="notes" rows="3" maxlength="500" placeholder="Occasion, allergies, references"></textarea>')}</div></div><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">${nav(true, true, 'Review')}</fieldset>
<fieldset class="step" data-step="5" hidden><legend>Review your request</legend><dl class="review"></dl><p class="note">This is a request. It is confirmed when the salon contacts you. See our <a href="/privacy">Privacy Policy</a>.</p><p class="status" role="alert"></p>
<div class="step-nav"><button type="button" class="arrow back" data-back><span>Back</span></button><div class="actions"><button type="button" class="btn btn-line" data-wa-send>Send via WhatsApp only</button><button type="submit" class="btn btn-gold">Confirm request</button></div></div><p class="note right">WhatsApp only opens a message for you to send. It does not reserve the time here.</p></fieldset>
<div class="step done" data-step="6" hidden tabindex="-1"><svg class="tick" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28"/><path d="M18 31l8 8 17-18"/></svg>${eyebrow('Request received')}<h2>Thank you</h2><p>Your time is held as <strong>pending</strong>. The salon will contact you to confirm.</p><dl class="review"></dl><div class="actions"><button type="button" class="btn btn-gold" data-wa-confirm>Send details on WhatsApp</button><a class="btn btn-line" href="/booking">Book another</a></div></div>
</form><noscript><p>Online booking needs JavaScript. Please use the <a href="/contact">enquiry form</a>.</p></noscript></div></section>`,
    };
  },

  '/privacy': () => legal('Privacy Policy', [
    ['What we collect', 'When you send a booking request or enquiry we collect your name, mobile number, the service, date, time and any notes or message you write.'],
    ['Why we use it', 'To arrange and confirm appointments and to answer your questions. We do not sell your details.'],
    ['Where it is kept', 'Requests are stored in the salon’s website database, which only authorised staff can open. If you choose WhatsApp, your message is handled under WhatsApp’s own terms. An embedded map or external links are provided by their own services.'],
    ['In your browser', 'Your light or dark theme choice is remembered on your own device. No tracking cookies are set by this website.'],
    ['How long', 'Appointment and enquiry records are kept only as long as needed to run the salon and meet legal duties.'],
    ['Your choices', 'You may ask to see, correct or delete your details by contacting the salon.'],
    ['Photographs', 'We publish photographs or reviews of guests only with their permission, which may be withdrawn.'],
  ]),
  '/terms': () => legal('Terms of Use', [
    ['Appointments', 'An online submission is a request. It becomes an appointment only when the salon confirms it.'],
    ['Changes and cancellations', 'Please tell us as early as possible. Any deposit or cancellation charge will be told to you before it applies.'],
    ['Prices', 'Prices and durations may vary with hair length, products and requirements, and will be confirmed before the service.'],
    ['Health and safety', 'Tell us about allergies, pregnancy, skin or scalp conditions and recent treatments. We may decline a service that could harm you.'],
    ['Website content', 'Illustrative and stock images do not show actual results. Results differ from person to person.'],
  ]),
};
const legal = (name, sections) => ({
  title: `${name} | ${B.name}`, desc: `${name} for ${B.name}, ${B.city}.`,
  body: `${pageHero({ kicker: 'Legal', title: name, text: `How ${esc(B.name)} handles this website.` })}<section class="sec"><div class="wrap narrow prose">${sections.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join('')}</div></section>`,
});

function servicePage(slug) {
  const s = findService(slug);
  if (!s) return null;
  const c = s.category, i = allServices.findIndex(x => x.slug === slug);
  const prev = allServices.at(i - 1), next = allServices[(i + 1) % allServices.length];
  return {
    title: `${s.name} in Tirunelveli | ${B.name}`, desc: `${s.summary} Book ${s.name} in Tirunelveli.`,
    body: `<section class="detail"><div class="detail-art"><div class="sticky">${img(serviceImg(s), s.name, 'fetchpriority="high"')}</div></div><div class="detail-copy"><p class="crumbs"><a href="/services">Services</a> / <a href="/services#${c.id}">${c.name}</a></p><h1>${s.name}</h1><p class="lead">${s.summary}</p><p>${s.detail}</p>
<dl class="facts-table"><div><dt>Duration</dt><dd>${dur(s.minutes)}</dd></div><div><dt>Price</dt><dd>${price(s.price)}</dd></div><div><dt>Category</dt><dd>${c.name}</dd></div></dl>
<div class="actions"><a class="btn btn-gold" href="/booking?service=${s.slug}">Book this service</a>${waLink(`Hello, I would like to ask about ${s.name}.`, 'Ask on WhatsApp')}</div>
<h2>What to expect</h2><ol class="steps">${c.steps.map(x => `<li>${x}</li>`).join('')}</ol>
<nav class="pager" aria-label="More services">${arrowLink(`/services/${prev.slug}`, prev.name, 'rel="prev"')}${arrowLink(`/services/${next.slug}`, next.name, 'rel="next"')}</nav></div></section>${cta()}`,
  };
}

// ---------- search ----------
export function searchIndex() {
  const page = (title, url, text) => ({ type: 'Page', title, url, text });
  return [
    ...allServices.map(s => ({ type: 'Service', title: s.name, url: `/services/${s.slug}`, text: `${s.summary} ${s.detail} ${s.category.name}` })),
    ...packages.map(p => ({ type: 'Package', title: p.name, url: `/offers#${p.id}`, text: `${p.group} offer ${p.items.join(' ')}` })),
    ...faqs.map(([q, a]) => ({ type: 'Question', title: q, url: '/faq', text: a })),
    page('Bridal makeup studio', '/bridal', 'bride wedding muhurtham engagement reception saree trial timeline'),
    page('Gallery', '/gallery', 'photos before and after interior nail art hair'),
    page('Book an appointment', '/booking', 'booking reserve date time whatsapp schedule'),
    page('About us', '/about', 'story mission vision hygiene standards'),
    page('Our team', '/team', 'stylist makeup artist specialist staff'),
    page('Contact and directions', '/contact', `address phone email map hours timing location ${B.city}`),
    page('Testimonials', '/testimonials', 'reviews rating feedback'),
    page('Privacy Policy', '/privacy', 'data personal information'),
    page('Terms of Use', '/terms', 'cancellation prices conditions'),
  ];
}

export const paths = () => [...Object.keys(pages), ...allServices.map(s => `/services/${s.slug}`)];

const NAV = [['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/bridal', 'Bridal'], ['/gallery', 'Gallery'], ['/offers', 'Packages'], ['/contact', 'Contact']];
const MORE = [['/team', 'Our Team'], ['/testimonials', 'Testimonials'], ['/faq', 'FAQ'], ['/booking', 'Book Appointment'], ['/privacy', 'Privacy Policy'], ['/terms', 'Terms']];

export function render(path, query = new URLSearchParams()) {
  const page = Object.hasOwn(pages, path) ? pages[path](query) : path.startsWith('/services/') ? servicePage(path.slice(10)) : null;
  const p = page || { title: `Page not found | ${B.name}`, desc: 'Page not found', body: `${pageHero({ kicker: '404', title: 'This page has <em>slipped away</em>', text: 'Let us take you back.' })}<section class="sec center"><a class="btn btn-gold" href="/">Go home</a></section>` };
  const site = safeUrl(B.siteUrl).replace(/\/$/, '');
  const ld = { '@context': 'https://schema.org', '@type': 'BeautySalon', name: B.name, address: { '@type': 'PostalAddress', addressLocality: B.city, addressRegion: 'Tamil Nadu', addressCountry: 'IN', ...(B.address && { streetAddress: B.address }) }, ...(B.phone && { telephone: B.phone }), ...(site && { url: site }) };
  const json = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
  const link = ([href, n]) => `<a href="${href}"${href === path || (href === '/services' && path.startsWith('/services/')) ? ' aria-current="page"' : ''}>${n}</a>`;
  const brand = `<a class="brand" href="/"><svg viewBox="0 0 40 48" aria-hidden="true"><path d="M3 46V20a17 17 0 0 1 34 0v26M9 46V21a11 11 0 0 1 22 0v25"/><circle cx="20" cy="24" r="3"/></svg><span><b>${esc(B.name)}</b><small>${B.tagline} · ${B.city}</small></span></a>`;
  return { status: page ? 200 : 404, html: `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title><meta name="description" content="${esc(p.desc)}">
${site ? `<link rel="canonical" href="${site}${path}"><meta property="og:url" content="${site}${path}">` : ''}
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:type" content="website"><meta name="theme-color" content="#FBF6EE">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/cg-300.woff2" as="font" type="font/woff2" crossorigin>
<script src="/theme.js"></script><link rel="stylesheet" href="/styles.css"><script src="/app.js" defer></script>${json(ld)}${p.ld ? json(p.ld) : ''}</head>
<body class="${path === '/' ? 'home' : ''}${path === '/booking' ? ' booking-page' : ''}"><a class="skip" href="#main">Skip to content</a>
<header class="site-head">${brand}
<nav id="menu" aria-label="Main">${NAV.map(link).join('')}<i class="nav-line" aria-hidden="true"></i><div class="menu-extra">${MORE.filter(([h]) => h !== '/booking').map(link).join('')}</div><a class="btn btn-gold menu-book" href="/booking">Book Appointment</a></nav>
<div class="tools"><button type="button" class="icon" data-search aria-label="Search">${ICON.search}</button><button type="button" class="icon theme" data-theme-toggle aria-label="Switch between light and dark theme">${ICON.sun}${ICON.moon}</button><a class="btn btn-gold head-book" href="/booking">Book Appointment</a><button class="menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Menu"><span></span><span></span></button></div></header>
<main id="main">${p.body}</main>
<footer class="site-foot"><div class="wrap"><p class="foot-word" aria-hidden="true">${esc(B.name)}</p><div class="cols"><div>${brand}<p>Bridal, hair, skin and nail care in ${B.city}, Tamil Nadu.</p>${social() ? `<p class="social">${social()}</p>` : ''}</div>
<nav aria-label="Footer">${NAV.map(link).join('')}</nav><nav aria-label="More">${MORE.map(link).join('')}</nav><div>${contactList()}</div></div>
<p class="legal">© ${new Date().getFullYear()} ${esc(B.name)}</p></div></footer>
<dialog class="search" aria-label="Search the website"><div class="search-box"><div class="search-bar">${ICON.search}<input type="search" placeholder="Search treatments, packages, questions" aria-label="Search" autocomplete="off" maxlength="60"><button type="button" data-search-close aria-label="Close search">Close</button></div><div class="suggest"><span>Popular</span>${['Bridal', 'Facial', 'Hair spa', 'Nails', 'Booking'].map(x => `<button type="button">${x}</button>`).join('')}</div><p class="search-status" role="status"></p><ul class="results"></ul></div></dialog>
${waLink('Hello, I would like to know more about your services.', ICON.wa, 'wa-float', 'aria-label="Chat on WhatsApp"')}
${path === '/booking' ? '' : '<a class="book-bar" href="/booking">Book Appointment</a>'}
<div class="toast" role="alert" hidden>The salon’s WhatsApp number has not been added yet. Please use the booking or enquiry form.</div>
</body></html>` };
}
