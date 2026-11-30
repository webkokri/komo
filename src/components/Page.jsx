import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Footer from './Footer.jsx';

/** Wraps each routed page with the footer, and scrolls to a #hash target once the page is there. */
export default function Page({ children }) {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <>
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
