import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import SmoothScroll, { scrollToTop } from './components/SmoothScroll.jsx';
import PageView, { ThemeStyle } from './cms/PageView.jsx';
import { useCms } from './cms/store.jsx';
import { CodeInjection, Redirects, SeoHead } from './cms/Seo.jsx';
import SiteStatus, { ModeBanner, useSiteMode } from './components/SiteStatus.jsx';

const Editor = lazy(() => import('./cms/editor/Editor.jsx'));

export default function App() {
  const location = useLocation();
  const { user, sessionReady } = useCms();
  const site = useSiteMode();

  // Moving to another page starts at its top (links to a section of a page scroll there instead).
  const lastPath = useRef(location.pathname);
  useLayoutEffect(() => {
    if (lastPath.current === location.pathname) return;
    lastPath.current = location.pathname;
    if (!location.hash) scrollToTop();
  }, [location.pathname, location.hash]);

  // Until the API has said whether the site is open, show nothing but the dark backdrop the notice pages use: the real pages must never flash.
  if (site.pending && !user) return <div className={`site-wait ${site.mode !== 'live' ? 'is-closed' : ''}`} aria-hidden="true" />;

  // Not live: visitors get the notice. Signed-in editors keep the real site (and a banner), so they can keep working.
  const closed = site.mode !== 'live';
  if (closed && !user) return <><ThemeStyle />{sessionReady ? <SiteStatus info={site} /> : null}</>;

  return (
    <>
      {closed && <ModeBanner info={site} />}
      <ThemeStyle />
      <a href="#main" className="skip-link">Skip to content</a>
      <SeoHead />
      <Redirects />
      <CodeInjection />
      <SmoothScroll />
      <Header />
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<Navigate to="/admin/login" replace />} />
        <Route path="*" element={<PageView />} />
      </Routes>
      {user ? <Suspense fallback={null}><Editor /></Suspense> : null}
    </>
  );
}
