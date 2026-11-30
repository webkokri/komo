import { useState } from 'react';
import { Arrow } from '../../components/Icons.jsx';
import { Item, Stagger } from '../../components/motion.jsx';
import { submitEnquiry } from '../api.js';
import { Btn, Lnk, Txt } from '../fields.jsx';
import { useCms } from '../store.jsx';

function Field({ base, field, index }) {
  const id = `f-${field.name}`;
  const common = { id, name: field.name, required: field.required, autoComplete: field.autocomplete };
  let control;
  if (field.type === 'select') {
    control = (
      <select {...common} defaultValue="">
        <option value="">{field.placeholder || 'Choose one'}</option>
        {(field.options || []).map((o, i) => <option key={i}>{o}</option>)}
      </select>
    );
  } else if (field.type === 'textarea') {
    control = <textarea {...common} rows={6} placeholder={field.placeholder} />;
  } else {
    control = <input {...common} type={field.type || 'text'} placeholder={field.placeholder} {...(field.type === 'number' ? { min: 1, inputMode: 'numeric' } : {})} />;
  }
  return (
    <Item className={`field ${field.full ? 'field--full' : ''}`}>
      <label htmlFor={id}><Txt path={`${base}.fields.${index}.label`} /></label>
      {control}
    </Item>
  );
}

function EnquiryForm({ base, props: p, onSent }) {
  const { editing } = useCms();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) return;
    setSending(true);
    setError('');
    try {
      await submitEnquiry(Object.fromEntries(new FormData(e.currentTarget)));
      onSent();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      {p.fields.map((f, i) => <Field key={f.name + i} base={base} field={f} index={i} />)}
      {/* honeypot: real visitors never see or fill this */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
      <Item className="form__foot">
        <Txt path={`${base}.note`} className="form__note" />
        <button type="submit" className="btn btn--moss btn--lg" disabled={sending} style={{ opacity: sending ? 0.75 : 1 }}>
          {sending ? (
            <>
              <Txt path={`${base}.sendingLabel`} />
              <span className="spinner" aria-hidden="true" />
            </>
          ) : (
            <><Txt path={`${base}.submitLabel`} /> <Arrow /></>
          )}
        </button>
        {error ? <p role="alert" style={{ color: '#9b2c2c', margin: 0, flexBasis: '100%' }}>{error}</p> : null}
      </Item>
    </form>
  );
}

function Success({ base, onReset }) {
  return (
    <div role="status" className="success">
      <svg width="56" height="56" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="22" stroke="var(--moss)" strokeWidth="1.5" />
        <path d="M15 24l6 6 12-13" stroke="var(--moss)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Txt path={`${base}.successTitle`} as="h2" className="h2" style={{ fontSize: 36 }} />
      <Txt path={`${base}.successText`} as="p" multiline />
      <div className="success__actions">
        <Btn path={`${base}.successButton`} className="btn btn--moss btn--sm" />
        <button type="button" className="btn btn--outline-dark btn--sm" onClick={onReset}><Txt path={`${base}.resetLabel`} /></button>
      </div>
    </div>
  );
}

export function ContactSection({ base, props: p }) {
  const { get, editing } = useCms();
  const [sent, setSent] = useState(false);
  const socials = get('global.contact.socials') || [];

  return (
    <section aria-label="Enquiry" style={{ paddingBottom: 'var(--section)' }}>
      <div className="container contact-layout">
        <aside className="contact-aside">
          <div className="contact-aside__group">
            <Txt path={`${base}.reachTitle`} as="h2" />
            <Txt path="global.contact.phone" className="contact-aside__big" />
            <Txt path="global.contact.email" className="contact-aside__big" />
            <Txt path="global.contact.address" style={{ color: 'var(--muted-dark)' }} />
            <Txt path="global.contact.hours" style={{ color: 'var(--muted-dark)' }} />
          </div>
          <div className="contact-aside__group">
            <Txt path={`${base}.nextTitle`} as="h2" />
            <Stagger as="ol" className="next-steps">
              {p.steps.map((_, i) => (
                <Item as="li" key={i}>
                  <span className="next-steps__n">{i + 1}</span>
                  <Txt path={`${base}.steps.${i}`} multiline />
                </Item>
              ))}
            </Stagger>
          </div>
          <div className="contact-aside__group socials" style={{ flexDirection: 'row' }}>
            {socials.map((s, i) => <Lnk key={i} to={s.href}><Txt path={`global.contact.socials.${i}.label`} /></Lnk>)}
          </div>
        </aside>

        <div className="contact-main">
          {editing && (
            <button type="button" className="cms-ui cms-chip" onClick={() => setSent((v) => !v)}>
              {sent ? 'Edit the form' : 'Edit the success message'}
            </button>
          )}
          {sent ? <Success base={base} onReset={() => setSent(false)} /> : <EnquiryForm base={base} props={p} onSent={() => setSent(true)} />}
        </div>
      </div>
    </section>
  );
}
