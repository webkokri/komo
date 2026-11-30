import { responsive, SIZES } from '../cms/images.js';

/**
 * Image slot. Pass `src` (and `alt`) to show a real photo; without it a labelled placeholder is shown.
 * `eager` is for a photo at the top of a page. `onEdit` (editor only) adds a "change image" control.
 */
export default function Photo({
  label,
  src,
  alt = '',
  height = 440,
  tone = 'default', // 'default' | 'sand' | 'dark'
  className = '',
  style,
  onEdit,
  frame = 'line',
  sizes = SIZES.half,
  eager = false,
  children,
}) {
  const toneClass = tone === 'dark' ? 'photo--dark' : tone === 'sand' ? 'photo--sand' : '';
  return (
    <div className={`photo ${toneClass} ${frame === 'arch' ? 'photo--arch' : ''} ${frame === 'gallery' ? 'photo--gallery' : ''} ${className}`} style={{ height, ...style }}>
      <div className="photo__media">
        {src ? <img {...responsive(src, sizes)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" /> : null}
        {children}
      </div>
      {!src && label ? <span className="photo__label">{label}</span> : null}
      {onEdit ? (
        <button type="button" className="photo__edit cms-ui" onClick={onEdit}>
          {src ? 'Change image' : 'Add image'}
        </button>
      ) : null}
    </div>
  );
}
