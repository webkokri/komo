// Layout wrappers used by the page sections. The design is deliberately still, so each one simply renders the
// element it is asked for (they are kept so the section markup stays the same).
import { createElement } from 'react';

function Plain({ as = 'div', ...rest }) {
  return createElement(as, rest);
}

export const Reveal = Plain;
export const Stagger = Plain;
export const Item = Plain;
