import { pool } from './db.js';

// The site's mode: "live", or one of three notices shown to visitors instead of the website.
// Stored as one JSON row in komorebi_settings so it survives redeploys and works on serverless hosting.
export const MODES = ['live', 'coming-soon', 'maintenance', 'suspended'];

// The look of the Coming soon page: the telephone that rings, or an invitation that opens on the table.
export const TEMPLATES = ['phone', 'invitation'];

export const DEFAULT_NOTICES = {
  'coming-soon': { title: 'Welcome', message: 'Coming soon', date: '' },
  maintenance: { title: 'Maintenance', message: 'We will be back shortly', date: '' },
  suspended: { title: 'Suspended', message: 'Temporarily unavailable', date: '' },
};

const clip = (v, n) => String(v ?? '').trim().slice(0, n);

/** Cleans whatever the admin sent into the shape that is stored. Unknown keys are dropped. */
export function cleanMode(input = {}) {
  const mode = MODES.includes(input.mode) ? input.mode : 'live';
  const notices = {};
  for (const key of Object.keys(DEFAULT_NOTICES)) {
    const n = input.notices?.[key] || {};
    notices[key] = {
      title: clip(n.title, 120) || DEFAULT_NOTICES[key].title,
      message: clip(n.message, 600) || DEFAULT_NOTICES[key].message,
      date: /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(clip(n.date, 20)) ? clip(n.date, 20) : '',
    };
  }
  // the butterfly that flies around the notice page: on unless an admin switches it off
  const template = TEMPLATES.includes(input.template) ? input.template : TEMPLATES[0];
  return { mode, notices, template, showContact: input.showContact !== false, butterfly: input.butterfly !== false };
}

export async function readMode() {
  const { rows } = await pool.query("select value from komorebi_settings where key = 'site_mode'");
  const stored = rows[0]?.value || {};
  return { ...cleanMode(stored), updatedAt: stored.updatedAt || null, updatedBy: stored.updatedBy || '' };
}

export async function writeMode(input, user) {
  const value = { ...cleanMode(input), updatedAt: new Date().toISOString(), updatedBy: user?.email || '' };
  await pool.query(
    `insert into komorebi_settings (key, value) values ('site_mode', $1)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [value]
  );
  return value;
}

/** What visitors may see: only the active notice. */
export const publicMode = (m) => (m.mode === 'live'
  ? { mode: 'live' }
  : { mode: m.mode, template: m.template, showContact: m.showContact, butterfly: m.butterfly, ...m.notices[m.mode], updatedAt: m.updatedAt });
