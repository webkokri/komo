import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useTheme } from '../cms/theme.jsx';
import Flora, { Blossom, GarlandBlossom } from './Flora.jsx';

const EASE = [0.22, 1, 0.36, 1];

/** Rounded rectangle with a radius per corner: [top-left, top-right, bottom-right, bottom-left]. */
function framePath(w, h, radii) {
  const lim = Math.min(w, h) / 2;
  const [tl, tr, br, bl] = radii.map((r) => Math.max(0, Math.min(r, lim)));
  return `M${tl},0 H${w - tr} A${tr},${tr} 0 0 1 ${w},${tr} V${h - br} A${br},${br} 0 0 1 ${w - br},${h} H${bl} A${bl},${bl} 0 0 1 0,${h - bl} V${tl} A${tl},${tl} 0 0 1 ${tl},0 Z`;
}

// A small leafy sprig drawn for the top-left corner; the other corners mirror it. Leaves unfurl one after another.
const BLOOMS = [
  { x: 8, y: 33, s: 52, v: 'gold', r: -40 },
  { x: 14, y: 21, s: 62, v: 'olive', r: -5 },
  { x: 26, y: 12, s: 57, v: 'gold', r: 35 },
  { x: 40, y: 8, s: 50, v: 'olive', r: 65 },
];
const MIRROR = { tl: 'none', tr: 'scaleX(-1)', br: 'scale(-1,-1)', bl: 'scaleY(-1)' };

function Sprig({ corner, size, offset, on, delay, reduce }) {
  const pos = { tl: { top: offset, left: offset }, tr: { top: offset, right: offset }, br: { bottom: offset, right: offset }, bl: { bottom: offset, left: offset } }[corner];
  const t = (d) => (reduce ? { duration: 0 } : { duration: 0.7, delay: delay + d, ease: EASE });
  return (
    <svg className="decor-sprig" viewBox="0 0 60 60" width={size} height={size} style={{ ...pos, transform: MIRROR[corner] }} aria-hidden="true">
      <motion.path d="M5 44 C5 20 20 5 44 5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={t(0)} />
      {BLOOMS.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r})`}>
          <motion.g style={{ transformBox: 'fill-box', transformOrigin: 'center' }} initial={{ scale: 0, rotate: -120, opacity: 0 }} animate={{ scale: on ? 1 : 0, rotate: on ? 0 : -120, opacity: on ? 1 : 0 }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 11, delay: delay + 0.35 + i * 0.14 }}>
            <Blossom variant={l.v} size={l.s} x={-l.s / 2} y={-l.s} />
          </motion.g>
        </g>
      ))}
      <motion.circle cx="46" cy="5" r="1.8" fill="currentColor" initial={{ scale: 0 }} animate={{ scale: on ? 1 : 0 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 12, delay: delay + 0.95 }} />
      <motion.circle cx="5" cy="46" r="1.8" fill="currentColor" initial={{ scale: 0 }} animate={{ scale: on ? 1 : 0 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 12, delay: delay + 1.05 }} />
    </svg>
  );
}

const STARS = [
  { x: 0.2, y: 0, d: 0 }, { x: 1, y: 0.34, d: 1.1 }, { x: 0.74, y: 1, d: 2.1 }, { x: 0, y: 0.68, d: 0.6 },
];

/**
 * A frame that decorates itself: a gold line draws around the edge, leafy sprigs unfurl into the corners
 * and small sparkles twinkle. Place inside a `position: relative` parent. `inset` can be negative to sit outside.
 * `radii` = [tl, tr, br, bl] (px). `replayKey` re-grows the ornaments (for slideshows).
 */
export default function DecorFrame({ inset = 12, radii = [2, 2, 2, 2], corners = ['tl', 'tr', 'br', 'bl'], flora = [], floraSmall = [], floraMax = 190, garland = true, delay = 0.2, replayKey, stars = true, variant = 'line', className = '' }) {
  const corp = useTheme() === 'corporate';
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const near = useInView(ref, { margin: '120px' });
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setBox({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const w = Math.max(0, box.w);
  const h = Math.max(0, box.h);
  const big = w >= 220 && h >= 170;
  const size = Math.max(34, Math.min(64, Math.min(w, h) / 6));
  const floraSize = Math.max(76, Math.min(floraMax, Math.min(w, h) / 1.9));
  const margin = floraSize * 0.82;
  const edge = (len) => Math.max(0, Math.floor((len - margin * 2) / 74));
  const spots = [];
  if (big && garland) {
    const nx = edge(w); const ny = edge(h);
    for (let i = 0; i < nx; i += 1) { const x = margin + ((w - margin * 2) * (i + 0.5)) / nx; spots.push({ x, y: 0 }, { x, y: h }); }
    for (let i = 0; i < ny; i += 1) { const y = margin + ((h - margin * 2) * (i + 0.5)) / ny; spots.push({ x: 0, y }, { x: w, y }); }
  }
  const floraOffset = 0;
  const on = inView || !!reduce;
  const line = (d, inner) => (reduce ? { duration: 0 } : { duration: inner ? 1.7 : 1.5, delay: d, ease: EASE });

  if (corp) {
    const L = Math.min(46, w / 3, h / 3);
    const corners = [`M0 ${L} V0 H${L}`, `M${w - L} 0 H${w} V${L}`, `M${w} ${h - L} V${h} H${w - L}`, `M${L} ${h} H0 V${h - L}`];
    return (
      <div ref={ref} className={`decor-frame decor-frame--corp ${on ? 'is-live' : ''} ${near ? '' : 'is-offscreen'} ${className}`} style={{ inset }} aria-hidden="true">
        {w > 0 && (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="decor-frame__line">
            <motion.path d={framePath(w, h, [0, 0, 0, 0])} fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={line(delay)} />
            {big && <path className="corp-streak" d={framePath(w, h, [0, 0, 0, 0])} pathLength="100" fill="none" stroke="var(--sun)" strokeWidth="2.4" />}
            {corners.map((d, i) => <motion.path key={i} d={d} fill="none" stroke="var(--sun)" strokeWidth="3" strokeLinecap="square" initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={line(delay + 0.2 + i * 0.12)} />)}
          </svg>
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className={`decor-frame ${on ? 'is-live' : ''} ${near ? '' : 'is-offscreen'} ${className}`} style={{ inset }} aria-hidden="true">
      {w > 0 && variant === 'brackets' && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="decor-frame__line">
          {[`M0 ${Math.min(44, h / 3)} V0 H${Math.min(44, w / 3)}`, `M${w - Math.min(44, w / 3)} 0 H${w} V${Math.min(44, h / 3)}`, `M${w} ${h - Math.min(44, h / 3)} V${h} H${w - Math.min(44, w / 3)}`, `M${Math.min(44, w / 3)} ${h} H0 V${h - Math.min(44, h / 3)}`].map((d, i) => (
            <motion.path key={i} d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={line(delay + i * 0.18)} />
          ))}
        </svg>
      )}
      {w > 0 && variant !== 'brackets' && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="decor-frame__line">
          <motion.path d={framePath(w, h, radii)} fill="none" stroke="currentColor" strokeWidth="1.3" initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={line(delay)} />
          {big && (
            <g transform="translate(7 7)">
              <motion.path className="decor-inner" d={framePath(w - 14, h - 14, radii.map((r) => Math.max(0, r - 5)))} fill="none" stroke="var(--paper)" strokeOpacity="0.5" strokeWidth="0.8" initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={line(delay + 0.25, true)} />
            </g>
          )}
        </svg>
      )}
      {big && corners.filter((c) => !flora.includes(c) && !floraSmall.includes(c)).map((c) => <Sprig key={`${c}-${replayKey}`} corner={c} size={size} offset={4} on={on} delay={delay + 1.1} reduce={reduce} />)}
      {big && spots.slice(0, 26).map((p, i) => (
        <span key={`g${i}`} className="decor-garland" style={{ left: p.x, top: p.y, '--d': `${delay + 1.5 + i * 0.045}s` }}>
          <span>{i % 3 === 2 ? <i className="decor-garland__dot" /> : <GarlandBlossom index={i} size={i % 2 ? 42 : 52} />}</span>
        </span>
      ))}
      {big && floraSmall.map((c) => <Flora key={`s${c}`} corner={c} size={floraSize * 0.64} offset={floraOffset} on={on} delay={delay + 1.35} />)}
      {big && flora.map((c) => <Flora key={c} corner={c} size={floraSize} offset={floraOffset} on={on} delay={delay + 1.0} />)}
      {big && stars && STARS.map((s, i) => (
        <span key={i} className="decor-star" style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, '--d': `${s.d}s`, opacity: on ? undefined : 0 }}>
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8Z" fill="currentColor" /></svg>
        </span>
      ))}
    </div>
  );
}
