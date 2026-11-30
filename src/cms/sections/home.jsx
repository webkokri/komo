import { useId, useState } from 'react';
import { Arrow, Quote } from '../../components/Icons.jsx';
import { Item, Reveal, Stagger } from '../../components/motion.jsx';
import { Btn, CmsPhoto, Jp, Lnk, Txt } from '../fields.jsx';
import { evenGrid } from '../grid.js';
import { useCms } from '../store.jsx';
import { mediaUrl } from '../api.js';
import { responsive, sized, SIZES } from '../images.js';

/** The service photos of the slideshow hero. Visitors move between them with the buttons; nothing plays by itself. */
function HeroSlides({ base, props: p }) {
  const { editing, get, openMedia } = useCms();
  const slides = p.slides;
  const [i, setI] = useState(0);
  const idx = Math.min(i, slides.length - 1);
  const img = get(`${base}.slides.${idx}.image`) || {};
  const nextImg = get(`${base}.slides.${(idx + 1) % slides.length}.image`) || {};
  const sealId = useId().replace(/:/g, '');
  const go = (n) => setI((n + slides.length) % slides.length);

  return (
    <div className="hero-card">
      <div className="hero-slides">
        <div className="hero-slides__img">
          {img.src ? <img {...responsive(mediaUrl(img.src), SIZES.hero)} alt={img.alt || ''} fetchpriority="high" decoding="async" /> : <span className="photo__label">Photo — service {idx + 1}</span>}
        </div>
        <div className="hero-slides__shade" aria-hidden="true" />

        <div className="hero-slides__caption">
          <div className="hero-slides__panel" key={idx}>
            <span className="hero-slides__count">{String(idx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
            <Txt path={`${base}.slides.${idx}.title`} as="h2" className="hero-slides__title" />
            <Txt path={`${base}.slides.${idx}.text`} as="p" className="hero-slides__text" multiline />
            <Lnk to={slides[idx].to} className="link-arrow hero-slides__link">Explore <Arrow /></Lnk>
          </div>
        </div>

        <div className="hero-slides__nav">
          {slides.map((s, n) => (
            <button key={n} type="button" className={`hero-slides__dot ${n === idx ? 'is-active' : ''}`} aria-label={`Show ${s.title}`} aria-current={n === idx} onClick={() => go(n)} />
          ))}
        </div>

        {editing && (
          <>
            <button type="button" className="photo__edit cms-ui" onClick={() => openMedia(`${base}.slides.${idx}.image`)}>{img.src ? 'Change image' : 'Add image'}</button>
            <div className="hero-slides__arrows cms-ui">
              <button type="button" onClick={() => go(idx - 1)} aria-label="Previous slide">‹</button>
              <button type="button" onClick={() => go(idx + 1)} aria-label="Next slide">›</button>
            </div>
          </>
        )}

        {!editing && slides.length > 1 && (
          <button type="button" className="hero-slides__next" onClick={() => go(idx + 1)} aria-label={`Next: ${slides[(idx + 1) % slides.length].title}`}>
            <span className="hero-slides__thumb">
              {nextImg.src ? <img src={sized(mediaUrl(nextImg.src), 160)} alt="" decoding="async" /> : null}
            </span>
            <span className="hero-slides__nexttext"><small>Next</small>{slides[(idx + 1) % slides.length].title}</span>
          </button>
        )}
      </div>

      <svg className="hero-card__seal" viewBox="0 0 120 120" aria-hidden="true">
        <defs><path id={`seal-${sealId}`} d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
        <circle cx="60" cy="60" r="58" className="hero-card__seal-bg" />
        <g><text><textPath href={`#seal-${sealId}`} startOffset="0" textLength="284" lengthAdjust="spacing">KOMOREBI · ELITE DÉCOR STUDIO ·</textPath></text></g>
        <text x="60" y="73" textAnchor="middle" className="hero-card__seal-kanji">木漏れ日</text>
      </svg>
    </div>
  );
}

export function Hero({ base, props: p }) {
  return (
    <section className="hero">
      <div className="container hero__inner">
        <div className="hero__copy">
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h1" className="h1" />
          <Txt path={`${base}.lead`} as="p" className="lead" multiline />
          <div className="hero__actions">
            <Btn path={`${base}.primary`} className="btn btn--solid" arrow />
            <Btn path={`${base}.secondary`} className="btn btn--line" />
          </div>
        </div>
        <div>
          {p.slides?.length ? (
            <HeroSlides base={base} props={p} />
          ) : (
            <CmsPhoto path={`${base}.image`} tone="dark" className="hero__photo" height="clamp(360px, 44vw, 600px)" />
          )}
        </div>
      </div>
    </section>
  );
}

function SectionHead({ base, headId, link }) {
  return (
    <div className="section-head">
      <Reveal className="section-head__text">
        <Jp path={`${base}.kanji`} />
        <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
        <Txt path={`${base}.title`} as="h2" className="h2" id={headId} />
      </Reveal>
      {link ? (
        <Reveal>
          <Btn path={`${base}.link`} className="link-arrow" arrow />
        </Reveal>
      ) : null}
    </div>
  );
}

export function CardGrid({ base, props: p }) {
  const headId = useId();
  return (
    <section className="section" aria-labelledby={headId}>
      <div className="container">
        <SectionHead base={base} headId={headId} link />
        <Stagger className="grid-even" style={evenGrid(p.items.length, { '--gap': '48px 40px' })}>
          {p.items.map((it, i) => (
            <Item as="article" key={i} className="service-card">
              <Lnk to={it.to} className="service-card__link">
                <Txt path={`${base}.items.${i}.num`} className="num" />
                <Txt path={`${base}.items.${i}.title`} as="h3" className="h3" />
                <Txt path={`${base}.items.${i}.text`} as="p" multiline />
              </Lnk>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function Steps({ base, props: p }) {
  const headId = useId();
  return (
    <section className="section section--dark" aria-labelledby={headId}>
      <div className="container">
        <Reveal className="section-head__text" style={{ marginBottom: 56 }}>
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h2" className="h2" id={headId} />
        </Reveal>
        <Stagger as="ol" className="steps grid-even" style={evenGrid(p.items.length, { '--gap': '40px' })}>
          {p.items.map((it, i) => (
            <Item as="li" key={i} className="step">
              <span className="step__dot" />
              <h3 className="h3">{i + 1} · <Txt path={`${base}.items.${i}.title`} /></h3>
              <Txt path={`${base}.items.${i}.text`} as="p" multiline />
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function WorkGrid({ base, props: p }) {
  const headId = useId();
  return (
    <section className="section" aria-labelledby={headId}>
      <div className="container">
        <SectionHead base={base} headId={headId} link />
        <div className="grid-even" style={evenGrid(p.items.length)}>
          {p.items.map((it, i) => (
            <Reveal key={i}>
              <Lnk to={it.to} className="work-card hover-zoom">
                <CmsPhoto path={`${base}.items.${i}.image`} height={440} frame="brackets" sizes={SIZES.third} />
                <Txt path={`${base}.items.${i}.cat`} className="work-card__cat" />
                <Txt path={`${base}.items.${i}.title`} as="h3" className="work-card__title" />
                <Txt path={`${base}.items.${i}.meta`} className="work-card__meta" />
              </Lnk>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Story({ base, props: p }) {
  const headId = useId();
  return (
    <section className="section section--sand" aria-labelledby={headId}>
      <div className="container split">
        <CmsPhoto path={`${base}.image`} tone="sand" height={520} frame="arch" />
        <div className="stack" style={{ gap: 24 }}>
          <Txt path={`${base}.kanji`} as="p" className="kanji" />
          <Txt path={`${base}.title`} as="h2" className="h2" />
          <Txt path={`${base}.text`} as="p" className="muted" style={{ margin: 0, fontSize: 17 }} multiline />
          <Stagger as="ul" className="principles">
            {p.principles.map((pr, i) => (
              <Item as="li" key={i}>
                <span className="principles__dot" />
                <span>
                  <strong style={{ fontWeight: 600 }}><Txt path={`${base}.principles.${i}.title`} /></strong>{' '}
                  <Txt path={`${base}.principles.${i}.text`} />
                </span>
              </Item>
            ))}
          </Stagger>
          <Reveal>
            <Btn path={`${base}.link`} className="link-arrow" arrow />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Testimonial({ base, props: p }) {
  const logos = p.logos || [];
  return (
    <section className="section" aria-label="Client testimonial">
      <div className="container container--narrow">
        <Reveal className="testimonial">
          <Quote />
          <Txt path={`${base}.quote`} as="blockquote" multiline />
          <Txt path={`${base}.by`} as="p" className="testimonial__by" />
        </Reveal>
      </div>
      {logos.length > 0 && (
        <div className="container marquee">
          <Txt path={`${base}.logosLabel`} as="p" className="eyebrow" style={{ color: 'var(--ink-soft)' }} />
          <div className="marquee__viewport">
            <div className="marquee__track">
              {logos.map((logo, i) => (
                <span key={i} className="logo-slot">
                  {logo.src ? <img src={sized(mediaUrl(logo.src), 360)} loading="lazy" alt={logo.text} style={{ maxHeight: 36, width: 'auto' }} /> : <Txt path={`${base}.logos.${i}.text`} />}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
