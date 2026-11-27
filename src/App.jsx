import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Header from './components/Header.jsx';
import ScrollProgress from './components/ScrollProgress.jsx';
import CursorSparkle from './components/CursorSparkle.jsx';
import PerfGovernor from './components/PerfGovernor.jsx';
import SmoothScroll, { scrollToTop } from './components/SmoothScroll.jsx';
import PageView, { ThemeStyle } from './cms/PageView.jsx';
import { useCms } from './cms/store.jsx';
import { CodeInjection, Redirects, SeoHead } from './cms/Seo.jsx';

const Editor = lazy(() => import('./cms/editor/Editor.jsx'));

export default function App() {
  const location = useLocation();
  const { editing, user } = useCms();

  return (
    // reducedMotion="user" turns transforms off for visitors who ask for less motion;
    // the editor turns them off too so content holds still while it is being edited.
    <MotionConfig reducedMotion={editing ? 'always' : 'user'}>
      <ThemeStyle />
      <a href="#main" className="skip-link">Skip to content</a>
      <SeoHead />
      <Redirects />
      <CodeInjection />
      <SmoothScroll />
      <CursorSparkle />
      <PerfGovernor />
      <ScrollProgress />
      <Header />
      <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<Navigate to="/admin/login" replace />} />
          <Route path="*" element={<PageView />} />
        </Routes>
      </AnimatePresence>
      {user ? <Suspense fallback={null}><Editor /></Suspense> : null}
    </MotionConfig>
  );
}
