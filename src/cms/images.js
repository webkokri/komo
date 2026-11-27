// Responsive image URLs. Uploaded images are served by the API, which resizes them to WebP when asked with ?w=.
// Shared by the site and scripts/prerender.mjs so the preload hints match what the page requests.
const RESIZABLE = /\/uploads\/[^?#]+\.(jpe?g|png|webp)$/i;

export const SIZES = {
  hero: '(max-width: 760px) 100vw, 640px',
  half: '(max-width: 760px) 100vw, 50vw',
  third: '(max-width: 760px) 100vw, 34vw',
  full: '100vw',
};
const WIDTHS = [480, 800, 1200, 1600];

/** One resized copy. Anything that is not an uploaded photo is returned unchanged. */
export const sized = (url, width) => (url && RESIZABLE.test(url) ? `${url}?w=${width}` : url);

/** → { src, srcSet, sizes } for an <img>, so each screen downloads a file that fits it. */
export function responsive(url, sizes = SIZES.half) {
  if (!url || !RESIZABLE.test(url)) return { src: url };
  return { sizes, srcSet: WIDTHS.map((w) => `${sized(url, w)} ${w}w`).join(', '), src: sized(url, 1200) };
}
