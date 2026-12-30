import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { USERS } from '../data';
import { Icon } from '../icons';
import { Roll } from './Roll';
import { CupBracket, PlayerRadar, ScoutList, TeamPitch } from './UserVisuals';

/** What each numbered panel shows when it is open. Same order as USERS. */
const PANELS: { title: string; place: string; av: string; who: string; sub: string; score: string; unit: string; visual: ReactNode }[] = [
  {
    title: 'For players',
    place: 'Player card',
    av: 'TO',
    who: 'Tunde Okafor',
    sub: 'Striker · Surulere',
    score: '74',
    unit: 'rating',
    visual: <PlayerRadar />,
  },
  {
    title: 'For teams',
    place: 'Sunday line-up',
    av: 'SS',
    who: 'Surulere Stars',
    sub: '24 players · Lagos',
    score: '61%',
    unit: 'win rate',
    visual: <TeamPitch />,
  },
  {
    title: 'For organisers',
    place: 'Knockout bracket',
    av: 'LC',
    who: 'Lagos Cup',
    sub: 'Quarter-finals',
    score: '16',
    unit: 'teams',
    visual: <CupBracket />,
  },
  {
    title: 'For scouts',
    place: 'Shortlist',
    av: 'U21',
    who: 'Strikers near you',
    sub: '18 to 21 · Lagos',
    score: '312',
    unit: 'players',
    visual: <ScoutList />,
  },
];

/** Same condition as the "side by side" rules in styles.css. */
const WIDE = '(min-width: 1201px) and (min-height: 600px)';

/**
 * Who 5five is for: four cards that open one at a time as you scroll.
 * Wide screens: the section holds still while the cards take turns opening side by side.
 * Phones and small screens: each card is open. The next one comes up blurred, sharpens as it lands
 * on the last, and the cards under it get narrower, so they end up as a deck.
 */
export function FourUsers() {
  const [front, setFront] = useState(0);
  const [wide, setWide] = useState(() => matchMedia(WIDE).matches);
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  /** The card someone clicked: go straight to it, without opening the ones in between. */
  const target = useRef<number | null>(null);

  useEffect(() => {
    const m = matchMedia(WIDE);
    const h = () => {
      target.current = null;
      setWide(m.matches);
    };
    m.addEventListener('change', h);
    return () => m.removeEventListener('change', h);
  }, []);

  /* stacked cards share one height, so each fully covers the one before it */
  useLayoutEffect(() => {
    const box = cards.current!;
    if (wide) return;
    const inner = [...box.querySelectorAll<HTMLElement>('.ubi')];
    const fit = () => box.style.setProperty('--ch', `${Math.ceil(Math.max(...inner.map((el) => el.offsetHeight)))}px`);
    const ro = new ResizeObserver(fit);
    inner.forEach((el) => ro.observe(el));
    fit();
    return () => {
      ro.disconnect();
      box.style.removeProperty('--ch');
    };
  }, [wide]);

  /* the scroll position decides which card is open */
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      let i = 0;
      if (wide) {
        const { start, step } = stops(track.current!);
        i = Math.min(USERS.length - 1, Math.max(0, Math.floor((scrollY - start) / step)));
        if (target.current !== null) {
          if (i !== target.current) return;
          target.current = null;
        }
      } else {
        i = stack(cards.current!);
      }
      setFront(i);
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    /* scrolling by hand cancels a click that is still on its way */
    const free = () => {
      target.current = null;
    };
    const els = [...cards.current!.children] as HTMLElement[];
    read();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    addEventListener('wheel', free, { passive: true });
    addEventListener('touchmove', free, { passive: true });
    addEventListener('scrollend', free);
    return () => {
      cancelAnimationFrame(raf);
      els.forEach((el) => {
        el.style.filter = '';
        el.style.removeProperty('--d');
      });
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
      removeEventListener('wheel', free);
      removeEventListener('touchmove', free);
      removeEventListener('scrollend', free);
    };
  }, [wide]);

  const go = (i: number) => {
    if (i === front) return;
    const { start, step } = stops(track.current!);
    target.current = i;
    setFront(i);
    scrollTo({ top: start + step * (i + 0.5) });
  };

  return (
    <section className="band users" id="platform">
      <div className="wrap">
        <div className="utrack" ref={track}>
          <div className="ustick">
            <div className="phead rv">
              <h2>
                Four users. <em>One system.</em>
              </h2>
            </div>
            <div className="ug" ref={cards}>
              {USERS.map((u, i) => {
                const p = PANELS[i];
                const on = i === front;
                return (
                  <div key={u.t} className={`upn${on ? ' on' : ''}${i <= front ? ' seen' : ''}`}>
                    {wide && (
                      <button className="uh" aria-expanded={on} aria-controls={`up${i}`} aria-label={u.t} onClick={() => go(i)}>
                        <span className="ut">{u.t}</span>
                      </button>
                    )}
                    <span className="un" aria-hidden="true">
                      0{i + 1}
                    </span>
                    <div className="ub" id={`up${i}`} inert={wide && !on}>
                      <div className="ubi">
                        <div className="uin">
                          <h3>{p.title}</h3>
                          <p className="ulead">{u.lead}</p>
                          <dl>
                            <div>
                              <dt>What you get</dt>
                              <dd>{u.get}</dd>
                            </div>
                            <div>
                              <dt>How you feed it</dt>
                              <dd>{u.feed}</dd>
                            </div>
                            <div>
                              <dt className="hot">…and where it leads</dt>
                              <dd>{u.lead2}</dd>
                            </div>
                          </dl>
                          <a className="btn lime" href="#join" data-role={u.role}>
                            <Roll>{u.cta}</Roll>
                            <Icon k="ne" className="arr" />
                          </a>
                        </div>
                        <div className="uside">
                          <span className="upl">{p.place}</span>
                          <div className="uv">{p.visual}</div>
                          <div className="uw">
                            <span className="uav">{p.av}</span>
                            <span>
                              <b>{p.who}</b>
                              <small>{p.sub}</small>
                            </span>
                            <span className="usc">
                              <b>{p.score}</b>
                              <small>{p.unit}</small>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <p className="sample">Sample profiles and figures</p>
      </div>
    </section>
  );
}

/** Blur of a card that is just coming into view, in px. */
const BLUR = 14;

/**
 * Stacked cards: sets how blurred each card is and how many cards lie on top of it (--d, in fractions
 * while one is arriving), then returns the front one. Works from layout positions, which the narrowing
 * doesn't change.
 */
function stack(box: HTMLElement) {
  const els = [...box.children] as HTMLElement[];
  const vh = innerHeight;
  const pin = parseFloat(getComputedStyle(els[0]).top);
  const gap = parseFloat(getComputedStyle(els[1]).marginTop);
  const first = box.getBoundingClientRect().top;
  // cards taller than the screen settle above its top edge: they must be sharp before that, to be read
  const line = Math.max(pin, vh * 0.16);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let front = 0;
  const part = (k: number) => Math.min(1, Math.max(0, k));
  const cards = els.map((el, n) => {
    const step = el.offsetHeight + gap;
    const top = first + n * step;
    if (top < vh * 0.6) front = n;
    return {
      // 1 just below the screen (or further down: nothing to blur there), 0 in place
      away: n === 0 || top > vh ? 0 : part((top - line) / (vh - line)),
      // how far it covers the card before it, which starts once that one has settled
      over: part(1 - (top - pin) / step),
    };
  });
  box.classList.toggle('tall', pin < 76);
  let above = 0;
  for (let n = els.length - 1; n >= 0; n--) {
    const blur = still ? 0 : BLUR * cards[n].away ** 1.3;
    els[n].style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
    els[n].style.setProperty('--d', above.toFixed(3));
    above += cards[n].over;
  }
  return front;
}

/** Where the section starts to hold still, and how far to scroll for each card. */
function stops(track: HTMLElement) {
  const stick = track.firstElementChild as HTMLElement;
  const start = track.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stick).top);
  return { start, step: (track.offsetHeight - stick.offsetHeight) / USERS.length };
}
