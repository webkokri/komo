import { Txt } from '../fields.jsx';
import { useCms } from '../store.jsx';

/**
 * A ticker of words that scrolls slowly from right to left, with small brass marks between them.
 * It pauses while the pointer is over it, stays still for people who ask for less motion, and is a plain
 * row while the page is being edited.
 */
export function Marquee({ base, props: p }) {
  const { editing } = useCms();
  const items = p.items || [];
  const tone = p.tone === 'light' ? 'light' : 'dark';
  const seconds = Math.max(8, Number(p.speed) || 40); // time for one full pass
  const group = (hidden) => (
    <div className="ribbon__group" aria-hidden={hidden || undefined}>
      {items.map((_, i) => (
        <span key={i} className="ribbon__cell">
          <Txt path={`${base}.items.${i}.text`} className="ribbon__item" />
          <span className="ribbon__mark" aria-hidden="true" />
        </span>
      ))}
    </div>
  );
  return (
    <section className={`ribbon ribbon--${tone} ${editing ? 'ribbon--still' : ''}`} aria-label="Our services">
      <div className="ribbon__viewport">
        <div className="ribbon__track" style={{ '--loop': `${seconds}s` }}>
          {group(false)}
          {!editing && items.length > 0 ? group(true) : null}
        </div>
      </div>
    </section>
  );
}
