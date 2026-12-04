import { useEffect, useId, useRef, useState } from 'react';

// A butterfly that wanders the welcome scene: it flies a looping, wobbling path to a random place, lands, rests
// with its wings slowly opening and closing, then takes off again. Positions are in the artwork's own pixels
// (1672 × 941) so they follow the scene at any size.
const W = 1672;
const H = 941;

// Places it likes to land, each with its depth in the room (0 = far back, 1 = right in front of the viewer):
// the telephone and table are mid-room, the pedestals and crystals nearer, the leaves and lanterns far back.
const PERCHES = [
  [852, 382, .5], [908, 420, .5], [770, 410, .5], // telephone: handset, shoulder
  [690, 538, .55], [986, 534, .55], [836, 580, .55], // table rim
  [62, 714, .8], [160, 716, .8], [116, 540, .78], [205, 642, .7], // left pedestal, crystal, vase
  [1520, 764, .8], [1580, 592, .78], [1508, 726, .75], // right pedestal, crystal, sphere
  [300, 158, .2], [432, 58, .2], [250, 262, .22], [560, 42, .18], // leaves on the left
  [1368, 172, .2], [1398, 332, .22], [1300, 422, .22], // leaves on the right
  [1580, 166, .3], [1626, 312, .3], // under the lanterns
];
const sizeAt = (z) => 0.35 + 1.5 * z; // the nearer it is, the bigger it looks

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
function Wing({ grad, hair, sheen }) {
  const fore = 'M103 96 C112 66 140 30 186 26 C197 25 194 44 186 62 C176 86 150 102 108 108 Z';
  const hind = 'M104 104 C138 98 170 104 172 128 C173 154 138 172 114 152 C104 142 102 120 104 104 Z';
  return (
    <>
      <path d={hind} fill={`url(#${grad})`} />
      <path d={fore} fill={`url(#${grad})`} />
      <path d={hind} fill={`url(#${hair})`} />
      <path d={fore} fill={`url(#${hair})`} />
      <path d={hind} fill={`url(#${sheen})`} />
      <path d={fore} fill={`url(#${sheen})`} />
      <g fill="none" stroke="#5a3b08" strokeWidth="1.5" strokeLinecap="round" opacity=".85">
        <path d="M106 100 C130 78 156 52 180 34" />
        <path d="M106 102 C134 88 162 70 186 52" />
        <path d="M107 104 C134 98 160 90 178 76" />
        <path d="M106 99 C122 76 140 52 160 36" />
        <path d="M106 108 C130 112 152 116 168 124" />
        <path d="M106 112 C124 126 140 140 152 152" />
        <path d="M105 106 C124 104 146 106 164 112" />
      </g>
      <g fill="none" stroke="#6b4608" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M186 26 C197 25 194 44 186 62 C176 86 150 102 108 108" />
        <path d="M104 104 C138 98 170 104 172 128 C173 154 138 172 114 152" />
      </g>
      <g fill="#fff3c4">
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
  const rigRef = useRef(null);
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
  const sheen = `bf-s-${id}`;

  useEffect(() => {
    const el = ref.current, rig = rigRef.current;
    if (phone || !el || !rig || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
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

    // position on screen, depth z, and how it is turned: heading (compass), bank (roll into a turn), pitch (nose up or toward us)
    let pos = [-90, rand(160, 460)]; let vel = [0, 0]; let z = 0.55; let heading = 90; let bank = 0; let pitch = -8; let air = 1; // air: 1 flying, ~0 sitting
    let mode = 'fly'; let flight = null; let restUntil = 0; let restTurn = 0; let prevZ = z; let lastHeading = heading;
    let last = []; let now = 0; let nextGlide = rand(1.2, 2.6); let glideUntil = 0; let raf = 0; let prev = performance.now();

    const set = (m) => { mode = m; el.dataset.mode = m; };
    const choosePerch = () => {
      const open = PERCHES.filter((p) => visible(p) && !last.includes(p));
      const p = pick(open.length ? open : PERCHES);
      last = [...last.slice(-3), p];
      return { p: [p[0] + rand(-8, 8), p[1] + rand(-6, 6)], z: p[2] };
    };
    const startFlight = () => {
      const target = choosePerch();
      const stops = [{ p: pos, z }];
      if (Math.random() < 0.8) stops.push({ p: [rand(160, W - 160), rand(110, H - 280)], z: rand(0.12, 0.8) }); // roaming through the room
      if (Math.random() < 0.38) stops.push({ p: [rand(300, W - 300), rand(260, H - 220)], z: rand(0.92, 1) }); // a swoop close past the viewer
      if (Math.random() < 0.3) stops.push({ p: [rand(160, W - 160), rand(110, H - 280)], z: rand(0.1, 0.5) }); // and away again
      stops.push(target);
      const segs = [];
      for (let i = 0; i < stops.length - 1; i++) {
        const a = stops[i], b = stops[i + 1];
        const dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1], len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len, bow = len * rand(0.16, 0.38) * (Math.random() < 0.5 ? -1 : 1);
        segs.push({
          a: a.p, b: b.p, za: a.z, zb: b.z, len: len + Math.abs(b.z - a.z) * 500,
          c1: [a.p[0] + dx * 0.3 + nx * bow, a.p[1] + dy * 0.3 + ny * bow - rand(0, 50)],
          c2: [a.p[0] + dx * 0.7 - nx * bow * 0.7, a.p[1] + dy * 0.7 - ny * bow * 0.7 - rand(0, 40)],
        });
      }
      const total = segs.reduce((t, g) => t + g.len * 1.2, 0);
      flight = { segs, total, t: 0, dur: Math.max(3, total / rand(170, 250)), phase: rand(0, 6.28) };
      set('fly');
    };
    const along = (g) => { // g = 0..1 of the whole flight -> position and depth
      let d = g * flight.total;
      const lastSeg = flight.segs[flight.segs.length - 1];
      for (const sg of flight.segs) {
        const l = sg.len * 1.2;
        if (d <= l || sg === lastSeg) { const v = Math.min(1, d / l); return { p: bez(sg.a, sg.c1, sg.c2, sg.b, v), z: sg.za + (sg.zb - sg.za) * easeSine(v) }; }
        d -= l;
      }
      return { p: lastSeg.b, z: lastSeg.zb };
    };

    startFlight();
    const frame = (nowMs) => {
      const dt = Math.min(0.04, (nowMs - prev) / 1000); prev = nowMs; now += dt;
      let bobY = 0; let bobX = 0;
      if (mode === 'rest') {
        air += (0.12 - air) * Math.min(1, dt * 4);
        if (restTurn !== 0) { const step = restTurn * Math.min(1, dt * 1.2); heading += step; restTurn -= step; if (Math.abs(restTurn) < 0.3) restTurn = 0; }
        else if (Math.random() < dt * 0.25) restTurn = rand(-35, 35);
        bank += (0 - bank) * Math.min(1, dt * 5); pitch += (-6 - pitch) * Math.min(1, dt * 4);
        vel = [0, 0];
        if (now >= restUntil) startFlight();
      } else {
        air += (1 - air) * Math.min(1, dt * 3);
        flight.t += dt;
        const u = Math.min(1, flight.t / flight.dur);
        // a lead point travels the path, speeding up and slowing down gently; the butterfly is pulled after it with a little
        // inertia, so it swings through the curves and glides instead of following a rigid track
        const lead = along(easeSine(u)), lead2 = along(easeSine(Math.min(1, u + 0.02)));
        const lvx = (lead2.p[0] - lead.p[0]) / (0.02 * flight.dur), lvy = (lead2.p[1] - lead.p[1]) / (0.02 * flight.dur);
        const K = 13, C = 6.2;
        for (const i of [0, 1]) { const acc = (lead.p[i] - pos[i]) * K + ((i ? lvy : lvx) - vel[i]) * C; vel[i] += acc * dt; pos[i] += vel[i] * dt; }
        z += (lead.z - z) * Math.min(1, dt * 3.2);
        z = Math.max(0.05, Math.min(1, z));
        const speed = Math.hypot(vel[0], vel[1]);
        if (speed > 12) {
          const want = (Math.atan2(vel[1], vel[0]) * 180) / Math.PI + 90;
          const d = ((want - heading + 540) % 360) - 180;
          heading += d * Math.min(1, dt * 4.5);
        }
        // the beat of the wings lifts the body a little with every stroke; between beats it rises and sinks in long, easy undulations
        const fl = Math.min(1, speed / 90) * Math.sin(u * Math.PI * 0.999 + 0.0001) ** 0.35;
        bobY = (Math.sin(now * 2 * Math.PI * 4.5) * 1.7 + Math.sin(now * 2 * Math.PI * 1.6 + flight.phase) * 8) * fl;
        bobX = Math.sin(now * 2 * Math.PI * 1.1 + flight.phase * 1.7) * 6 * fl;
        // lean into turns, tip the nose toward us as it comes closer and away as it recedes
        const turn = (heading - lastHeading) / Math.max(dt, 0.001);
        bank += (Math.max(-42, Math.min(42, -turn * 0.16)) - bank) * Math.min(1, dt * 5);
        const dz = (z - prevZ) / Math.max(dt, 0.001);
        pitch += (Math.max(-34, Math.min(30, -10 - dz * 70)) - pitch) * Math.min(1, dt * 4);
        if (now > nextGlide) { glideUntil = now + rand(0.35, 0.6); nextGlide = now + rand(1.3, 3); }
        el.dataset.glide = now < glideUntil && u < 0.85 ? '1' : '0';
        if (u > 0.82 && mode !== 'land') set('land');
        // touchdown: once the path is finished, ease into the exact landing spot, then sit
        if (u >= 1 && Math.hypot(pos[0] - lead.p[0], pos[1] - lead.p[1]) < 2.5 && speed < 22) { pos = [lead.p[0], lead.p[1]]; set('rest'); el.dataset.glide = '0'; restUntil = now + rand(4, 10); }
      }
      lastHeading = heading; prevZ = z;
      // depth: nearer = bigger, a touch softer (out of focus) and its shadow falls further behind; far = smaller, hazier
      const sc = sizeAt(z);
      const blur = z > 0.8 ? (z - 0.8) * 9 : z < 0.25 ? (0.25 - z) * 3 : 0;
      el.style.setProperty('--bf-blur', `${blur.toFixed(2)}px`);
      el.style.setProperty('--bf-sx', `${((0.1 + 1.0 * z) * air).toFixed(3)}cqw`);
      el.style.setProperty('--bf-sy', `${((0.18 + 1.6 * z) * air).toFixed(3)}cqw`);
      el.style.setProperty('--bf-sb', `${(0.2 + 1.5 * z * air).toFixed(3)}cqw`);
      el.style.setProperty('--bf-sa', `${(0.62 - 0.28 * z * air).toFixed(3)}`);
      el.style.opacity = String(0.8 + 0.2 * z);
      el.style.transform = `translate(${(pos[0] + bobX) * scale - bw / 2}px, ${(pos[1] + bobY) * scale - bw / 2}px) scale(${sc.toFixed(3)})`;
      rig.style.transform = `rotateZ(${heading.toFixed(1)}deg) rotateX(${pitch.toFixed(1)}deg) rotateY(${bank.toFixed(1)}deg)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [phone]);

  if (phone) return null;
  return (
    <div className="butterfly" ref={ref} data-mode="fly" data-glide="0" aria-hidden="true">
      <div className="butterfly__persp">
        <div className="butterfly__rig" ref={rigRef}>
          {/* three separate layers, so the wings can hinge on the body and flap in real 3D */}
          <svg className="butterfly__part butterfly__wing butterfly__wing--l" viewBox="0 0 200 200"><g transform="translate(200 0) scale(-1 1)"><Wing grad={grad} hair={hair} sheen={sheen} /></g></svg>
          <svg className="butterfly__part butterfly__wing butterfly__wing--r" viewBox="0 0 200 200"><Wing grad={grad} hair={hair} sheen={sheen} /></svg>
          <svg className="butterfly__part butterfly__body" viewBox="0 0 200 200">
            <defs>
              <radialGradient id={grad} gradientUnits="userSpaceOnUse" cx="104" cy="104" r="104">
                <stop offset="0" stopColor="#8a5a06" /><stop offset=".3" stopColor="#c8901a" /><stop offset=".72" stopColor="#efc24a" /><stop offset="1" stopColor="#fbe59a" />
              </radialGradient>
              <radialGradient id={hair} gradientUnits="userSpaceOnUse" cx="104" cy="104" r="34">
                <stop offset="0" stopColor="#3a2204" stopOpacity=".7" /><stop offset="1" stopColor="#3a2204" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={sheen} gradientUnits="userSpaceOnUse" x1="110" y1="30" x2="180" y2="150">
                <stop offset="0" stopColor="#fff7d6" stopOpacity=".55" /><stop offset=".45" stopColor="#fff7d6" stopOpacity="0" /><stop offset="1" stopColor="#fff7d6" stopOpacity=".25" />
              </linearGradient>
            </defs>
            <ellipse cx="100" cy="132" rx="3.8" ry="25" fill="#4a3008" />
            <g stroke="#7a5412" strokeWidth=".7" opacity=".7"><path d="M96.5 120h7M96.3 128h7.4M96.3 136h7.4M96.8 144h6.4" /></g>
            <ellipse cx="100" cy="99" rx="6" ry="15" fill="#4a3008" />
            <circle cx="100" cy="78" r="4.7" fill="#4a3008" />
            <g fill="#fff" opacity=".9"><circle cx="96.5" cy="92" r="1.1" /><circle cx="103.5" cy="92" r="1.1" /><circle cx="97" cy="100" r="1" /><circle cx="103" cy="100" r="1" /><circle cx="97.5" cy="76.5" r=".9" /><circle cx="102.5" cy="76.5" r=".9" /></g>
            <g fill="none" stroke="#4a3008" strokeWidth="1.3" strokeLinecap="round"><path d="M98.6 74.5C93 62 88 50 80 40" /><path d="M101.4 74.5C107 62 112 50 120 40" /></g>
            <circle cx="79.5" cy="39.5" r="2.1" fill="#4a3008" /><circle cx="120.5" cy="39.5" r="2.1" fill="#4a3008" />
          </svg>
        </div>
      </div>
    </div>
  );
}
