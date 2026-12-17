# Beauty studio website (Tirunelveli)

Node.js website with online booking, SQLite database, admin page and WhatsApp booking.
There are no packages to install.

## Run it
1. Install Node.js 22.13 or newer (nodejs.org).
2. In this folder:

       ADMIN_PASSWORD="choose-a-long-password" npm start

   Windows PowerShell: `$env:ADMIN_PASSWORD="choose-a-long-password"; npm start`
3. Website: http://localhost:3000  Bookings: http://localhost:3000/admin (any username, your password)

`npm test` runs the checks. An "SQLite is experimental" warning on Node 22 is harmless.

## Before launch
All business details are in `src/content.js`. Restart after editing.

- [ ] Salon name, address, phone, email
- [ ] `whatsapp`: digits with country code, e.g. 91XXXXXXXXXX (buttons show a notice until set)
- [ ] Opening hours, closed days, holidays; then set `hours.confirmed: true`
- [ ] Service and package prices (`null` shows "Price on request") and durations
- [ ] Package contents
- [ ] Staff names, roles, biographies (until then the site shows roles only)
- [ ] Staff count (the number of stylists sets how many bookings can overlap)
- [ ] About page story (in `src/views.js`, `/about`)
- [ ] Instagram, Facebook, Google Reviews, map embed and directions links
- [ ] Real reviews, with permission (`testimonials`)
- [ ] `siteUrl` (enables canonical links and sitemap.xml)
- [ ] Have the Privacy Policy and Terms reviewed
- [ ] Check the service descriptions and FAQ match how the salon really works

## Photographs
The site uses the first image it finds for each name:

1. `public/photos/`: the salon's own photos (.webp, .jpg, .jpeg or .png)
2. `public/stock/`: free stock photos, downloaded with `node scripts/photos.mjs`
3. `public/img/`: built-in illustrative imagery

Look through every stock photo before showing the site. Check each one suits the business and shows
adults only. Stock photos are for demonstration: the Unsplash License does not promise that the people
shown have consented to promoting a business, so replace them with the salon's own before launch.

| Name | Used for | Shape |
|---|---|---|
| hero, hero-detail | Home opening | portrait 4:5, detail 3:4 |
| welcome, about | Studio images | portrait 4:5 |
| bridal, bridal-detail, bridal-wide | Bridal sections | portrait, square, wide |
| cta | Background of the booking banner | wide |
| cat-hair, cat-skin, cat-makeup, cat-nails, cat-other | Service images | portrait |
| service-<slug>, e.g. service-hydra-facial | One service only (optional, own photos) | portrait |
| gallery-bridal-1..3, gallery-hair-1..3, gallery-facial-1..3, gallery-nails-1..3, gallery-interior-1..3 | Gallery and home | any |
| before-hair, after-hair, before-skin, after-skin | Comparisons, same framing for each pair | 4:3 |
| stylist-1, stylist-2, stylist-3 | Team portraits | portrait 4:5 |

Keep files under about 300 KB. Client photos only with consent.

## Design features
Light and dark themes (follows the device, then remembers the visitor's choice; colours are at the
top of `public/styles.css`), site search (the search icon, `/` or Ctrl+K), and six-step booking.

## How booking works
- A request is saved as **pending** and holds that time for the stylist, using the service duration.
- "No preference" assigns the first free stylist.
- The owner contacts the customer, then presses Confirm or Cancel in `/admin`. Cancel frees the time.
- The site does not send messages by itself: **check /admin every day.**
- "Send via WhatsApp" only opens a pre-filled message; it saves nothing on the website.

## Deploy
Use a host that runs a long-lived Node server **with a persistent disk**, such as a small VPS,
Render (with a paid disk), Railway (with a volume) or Fly.io (with a volume).
Static or serverless hosting (Netlify, Vercel, GitHub Pages) will not keep bookings.

- Start command: `npm start`
- Environment: `ADMIN_PASSWORD`, `PORT` (usually set by the host), `DB_FILE` (a path on the
  persistent disk), `TRUST_PROXY=1` when behind the host's proxy
- Serve over HTTPS only. The admin password is not safe over plain HTTP.
- Back up the database file regularly (stop the server first, or use `sqlite3 salon.db ".backup copy.db"`).
- Delete old customer records from time to time, as the Privacy Policy says.
- After going live: create a Google Business Profile and submit the sitemap in Google Search Console.
  These matter more for local search than anything on the page.
