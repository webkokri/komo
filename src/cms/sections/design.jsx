// The editorial sections of the 2026 design: split hero, "meaning" band, photo + story, services mosaic and pillars.
import { useId } from 'react';
import { Btn, CmsPhoto, Jp, Lnk, Txt } from '../fields.jsx';
import { mediaUrl } from '../api.js';
import { responsive } from '../images.js';
import { useCms } from '../store.jsx';

const HERO_SIZES = '(max-width: 900px) 100vw, 50vw';

export function SplitHero({ base }) {
  const { editing, get, openMedia } = useCms();
  const img = get(`${base}.image`) || {};
  return (
    <section className="split-hero">
      <div className="split-hero__copy">
        <Jp path={`${base}.kanji`} />
        <Txt path={`${base}.eyebrow`} as="p" className="kicker" />
        <Txt path={`${base}.title`} as="h1" className="split-hero__title" />
        <Txt path={`${base}.lead`} as="p" className="split-hero__lead" multiline />
        <div className="split-hero__actions">
          <Btn path={`${base}.primary`} className="btn btn--solid" arrow />
          <Btn path={`${base}.secondary`} className="btn btn--line" arrow />
        </div>
      </div>
      <figure className="split-hero__media">
        {img.src ? <img className="split-hero__img" {...responsive(mediaUrl(img.src), HERO_SIZES)} alt={img.alt || ''} fetchpriority="high" /> : <span className="photo__label">{img.label || 'Hero photo'}</span>}
        <Txt path={`${base}.caption`} as="figcaption" className="split-hero__caption" />
        {editing && <button type="button" className="photo__edit cms-ui" onClick={() => openMedia(`${base}.image`)}>Change image</button>}
      </figure>
    </section>
  );
}

export function Meaning({ base }) {
  const headId = useId();
  return (
    <section className="meaning" aria-labelledby={headId}>
      <div className="container container--narrow meaning__inner">
        <Jp path={`${base}.kanji`} />
        <Txt path={`${base}.eyebrow`} as="p" className="kicker" />
        {/* the arch-and-ray mark */}
        <svg className="meaning__mark" viewBox="0 0 48 56" width="48" height="56" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
          <path d="M1 55 V24 A23 23 0 0 1 47 24 V55 Z" />
          <path d="M18 43 L31 13" />
        </svg>
        <Txt path={`${base}.title`} as="h2" className="meaning__title" id={headId} />
        <Txt path={`${base}.text`} as="p" className="meaning__text" multiline />
      </div>
    </section>
  );
}

/** A photo beside a short story. "inset" floats a square photo on the page; "bleed" runs it to the screen edge. */
export function FeatureSplit({ base, props: p }) {
  const headId = useId();
  const bleed = p.layout === 'bleed';
  const Heading = p.asPageTitle ? 'h1' : 'h2';
  return (
    <section className={`feature-split ${bleed ? 'feature-split--bleed' : 'feature-split--inset'} ${p.flip ? 'feature-split--flip' : ''}`} aria-labelledby={headId}>
      <div className="feature-split__media">
        <CmsPhoto path={`${base}.image`} height="100%" sizes="(max-width: 900px) 100vw, 50vw" eager={!!p.asPageTitle} />
      </div>
      <div className="feature-split__copy">
        <Jp path={`${base}.kanji`} />
        <Txt path={`${base}.eyebrow`} as="p" className="kicker" />
        <Txt path={`${base}.title`} as={Heading} className="display-xl" id={headId} />
        <Txt path={`${base}.lead`} as="p" className="feature-split__lead" multiline />
        <Txt path={`${base}.body`} as="p" className="feature-split__body" multiline />
        <div className="feature-split__actions">
          <Btn path={`${base}.button`} className="btn btn--line" arrow />
        </div>
      </div>
    </section>
  );
}

export function ServiceMosaic({ base, props: p }) {
  const headId = useId();
  const { editing, get, openMedia } = useCms();
  const items = p.items || [];
  // The seven-tile arrangement of the design; any other number falls back to an even grid.
  const mosaic = items.length === 7;
  return (
    <section className="mosaic" aria-labelledby={headId}>
      <span className="mosaic__light" aria-hidden="true" />
      {/* these three are cut from the supplied "Our Services" artwork */}
      <img className="mosaic__shade" src="/decor/services-leaf-shadow.webp" alt="" width="762" height="880" decoding="async" />
      <img className="mosaic__leaf mosaic__leaf--top" src="/decor/services-leaf-top.webp" alt="" width="568" height="532" decoding="async" />
      <img className="mosaic__leaf mosaic__leaf--bottom" src="/decor/services-leaf-bottom.webp" alt="" width="434" height="490" decoding="async" />
      <div className="container">
        <header className="mosaic__head">
          <Jp path={`${base}.kanji`} />
          <Txt path={`${base}.title`} as="h1" className="mosaic__title" id={headId} />
          <Txt path={`${base}.subtitle`} as="p" className="mosaic__subtitle" />
        </header>
        <ul className={mosaic ? 'mosaic__grid mosaic__grid--seven' : 'mosaic__grid'}>
          {items.map((it, i) => {
            const img = get(`${base}.items.${i}.image`) || {};
            return (
              <li key={i} className={`tile ${it.dark ? 'tile--dark' : ''} ${it.asIs ? 'tile--as-is' : ''}`}>
                <Lnk to={it.to} className="tile__link">
                  {img.src ? <img className="tile__img" {...responsive(mediaUrl(img.src), '(max-width: 700px) 100vw, 40vw')} alt={img.alt || ''} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" /> : null}
                  <span className="tile__veil" aria-hidden="true" />
                  <span className="tile__text">
                    <Txt path={`${base}.items.${i}.title`} as="h2" className="tile__title" />
                    <Txt path={`${base}.items.${i}.tagline`} as="p" className="tile__tagline" />
                  </span>
                </Lnk>
                {editing && <button type="button" className="photo__edit cms-ui" onClick={() => openMedia(`${base}.items.${i}.image`)}>Change image</button>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Pillars({ base, props: p }) {
  const headId = useId();
  const count = (p.items || []).length;
  return (
    <section className="pillars" aria-labelledby={headId}>
      <div className="container">
        <div className="pillars__head">
          <Jp path={`${base}.kanji`} />
          <Txt path={`${base}.eyebrow`} as="p" className="kicker" />
          <Txt path={`${base}.title`} as="h2" className="display-xl" id={headId} />
          <Txt path={`${base}.lead`} as="p" className="pillars__lead" multiline />
        </div>
        <ul className="pillars__grid" style={{ '--cols': Math.min(4, Math.max(1, count)) }}>
          {(p.items || []).map((_, i) => (
            <li key={i} className="pillar">
              <Txt path={`${base}.items.${i}.title`} as="h3" />
              <Txt path={`${base}.items.${i}.text`} as="p" multiline />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
