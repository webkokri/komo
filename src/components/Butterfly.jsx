import { useEffect, useId, useRef, useState } from 'react';

// A butterfly that wanders the welcome scene: it flies a looping, wobbling path to a random place, lands, rests
// with its wings slowly opening and closing, then takes off again. Positions are in the artwork's own pixels
// (1672 × 941) so they follow the scene at any size.
const W = 1672;
const H = 941;

// Places it likes to land: the telephone, the table rim, the pedestals, the crystals, the vase, leaves and the lanterns.
const PERCHES = [
  [852, 382], [908, 420], [770, 410], // telephone: handset, shoulder
  [690, 538], [986, 534], [836, 580], // table rim
  [62, 714], [160, 716], [116, 540], [205, 642], // left pedestal, crystal, vase
  [1520, 764], [1580, 592], [1508, 726], // right pedestal, crystal, sphere
  [300, 158], [432, 58], [250, 262], [560, 42], // leaves on the left
  [1368, 172], [1398, 332], [1300, 422], [1470, 560], // leaves and lattice on the right
  [1580, 166], [1626, 312], // under the lanterns
  [330, 430], [1210, 300], [560, 640], [1130, 660], // plain wall
];

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const easeSine = (u) => -(Math.cos(Math.PI * u) - 1) / 2;
const bez = (p0, c1, c2, p3, t) => {
  const m = 1 - t;
  return [
    m * m * m * p0[0] + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * p3[0],
    m * m * m * p0[1] + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * p3[1],
  ];
};

/** One pair of wings (the other pair is this one mirrored). Coordinates are in a 200 × 200 box, body on x = 100. */
function Wing({ grad, hair }) {
  const fore = 'M103 96 C112 66 140 30 186 26 C197 25 194 44 186 62 C176 86 150 102 108 108 Z';
  const hind = 'M104 104 C138 98 170 104 172 128 C173 154 138 172 114 152 C104 142 102 120 104 104 Z';
  return (
    <>
      <path d={hind} fill={`url(#${grad})`} />
      <path d={fore} fill={`url(#${grad})`} />
      <path d={hind} fill={`url(#${hair})`} />
      <path d={fore} fill={`url(#${hair})`} />
      <g fill="none" stroke="#1a1008" strokeWidth="1.5" strokeLinecap="round" opacity=".85">
        <path d="M106 100 C130 78 156 52 180 34" />
        <path d="M106 102 C134 88 162 70 186 52" />
        <path d="M107 104 C134 98 160 90 178 76" />
        <path d="M106 99 C122 76 140 52 160 36" />
        <path d="M106 108 C130 112 152 116 168 124" />
        <path d="M106 112 C124 126 140 140 152 152" />
        <path d="M105 106 C124 104 146 106 164 112" />
      </g>
      <g fill="none" stroke="#150d06" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M186 26 C197 25 194 44 186 62 C176 86 150 102 108 108" />
        <path d="M104 104 C138 98 170 104 172 128 C173 154 138 172 114 152" />
      </g>
      <g fill="#fff6e2">
        {[[188, 38], [185, 52], [179, 66], [168, 80], [152, 93]].map(([x, y]) => <circle key={`f${x}`} cx={x} cy={y} r="1.9" />)}
        {[[167, 131], [162, 146], [150, 156], [133, 156]].map(([x, y]) => <circle key={`h${x}`} cx={x} cy={y} r="1.7" />)}
      </g>
    </>
  );
}

// Not shown on phones: only screens wider than this get the butterfly.
const PHONE = '(max-width: 767px)';

export default function Butterfly() {
  const ref = useRef(null);
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const mq = window.matchMedia(PHONE);
    const on = () => setPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const id = useId().replace(/:/g, '');
  const grad = `bf-g-${id}`;
  const hair = `bf-h-${id}`;

  useEffect(() => {
    const el = ref.current;
    if (phone || !el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const stage = el.parentElement;
    let scale = 1; let bw = 60;
    const measure = () => { scale = stage.clientWidth / W; bw = el.offsetWidth; };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(stage);

    const visible = ([x, y]) => {
      const r = stage.getBoundingClientRect();
      const sx = r.left + x * scale, sy = r.top + y * scale;
      return sx > 30 && sx < window.innerWidth - 30 && sy > 30 && sy < window.innerHeight - 30;
    };

    let pos = [-90, rand(160, 460)]; let heading = 90; // starts off the left edge, flying in
    let mode = 'fly'; let flight = null; let restUntil = 0; let restTurn = 0;
    let last = []; let now = 0; let nextGlide = rand(1.2, 2.6); let glideUntil = 0; let raf = 0; let prev = performance.now();

    const set = (m) => { mode = m; el.dataset.mode = m; };
    const choosePerch = () => {
      const open = PERCHES.filter((p) => visible(p) && !last.some((l) => l === p));
      const p = pick(open.length ? open : PERCHES);
      last = [...last.slice(-3), p];
      return [p[0] + rand(-8, 8), p[1] + rand(-6, 6)];
    };
    const startFlight = () => {
      const target = choosePerch();
      const stops = [pos];
      if (Math.random() < 0.45) stops.push([rand(120, W - 120), rand(90, H - 260)]); // a little roaming first
      if (Math.random() < 0.2) stops.push([rand(120, W - 120), rand(90, H - 260)]);
      stops.push(target);
      const segs = [];
      for (let i = 0; i < stops.length - 1; i++) {
        const a = stops[i], b = stops[i + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len, bow = len * rand(0.18, 0.4) * (Math.random() < 0.5 ? -1 : 1);
        segs.push({
          a, b, len,
          c1: [a[0] + dx * 0.3 + nx * bow, a[1] + dy * 0.3 + ny * bow - rand(0, 50)],
          c2: [a[0] + dx * 0.7 - nx * bow * 0.7, a[1] + dy * 0.7 - ny * bow * 0.7 - rand(0, 40)],
        });
      }
      const total = segs.reduce((s, g) => s + g.len * 1.2, 0);
      flight = { segs, total, t: 0, dur: Math.max(2.4, total / rand(150, 230)), phase: rand(0, 6.28) };
      set('fly');
    };
    const along = (g) => { // g = 0..1 of the whole flight
      let d = g * flight.total;
      for (const s of flight.segs) { const l = s.len * 1.2; if (d <= l || s === flight.segs[flight.segs.length - 1]) return bez(s.a, s.c1, s.c2, s.b, Math.min(1, d / l)); d -= l; }
      return flight.segs[flight.segs.length - 1].b;
    };

    startFlight();
    const frame = (nowMs) => {
      const dt = Math.min(0.05, (nowMs - prev) / 1000); prev = nowMs; now += dt;
      if (mode === 'rest') {
        // a pivot or two while it sits
        if (restTurn !== 0) { const step = restTurn * Math.min(1, dt * 1.2); heading += step; restTurn -= step; if (Math.abs(restTurn) < 0.3) restTurn = 0; }
        else if (Math.random() < dt * 0.25) restTurn = rand(-35, 35);
        if (now >= restUntil) startFlight();
      } else {
        flight.t += dt;
        const u = Math.min(1, flight.t / flight.dur);
        const g = easeSine(u);
        const wob = Math.sin(u * Math.PI); // wobble fades near take-off and landing
        const at = (gg, tt) => {
          const p = along(gg);
          return [p[0] + Math.sin(tt * 5.5 + flight.phase) * 9 * wob + Math.sin(tt * 1.3) * 14 * wob, p[1] + Math.sin(tt * 19 + flight.phase) * 5 * wob + Math.sin(tt * 3.1) * 8 * wob];
        };
        const p1 = at(g, flight.t), p0 = at(easeSine(Math.max(0, (flight.t - 0.05) / flight.dur)), flight.t - 0.05);
        const vx = p1[0] - p0[0], vy = p1[1] - p0[1];
        if (Math.hypot(vx, vy) > 0.05) {
          const want = (Math.atan2(vy, vx) * 180) / Math.PI + 90;
          let d = ((want - heading + 540) % 360) - 180;
          heading += d * Math.min(1, dt * 7);
        }
        pos = p1;
        if (now > nextGlide) { glideUntil = now + rand(0.35, 0.6); nextGlide = now + rand(1.3, 3); }
        el.dataset.glide = now < glideUntil && u < 0.85 ? '1' : '0';
        if (u > 0.86 && mode !== 'land') set('land');
        if (u >= 1) { set('rest'); el.dataset.glide = '0'; restUntil = now + rand(4, 10); }
      }
      el.style.transform = `translate(${pos[0] * scale - bw / 2}px, ${pos[1] * scale - bw / 2}px) rotate(${heading}deg)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [phone]);

  if (phone) return null;
  return (
    <div className="butterfly" ref={ref} data-mode="fly" data-glide="0" aria-hidden="true">
      <svg viewBox="0 0 200 200" width="100%" height="100%">
        <defs>
          <radialGradient id={grad} gradientUnits="userSpaceOnUse" cx="104" cy="104" r="104">
            <stop offset="0" stopColor="#b3430a" /><stop offset=".3" stopColor="#dd640e" /><stop offset=".75" stopColor="#f08a1d" /><stop offset="1" stopColor="#f6aa3c" />
          </radialGradient>
          <radialGradient id={hair} gradientUnits="userSpaceOnUse" cx="104" cy="104" r="34">
            <stop offset="0" stopColor="#1c0d03" stopOpacity=".75" /><stop offset="1" stopColor="#1c0d03" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="butterfly__wing butterfly__wing--l"><g transform="translate(200 0) scale(-1 1)"><Wing grad={grad} hair={hair} /></g></g>
        <g className="butterfly__wing butterfly__wing--r"><Wing grad={grad} hair={hair} /></g>
        <ellipse cx="100" cy="132" rx="3.8" ry="25" fill="#1b120a" />
        <g stroke="#3a2a1a" strokeWidth=".7" opacity=".7"><path d="M96.5 120h7M96.3 128h7.4M96.3 136h7.4M96.8 144h6.4" /></g>
        <ellipse cx="100" cy="99" rx="6" ry="15" fill="#1b120a" />
        <circle cx="100" cy="78" r="4.7" fill="#1b120a" />
        <g fill="#fff" opacity=".9"><circle cx="96.5" cy="92" r="1.1" /><circle cx="103.5" cy="92" r="1.1" /><circle cx="97" cy="100" r="1" /><circle cx="103" cy="100" r="1" /><circle cx="97.5" cy="76.5" r=".9" /><circle cx="102.5" cy="76.5" r=".9" /></g>
        <g fill="none" stroke="#1b120a" strokeWidth="1.3" strokeLinecap="round"><path d="M98.6 74.5C93 62 88 50 80 40" /><path d="M101.4 74.5C107 62 112 50 120 40" /></g>
        <circle cx="79.5" cy="39.5" r="2.1" fill="#1b120a" /><circle cx="120.5" cy="39.5" r="2.1" fill="#1b120a" />
      </svg>
    </div>
  );
}
