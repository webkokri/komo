import { useId, useState } from 'react';
import Accordion from '../../components/Accordion.jsx';
import { ValueIcon } from '../../components/Icons.jsx';
import { Item, Reveal, Stagger } from '../../components/motion.jsx';
import { Btn, CmsPhoto, Jp, Lnk, Txt } from '../fields.jsx';
import { evenGrid } from '../grid.js';
import { SIZES } from '../images.js';
import { useCms } from '../store.jsx';

const TONE = { dark: 'section--dark', sand: 'section--sand', moss: 'section--moss', default: '' };

export function Cta({ base, props: p }) {
  const { get } = useCms();
  const title = get(`${base}.title`);
  return (
    <section className="section--moss cta-band" aria-label={title}>
      <div className="container cta-band__inner">
        <div className="stack" style={{ gap: 14, maxWidth: 640 }}>
          <Jp path={`${base}.kanji`} />
          <Txt path={`${base}.title`} as="h2" className="display" />
          <Txt path={`${base}.text`} as="p" multiline />
        </div>
        <div>
          <Btn path={`${base}.button`} className="btn btn--light btn--lg" arrow />
        </div>
      </div>
    </section>
  );
}

export function PageHero({ base, props: p }) {
  const { sections } = useCms();
  const dark = p.variant !== 'light';
  const chips = p.showChips ? sections.filter((s) => s.type === 'serviceBlock' && !s.hidden) : [];
  const inner = (
    <div className={`container page-hero ${dark ? '' : 'page-hero--light'}`} style={dark ? undefined : { paddingBottom: 48 }}>
      <Jp path={`${base}.kanji`} />
      <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
      <Txt path={`${base}.title`} as="h1" className="h1 h1--page" />
      <Txt path={`${base}.lead`} as="p" className="lead" multiline />
      {chips.length > 0 && (
        <Stagger as="nav" aria-label="Jump to a service" className="chips">
          {chips.map((s) => (
            <Item as="a" key={s.id} href={`#${s.props.anchor}`} className="chip">{s.props.chip}</Item>
          ))}
        </Stagger>
      )}
    </div>
  );
  return dark ? <section className="hero">{inner}</section> : <section>{inner}</section>;
}

export function ServiceBlock({ base, props: p }) {
  const headId = useId();
  const { editing } = useCms();
  return (
    <div className="container service-section">
      <section id={p.anchor} aria-labelledby={headId} className={`split service-block ${p.flip ? 'service-block--flip' : ''}`}>
        <div className="service-block__photo">
          <CmsPhoto path={`${base}.image`} height={480} />
        </div>
        <Stagger className="service-block__copy">
          <Item as="span" className="num"><Txt path={`${base}.num`} /> — <Txt path={`${base}.name`} /></Item>
          <Item as="h2" id={headId} className="h2 h2--sm"><Txt path={`${base}.title`} /></Item>
          <Item as="p"><Txt path={`${base}.body`} multiline /></Item>
          <Item as="ul" className="includes">
            {p.includes.map((_, i) => (
              <li key={i}>
                <Txt path={`${base}.includes.${i}`} />
              </li>
            ))}
          </Item>
          <Item className="service-block__foot">
            {p.price || editing ? <span className="price"><Txt path={`${base}.priceLabel`} /> <strong><Txt path={`${base}.price`} /></strong></span> : <span />}
            <Lnk to={p.ctaTo} className="btn btn--moss btn--sm"><Txt path={`${base}.ctaLabel`} /></Lnk>
          </Item>
        </Stagger>
      </section>
    </div>
  );
}

export function FeatureGrid({ base, props: p }) {
  const headId = useId();
  return (
    <section className={`section ${TONE[p.tone] ?? TONE.dark}`} aria-labelledby={headId}>
      <div className="container">
        <Reveal className="section-head__text" style={{ marginBottom: 48 }}>
          <Jp path={`${base}.kanji`} />
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h2" className="h2" id={headId} />
        </Reveal>
        <Stagger className="grid-even" style={evenGrid(p.items.length, { '--gap': '32px' })}>
          {p.items.map((_, i) => (
            <Item key={i} className="included-item">
              <Txt path={`${base}.items.${i}.title`} as="h3" />
              <Txt path={`${base}.items.${i}.text`} as="p" multiline />
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function Faq({ base, props: p }) {
  const headId = useId();
  return (
    <section className="section" aria-labelledby={headId}>
      <div className="container grid-auto" style={{ '--min': '360px', '--gap': '48px' }}>
        <Reveal className="stack" style={{ gap: 16 }}>
          <Jp path={`${base}.kanji`} />
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h2" className="h2" id={headId} />
        </Reveal>
        <Reveal>
          <Accordion base={`${base}.items`} count={p.items.length} />
        </Reveal>
      </div>
    </section>
  );
}

export function AboutHero({ base }) {
  return (
    <section className="hero">
      <div className="container hero__inner" style={{ alignItems: 'end', paddingBottom: 56 }}>
        <div className="hero__copy" style={{ gap: 24 }}>
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h1" className="h1 h1--page" />
        </div>
        <Txt path={`${base}.lead`} as="p" className="lead" multiline />
      </div>
      <div className="container">
        <CmsPhoto path={`${base}.image`} tone="dark" className="about-hero__photo" height="clamp(300px, 36vw, 520px)" sizes={SIZES.full} />
      </div>
    </section>
  );
}

export function TextColumns({ base, props: p }) {
  const headId = useId();
  return (
    <section className="section" aria-labelledby={headId}>
      <div className="container grid-auto" style={{ '--min': '380px', '--gap': '56px' }}>
        <div className="stack" style={{ gap: 16 }}>
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h2" className="h2" />
          <Txt path={`${base}.kanji`} as="p" className="kanji" style={{ fontSize: 44, marginTop: 8 }} />
        </div>
        <Stagger className="stack muted" style={{ gap: 20, fontSize: 17 }}>
          {p.paragraphs.map((_, i) => (
            <Txt key={i} path={`${base}.paragraphs.${i}`} as="p" style={{ margin: 0 }} multiline />
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function ValueCards({ base, props: p }) {
  const headId = useId();
  return (
    <section className="section section--sand" aria-labelledby={headId}>
      <div className="container">
        <Reveal className="section-head__text" style={{ marginBottom: 48 }}>
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h2" className="h2" id={headId} />
        </Reveal>
        <Stagger className="grid-even" style={evenGrid(p.items.length, { '--gap': '24px' })}>
          {p.items.map((v, i) => (
            <Item key={i}>
              <div className="value-card">
                <span style={{ display: 'inline-flex', width: 'fit-content' }}>
                  <ValueIcon name={v.icon} />
                </span>
                <Txt path={`${base}.items.${i}.title`} as="h3" className="h3" style={{ fontSize: 24 }} />
                <Txt path={`${base}.items.${i}.text`} as="p" multiline />
              </div>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function TeamGrid({ base, props: p }) {
  const headId = useId();
  return (
    <section className="section" aria-labelledby={headId}>
      <div className="container">
        <Reveal className="section-head__text" style={{ marginBottom: 48 }}>
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h2" className="h2" id={headId} />
        </Reveal>
        <div className="grid-even" style={evenGrid(p.items.length)}>
          {p.items.map((_, i) => (
            <Reveal key={i} className="team-card hover-zoom">
              <CmsPhoto path={`${base}.items.${i}.image`} height={320} frame="brackets" sizes={SIZES.third} />
              <Txt path={`${base}.items.${i}.name`} as="h3" />
              <Txt path={`${base}.items.${i}.role`} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Workshop({ base }) {
  const headId = useId();
  return (
    <section className="section section--dark" aria-labelledby={headId}>
      <div className="container split">
        <Stagger className="stack" style={{ gap: 20 }}>
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h2" className="h2" id={headId} />
          <Txt path={`${base}.text`} as="p" className="muted" style={{ margin: 0, fontSize: 17 }} multiline />
          <Txt path={`${base}.note`} style={{ fontSize: 15 }} />
          <Item>
            <Btn path={`${base}.button`} className="btn btn--outline-light btn--sm" style={{ fontSize: 15 }} />
          </Item>
        </Stagger>
        <CmsPhoto path={`${base}.image`} tone="dark" height={460} />
      </div>
    </section>
  );
}

export function ProjectGrid({ base, props: p }) {
  const { editing } = useCms();
  const [filter, setFilter] = useState('All');
  const all = p.items.map((it, i) => ({ ...it, i }));
  const shown = filter === 'All' || editing ? all : all.filter((it) => it.cat === filter);
  const noun = shown.length === 1 ? p.countOne : p.countMany;

  return (
    <>
      <section>
        <div className="container" style={{ paddingBottom: 40 }}>
          <div className="filter-bar" style={{ marginTop: 0 }}>
            <div role="group" aria-label="Filter projects" className="filters">
              {p.filters.map((f) => {
                const active = f === filter;
                return (
                  <button key={f} type="button" aria-pressed={active} className={`filter ${active ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
                    {active && <span className="filter__pill" />}
                    <span className="filter__label">{f}</span>
                  </button>
                );
              })}
            </div>
            <span className="muted" style={{ fontSize: 14 }} aria-live="polite">
              {shown.length} {noun}
            </span>
          </div>
        </div>
      </section>

      <section aria-label="Projects" style={{ paddingBottom: 'var(--section)' }}>
        <div className="container project-grid" style={evenGrid(all.length)}>
          {shown.map((it) => (
            <article key={it.i} className="work-card">
              <CmsPhoto path={`${base}.items.${it.i}.image`} height={380} frame="brackets" sizes={SIZES.third} />
              <Txt path={`${base}.items.${it.i}.cat`} className="work-card__cat" />
              <Txt path={`${base}.items.${it.i}.title`} as="h2" className="work-card__title" />
              <Txt path={`${base}.items.${it.i}.meta`} className="work-card__meta" />
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function ImageBand({ base, props: p }) {
  return (
    <div className="container" style={{ margin: '56px auto' }}>
      {/* a shape such as "3 / 2" shows the photo in its own proportions on every screen; otherwise it has a fixed height */}
      <CmsPhoto path={`${base}.image`} height={p.shape ? 'auto' : p.height || 360} style={p.shape ? { aspectRatio: p.shape } : undefined} sizes={SIZES.full} />
    </div>
  );
}

export function TextBlock({ base, props: p }) {
  const align = p.align === 'center' ? 'center' : 'left';
  return (
    <section className={`section ${TONE[p.tone] ?? ''}`}>
      <div className={align === 'center' ? 'container container--narrow text-block text-block--center' : 'container text-block text-block--split'}>
        <div className="text-block__head">
          <Jp path={`${base}.kanji`} />
          <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
          <Txt path={`${base}.title`} as="h2" className="h2" />
        </div>
        <div className="text-block__body">
          <Txt path={`${base}.body`} as="p" className="muted" style={{ margin: 0, fontSize: 17 }} multiline />
          <Reveal><Btn path={`${base}.button`} className="btn btn--moss" arrow /></Reveal>
        </div>
      </div>
    </section>
  );
}

export function Spacer({ props: p }) {
  return <div aria-hidden="true" style={{ height: p.height || 64 }} />;
}

export function NotFoundBlock({ base }) {
  return (
    <section className="container not-found">
      <Txt path={`${base}.eyebrow`} as="p" className="eyebrow" />
      <Txt path={`${base}.title`} as="h1" className="h1 h1--page" />
      <Reveal>
        <Btn path={`${base}.button`} className="btn btn--moss" arrow />
      </Reveal>
    </section>
  );
}
