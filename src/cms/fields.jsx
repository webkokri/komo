// Editable building blocks used by every section. In the public site they render ordinary
// (animated) elements; in the editor the same elements become click-to-edit.
import { createElement, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Photo from '../components/Photo.jsx';
import { Arrow } from '../components/Icons.jsx';
import { mediaUrl } from './api.js';
import { useCms } from './store.jsx';

function EditableText({ path, as: Tag = 'span', className, style, multiline, placeholder }) {
  const { get, set } = useCms();
  const value = get(path) ?? '';
  const ref = useRef(null);

  // The DOM node owns its text while focused; otherwise mirror the document (undo, redo, reorder).
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.innerText !== value) el.innerText = value;
  }, [value]);

  const commit = () => {
    const text = ref.current.innerText.replace(/ /g, ' ').replace(/\n+$/, '');
    if (text !== value) set(path, text);
  };

  return (
    <Tag
      ref={ref}
      className={`${className || ''} cms-text`.trim()}
      style={multiline ? { whiteSpace: 'pre-line', ...style } : style}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      data-placeholder={placeholder || 'Type here…'}
      onBlur={commit}
      onClick={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        e.stopPropagation(); // keep Space/Enter from triggering a surrounding button or link
        if (e.key === 'Enter' && !multiline) { e.preventDefault(); e.currentTarget.blur(); }
        if (e.key === 'Escape') e.currentTarget.blur();
      }}
      onKeyUp={(e) => e.stopPropagation()}
      onPaste={(e) => {
        e.preventDefault();
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
      }}
    />
  );
}

/** Text bound to a document path, e.g. <Txt path="page.sections.0.props.title" as="h2" />. */
export function Txt({ path, as = 'span', multiline, placeholder, className, style, ...rest }) {
  const { editing, get } = useCms();
  const value = get(path) ?? '';

  if (editing) return <EditableText path={path} as={as} className={className} style={style} multiline={multiline} placeholder={placeholder} />;
  if (!value) return null;
  return createElement(as, { className, style: multiline ? { whiteSpace: 'pre-line', ...style } : style, ...rest }, value);
}

/** A short Japanese word with its meaning, shown above a heading. Japanese characters are marked as such for screen readers. */
export function Jp({ path }) {
  const { editing, get } = useCms();
  const value = get(path) ?? '';
  if (editing) return <Txt path={path} as="p" className="jp" placeholder="Japanese word (optional)" />;
  if (!value) return null;
  const parts = value.split(/([\u3000-\u30ff\u3400-\u9fff]+)/).filter(Boolean);
  return <p className="jp">{parts.map((t, i) => (/^[\u3000-\u30ff\u3400-\u9fff]/.test(t) ? <span key={i} lang="ja">{t}</span> : t))}</p>;
}

const EXTERNAL = /^(https?:|mailto:|tel:|\/\/)/;

/** Router link for internal paths, plain anchor for external/hash links. Inert while editing. */
export function Lnk({ to = '#', children, ...rest }) {
  if (EXTERNAL.test(to)) return <a href={to} {...rest}>{children}</a>;
  return <Link to={to} {...rest}>{children}</Link>;
}

/** Button/link whose label and target both come from `{ label, to }` at `path`. */
export function Btn({ path, className, arrow, ...rest }) {
  const { editing, get } = useCms();
  const value = get(path);
  if (!value || (!value.label && !editing)) return null;
  return (
    <Lnk to={value.to} className={className} {...rest}>
      <Txt path={`${path}.label`} />
      {arrow ? <Arrow /> : null}
    </Lnk>
  );
}

/** Photo bound to `{ src, alt, label, height? }` at `path`; click to swap while editing. */
export function CmsPhoto({ path, height = 440, tone, className, style, frame, sizes, eager, children }) {
  const { editing, get, openMedia } = useCms();
  const img = get(path) || {};
  return (
    <Photo
      src={mediaUrl(img.src)}
      alt={img.alt}
      sizes={sizes}
      eager={eager}
      label={img.label}
      height={img.height || height}
      tone={tone}
      frame={img.frame && img.frame !== 'auto' ? img.frame : frame}
      className={className}
      style={style}
      onEdit={editing ? () => openMedia(path) : undefined}
    >
      {children}
    </Photo>
  );
}
