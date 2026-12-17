// ============================================================
//  EDIT THIS FILE to put in the salon's real details.
//  Restart the server after saving.
//  Empty string "" or null = "not provided yet": the site shows
//  a clear placeholder and never invents a value.
// ============================================================

export const business = {
  name: 'Your Salon Name',          // real salon name
  tagline: 'Beauty Studio',
  city: 'Tirunelveli',
  siteUrl: '',                      // e.g. "https://www.example.in" (used for SEO links)
  address: '',                      // e.g. "12, Example Street, Palayamkottai, Tirunelveli 627002"
  phone: '',                        // e.g. "+91 XXXXX XXXXX"
  whatsapp: '',                     // digits only with country code: 91XXXXXXXXXX
  email: '',
  instagram: '',                    // full profile URL
  facebook: '',
  googleReviews: '',                // your Google review page URL
  mapsEmbedUrl: '',                 // Google Maps > Share > Embed a map > the src="..." URL
  mapsDirectionsUrl: '',            // Google Maps share link to the salon
};

// Booking hours. SAMPLE values: confirm with the owner.
export const hours = {
  open: '10:00',
  close: '19:00',
  slotMinutes: 30,
  closedDays: [],                   // 0 = Sunday ... 6 = Saturday, e.g. [2]
  holidays: [],                     // ["2027-01-14"]
  bookAheadDays: 60,
  confirmed: false,                 // set true once the hours above are real
};

// price: null shows a placeholder. Set a number (e.g. 500) to show ₹500.
// minutes: typical duration, used to block time slots. Confirm with the owner.
const s = (slug, name, minutes, summary, detail, price = null) => ({ slug, name, minutes, summary, detail, price });

export const categories = [
  { id: 'hair', name: 'Hair', intro: 'Cut, colour and care shaped around your hair type and the way you live.', steps: ['A short consultation about your hair and the look you want', 'Wash and preparation with products suited to your hair', 'The service itself, at an unhurried pace', 'Finishing, styling and home-care advice'], services: [
    s('haircut-styling', 'Haircut & Styling', 45, 'A cut planned around your face shape, texture and routine, finished with a blow-dry.', 'For a fresh shape, a tidy trim or a complete change. Bring a reference photograph if you have one.'),
    s('hair-spa', 'Hair Spa', 60, 'A nourishing massage, mask and steam ritual for soft, rested hair.', 'Suited to dry or tired hair, and to anyone who wants an hour of quiet.'),
    s('hair-smoothening', 'Hair Smoothening', 180, 'Calms frizz and adds sleekness while keeping natural movement.', 'A chemical service. Your stylist checks hair history and condition before going ahead.'),
    s('hair-straightening', 'Hair Straightening', 210, 'A long-lasting, poker-straight finish with a glossy surface.', 'A chemical service. Tell us about earlier colour, henna or treatments so we can advise honestly.'),
    s('hair-coloring', 'Hair Coloring', 120, 'Root touch-ups, global colour and highlights in shades that flatter your skin.', 'A patch test is advised before colouring. Please ask for one at least 48 hours ahead.'),
    s('hair-treatment', 'Hair Treatment', 75, 'Targeted care for dryness, damage, dandruff or breakage concerns.', 'We recommend a treatment after looking at your scalp and lengths. Ongoing hair loss is best checked by a doctor.'),
  ]},
  { id: 'skin', name: 'Skin & Facial', intro: 'Gentle, considered skin rituals chosen for your skin, not from a fixed menu.', steps: ['A skin check and a few questions about sensitivities', 'Cleansing and gentle exfoliation', 'The treatment, massage or mask chosen for you', 'Sun protection and after-care guidance'], services: [
    s('basic-facial', 'Basic Facial', 45, 'Cleanse, exfoliation, massage and mask for an easy, fresh glow.', 'A good first facial, or a regular monthly refresh.'),
    s('hydra-facial', 'Hydra Facial', 60, 'Deep cleansing and hydration for smoother, plumper-looking skin.', 'Helpful for dull, congested or dehydrated skin. Tell us about any active acne or prescription creams.'),
    s('cleanup', 'Cleanup', 30, 'A quick cleanse, steam and extraction to clear the surface.', 'Fits neatly into a lunch break.'),
    s('skin-brightening', 'Skin Brightening', 60, 'A radiance ritual to revive dull and uneven-looking skin.', 'The aim is healthy glow in your own natural tone.'),
    s('de-tan', 'De-Tan Treatment', 30, 'Lifts sun tan from face, neck or arms and leaves skin refreshed.', 'Popular after travel and outdoor functions.'),
    s('bridal-skin-care', 'Bridal Skin Care', 90, 'A planned series of facials and body care leading up to your wedding.', 'Start one to three months before the date so your skin has time to settle.'),
  ]},
  { id: 'makeup', name: 'Makeup', intro: 'From the muhurtham to the reception, makeup that looks like you at your best.', steps: ['A conversation about your outfit, jewellery and references', 'Skin preparation and priming', 'Makeup, then hair styling where included', 'A final look in different light, with touch-up tips'], services: [
    s('bridal-makeup', 'Bridal Makeup', 180, 'A complete bridal look with hair, drape support and long-wear finish.', 'We recommend booking early and arranging a trial before the wedding.'),
    s('engagement-makeup', 'Engagement Makeup', 120, 'Luminous, camera-friendly makeup with a soft, graceful finish.', 'Share your outfit colour so the palette can be matched.'),
    s('reception-makeup', 'Reception Makeup', 120, 'A richer evening look made for stage lights and photographs.', 'Glamour with balance, so it holds through a long evening.'),
    s('party-makeup', 'Party Makeup', 75, 'Polished makeup and styling for functions and celebrations.', 'Soft or bold, as you like it.'),
    s('hd-makeup', 'HD Makeup', 120, 'Fine, buildable layers that stay natural under high-definition cameras.', 'A good choice when the day is being filmed closely.'),
  ]},
  { id: 'nails', name: 'Nails', intro: 'Careful hands, clean tools and finishes that last.', steps: ['Tool sanitisation and nail check', 'Shaping, cuticle care and soak', 'Massage, then polish, art or extensions', 'Drying time and after-care tips'], services: [
    s('manicure', 'Manicure', 45, 'Shaping, cuticle care, massage and polish for the hands.', 'Neat, soft hands for any occasion.'),
    s('pedicure', 'Pedicure', 60, 'A soak, scrub, massage and polish to restore tired feet.', 'Please tell us about any cuts or foot conditions first.'),
    s('nail-art', 'Nail Art', 45, 'Hand-painted details, from a single accent to full bridal sets.', 'Bring your saree or outfit colours for matching designs.'),
    s('nail-extensions', 'Nail Extensions', 120, 'Added length and shape with a smooth, natural-looking finish.', 'Plan for refills every few weeks and have them removed professionally.'),
  ]},
  { id: 'other', name: 'Finishing Services', intro: 'The small details that complete the look.', steps: ['A quick check of your preferences', 'Hygienic preparation', 'The service', 'Soothing care or a final adjustment'], services: [
    s('waxing', 'Waxing', 45, 'Smooth, gentle hair removal for arms, legs and more.', 'Mention sensitive skin or retinoid use before waxing.'),
    s('threading', 'Threading', 15, 'Precise threading for upper lip, chin and face.', 'Quick and tidy.'),
    s('eyebrow-shaping', 'Eyebrow Shaping', 15, 'Brows shaped to suit your features.', 'Tell us whether you prefer soft or defined.'),
    s('saree-draping', 'Saree Draping', 30, 'Crisp pleats and a secure, elegant drape in your chosen style.', 'Bring the saree pre-ironed, with blouse, petticoat and pins if you have them.'),
  ]},
];

export const allServices = categories.flatMap(c => c.services.map(x => ({ ...x, category: c })));
export const findService = slug => allServices.find(x => x.slug === slug);
export const featured = ['bridal-makeup', 'hair-spa', 'hydra-facial', 'nail-art'];

// Replace with real staff. Add or remove entries freely; ids must stay unique.
export const team = [
  { id: 'stylist-1', name: 'Stylist Name', role: 'Lead Makeup Artist', skills: ['Bridal', 'HD makeup', 'Draping'], bio: 'Add a short biography: experience, training and favourite work.' },
  { id: 'stylist-2', name: 'Stylist Name', role: 'Senior Hair Stylist', skills: ['Cuts', 'Colour', 'Smoothening'], bio: 'Add a short biography: experience, training and favourite work.' },
  { id: 'stylist-3', name: 'Stylist Name', role: 'Skin & Nail Specialist', skills: ['Facials', 'Nail art', 'Extensions'], bio: 'Add a short biography: experience, training and favourite work.' },
];

// price: null shows a placeholder.
export const packages = [
  { id: 'bridal', group: 'Bridal Packages', name: 'The Muhurtham Edit', badge: 'For brides', price: null, items: ['Bridal makeup and hair', 'Saree draping', 'Pre-wedding skin session', 'Manicure and pedicure'] },
  { id: 'party', group: 'Party Makeup Packages', name: 'The Celebration', badge: 'Occasions', price: null, items: ['Party makeup', 'Hair styling', 'Saree draping', 'Eyebrow shaping'] },
  { id: 'hair', group: 'Hair Care Packages', name: 'The Silk Ritual', badge: 'Hair care', price: null, items: ['Haircut and styling', 'Hair spa', 'Consultation for home care'] },
  { id: 'skin', group: 'Skin Care Packages', name: 'The Radiance Ritual', badge: 'Skin care', price: null, items: ['Hydra facial', 'De-tan treatment', 'Threading'] },
  { id: 'monthly', group: 'Monthly Beauty Packages', name: 'The Monthly Reset', badge: 'Every month', price: null, items: ['Basic facial', 'Manicure and pedicure', 'Waxing', 'Threading'] },
];

// Only add reviews a real customer wrote and agreed to publish:
// { name: 'A. Customer', rating: 5, text: '...', service: 'Bridal Makeup' }
export const testimonials = [];

export const faqs = [
  ['How do I book an appointment?', 'Use the booking page to choose a service, stylist, date and time. Your request is saved and the salon confirms it by phone or WhatsApp.'],
  ['Is my booking confirmed immediately?', 'No. A submitted form is a request. It is confirmed only when the salon contacts you.'],
  ['How early should I book bridal makeup?', 'As early as you can, especially in wedding season. Enquire as soon as your date is fixed.'],
  ['Do you offer a bridal trial?', 'Ask us when you enquire. We recommend a trial so the look is settled before the day.'],
  ['Do I need a patch test?', 'We advise one before hair colour and some chemical or skin treatments, ideally 48 hours ahead.'],
  ['What if I need to change or cancel?', 'Call or message the salon as early as possible so the time can be offered to someone else.'],
  ['Where can I see prices?', 'Prices are listed with each service. Where a price is not yet shown, please ask the salon.'],
];
