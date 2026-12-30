import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../icons';

type Props<T extends string> = {
  id: string;
  name: string;
  className: string;
  placeholder: string;
  options: readonly T[];
  value: T | '';
  onChange: (v: T) => void;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

/**
 * A select drawn in the 5five style. Focus stays on the button; arrows, Home, End, letters,
 * Enter, Space and Esc work as they do in a normal select.
 */
export function Dropdown<T extends string>({ id, className, placeholder, options, value, onChange, ...rest }: Props<T>) {
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);

  const show = () => {
    setAt(Math.max(0, options.indexOf(value as T)));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i]);
    setOpen(false);
  };

  // keep the whole list on screen when the field sits low on the page
  useEffect(() => {
    if (open) list.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [open]);

  const key = (e: KeyboardEvent) => {
    const last = options.length - 1;
    if (e.key === 'Tab') {
      if (open) pick(at);
      return;
    }
    if (e.key === 'Escape') {
      if (open) {
        e.preventDefault(); // close the list, not the pop-up around it
        e.stopPropagation();
        setOpen(false);
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      if (!open) show();
      else if (e.key === 'ArrowDown') setAt(Math.min(last, at + 1));
      else if (e.key === 'ArrowUp') setAt(Math.max(0, at - 1));
      else pick(at);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      setOpen(true);
      setAt(e.key === 'Home' ? 0 : last);
    } else if (e.key.length === 1) {
      const i = options.findIndex((o) => o.toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) {
        setOpen(true);
        setAt(i);
      }
    }
  };

  return (
    <div className={`dd${open ? ' on' : ''}`}>
      <button
        {...rest}
        ref={btn}
        type="button"
        id={id}
        className={className}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}list`}
        aria-activedescendant={open ? `${id}o${at}` : undefined}
        data-empty={value ? undefined : ''}
        onClick={() => {
          btn.current?.focus(); // Safari doesn't focus buttons on click
          if (open) setOpen(false);
          else show();
        }}
        onKeyDown={key}
        onBlur={() => setOpen(false)}
      >
        {value || placeholder}
        <Icon k="down" size={18} />
      </button>
      <ul ref={list} id={`${id}list`} role="listbox" aria-labelledby={`${id}label`} hidden={!open} onMouseDown={(e) => e.preventDefault()}>
        {options.map((o, i) => (
          <li key={o} id={`${id}o${i}`} role="option" aria-selected={o === value} className={i === at ? 'at' : undefined} onMouseMove={() => setAt(i)} onClick={() => pick(i)}>
            {o}
            <Icon k="check" />
          </li>
        ))}
      </ul>
    </div>
  );
}
