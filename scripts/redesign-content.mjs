// Builds the content for the 2026 redesign from the pages that are published now, so earlier CMS edits are kept.
//   node scripts/redesign-content.mjs <current-pages.json> <out.json>
// <current-pages.json> is the response of GET /api/pages?slugs=… ; the output is { slug: doc } ready to publish.
import fs from 'node:fs';
import { DEFAULTS } from '../src/cms/defaults.js';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: node scripts/redesign-content.mjs <current-pages.json> <out.json>');
  process.exit(1);
}
const current = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(input, 'utf8')).pages).map(([k, v]) => [k, v.published]));
const copy = (v) => JSON.parse(JSON.stringify(v));
const docs = {};

// Shared settings: new menu and footer; contact details, tracking and SEO settings stay as they are.
const g = copy(current._global || DEFAULTS._global);
g.header = { ...g.header, nav: DEFAULTS._global.header.nav, cta: DEFAULTS._global.header.cta };
g.footer = copy(DEFAULTS._global.footer);
if (g.seo) g.seo.ogImage = DEFAULTS._global.seo.ogImage;
docs._global = g;

// Home and Our Approach are new pages in the new design; per-page custom code is carried over.
for (const slug of ['home', 'about-us']) {
  const doc = copy(DEFAULTS[slug]);
  if (current[slug]?.meta?.code) doc.meta.code = current[slug].meta.code;
  docs[slug] = doc;
}

// Services: the mosaic replaces the old heading and the numbered list; the detailed service blocks are kept.
const services = copy(current.services || DEFAULTS.services);
const mosaic = DEFAULTS.services.sections.find((s) => s.type === 'serviceMosaic');
services.sections = [copy(mosaic), ...services.sections.filter((s) => !['pageHero', 'serviceMosaic'].includes(s.type) && s.id !== 'sv-grid')];
docs.services = services;

// Every other page keeps its content; its heading switches to the light style.
for (const slug of ['corporate-events', 'weddings', 'other-events', 'contact-us', '404']) {
  if (!current[slug]) continue;
  const doc = copy(current[slug]);
  for (const s of doc.sections) if (s.type === 'pageHero') s.props.variant = 'light';
  docs[slug] = doc;
}

fs.writeFileSync(output, JSON.stringify(docs, null, 1));
console.log(`wrote ${Object.keys(docs).length} documents → ${output}`);
