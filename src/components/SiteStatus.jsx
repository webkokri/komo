import { useEffect, useState } from 'react';
import { getSiteMode } from '../cms/api.js';
import { useCms } from '../cms/store.jsx';
import Butterfly from './Butterfly.jsx';
import SCENE from '../assets/welcome/welcome-scene.jpg';
import TABLE from '../assets/welcome/welcome-table.webp';
import PHONE from '../assets/welcome/welcome-phone.webp';
import HANDSET from '../assets/welcome/welcome-handset.webp';
import INVITE_BACK from '../assets/welcome/invite-back.webp';
import INVITE_LETTER from '../assets/welcome/invite-letter.webp';
import INVITE_FLAP from '../assets/welcome/invite-flap.webp';
import INVITE_GEM from '../assets/welcome/invite-gem.webp';
import INVITE_SHADE from '../assets/welcome/invite-shade.webp';
import INVITE_FRONT from '../assets/welcome/invite-front.webp';

const KEY = 'kmb-site-mode';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { mode: 'live' }; } catch { return { mode: 'live' }; } };
const remember = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* storage may be blocked */ } };

/**
 * Asks the API which mode the site is in. Starts from what this browser saw last time so a closed site
 * does not flash its pages, then checks again on load and whenever the tab becomes visible.
 */
export function useSiteMode() {
  // `pending` stays true until the API has answered, so the real website is never drawn before we know it is open.
  const [mode, setMode] = useState(() => ({ ...read(), pending: true }));
  useEffect(() => {
    let alive = true;
    const give = setTimeout(() => alive && setMode((m) => ({ ...m, pending: false })), 4000); // API unreachable: carry on with what we know
    const check = () => getSiteMode()
      .then((m) => { if (alive) { remember(m); setMode({ ...m, pending: false }); } })
      .catch(() => { if (alive) setMode((m) => ({ ...m, pending: false })); }); // API down: keep what we know
    check();
    const onShow = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onShow);
    return () => { alive = false; clearTimeout(give); document.removeEventListener('visibilitychange', onShow); };
  }, []);
  return mode;
}

const LABEL = { 'coming-soon': 'Coming soon', maintenance: 'Down for maintenance', suspended: 'Suspended' };

const when = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(undefined, { dateStyle: 'long', ...(iso.includes('T') ? { timeStyle: 'short' } : {}) });
};

// The scene is the supplied artwork (1672 × 941) with its logo and wording lifted off, plus the supplied gold table and telephone.
// The pictures are imported (see the top), so each gets a file name that changes whenever the picture does and no cache can serve an old one.
const FONT = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&display=swap';

// The lights in the artwork (x, y in its 1672 × 941 pixels, r = reach, k = how deeply it dims, t = seconds per cycle, o = offset).
// Each glows and dims by itself, at its own pace, so they never pulse together.
const LAMPS = [
  { x: 1580, y: 120, r: 80, k: .6, t: 7.2, o: 1.2 },  // hanging lanterns
  { x: 1624, y: 272, r: 80, k: .6, t: 9.1, o: 4.6 },
  { x: 112, y: 704, r: 120, k: .55, t: 9.6, o: 2.9 },  // crystal lamps
  { x: 1576, y: 752, r: 120, k: .55, t: 8.2, o: 5.8 },
  { x: 272, y: 152, r: 110, k: .3, t: 10.7, o: 3.3 }, // warm light on the leaves
  { x: 430, y: 50, r: 110, k: .3, t: 9.3, o: 6.9 },
  { x: 1364, y: 760, r: 110, k: .3, t: 11.4, o: 1.7 },
  { x: 524, y: 892, r: 90, k: .3, t: 8.7, o: 0.6 },  // up-lights on the floor
  { x: 1360, y: 924, r: 90, k: .3, t: 10.1, o: 5.1 },
];

// Where each foot of the table touches the floor (as a share of the table's picture), with a soft shadow under it.
const FEET = [[14.7, 86, .5], [36.2, 96.9, 1], [73.9, 96.2, 1], [84.6, 81.7, .55], [30.7, 74.4, .4], [62.9, 73.7, .4]];

/** Wording is sized by length so a longer heading still fits the wall like the artwork's "WELCOME". */
const size = (text, max, min, fit) => `${Math.max(min, Math.min(max, (max * fit) / Math.max(1, text.length)))}cqw`;

/** The wording appears letter by letter: the heading first, then the line under it (CSS reads --d, in seconds). */
const START = 0.9; // just after the scene has appeared
function letters(text, from, step) {
  let n = 0;
  return text.split(' ').flatMap((word, w) => [
    w > 0 ? <span key={`s${w}`} className="ch ch--space" aria-hidden="true" /> : null,
    <span key={`w${w}`} className="word" aria-hidden="true">
      {Array.from(word).map((ch, i) => <span key={i} className="ch" style={{ '--d': `${(from + (n++) * step).toFixed(2)}s` }}>{ch}</span>)}
    </span>,
  ]);
}

// The invitation on the table is the supplied envelope, cut into four layers that stack exactly: the inside, the card, the top flap, the lace front.
// Three seconds after the scene has appeared the flap lifts away and the card slides up out of the envelope until INVITED shows.
const OPEN_AFTER = 3000;
const INVITE = [INVITE_BACK, INVITE_LETTER, INVITE_FLAP, INVITE_SHADE, INVITE_FRONT, INVITE_GEM];

// The crystal that rests behind the envelope. Now and then a facet catches the light (x, y = where, as a share of the stone; t = seconds between glints; o = offset).
const GLINTS = [
  { x: 12, y: 30, t: 7.3, o: 1.1 }, { x: 25, y: 29, t: 9.1, o: 4.6 }, { x: 43, y: 41, t: 8.2, o: 2.4 },
  { x: 51, y: 61, t: 10.4, o: 6.8 }, { x: 45, y: 11, t: 11.3, o: 3.5 }, { x: 38, y: 86, t: 8.8, o: 7.7 },
];

function Invitation({ open }) {
  return (
    <div className={`scene__env ${open ? 'is-open' : ''}`} aria-hidden="true">
      <span className="env__shadow" />
      <span className="env__gemshadow" />
      <div className="env__gem">
        <img src={INVITE_GEM} width="520" height="700" alt="" decoding="async" />
        <span className="env__sheen" style={{ WebkitMaskImage: `url(${INVITE_GEM})`, maskImage: `url(${INVITE_GEM})` }} />
        {GLINTS.map((g, i) => <span key={i} className="glint" style={{ left: `${g.x}%`, top: `${g.y}%`, '--t': `${g.t}s`, '--dl': `-${g.o}s` }} />)}
      </div>
      <div className="env__stack">
        <img className="env__back" src={INVITE_BACK} width="1000" height="780" alt="" decoding="async" />
        <div className="env__clip"><img className="env__letter" src={INVITE_LETTER} width="1000" height="780" alt="" decoding="async" /></div>
        <img className="env__flap" src={INVITE_FLAP} width="1000" height="780" alt="" decoding="async" />
        <img className="env__shade" src={INVITE_SHADE} width="1000" height="780" alt="" decoding="async" />
        <img className="env__front" src={INVITE_FRONT} width="1000" height="780" alt="" decoding="async" />
      </div>
    </div>
  );
}

/** What visitors see instead of the website while it is not live. */
export default function SiteStatus({ info }) {
  const { get } = useCms();
  const contact = get('global.contact') || {};
  const word = get('global.header.logoWord') || 'KOMOREBI';
  const [ready, setReady] = useState(false);
  const [ringing, setRinging] = useState(false);
  const [open, setOpen] = useState(false);
  const invite = info.template === 'invitation'; // the other template (any notice page: Coming soon, Maintenance or Suspended)

  // Search engines should not index a closed site.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = FONT;
    const before = document.title;
    document.head.append(meta, font);
    document.title = `${info.title} — ${word}`;
    return () => { meta.remove(); font.remove(); document.title = before; };
  }, [info.title, word]);

  // Everything is shown together once the scene and its pictures have arrived.
  useEffect(() => {
    let alive = true;
    const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = src; });
    Promise.all([load(SCENE), load(TABLE), ...(invite ? INVITE : [PHONE, HANDSET]).map(load), document.fonts?.ready]).then(() => alive && setReady(true));
    return () => { alive = false; };
  }, [invite]);

  // The envelope opens 3 s after everything has loaded (at once for people who prefer no motion).
  useEffect(() => {
    if (!invite || !ready) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setOpen(true); return undefined; }
    const t = setTimeout(() => setOpen(true), OPEN_AFTER);
    return () => clearTimeout(t);
  }, [invite, ready]);

  // The telephone rings 5 s after the page has loaded, for 5 s, rests for 5 s, and keeps going.
  useEffect(() => {
    if (invite || !ready || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let on = false;
    const first = setTimeout(() => {
      on = true; setRinging(true);
      timer = setInterval(() => { on = !on; setRinging(on); }, 5000);
    }, 5000);
    let timer;
    return () => { clearTimeout(first); clearInterval(timer); setRinging(false); };
  }, [ready, invite]);

  const stepT = Math.min(0.17, 1.5 / Math.max(1, info.title.length));
  const subFrom = START + info.title.length * stepT + 0.25;
  const stepS = Math.min(0.09, 1.6 / Math.max(1, info.message.length));
  const doneAt = subFrom + info.message.length * stepS + 0.3;
  const date = info.mode !== 'suspended' ? when(info.date) : '';
  const hasContact = info.showContact && (contact.email || contact.phone);
  return (
    <main className={`status status--${info.mode} ${ready ? 'is-ready' : ''}`} id="main">
      <div className="scene" style={{ backgroundImage: `url(${SCENE})` }}>
        <div className="lamps" aria-hidden="true">
          {LAMPS.map((l, i) => (
            <span key={i} className="lamp" style={{ left: `${l.x / 16.72}%`, top: `${l.y / 9.41}%`, '--s': `${(l.r * 2) / 16.72}cqw`, '--k': l.k, '--t': `${l.t * 2}s`, '--dl': `-${l.o * 2}s` }} />
          ))}
        </div>
        <div className="scene__floor" aria-hidden="true" style={{ backgroundImage: `url(${SCENE})` }} />
        <div className="scene__table" aria-hidden="true">
          <span className="table-shadow" />
          {FEET.map(([x, y, o], i) => <span key={i} className="foot" style={{ left: `${x}%`, top: `${y}%`, opacity: o }} />)}
          <img src={TABLE} width="1000" height="1139" alt="" decoding="async" />
        </div>
        {invite ? <Invitation open={open} /> : (
          // the telephone is two layers so that only the handset shakes when it rings
          <div className={`scene__phone ${ringing ? 'is-ringing' : ''}`} aria-hidden="true">
            <img className="scene__phone-body" src={PHONE} width="700" height="635" alt="" decoding="async" />
            <img className="scene__handset" src={HANDSET} width="700" height="635" alt="" decoding="async" />
          </div>
        )}
        <div className="scene__fog" aria-hidden="true" style={{ '--sd': `${Math.max(0, START - 0.5).toFixed(2)}s`, '--st': `${(doneAt - START + 2.2).toFixed(2)}s` }} />
        <h1 className="scene__title" aria-label={info.title} style={{ '--fs': size(info.title, 3.3, 1.6, 9), '--len': info.title.length }}>{letters(info.title, START, stepT)}</h1>
        <p className="scene__sub" aria-label={info.message} style={{ '--fs': size(info.message, 1.5, 0.9, 14), '--len': info.message.length }}>{letters(info.message, subFrom, stepS)}</p>

        {info.butterfly !== false && <Butterfly />}
        <div className="scene__extra" style={{ '--d': `${doneAt.toFixed(2)}s` }}>
          {date && <p>{info.mode === 'coming-soon' ? 'Opening' : 'Expected back'} · <strong>{date}</strong></p>}
          {hasContact && (
            <p>
              {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
              {contact.email && contact.phone && ' · '}
              {contact.phone && <a href={`tel:${String(contact.phone).replace(/[^+\d]/g, '')}`}>{contact.phone}</a>}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

/** Shown to signed-in editors, who still see the real website while visitors see the notice. */
export function ModeBanner({ info }) {
  return (
    <div className="mode-banner cms-ui" role="status">
      Visitors currently see the <strong>{LABEL[info.mode]}</strong> page. You can see the site because you are signed in.
      <a href="/admin/mode">Change site mode</a>
    </div>
  );
}
