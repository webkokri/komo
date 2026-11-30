import { useId, useState } from 'react';
import { Plus } from './Icons.jsx';
import { Txt } from '../cms/fields.jsx';
import { useCms } from '../cms/store.jsx';

function AccordionItem({ base, open, onToggle }) {
  const id = useId();
  return (
    <div className="faq__item">
      <h3 style={{ margin: 0 }}>
        <button type="button" className="faq__q" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <Txt path={`${base}.q`} />
          <span className="faq__icon" style={open ? { transform: 'rotate(45deg)' } : undefined}>
            <Plus />
          </span>
        </button>
      </h3>
      {/* closed answers stay in the page, so search engines and AI assistants can read them */}
      <div id={id} className="faq__a" hidden={!open}>
        <Txt path={`${base}.a`} as="p" multiline />
      </div>
    </div>
  );
}

/** Question/answer list bound to an array at `base` (items of `{ q, a }`). */
export default function Accordion({ base, count }) {
  const { editing } = useCms();
  const [openIndex, setOpenIndex] = useState(0);
  const indexes = Array.from({ length: count }, (_, i) => i);

  // While editing, every answer is open and both texts are plain editable blocks.
  if (editing) {
    return (
      <div className="faq">
        {indexes.map((i) => (
          <div className="faq__item" key={i}>
            <h3 className="faq__q" style={{ margin: 0, display: 'block' }}><Txt path={`${base}.${i}.q`} /></h3>
            <div className="faq__a"><Txt path={`${base}.${i}.a`} as="p" multiline /></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="faq">
      {indexes.map((i) => (
        <AccordionItem key={i} base={`${base}.${i}`} open={openIndex === i} onToggle={() => setOpenIndex(openIndex === i ? -1 : i)} />
      ))}
    </div>
  );
}
