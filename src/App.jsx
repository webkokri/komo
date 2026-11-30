import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import SmoothScroll, { scrollToTop } from './components/SmoothScroll.jsx';
import PageView, { ThemeStyle } from './cms/PageView.jsx';
import { useCms } from './cms/store.jsx';
import { CodeInjection, Redirects, SeoHead } from './cms/Seo.jsx';

const Editor = lazy(() => import('./cms/editor/Editor.jsx'));

export default function App() {
  const location = useLocation();
  const { user } = useCms();

  // Moving to another page starts at its top (links to a section of a page scroll there instead).
  const lastPath = useRef(location.pathname);
  useLayoutEffect(() => {
    if (lastPath.current === location.pathname) return;
    lastPath.current = location.pathname;
    if (!location.hash) scrollToTop();
  }, [location.pathname, location.hash]);

  return (
    <>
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
