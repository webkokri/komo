import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { Btn, Txt } from '../cms/fields.jsx';
import { useCms } from '../cms/store.jsx';

export default function Header() {
  const { get, editing, selectGlobal } = useCms();
  const NAV_LINKS = get('global.header.nav') || [];
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  // close the mobile menu with Escape
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`header ${scrolled ? 'is-scrolled' : ''}`}
      onClickCapture={editing ? () => selectGlobal('header') : undefined}
    >
      <div className="container header__bar">
        <Link to="/" className="header__logo" aria-label="KOMOREBI home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="nav nav--desktop">
          {NAV_LINKS.map((l, i) => (
            <NavLink
              key={i}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  <Txt path={`global.header.nav.${i}.label`} />
                  {isActive && <span className="nav__underline" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <Btn path="global.header.cta" className="btn btn--outline-light header__cta" arrow />

        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span className={`menu-btn__icon ${open ? 'is-open' : ''}`}>
            <span />
            <span />
          </span>
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="mobile-menu">
          <ul className="container mobile-menu__list">
            {NAV_LINKS.map((l, i) => (
              <li key={i}>
                <NavLink
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive }) => `mobile-menu__link ${isActive ? 'is-active' : ''}`}
                >
                  <Txt path={`global.header.nav.${i}.label`} />
                </NavLink>
              </li>
            ))}
            <li>
              <Btn path="global.header.cta" className="btn btn--solid" arrow />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
