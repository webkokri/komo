// Puts the wording used before the 2026 redesign back into the new layout, and adds search / answer-engine
// details, questions and answers, and Japanese words.
//   node scripts/content-refresh.mjs <before-redesign.json> <current.json> <out.json>
// Both inputs may be a GET /api/pages response or a plain { slug: doc } object.
import fs from 'node:fs';

const [beforeFile, currentFile, outFile] = process.argv.slice(2);
if (!outFile) { console.error('usage: node scripts/content-refresh.mjs <before-redesign.json> <current.json> <out.json>'); process.exit(1); }
const read = (f) => { const j = JSON.parse(fs.readFileSync(f, 'utf8')); return j.pages ? Object.fromEntries(Object.entries(j.pages).map(([k, v]) => [k, v.published])) : j; };
const before = read(beforeFile);
const current = read(currentFile);
const copy = (v) => JSON.parse(JSON.stringify(v));
const find = (docs, slug, id) => { const s = docs[slug].sections.find((x) => x.id === id); if (!s) throw new Error(`missing ${slug}/${id}`); return copy(s); };
const old = (slug, id, extra = {}) => { const s = find(before, slug, id); Object.assign(s.props, extra); return s; };
const now = (slug, id, extra = {}) => { const s = find(current, slug, id); Object.assign(s.props, extra); return s; };
const faq = (id, title, items) => ({ id, type: 'faq', props: { kanji: '問い · Toi, questions', eyebrow: 'Questions & answers', title, items: items.map(([q, a]) => ({ q, a })) } });
const meta = (slug, seo, extra = {}) => ({ ...copy(before[slug].meta), ...extra, seo: { ...before[slug].meta.seo, ...seo } });
const docs = {};

// ---- Shared settings: the previous menu, button and footer line; services and facts completed ----------------
const g = copy(current._global);
g.header = copy(before._global.header);
g.footer = {
  ...g.footer,
  tagline: before._global.footer.tagline,
  links: [...before._global.header.nav.map((n) => ({ ...n }))],
};
g.seo.defaultDescription = before._global.seo.defaultDescription;
const gov = [
  ['Specialty government event décor', 'Staging, flags and floral work for government receptions, openings, summits and civic ceremonies.'],
  ['Military, police and first responder milestone events', 'Styling for promotions, graduations, retirements and awards in military, police, fire and paramedic services.'],
  ['Veterans memorial and remembrance ceremonies', 'Wreath and floral tributes, memorial displays and dignified staging.'],
];
g.seo.business.services = [...g.seo.business.services.filter((s) => !gov.some(([n]) => n === s.name)), ...gov.map(([name, description]) => ({ name, description }))];
if (!/government/i.test(g.seo.business.knowsAbout)) g.seo.business.knowsAbout += ', government event décor, first responder milestone events, veterans remembrance ceremonies';
g.seo.ai.summary = 'Komorebi Interiors is an elite event and interior décor studio serving Toronto and the Greater Toronto Area. We design and install backdrops, florals and full venue décor for weddings, corporate events, government ceremonies and luxury private occasions, and style interiors for homes, offices and showrooms.';
const facts = [
  'Government events: specialty government events; military, police and first responder milestone events; veterans memorials and remembrance ceremonies.',
  'To enquire, use the form at https://komorebiinteriors.ca/contact-us with the event type, date, approximate guest count and venue or city.',
];
g.seo.ai.facts = [...g.seo.ai.facts.filter((f) => !facts.includes(f)), ...facts];
docs._global = g;

// ---- Home ---------------------------------------------------------------------------------------------------
const hero = before.home.sections.find((s) => s.id === 'home-hero').props;
const heroSection = now('home', 'home-hero', { kanji: '木漏れ日 · Komorebi, sunlight through leaves', eyebrow: hero.eyebrow, title: hero.title, lead: hero.lead, primary: copy(hero.primary), secondary: copy(hero.secondary) });
const occasions = {
  id: 'home-occasions', type: 'workGrid',
  props: { kanji: '祝い · Iwai, celebration', eyebrow: 'Occasions we style', title: 'Décor for the moments that matter.', link: { to: '/services', label: 'All services' }, items: hero.slides.map((s) => ({ to: s.to, cat: '', title: s.title, meta: s.text, image: copy(s.image) })) },
};
const ribbon = old('home', 'home-ribbon');
ribbon.props.items = [...ribbon.props.items.filter((i) => i.text !== '木漏れ日'), { text: '木漏れ日 Komorebi' }, { text: 'おもてなし Omotenashi' }];
const meaning = now('home', 'home-meaning', {
  kanji: '一期一会 · Ichigo ichie, one time, one meeting',
  eyebrow: 'A Japanese idea we love', title: 'Every gathering happens only once.',
  text: 'Ichigo ichie is a reminder to treasure each meeting, because it will never come again in quite the same way. It is why every setup we create is customised to the occasion.',
});
docs.home = {
  meta: meta('home', {
    keyword: 'event décor',
    quickAnswer: 'Komorebi Interiors is an elite décor studio serving Toronto and the Greater Toronto Area. It designs and installs backdrops, florals and venue styling for weddings, corporate events and luxury private occasions, and also styles interiors.',
    aiSummary: g.seo.ai.summary,
  }, { seoTitle: 'Elite Event Décor Studio in Toronto — KOMOREBI', seoDescription: 'Elite event décor in Toronto: backdrops, florals and full venue styling for weddings, corporate events and luxury private occasions, plus interior décor.' }),
  sections: [
    heroSection, ribbon, occasions,
    old('home', 'home-why', { kanji: '木漏れ日' }),
    old('home', 'home-services', { kanji: 'おもてなし · Omotenashi, heartfelt hospitality' }),
    old('home', 'home-signature', { kanji: '匠 · Takumi, craftsmanship' }),
    old('home', 'home-begin', { kanji: '始まり · Hajimari, beginnings' }),
    meaning,
    old('home', 'home-testimonial'),
    faq('home-faq', 'About Komorebi Interiors.', [
      ['What does Komorebi Interiors do?', 'We design and install backdrops, florals and full venue décor for weddings, corporate events and luxury private occasions, and we style interiors for homes, offices and showrooms.'],
      ['What does Komorebi mean?', 'Komorebi (木漏れ日) is the Japanese word for sunlight filtering through leaves. It describes what we aim for in every room: warmth, softness and a sense of calm.'],
      ['Which areas do you serve?', 'We serve Toronto and the Greater Toronto Area.'],
      ['Is every design customised?', 'Yes. Every setup is customised to the occasion, venue and client. Designs are never copied from a catalogue.'],
    ]),
    old('home', 'home-cta'),
  ],
};

// ---- About (the menu calls it "About Us" again) -------------------------------------------------------------
const ah = before['about-us'].sections.find((s) => s.id === 'ab-hero').props;
const values = before['about-us'].sections.find((s) => s.id === 'ab-values').props;
docs['about-us'] = {
  meta: meta('about-us', {
    keyword: 'décor studio',
    quickAnswer: 'Komorebi Interiors is a Toronto décor studio named after the Japanese word for sunlight filtering through leaves. It creates customised décor for weddings, corporate events and luxury private occasions, with close attention to detail.',
    aiSummary: 'About Komorebi Interiors: the meaning of the name, the studio’s story, and its mission, vision and values, including skilled artisans, local jobs, safe working conditions and responsibly sourced materials.',
  }),
  sections: [
    now('about-us', 'ap-philosophy', { kanji: 'ようこそ · Yōkoso, welcome', eyebrow: ah.eyebrow, title: ah.title, lead: ah.lead, body: '', button: { to: '/services', label: 'All services' }, image: copy(ah.image) }),
    old('about-us', 'ab-story'),
    old('about-us', 'ab-band'),
    { id: 'ab-values', type: 'pillars', props: { kanji: '志 · Kokorozashi, purpose', eyebrow: values.eyebrow, title: values.title, lead: '', items: values.items.map(({ title, text }) => ({ title, text })) } },
    { id: 'ab-ideas', type: 'featureGrid', props: { kanji: '和 · Wa, harmony', tone: 'dark', eyebrow: 'Japanese words that inspire us', title: 'Small words, carefully chosen.', items: [
      { title: '木漏れ日 Komorebi', text: 'Sunlight filtering through leaves: warmth, softness and calm.' },
      { title: 'おもてなし Omotenashi', text: 'Heartfelt hospitality that thinks of guests before they arrive.' },
      { title: '匠 Takumi', text: 'The skill and patience of a master of a craft.' },
      { title: '間 Ma', text: 'The thoughtful use of space, giving each element room to breathe.' },
    ] } },
    faq('ab-faq', 'About our studio.', [
      ['Why is the studio called Komorebi?', 'Komorebi is the Japanese word for sunlight filtering through leaves, the shifting pattern of light and shadow beneath a tree. It describes the warmth, softness and calm we aim for in every room.'],
      ['What size of event do you work on?', 'We work with small gatherings and large celebrations alike, including weddings, corporate events and luxury private occasions.'],
      ['What does the studio value?', 'We value skilled artisans, local jobs, safe working conditions and ethical, responsibly sourced materials.'],
    ]),
    old('about-us', 'ab-cta'),
  ],
};

// ---- Services -----------------------------------------------------------------------------------------------
const svHero = before.services.sections.find((s) => s.id === 'sv-hero').props;
const mosaic = now('services', 'sv-mosaic', { kanji: '調和 · Chōwa, balance and harmony' });
const photoOf = (slug, test) => { let hit; (function walk(v) { if (!v || typeof v !== 'object') return; if (!hit && typeof v.src === 'string' && test(v)) hit = copy(v); Object.values(v).forEach(walk); })(before[slug]); if (!hit) throw new Error(`no photo in ${slug}`); return hit; };
const was = Object.fromEntries(mosaic.props.items.map((t) => [t.title, t]));
const tile = (title, tagline, to, image, extra = {}) => ({ title, tagline, to, image, dark: false, asIs: false, ...extra });
mosaic.props.items = [
  tile('Weddings', 'Ceremony and reception décor shaped around your story.', '/weddings', was.Weddings.image, { asIs: was.Weddings.asIs }),
  tile('Corporate Events', 'Launches, conferences and award nights styled around your brand.', '/corporate-events', was['Corporate Events'].image, { asIs: was['Corporate Events'].asIs }),
  tile('Anniversaries & Engagements', 'Romantic styling that marks the milestone.', '/other-events', photoOf('home', (v) => /anniversary/.test(v.src))),
  tile('Government Events', 'Ceremony and commemoration, done with honour.', '/services#government', was['Government Events'].image),
  tile('VIP Dinners & Galas', 'Refined table settings and venue styling for upscale evenings.', '/other-events', photoOf('home', (v) => /vip-dinner/.test(v.src))),
  tile('Interior Décor', 'Elevated styling for homes, offices and showrooms.', '/services#interior', photoOf('services', (v) => /interior-decor/.test(v.src))),
  tile('Ceremonies & Memorials', 'Baptism, convocation and funeral décor.', '/services#baptism', photoOf('services', (v) => /memorial-floral-arch/.test(v.src)), { dark: true }),
];
const jpBlock = { 'sv-baptism': '清らか · Kiyoraka, pure', 'sv-convocation': '門出 · Kadode, a new setting-out', 'sv-funeral': '偲ぶ · Shinobu, to remember with affection' };
const kept = before.services.sections.filter((s) => !['sv-hero', 'sv-grid', 'sv-cta'].includes(s.id)).map(copy);
for (const s of kept) if (s.id === 'sv-gov-grid') s.props.kanji = '誉れ · Homare, honour';
docs.services = {
  meta: meta('services', {
    keyword: 'décor',
    quickAnswer: 'Komorebi Interiors provides décor for corporate events, weddings, anniversaries and engagements, VIP dinners and galas, baptisms, convocations, funerals and memorials, government ceremonies, and interior styling for homes, offices and showrooms.',
    aiSummary: 'Full list of Komorebi Interiors services with details for baptism, convocation, funeral and memorial, interior, government, first responder milestone and veterans remembrance décor, serving Toronto and the Greater Toronto Area.',
  }),
  sections: [
    mosaic,
    { id: 'sv-intro', type: 'textBlock', props: { kanji: '間 · Ma, the beauty of space', tone: 'default', align: 'center', eyebrow: svHero.eyebrow, title: svHero.title, body: svHero.lead, button: { to: '/contact-us', label: '' } } },
    old('services', 'sv-grid'),
    ...kept.map((s) => { if (jpBlock[s.id]) s.props.kanji = jpBlock[s.id]; return s; }),
    faq('sv-faq', 'Our services, answered.', [
      ['Which events do you decorate?', 'Corporate events, weddings, anniversaries and engagements, VIP dinners and galas, baptisms, convocations, funerals and memorials, and government events. We also offer interior décor.'],
      ['Do you decorate government and first responder events?', 'Yes. We style government receptions, openings, summits and civic ceremonies, milestone events for military, police, fire and paramedic services, and veterans memorials and remembrance ceremonies.'],
      ['What is included in funeral and memorial décor?', 'Floral tributes and standing arrangements, a memory table and photo display, chapel or hall styling, and reception tablescapes.'],
      ['Do you offer interior décor?', 'Yes. We style homes, offices and showrooms with a space and palette consultation, furnishings and soft styling, florals and accents, and final installation.'],
    ]),
    old('services', 'sv-cta'),
  ],
};

// ---- The other pages keep their sections; they gain a Japanese word, questions and search details ------------
function extend(slug, seo, words, questions, metaExtra) {
  const doc = copy(current[slug]);
  doc.meta = meta(slug, seo, metaExtra);
  if (current[slug].meta.code) doc.meta.code = copy(current[slug].meta.code);
  for (const s of doc.sections) if (words[s.id]) s.props.kanji = words[s.id];
  if (questions) {
    const item = faq(`${slug}-faq`, questions[0], questions[1]);
    doc.sections = doc.sections.filter((s) => s.id !== item.id);
    const last = doc.sections.at(-1);
    const at = ['cta', 'textBlock'].includes(last.type) ? doc.sections.length - 1 : doc.sections.length;
    doc.sections.splice(at, 0, item);
  }
  docs[slug] = doc;
}
extend('corporate-events', {
  keyword: 'corporate event',
  quickAnswer: 'Komorebi Interiors styles conferences, product launches, award ceremonies, corporate celebrations and business gatherings, with brand-led design, venue styling, and installation and finishing by its own team on site.',
  aiSummary: 'Corporate event décor from Komorebi Interiors: product launches, conferences and award ceremonies, including stage design, branded elements, lounge and networking zones, table styling and florals.',
}, { 'co-hero': '匠 · Takumi, craftsmanship' }, ['Corporate event questions.', [
  ['What corporate events do you style?', 'Conferences, product launches, award ceremonies, corporate celebrations and business gatherings.'],
  ['What is included for a product launch?', 'Venue transformation, stage design, branded elements and photo-ready styling.'],
  ['Do you install the décor?', 'Yes. Our team installs and finishes every element on site, so the room is ready when guests arrive.'],
]], { seoTitle: 'Corporate Event Décor in Toronto — KOMOREBI' });
extend('weddings', {
  keyword: 'wedding décor',
  quickAnswer: 'Komorebi Interiors designs wedding décor around each couple, including ceremony styling, reception tablescapes, florals and arches, and cake and dessert styling, from the first idea to the final detail.',
  aiSummary: 'Wedding décor and styling from Komorebi Interiors: ceremony styling, reception and tablescapes, florals and arches, and cake and dessert displays with personalised concepts.',
}, { 'wd-hero': '縁 · En, the ties that bring people together' }, ['Wedding décor questions.', [
  ['What does your wedding décor include?', 'Ceremony styling, reception and tablescapes, florals and arches, and cake and dessert styling.'],
  ['Is the design personalised?', 'Yes. We design and style weddings with personalised concepts, elegant décor and thoughtful details.'],
  ['How do we start planning?', 'Send an enquiry with your date, venue or city and your ideas. We reply to confirm availability, arrange a short consultation and prepare a concept and proposal.'],
]]);
extend('other-events', {
  keyword: 'event décor',
  quickAnswer: 'Komorebi Interiors styles elite private occasions, including VIP lunches and dinners, galas and cocktail events, anniversaries and engagements, baptisms, convocations and memorials, with personalised décor and careful installation.',
  aiSummary: 'Elite event décor from Komorebi Interiors for VIP dinners, galas, anniversaries, engagements, baptisms, convocations and memorials, with personalised styling and venue transformation.',
}, { 'ev-hero': '特別 · Tokubetsu, something special' }, ['Elite event questions.', [
  ['Which private occasions do you style?', 'VIP lunches and dinners, galas and cocktail events, anniversaries and engagements, baptisms, convocations and memorials.'],
  ['Can you transform an ordinary space?', 'Yes. Full styling changes an ordinary space into something special, with décor concepts matched to the occasion and your preferences.'],
]], { seoTitle: 'Elite Event Décor in Toronto — KOMOREBI' });
extend('contact-us', {
  keyword: 'décor',
  quickAnswer: 'Contact Komorebi Interiors through the enquiry form, by phone or by email. The studio replies to confirm availability, arranges a short consultation and then prepares a concept and proposal for your event.',
  aiSummary: 'Contact page for Komorebi Interiors with an enquiry form, phone, email and opening hours, and the three steps that follow an enquiry about event or interior décor.',
}, { 'ct-hero': 'ご相談 · Go-sōdan, let us talk it over' }, ['Before you enquire.', [
  ['What happens after I send an enquiry?', 'We reply to confirm availability for your date, hold a short consultation call or studio visit, and then prepare a concept and proposal tailored to your event.'],
  ['What if I do not know every detail yet?', 'Leave it blank and we will work it out together.'],
  [`How can I reach the studio?`, `Call ${g.contact.phone} or email ${g.contact.email}. Hours: ${g.contact.hours}.`],
]], { seoDescription: 'Contact Komorebi Interiors in Toronto about wedding, corporate event, celebration and interior décor. Send an enquiry, call or email the studio.' });

// The three event pages open with a photo beside the same heading and intro, followed by the introduction.
function photoHeader(slug, heroId, introId, image) {
  const doc = docs[slug];
  const h = doc.sections.find((s) => s.id === heroId);
  const { kanji, eyebrow, title, lead } = h.props;
  const header = { id: heroId, type: 'featureSplit', props: { layout: 'bleed', flip: true, asPageTitle: true, image, kanji, eyebrow, title, lead, body: '', button: { to: '/contact-us', label: '' } } };
  const intro = doc.sections.find((s) => s.id === introId);
  intro.props.tone = 'sand';
  intro.props.align = 'left';
  doc.sections = [header, intro, ...doc.sections.filter((s) => s.id !== heroId && s.id !== introId)];
}
const picture = (src, alt) => ({ src, alt, label: alt });
photoHeader('corporate-events', 'co-hero', 'co-intro', picture('/uploads/design-studio-set.jpg', 'Two hosts in conversation on a studio set with a backlit carved tree screen, wood panelling and olive trees'));
photoHeader('weddings', 'wd-hero', 'wd-intro', picture('/uploads/hero-wedding-ceremony.jpg', 'Wedding reception tables with tall arrangements of red and white roses and greenery'));
photoHeader('other-events', 'ev-hero', 'ev-intro', picture('/uploads/floral-centerpieces-candles.jpg', 'Floral centrepieces with lit candles on a reception table'));

// Photos supplied for the update: the garden ceremony leads Home, the Weddings tile and link previews;
// the concert stage is shown whole on the Elite Events page.
const garden = picture('/uploads/design-garden-wedding.jpg', 'A couple exchanging vows in a garden beneath a carved wooden arch, with white flowers lining the aisle');
Object.assign(docs.home.sections.find((s) => s.id === 'home-hero').props, { image: copy(garden) });
Object.assign(docs.services.sections.find((s) => s.id === 'sv-mosaic').props.items.find((t) => t.title === 'Weddings'), { image: copy(garden), asIs: false });
docs._global.seo.ogImage = garden.src;
const stage = { id: 'ev-stage', type: 'imageBand', props: { shape: '3 / 2', height: 360, image: picture('/uploads/design-concert-stage.jpg', 'A pianist and a double bass player performing on stage before softly lit, flowing carved wood panels') } };
const events = docs['other-events'];
events.sections = events.sections.filter((s) => s.id !== 'ev-stage');
events.sections.splice(events.sections.findIndex((s) => s.id === 'ev-grid') + 1, 0, stage);

fs.writeFileSync(outFile, JSON.stringify(docs, null, 1));
console.log(`wrote ${Object.keys(docs).length} documents → ${outFile}`);
