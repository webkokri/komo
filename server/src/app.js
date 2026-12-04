import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { importDiskUploads, migrate, pool } from './db.js';
import { clearSession, rateLimit, readSession, requireEditor, setSession } from './session.js';
import * as cms from './cms.js';
import { TEMPLATES, publicMode, readMode, writeMode } from './mode.js';
import { GLOBAL } from '../../src/cms/defaults.js';
import { buildLlms, buildLlmsFull, buildRobots, buildSitemap, withSeoDefaults } from '../../src/cms/seo.js';

for (const key of ['SESSION_SECRET']) {
  if (!process.env[key]) throw new Error(`Missing ${key}. Add it to the Vercel project's environment variables (or server/.env locally).`);
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$|^_global$/;
const MAX_DOC_BYTES = 1_000_000;

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

// The site (Hostinger) and this API (Vercel) are on different origins, so allow the site's origins to call with cookies.
const ORIGINS = (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ORIGINS.includes(origin)) {
    res.set({
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    });
    if (req.method === 'OPTIONS') return res.sendStatus(204);
  }
  next();
});

// Create tables on first request (serverless has no startup hook); the promise is shared.
let ready;
app.use((req, res, next) => {
  ready ??= migrate().then(importDiskUploads);
  ready.then(() => next(), (err) => { ready = undefined; next(err); });
});

// Uploaded images live in PostgreSQL (komorebi_media.data), so they survive redeploys and serverless hosting.
// Ask for ?w=<width> to get a smaller WebP copy. Only these widths are allowed, so the CDN caches a handful of files per image.
const IMAGE_WIDTHS = new Set([160, 360, 480, 800, 1200, 1600]);
const RESIZABLE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

app.get('/uploads/:filename', wrap(async (req, res) => {
  const { rows } = await pool.query('select mime, data from komorebi_media where filename = $1 and data is not null', [req.params.filename]);
  if (!rows[0]) return res.status(404).end();
  let { mime, data } = rows[0];
  const width = Number(req.query.w);
  if (IMAGE_WIDTHS.has(width) && RESIZABLE_MIME.has(mime)) {
    try {
      data = await sharp(data).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
      mime = 'image/webp';
    } catch (err) {
      console.warn(`resize failed for ${req.params.filename}: ${err.message}`); // the original is sent instead
    }
  }
  res.set({ 'Content-Type': mime || 'application/octet-stream', 'Cache-Control': 'public, max-age=604800, immutable', 'Cross-Origin-Resource-Policy': 'cross-origin' });
  res.send(data);
}));

const api = express.Router();
const validSlug = (req, res, next) => (SLUG.test(req.params.slug) ? next() : res.status(400).json({ error: 'Invalid page slug.' }));
const validDoc = (req, res, next) => {
  const { doc } = req.body || {};
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return res.status(400).json({ error: 'doc must be an object.' });
  if (Buffer.byteLength(JSON.stringify(doc)) > MAX_DOC_BYTES) return res.status(413).json({ error: 'Page is too large.' });
  next();
};

// Injected code (head/footer/CSS/JS, JSON-LD) can run on every visitor's browser, so only admins may change it.
// For editors, whatever code is already published is kept and anything they send is ignored.
async function guardCode(slug, doc, user) {
  if (user.role === 'admin') return doc;
  const [existing] = await cms.getPages([slug]);
  const prev = existing?.doc;
  if (slug === '_global') {
    const next = { ...doc };
    if (prev?.code) next.code = prev.code; else delete next.code;
    if (next.seo) next.seo = { ...next.seo, deployHook: prev?.seo?.deployHook ?? '' };
    return next;
  }
  const meta = { ...doc.meta };
  if (prev?.meta?.code) meta.code = prev.meta.code; else delete meta.code;
  return { ...doc, meta };
}

// ---- Session ----------------------------------------------------------------------------
api.get('/session', (req, res) => res.json({ user: readSession(req) }));

api.post('/session', rateLimit({ windowMs: 15 * 60_000, max: 20 }), wrap(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ error: 'Email and password are required.' });
  const user = await cms.verifyLogin(email.trim(), password);
  if (!user) return res.status(401).json({ error: 'Wrong email or password.' });
  setSession(res, user);
  res.json({ user });
}));

api.delete('/session', (req, res) => {
  clearSession(res);
  res.json({ user: null });
});

// ---- Site mode ----------------------------------------------------------------------------
// Public: the website asks this on every visit. Never cached, so a change shows up at once.
api.get('/site-mode', wrap(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(publicMode(await readMode()));
}));

const adminOnly = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Only admins can change the site mode.' }));

api.get('/admin/site-mode', requireEditor, wrap(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ settings: await readMode() });
}));

api.put('/admin/site-mode', requireEditor, adminOnly, wrap(async (req, res) => {
  if (req.body?.mode && !['live', 'coming-soon', 'maintenance', 'suspended'].includes(req.body.mode)) return res.status(400).json({ error: 'Unknown mode.' });
  if (req.body?.template && !TEMPLATES.includes(req.body.template)) return res.status(400).json({ error: 'Unknown template.' });
  res.json({ settings: await writeMode(req.body, req.user) });
}));

// ---- Pages ------------------------------------------------------------------------------
// Visitors get the published doc. Signed-in editors also get their unpublished draft.
api.get('/pages', wrap(async (req, res) => {
  const slugs = String(req.query.slugs || '').split(',').filter(Boolean);
  if (!slugs.length || slugs.length > 20 || !slugs.every((s) => SLUG.test(s))) return res.status(400).json({ error: 'Invalid slugs.' });
  const editor = readSession(req);
  const [pages, drafts] = await Promise.all([
    cms.getPages(slugs),
    editor ? pool.query('select slug, doc from komorebi_page_drafts where slug = any($1)', [slugs]) : { rows: [] },
  ]);
  const out = {};
  for (const slug of slugs) {
    const page = pages.find((p) => p.slug === slug);
    const draft = drafts.rows.find((d) => d.slug === slug);
    if (page || draft) out[slug] = { title: page?.title, published: page?.doc ?? null, draft: draft?.doc ?? null };
  }
  // The deploy-hook URL is a secret: only admins see it.
  if (out._global && editor?.role !== 'admin') {
    for (const k of ['published', 'draft']) {
      const d = out._global[k];
      if (d?.seo?.deployHook) out._global[k] = { ...d, seo: { ...d.seo, deployHook: '' } };
    }
  }
  res.json({ pages: out });
}));

api.get('/pages/all', requireEditor, wrap(async (req, res) => {
  const [pages, drafts] = await Promise.all([cms.listPages(), pool.query('select slug from komorebi_page_drafts')]);
  const draftSlugs = new Set(drafts.rows.map((d) => d.slug));
  const list = pages.map((p) => ({ slug: p.slug, title: p.title, published: true, hasDraft: draftSlugs.has(p.slug) }));
  for (const slug of draftSlugs) {
    if (!list.some((p) => p.slug === slug)) list.push({ slug, title: slug, published: false, hasDraft: true });
  }
  res.json({ pages: list.sort((a, b) => a.slug.localeCompare(b.slug)) });
}));

api.put('/pages/:slug/draft', requireEditor, validSlug, validDoc, wrap(async (req, res) => {
  const doc = await guardCode(req.params.slug, req.body.doc, req.user);
  await pool.query(
    `insert into komorebi_page_drafts (slug, doc) values ($1, $2)
     on conflict (slug) do update set doc = excluded.doc, updated_at = now()`,
    [req.params.slug, doc]
  );
  res.json({ ok: true });
}));

api.delete('/pages/:slug/draft', requireEditor, validSlug, wrap(async (req, res) => {
  await pool.query('delete from komorebi_page_drafts where slug = $1', [req.params.slug]);
  res.json({ ok: true });
}));

api.post('/pages/:slug/publish', requireEditor, validSlug, validDoc, wrap(async (req, res) => {
  const { slug } = req.params;
  const doc = await guardCode(slug, req.body.doc, req.user);
  const title = String(doc.meta?.title || (slug === '_global' ? 'Site settings' : slug)).slice(0, 120);
  const description = String(doc.meta?.seoDescription || '').slice(0, 300);
  await cms.writePage(slug, { title, description, doc });
  await pool.query('delete from komorebi_page_drafts where slug = $1', [slug]);
  res.json({ ok: true });
}));

api.delete('/pages/:slug', requireEditor, validSlug, wrap(async (req, res) => {
  const { slug } = req.params;
  if (['home', '404', '_global'].includes(slug)) return res.status(400).json({ error: 'This page is required and cannot be deleted.' });
  await cms.removePage(slug);
  await pool.query('delete from komorebi_page_drafts where slug = $1', [slug]);
  res.json({ ok: true });
}));

// Rename a page's URL, change its title or search description without opening the editor.
api.patch('/pages/:slug', requireEditor, validSlug, wrap(async (req, res) => {
  const { slug } = req.params;
  const { title, description, seoTitle, newSlug, seo, code, theme } = req.body || {};
  const [page] = await cms.getPages([slug]);
  if (!page) return res.status(404).json({ error: 'Publish this page first.' });
  const patchMeta = (meta = {}) => {
    const next = { ...meta };
    if (title !== undefined) next.title = title;
    if (seoTitle !== undefined) next.seoTitle = seoTitle;
    if (description !== undefined) next.seoDescription = description;
    if (theme !== undefined) { if (theme === 'corporate') next.theme = 'corporate'; else delete next.theme; }
    if (seo && typeof seo === 'object') next.seo = { ...meta.seo, ...seo };
    if (code && typeof code === 'object' && req.user.role === 'admin') next.code = { ...meta.code, ...code };
    return next;
  };
  const doc = { ...page.doc, meta: patchMeta(page.doc.meta) };
  if (Buffer.byteLength(JSON.stringify(doc)) > MAX_DOC_BYTES) return res.status(413).json({ error: 'Page is too large.' });
  await cms.writePage(slug, { title: String(title ?? page.title).slice(0, 120), description: String(description ?? page.description).slice(0, 300), doc });
  // keep any unpublished draft in step so publishing it later does not undo these settings
  const { rows: draftRows } = await pool.query('select doc from komorebi_page_drafts where slug = $1', [slug]);
  if (draftRows[0]) await pool.query('update komorebi_page_drafts set doc = $2, updated_at = now() where slug = $1', [slug, { ...draftRows[0].doc, meta: patchMeta(draftRows[0].doc.meta) }]);
  if (newSlug && newSlug !== slug) {
    if (['home', '404', '_global'].includes(slug)) return res.status(400).json({ error: 'This page keeps its address.' });
    if (!SLUG.test(newSlug) || newSlug === '_global') return res.status(400).json({ error: 'Use lowercase letters, numbers and dashes in the address.' });
    if ((await cms.getPages([newSlug])).length) return res.status(409).json({ error: 'Another page already uses that address.' });
    await cms.renamePage(slug, newSlug);
  }
  res.json({ ok: true });
}));

// ---- SEO files for crawlers ---------------------------------------------------------------------
async function siteData() {
  const { rows } = await pool.query('select slug, doc, updated_at from komorebi_pages');
  const global = withSeoDefaults(rows.find((r) => r.slug === '_global')?.doc, GLOBAL);
  return { global, pages: rows.filter((r) => r.slug !== '_global') };
}
const ASSET_BASE = () => process.env.PUBLIC_API_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
const sendText = (res, type, body) => {
  res.set({ 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' });
  res.send(body);
};
const SEO_FILES = {
  // While the site is not live, search engines are told to stay away.
  'robots.txt': async () => {
    if ((await readMode()).mode !== 'live') return ['text/plain', 'User-agent: *\nDisallow: /\n'];
    return ['text/plain', buildRobots((await siteData()).global)];
  },
  'sitemap.xml': async () => { const d = await siteData(); return ['application/xml', buildSitemap(d.global, d.pages, { assetBase: ASSET_BASE() })]; },
  'llms.txt': async () => { const d = await siteData(); return ['text/plain', buildLlms(d.global, d.pages)]; },
  'llms-full.txt': async () => { const d = await siteData(); return ['text/plain', buildLlmsFull(d.global, d.pages)]; },
};
for (const [name, make] of Object.entries(SEO_FILES)) {
  const handler = wrap(async (req, res) => { const [type, body] = await make(); sendText(res, type, body); });
  api.get(`/seo/${name}`, handler);
  app.get(`/${name}`, handler); // also at the site root, where crawlers look (Vercel rewrites reach here)
}

// Published pages and settings, used by the build step that writes static HTML for crawlers.
api.get('/seo/site', wrap(async (req, res) => {
  const { global, pages } = await siteData();
  const { code, ...rest } = global;
  res.json({ global: { ...rest, seo: { ...rest.seo, deployHook: '' } }, pages: pages.map((p) => ({ slug: p.slug, updated_at: p.updated_at, doc: { ...p.doc, meta: { ...p.doc.meta, code: undefined } } })) });
}));

// Asks Vercel to rebuild so the static pages pick up new SEO settings.
api.post('/seo/rebuild', requireEditor, (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Only admins can do this.' })), wrap(async (req, res) => {
  const { global } = await siteData();
  const hook = global.seo?.deployHook || '';
  if (!/^https:\/\/api\.vercel\.com\/v1\/integrations\/deploy\//.test(hook)) return res.status(400).json({ error: 'Add a valid Vercel deploy hook URL in SEO & GEO → Advanced first.' });
  const r = await fetch(hook, { method: 'POST' });
  if (!r.ok) return res.status(502).json({ error: `Vercel answered ${r.status}.` });
  res.json({ ok: true });
}));

// ---- Media ------------------------------------------------------------------------------
const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/avif': '.avif' };
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 }, // Vercel rejects request bodies over 4.5 MB
  fileFilter: (req, file, cb) => (ALLOWED[file.mimetype] ? cb(null, true) : cb(new Error('Only JPG, PNG, WebP, GIF or AVIF images are allowed.'))),
});
const toMedia = (r) => ({ id: r.id, url: `/uploads/${r.filename}`, name: r.original, alt: r.alt, size: r.size });

api.get('/media', requireEditor, wrap(async (req, res) => {
  const { rows } = await pool.query('select id, filename, original, alt, size from komorebi_media order by created_at desc limit 200');
  res.json({ media: rows.map(toMedia) });
}));

api.post('/media', requireEditor, upload.single('file'), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file received.' });
  const filename = `${crypto.randomUUID()}${ALLOWED[req.file.mimetype]}`;
  const { rows } = await pool.query(
    'insert into komorebi_media (filename, original, mime, size, alt, data) values ($1,$2,$3,$4,$5,$6) returning id, filename, original, alt, size',
    [filename, req.file.originalname.slice(0, 200), req.file.mimetype, req.file.size, String(req.body.alt || '').slice(0, 200), req.file.buffer]
  );
  res.json({ media: toMedia(rows[0]) });
}));

api.patch('/media/:id', requireEditor, wrap(async (req, res) => {
  await pool.query('update komorebi_media set alt = $2 where id = $1', [Number(req.params.id) || 0, String(req.body?.alt || '').slice(0, 200)]);
  res.json({ ok: true });
}));

api.delete('/media/:id', requireEditor, wrap(async (req, res) => {
  await pool.query('delete from komorebi_media where id = $1', [Number(req.params.id) || 0]);
  res.json({ ok: true });
}));

// ---- Contact form -----------------------------------------------------------------------
api.post('/enquiries', rateLimit({ windowMs: 60_000, max: 5 }), wrap(async (req, res) => {
  const { website, ...fields } = req.body || {};
  if (website) return res.json({ ok: true }); // honeypot: bots fill hidden fields
  // "Coming soon" collects emails; maintenance and suspended pause the form.
  const { mode } = await readMode();
  if (mode === 'maintenance' || mode === 'suspended') return res.status(503).json({ error: 'The website is not taking messages right now. Please try again later.' });
  const name = String(fields.name || '').slice(0, 200);
  const email = String(fields.email || '').slice(0, 200);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please enter your name and a valid email.' });
  const details = Object.fromEntries(Object.entries(fields).slice(0, 30).map(([k, v]) => [k.slice(0, 60), String(v).slice(0, 5000)]));
  await pool.query('insert into komorebi_enquiries (name, email, details) values ($1,$2,$3)', [name, email, details]);
  res.json({ ok: true });
}));

// ---- Admin: dashboard, leads, users -----------------------------------------------------
api.get('/admin/stats', requireEditor, wrap(async (req, res) => {
  const one = async (sql) => Number((await pool.query(sql)).rows[0].n);
  res.json({
    pages: await one("select count(*) n from komorebi_pages where slug <> '_global'"),
    drafts: await one('select count(*) n from komorebi_page_drafts'),
    media: await one('select count(*) n from komorebi_media'),
    leads: await one('select count(*) n from komorebi_enquiries'),
    unread: await one('select count(*) n from komorebi_enquiries where not read'),
    recent: (await pool.query('select id, name, email, read, created_at from komorebi_enquiries order by created_at desc limit 5')).rows,
  });
}));

api.get('/admin/leads', requireEditor, wrap(async (req, res) => {
  const { rows } = await pool.query('select * from komorebi_enquiries order by created_at desc limit 500');
  res.json({ leads: rows });
}));

api.patch('/admin/leads/:id', requireEditor, wrap(async (req, res) => {
  await pool.query('update komorebi_enquiries set read = $2 where id = $1', [Number(req.params.id) || 0, !!req.body?.read]);
  res.json({ ok: true });
}));

api.delete('/admin/leads/:id', requireEditor, wrap(async (req, res) => {
  await pool.query('delete from komorebi_enquiries where id = $1', [Number(req.params.id) || 0]);
  res.json({ ok: true });
}));

const requireAdmin = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Only admins can manage users.' }));
const checkUser = ({ email, password, role }, creating) => {
  if (creating && !/^\S+@\S+\.\S+$/.test(email || '')) return 'Enter a valid email.';
  if ((creating || password) && String(password || '').length < 8) return 'Password must be at least 8 characters.';
  if (role && !['admin', 'editor'].includes(role)) return 'Unknown role.';
  return null;
};

api.get('/admin/users', requireEditor, requireAdmin, wrap(async (req, res) => res.json({ users: await cms.listUsers() })));

api.post('/admin/users', requireEditor, requireAdmin, wrap(async (req, res) => {
  const problem = checkUser(req.body || {}, true);
  if (problem) return res.status(400).json({ error: problem });
  try {
    res.json({ user: await cms.createUser(req.body) });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'A user with that email already exists.' });
    throw err;
  }
}));

api.patch('/admin/users/:id', requireEditor, requireAdmin, wrap(async (req, res) => {
  const problem = checkUser(req.body || {}, false);
  if (problem) return res.status(400).json({ error: problem });
  if (Number(req.params.id) === req.user.id && req.body.role && req.body.role !== 'admin') return res.status(400).json({ error: 'You cannot remove your own admin role.' });
  await cms.updateUser(Number(req.params.id), req.body);
  res.json({ ok: true });
}));

api.delete('/admin/users/:id', requireEditor, requireAdmin, wrap(async (req, res) => {
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ error: 'You cannot delete your own account.' });
  await cms.deleteUser(Number(req.params.id));
  res.json({ ok: true });
}));

app.use('/api', api);

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Images must be 4 MB or smaller.' : err.message });
  if (err.message?.startsWith('Only ')) return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

export default app;
