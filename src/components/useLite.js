import { useEffect, useState } from 'react';

// Phones and tablets: scroll-linked movement is switched off there, where it costs the most and shows the least.
const QUERY = '(max-width: 900px), (pointer: coarse)';

export default function useLite() {
  const [lite, setLite] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const on = () => setLite(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return lite;
}
