// Run on your own computer:  node scripts/photos.mjs
// Downloads free stock photos (Unsplash License) into public/stock for demonstration.
// The salon's own photos in public/photos always take priority.
// LOOK THROUGH EVERY PHOTO before showing or publishing the site.
import { mkdir, writeFile } from 'node:fs/promises';

const BRIDE = 'woman-in-red-bridal-outfit-ohENjR9w0bk';
const BRIDE2 = 'a-woman-in-a-red-and-gold-bridal-outfit-2DZmm6QKFQE';
const BRIDE3 = 'a-woman-in-a-red-and-gold-bridal-outfit-Po-nggQqplE';
const BRIDE4 = 'woman-in-red-and-gold-sari-dress-Uv0BoKKdxos';
const LIPS = 'woman-with-red-lipstick-and-gold-hoop-earrings-_hAaFD1ucfk';
const MAKEUP = 'a-makeup-artist-applies-blush-to-a-womans-face-tKUG1Ckuryw';
const UPDO = 'hairstylist-creating-an-updo-for-a-seated-client-g0cSOCHaHiY';
const PONY = 'woman-with-dark-hair-pulled-back-in-a-ponytail-AUbQWs2NCcc';
const HAIRLONG = 'a-woman-with-long-dark-hair-looking-away-OHSzIUy01Tk';
const MASSAGE = 'a-woman-getting-a-facial-massage-on-her-face-rWwuf8yKw4Y';
const MASK = 'woman-receiving-facial-mask-treatment-at-spa-Pe9IXUuC6QU';
const BRUSH = 'woman-receiving-a-facial-treatment-with-a-brush-wYrnlhDQaIA';
const NAIL1 = 'womans-hands-with-ornate-navy-gold-and-white-nails-v9agFscJCIE';
const NAIL2 = 'selective-focus-photography-of-womans-pink-manicure-r-Ej0NQmFlQ';
const NAIL3 = 'hand-with-black-and-tortoiseshell-nails-tXwBDZS2JxQ';
const ROOM1 = 'a-hair-salon-with-chairs-and-a-mirror-u-jq0g_ZdZE';
const ROOM2 = 'a-modern-hair-salon-interior-with-stylish-chairs-and-mirrors-_Fy7Kq0w6OI';
const ROOM3 = 'barber-chair-in-modern-salon-workspace-N15dzf3dAUk';
const BOTTLES = 'assortment-of-makeup-palettes-and-products-on-a-table-5JvL0u4gjko';

const plan = {
  hero: [BRIDE, 1400], 'hero-detail': [NAIL1, 800], welcome: [ROOM2, 1200], about: [ROOM1, 1200],
  bridal: [BRIDE2, 1200], 'bridal-wide': [BRIDE3, 2000], 'bridal-detail': [MAKEUP, 1000], cta: [ROOM3, 2000],
  'cat-hair': [UPDO, 1200], 'cat-skin': [MASSAGE, 1200], 'cat-makeup': [LIPS, 1200], 'cat-nails': [NAIL2, 1200], 'cat-other': [BOTTLES, 1200],
  'gallery-bridal-1': [BRIDE, 1200], 'gallery-bridal-2': [BRIDE2, 1200], 'gallery-bridal-3': [BRIDE4, 1200],
  'gallery-hair-1': [UPDO, 1200], 'gallery-hair-2': [HAIRLONG, 1200], 'gallery-hair-3': [PONY, 1200],
  'gallery-facial-1': [MASSAGE, 1200], 'gallery-facial-2': [MASK, 1200], 'gallery-facial-3': [BRUSH, 1200],
  'gallery-nails-1': [NAIL1, 1200], 'gallery-nails-2': [NAIL2, 1200], 'gallery-nails-3': [NAIL3, 1200],
  'gallery-interior-1': [ROOM1, 1200], 'gallery-interior-2': [ROOM2, 1200], 'gallery-interior-3': [ROOM3, 1200],
};
// Deliberately not downloaded: before/after pairs and staff portraits.
// Stock images must never be presented as this salon's results or staff.

const dir = new URL('../public/stock/', import.meta.url);
await mkdir(dir, { recursive: true });
let ok = 0; const failed = [];
for (const [key, [slug, width]] of Object.entries(plan)) {
  try {
    const res = await fetch(`https://unsplash.com/photos/${slug}/download?force=true&w=${width}`, { signal: AbortSignal.timeout(30000) });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.startsWith('image/jpeg')) throw new Error(`HTTP ${res.status} ${type}`);
    await writeFile(new URL(`${key}.jpg`, dir), Buffer.from(await res.arrayBuffer()));
    ok++; console.log('saved  ', key);
  } catch (e) { failed.push(key); console.log('skipped', key, '-', e.message); }
}
console.log(`\n${ok} photos saved.${failed.length ? ` ${failed.length} skipped (built-in imagery stays): ${failed.join(', ')}` : ''}`);
console.log('Restart is not needed. Refresh the browser and check every photo.');
