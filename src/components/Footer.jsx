import { Lnk, Txt } from '../cms/fields.jsx';
import { useCms } from '../cms/store.jsx';

/** Wordmark, a line, and the menu; contact details sit quietly underneath. */
export default function Footer() {
  const { get, selectGlobal, editing } = useCms();
  const links = get('global.footer.links') || get('global.header.nav') || [];
  const socials = (get('global.contact.socials') || []).filter((s) => editing || (s.href && s.href !== '#'));
  const phone = get('global.contact.phone');
  const email = get('global.contact.email');

  return (
    <footer className="foot" onClickCapture={editing ? () => selectGlobal('footer') : undefined}>
      <div className="foot__main">
        <Txt path="global.footer.wordmark" className="foot__word" />
        <Txt path="global.footer.tagline" as="p" className="foot__tag" />
        <nav className="foot__nav" aria-label="Footer">
          {links.map((l, i) => (
            <Lnk key={i} to={l.to}>{editing && get('global.footer.links') ? <Txt path={`global.footer.links.${i}.label`} /> : l.label}</Lnk>
          ))}
        </nav>
      </div>
      <div className="foot__base">
        <span>© {new Date().getFullYear()} <Txt path="global.footer.copyright" /></span>
        <span className="foot__contact">
          {phone ? <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}><Txt path="global.contact.phone" /></a> : null}
          {email ? <a href={`mailto:${email}`}><Txt path="global.contact.email" /></a> : null}
          {socials.map((s, i) => <Lnk key={i} to={s.href}>{s.label}</Lnk>)}
        </span>
        <Txt path="global.footer.legal" />
      </div>
    </footer>
  );
}
