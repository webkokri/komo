import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import DappledLight from '../../components/DappledLight.jsx';
import DecorFrame from '../../components/DecorFrame.jsx';
import { Arrow, Quote } from '../../components/Icons.jsx';
import { EASE, Item, Reveal, Stagger } from '../../components/motion.jsx';
import { Btn, CmsPhoto, Lnk, Txt } from '../fields.jsx';
import { evenGrid } from '../grid.js';
import { useCms } from '../store.jsx';
import { mediaUrl } from '../api.js';
import useLite from '../../components/useLite.js';
import { responsive, sized, SIZES } from '../images.js';

const SLIDE_MS = 5500;

/** Auto-playing showcase: the photo and its caption change together, one service at a time. */
function HeroSlides({ base, props: p }) {
  const { editing, get, openMedia } = useCms();
  const reduce = useReducedMotion();
  const slides = p.slides;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const idx = Math.min(i, slides.length - 1);
  const img = get(`${base}.slides.${idx}.image`) || {};
  const nextImg = get(`${base}.slides.${(idx + 1) % slides.length}.image`) || {};
  const sealId = useId().replace(/:/g, '');
  const cardRef = useRef(null);
  const visible = useInView(cardRef, { margin: '80px' });

  useEffect(() => {
    if (editing || paused || !visible || slides.length < 2) return undefined;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [idx, editing, paused, visible, slides.length]);

  const go = (n) => setI((n + slides.length) % slides.length);

  return (
    <div
      ref={cardRef}
      className={`hero-card ${visible ? '' : 'is-offscreen'}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <DecorFrame className="hero-card__frame" inset={-16} radii={narrow ? [136, 42, 42, 42] : [236, 50, 50, 50]} corners={['tr', 'br', 'bl']} flora={['tr', 'br']} floraSmall={['bl']} floraMax={narrow ? 100 : 152} garland={!narrow} delay={0.6} replayKey={idx} />
      <span className="hero-card__glow" aria-hidden="true" />
      <span className="hero-card__dots" aria-hidden="true" />
      <div className="hero-slides">
      <AnimatePresence initial={false}>
        <motion.div
          key={idx}
          className="hero-slides__img"
          initial={{ opacity: 0, scale: reduce ? 1 : 1.14 }}
          animate={{ opacity: 1, scale: 1, transition: { opacity: { duration: 1.1 }, scale: { duration: reduce ? 0 : SLIDE_MS / 1000 + 1.5, ease: 'linear' } } }}
          exit={{ opacity: 0, transition: { duration: 1.1 } }}
        >
          {img.src ? <img {...responsive(mediaUrl(img.src), SIZES.hero)} alt={img.alt || ''} fetchpriority="high" decoding="async" /> : <span className="photo__label">Photo — service {idx + 1}</span>}
        </motion.div>
      </AnimatePresence>
      {p.dappled !== false && <DappledLight />}
      <div className="hero-slides__shade" aria-hidden="true" />

      <div className="hero-slides__caption">
        <AnimatePresence mode="wait">
          <motion.div
            className="hero-slides__panel"
            key={idx}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay: 0.25 } }}
            exit={{ opacity: 0, y: -14, transition: { duration: 0.3 } }}
          >
            <span className="hero-slides__count">{String(idx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
            <Txt path={`${base}.slides.${idx}.title`} as="h2" className="hero-slides__title" />
            <Txt path={`${base}.slides.${idx}.text`} as="p" className="hero-slides__text" multiline />
            <Lnk to={slides[idx].to} className="link-arrow hero-slides__link">Explore <Arrow /></Lnk>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="hero-slides__nav">
        {slides.map((s, n) => (
          <button key={n} type="button" className={`hero-slides__dot ${n === idx ? 'is-active' : ''}`} aria-label={`Show ${s.title}`} aria-current={n === idx} onClick={() => go(n)}>
            {n === idx && !editing ? <motion.span key={`${idx}-${paused}`} className="hero-slides__bar" initial={{ scaleX: 0 }} animate={{ scaleX: paused ? 0 : 1 }} transition={{ duration: paused ? 0 : SLIDE_MS / 1000, ease: 'linear' }} /> : null}
          </button>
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
        <g className="hero-card__seal-ring">
          <text><textPath href={`#seal-${sealId}`} startOffset="0" textLength="284" lengthAdjust="spacing">KOMOREBI · ELITE DÉCOR STUDIO ·</textPath></text>
        </g>
        <text x="60" y="73" textAnchor="middle" className="hero-card__seal-kanji">木漏れ日</text>
      </svg>
    </div>
  );
}

export function Hero({ base, props: p }) {
  const { editing } = useCms();
  const still = useLite() || editing;
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);

  return (
    <section className="hero" ref={ref}>
      <div className="container hero__inner">
        <motion.div className="hero__copy" style={still ? undefined : { y: copyY }}>
          <Txt
            path={`${base}.eyebrow`}
            as="p"
            className="eyebrow"
            motionProps={{
              initial: { opacity: 0, letterSpacing: '0.5em' },
              animate: { opacity: 1, letterSpacing: '0.24em' },
              transition: { duration: 1.1, ease: EASE },
            }}
          />
          <Txt path={`${base}.title`} as="h1" className="h1" anim="split" delay={0.2} />
          <Txt path={`${base}.lead`} as="p" className="lead" anim="reveal" delay={0.7} multiline />
          <Reveal className="hero__actions" delay={0.85}>
            <Btn path={`${base}.primary`} className="btn btn--light" arrow />
            <Btn path={`${base}.secondary`} className="btn btn--ghost-light" />
          </Reveal>
        </motion.div>

        <motion.div style={still ? undefined : { y: photoY }}>
          {p.slides?.length ? (
            <HeroSlides base={base} props={p} />
          ) : (
            <CmsPhoto path={`${base}.image`} tone="dark" className="hero__photo" height="clamp(360px, 44vw, 600px)">
              {p.dappled !== false && <DappledLight />}
            </CmsPhoto>
          )}
        </motion.div>
      </div>
    </section>
  );
}

function SectionHead({ base, headId, link }) {
  return (
    <div className="section-head">
      <Reveal className="section-head__text">
        <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
        <Txt path={`${base}.title`} as="h2" className="h2" id={headId} />
      </Reveal>
      {link ? (
        <Reveal delay={0.15}>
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
        <Stagger as="ol" className="steps grid-even" style={evenGrid(p.items.length, { '--gap': '40px' })} gap={0.14}>
          {p.items.map((it, i) => (
            <Item as="li" key={i} className="step">
              <motion.span
                className="step__dot"
                initial={{ scale: 0 }}
                whileInView={{ scale: [0, 1.6, 1] }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 + i * 0.14 }}
              />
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
            <Reveal key={i} delay={i * 0.12}>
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
          <Txt
            path={`${base}.kanji`}
            as="p"
            className="kanji"
            motionProps={{
              initial: { opacity: 0, filter: 'blur(8px)' },
              whileInView: { opacity: 1, filter: 'blur(0px)' },
              viewport: { once: true },
              transition: { duration: 1.4, ease: EASE },
            }}
          />
          <Txt path={`${base}.title`} as="h2" className="h2" anim="split" inView delay={0.1} />
          <Txt path={`${base}.text`} as="p" className="muted" style={{ margin: 0, fontSize: 17 }} anim="reveal" delay={0.2} multiline />
          <Stagger as="ul" className="principles" delay={0.3}>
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
          <Reveal delay={0.4}>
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
            {/* the list is duplicated so the loop is seamless; only the first copy is editable */}
            <div className="marquee__track">
              {[...logos, ...logos].map((logo, idx) => {
                const i = idx % logos.length;
                const first = idx < logos.length;
                return (
                  <span key={idx} className="logo-slot" aria-hidden={first ? undefined : 'true'}>
                    {logo.src ? (
                      <img src={sized(mediaUrl(logo.src), 360)} loading="lazy" alt={first ? logo.text : ''} style={{ maxHeight: 36, width: 'auto' }} />
                    ) : first ? (
                      <Txt path={`${base}.logos.${i}.text`} />
                    ) : (
                      logo.text
                    )}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
