import { Fragment, useRef } from 'react';
import { useInView } from 'framer-motion';
import { BLOSSOM_VARIANTS, Blossom } from '../../components/Flora.jsx';
import { Txt } from '../fields.jsx';
import { useCms } from '../store.jsx';

/** A slowly scrolling ribbon of words between sections. */
export function Marquee({ base, props: p }) {
  const { editing } = useCms();
  const ref = useRef(null);
  const near = useInView(ref, { margin: '120px' });
  const items = p.items || [];
  const tone = p.tone === 'light' ? 'light' : 'dark';
  const run = (copy) => items.map((it, i) => (
    <Fragment key={`${copy}-${i}`}>
      <span className="ribbon__item">{copy === 0 ? <Txt path={`${base}.items.${i}.text`} /> : it.text}</span>
      <Blossom className="ribbon__star" variant={BLOSSOM_VARIANTS[i % 5]} size={64} />
    </Fragment>
  ));
  return (
    <section ref={ref} className={`ribbon ribbon--${tone} ${editing ? 'is-static' : ''} ${near ? '' : 'is-offscreen'}`} aria-label="Our services" style={{ '--speed': `${p.speed || 38}s` }}>
      <div className="ribbon__track">
        <div className="ribbon__row">{run(0)}</div>
        {!editing && <div className="ribbon__row" aria-hidden="true">{run(1)}</div>}
        {!editing && <div className="ribbon__row" aria-hidden="true">{run(2)}</div>}
      </div>
    </section>
  );
}
