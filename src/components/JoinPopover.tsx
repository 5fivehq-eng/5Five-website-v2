import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import type { Role } from '../data';
import { Icon } from '../icons';
import { WaitlistForm } from './WaitlistForm';

const GAP = 12; // between the button and the card
const EDGE = 16; // closest the card gets to the side of the screen

type Spot = { trigger: HTMLElement; anchor: HTMLElement; pinned: boolean };

const PHONE = '(max-width:640px)'; // same as the bottom-sheet rules in styles.css

/** On phones the card is a bottom sheet over the page, so the page behind it can't be reached or scrolled. */
const holdPage = (el: HTMLElement | null, on: boolean) => {
  document.documentElement.classList.toggle('jlock', on);
  for (const s of el?.parentElement?.children ?? []) if (s !== el && !s.classList.contains('jpb')) s.toggleAttribute('inert', on);
};

/** Stays put while the page scrolls: the nav, the mobile menu and the bottom bar. */
const isPinned = (el: HTMLElement) => {
  for (let p: HTMLElement | null = el; p; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return true;
  return false;
};

/**
 * The waitlist form as a small card beside the button that was clicked: under the nav button, above
 * the others when there is room. No overlay; the page stays usable. On phones it is a bottom sheet. Every link to #join opens it, and
 * `data-role` on the link fills in the user type. Without JavaScript the links still go to the section.
 */
export function JoinPopover() {
  const box = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  const spotRef = useRef<Spot | null>(null);
  const joined = useRef(false);
  const [form, setForm] = useState(0); // a new number gives an empty form
  const [pick, setPick] = useState<{ role: Role | '' }>({ role: '' });

  const close = useCallback((refocus = false) => {
    const s = spotRef.current;
    if (!s) return;
    s.trigger.removeAttribute('aria-expanded');
    holdPage(box.current, false);
    if (refocus) s.anchor.focus({ preventScroll: true });
    spotRef.current = null;
    setSpot(null);
  }, []);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const t = e.target as Element;
      const a = t.closest?.<HTMLAnchorElement>('a[href="#join"]');
      if (a) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
        e.preventDefault();
        const again = spotRef.current?.trigger === a;
        close();
        if (again) return;
        // the mobile menu closes on a tap, so the card hangs from the menu button instead
        const anchor = a.closest('#sheet') ? document.getElementById('menu')! : a;
        const next = { trigger: a, anchor, pinned: isPinned(anchor) };
        a.setAttribute('aria-expanded', 'true');
        if (joined.current) setForm((n) => n + 1); // someone already joined: start clean
        joined.current = false;
        setPick({ role: (a.dataset.role as Role) ?? '' });
        spotRef.current = next;
        setSpot(next);
      } else if (spotRef.current && box.current && !e.composedPath().includes(box.current) && !t.closest?.('.tog')) {
        close();
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && spotRef.current) close(true);
    };
    document.addEventListener('click', click);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('click', click);
      document.removeEventListener('keydown', key);
    };
  }, [close]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!spot || !el) return;
    const { anchor, pinned } = spot;
    let above: boolean | null = null; // decided once, so the card never jumps sides while open

    const phone = matchMedia(PHONE);
    const vv = window.visualViewport;

    const place = () => {
      holdPage(el, phone.matches);
      if (phone.matches) {
        el.style.cssText = '';
        // keep the sheet above the on-screen keyboard
        if (vv && vv.scale === 1) {
          el.style.setProperty('--kb', `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
          el.style.setProperty('--vh', `${vv.height}px`);
        }
        return null;
      }
      const a = anchor.getBoundingClientRect();
      const navB = document.getElementById('nav')?.getBoundingClientRect().bottom ?? 0;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const h = el.scrollHeight;
      if (above === null) above = pinned ? a.top > vh / 2 : a.top + scrollY - GAP - h >= navB + 8;

      const room = pinned ? (above ? a.top - GAP - EDGE : vh - a.bottom - GAP - EDGE) : Infinity;
      const shown = Math.min(h, room);
      el.style.maxHeight = h > room ? `${room}px` : '';
      el.style.overflowY = h > room ? 'auto' : '';

      const w = el.offsetWidth;
      // line up with the button's left edge, or its right edge when it sits on the right
      const right = a.left + a.width / 2 > vw * 0.66;
      const left = Math.max(EDGE, Math.min(right ? a.right - w : a.left, vw - EDGE - w));
      const top = above ? a.top - GAP - shown : a.bottom + GAP;
      const base = pinned ? { left: 0, top: 0 } : (el.offsetParent ?? document.body).getBoundingClientRect();
      el.style.left = `${left - base.left}px`;
      el.style.top = `${top - base.top}px`;
      const x = Math.max(24, Math.min(a.left + a.width / 2 - left, w - 24));
      el.style.transformOrigin = `${x}px ${above ? '100%' : '0'}`;
      el.dataset.side = above ? 'above' : 'below';
      return { top, bottom: top + shown, navB, vh };
    };

    const at = place();
    if (at && !pinned) {
      const { top, bottom, navB, vh } = at;
      const bar = document.getElementById('tabbar');
      const low = vh - (bar && getComputedStyle(bar).display !== 'none' ? 100 : EDGE);
      const by = top < navB + 8 ? top - navB - 8 : Math.min(Math.max(0, bottom - low), top - navB - 8);
      if (by) scrollBy({ top: by, behavior: 'smooth' });
    }
    el.querySelector<HTMLElement>('[name=role]')?.focus({ preventScroll: true });

    const ro = new ResizeObserver(place); // errors and the "You're in" view change its height
    ro.observe(el.firstElementChild!);
    ro.observe(document.body);
    addEventListener('resize', place);
    vv?.addEventListener('resize', place);
    vv?.addEventListener('scroll', place);
    return () => {
      ro.disconnect();
      removeEventListener('resize', place);
      vv?.removeEventListener('resize', place);
      vv?.removeEventListener('scroll', place);
    };
  }, [spot]);

  // phones: pull the sheet down by its top to close it
  const drag = useRef<{ y: number; t: number } | null>(null);
  const pull = (e: PointerEvent<HTMLDivElement>) => {
    const el = box.current!;
    if (e.type === 'pointerdown') {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { y: e.clientY, t: e.timeStamp };
      return;
    }
    if (!drag.current) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    if (e.type === 'pointermove') {
      el.style.transition = 'none';
      el.style.transform = `translateY(${dy}px)`;
      return;
    }
    const speed = dy / Math.max(1, e.timeStamp - drag.current.t);
    drag.current = null;
    el.style.transition = el.style.transform = '';
    if (e.type === 'pointerup' && (dy > 110 || (dy > 30 && speed > 0.5))) close(true);
  };

  return (
    <>
    <div className="jpb" hidden={!spot} />
    <div className={`jp${spot ? ' on' : ''}${spot?.pinned ? ' pin' : ''}`} ref={box} role="dialog" aria-labelledby="jpT" hidden={!spot}>
      <div className="jpi">
        <div className="jgrab" aria-hidden="true" onPointerDown={pull} onPointerMove={pull} onPointerUp={pull} onPointerCancel={pull} />
        <button type="button" className="jx" aria-label="Close" onClick={() => close(true)}>
          <Icon k="close" size={18} />
        </button>
        <h2 id="jpT">Join the waitlist</h2>
        <p className="pitch">It's free. No payment, ever.</p>
        <WaitlistForm key={form} pick={pick} from="popup" onJoined={() => (joined.current = true)} />
      </div>
    </div>
    </>
  );
}
