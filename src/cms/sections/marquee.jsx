import { Fragment } from 'react';
import { Txt } from '../fields.jsx';

/** A band of words between sections, separated by small brass marks. */
export function Marquee({ base, props: p }) {
  const items = p.items || [];
  const tone = p.tone === 'light' ? 'light' : 'dark';
  return (
    <section className={`ribbon ribbon--${tone}`} aria-label="Our services">
      <div className="ribbon__row">
        {items.map((_, i) => (
          <Fragment key={i}>
            <Txt path={`${base}.items.${i}.text`} className="ribbon__item" />
            {i < items.length - 1 ? <span className="ribbon__mark" aria-hidden="true" /> : null}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
