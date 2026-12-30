import { Fragment, useEffect, useRef, useState } from 'react';
import { DAYS, DAY_NAMES, FAQS, FEATURES, LADDER, STEPS } from './data';
import { AiVideo } from './components/AiVideo';
import { ClubTiles } from './components/ClubTiles';
import { FilmDialog } from './components/FilmDialog';
import { FourUsers } from './components/FourUsers';
import { JoinPopover } from './components/JoinPopover';
import { Roll } from './components/Roll';
import { WaitlistForm } from './components/WaitlistForm';
import { Icon, LogoDark, LogoLight } from './icons';

/**
 * 5five landing page: a React port of the design in 5five-landing/index.html.
 * Markup and class names match the design 1:1 so styles.css (copied verbatim) applies unchanged.
 * Scroll-driven motion (reveal, count-up, parallax, active links) is done on the DOM, as in the design.
 */

const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Hidden for now. Set to true to bring back the "Upload the game" section. */
const SHOW_AI_VIDEO = false;

const STAT_PARTS: [number, number, string][] = [
  [443, 381, 'Tunde Okafor, rating 74: 25 matches, 9 goals, 7 assists, 3 man of the match, 1,840 minutes, 64% win rate'],
  [539, 381, 'Recent form, high confidence from 61 ratings, and stats verified 60% by organisers, 28% by peers, 12% self'],
];

/** Headline split into words that rise in one after another (`.hl`). */
function Hl({ text, className = '' }: { text: string; className?: string }) {
  return (
    <h2 className={`hl rv ${className}`.trim()}>
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>
          {i ? ' ' : null}
          <span className="w">
            <span style={{ transitionDelay: `${i * 60}ms` }}>{w}</span>
          </span>
        </Fragment>
      ))}
    </h2>
  );
}

function countUp(el: HTMLElement) {
  const to = Number(el.dataset.to);
  if (RM) {
    el.textContent = to.toLocaleString();
    return;
  }
  const t0 = performance.now();
  const D = 1500;
  const f = (t: number) => {
    const k = Math.min(1, (t - t0) / D);
    const e = 1 - (1 - k) ** 3;
    el.textContent = Math.round(to * e).toLocaleString();
    if (k < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

function getMode() {
  return document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light';
}

/** Light/dark switch in the top bar, at every screen size. */
function ThemeToggle({ mode, onToggle }: { mode: 'light' | 'dark'; onToggle: () => void }) {
  return (
    <button
            className="tog"
            type="button"
            aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={mode === 'dark'}
            onClick={onToggle}
          >
            <Icon k="moon" className="moon" />
            <Icon k="sun" className="sun" />
          </button>
  );
}

export default function App() {
  const [mode, setMode] = useState<'light' | 'dark'>(getMode);
  const [started, setStarted] = useState(RM);
  const [menu, setMenu] = useState(false);
  const [film, setFilm] = useState(false);

  // how-it-works slider
  const [si, setSi] = useState(0);
  const slideRef = useRef<HTMLParagraphElement>(null);
  const touchX = useRef<number | null>(null);

  const [dOn, setDOn] = useState(5);
  const [open, setOpen] = useState<boolean[]>(() => FAQS.map((_, i) => i === 0));

  // waitlist

  /* theme */
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-mode', mode);
    const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
    if (meta) meta.content = mode === 'dark' ? '#0e0f0d' : '#ffffff';
  }, [mode]);
  const toggleMode = () => {
    const m = mode === 'dark' ? 'light' : 'dark';
    setMode(m);
    try {
      localStorage.setItem('5five-mode', m);
    } catch {
      /* private mode */
    }
  };

  /* preloader → hero entrance */
  useEffect(() => {
    const start = () => {
      document.getElementById('pre')?.classList.add('out');
      document.querySelector('.hero')?.classList.add('go');
      document.getElementById('nav')?.classList.add('go');
      setStarted(true);
    };
    if (RM) {
      start();
      return;
    }
    // show the logo for at least 1.4s, then wait (3s at most) for the hero picture and fonts so nothing slides in half-loaded
    let live = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const img = document.querySelector<HTMLImageElement>('.shot img');
    const ready = Promise.all([img?.decode().catch(() => {}), document.fonts.ready]);
    Promise.all([wait(1400), Promise.race([ready, wait(3000)])]).then(() => live && start());
    return () => {
      live = false;
    };
  }, []);

  /* slider: words rise in, progress bar runs, then the next step */
  useEffect(() => {
    if (!started) return;
    const el = slideRef.current;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => el?.classList.add('in'));
    });
    const next = RM ? undefined : setTimeout(() => setSi((i) => (i + 1) % STEPS.length), 5000);
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      clearTimeout(next);
    };
  }, [si, started]);
  const goSlide = (i: number) => setSi((i + STEPS.length) % STEPS.length);

  /* menu sheet */
  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    const tb = document.getElementById('tabbar');
    if (tb) tb.style.visibility = menu ? 'hidden' : '';
  }, [menu]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);

  /* reveal on scroll, count-up, scroll-linked nav / dock / fill / parallax, swipe dots */
  useEffect(() => {
    const targets = document.querySelectorAll('.rv, .hl, .phones, #statimg, #banner');
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          io.unobserve(e.target);
          e.target.querySelectorAll<HTMLElement>('.count').forEach(countUp);
        }),
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
    );
    targets.forEach((el) => io.observe(el));
    if (RM) targets.forEach((el) => el.classList.add('in'));

    const fills = [...document.querySelectorAll('[data-fill]')].map((el) => [...el.querySelectorAll('.w')]);
    const nav = document.getElementById('nav')!;
    const tabbar = document.getElementById('tabbar')!;
    const join = document.getElementById('join')!;
    const tlinks = [...tabbar.querySelectorAll('a')];
    const tsecs = tlinks.map((a) => document.querySelector(a.getAttribute('href')!));
    const links = [...document.querySelectorAll('#links a')];
    const secs = links.map((a) => document.querySelector(a.getAttribute('href')!));
    const shot = document.querySelector<HTMLElement>('.shot')!;
    const g1 = document.querySelector<HTMLElement>('.g1')!;
    const g2 = document.querySelector<HTMLElement>('.g2')!;

    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const vh = innerHeight;
      const y = scrollY;
      nav.classList.toggle('solid', y > 10);
      tabbar.classList.toggle('on', y > 40);
      let tc = 0;
      tsecs.forEach((sec, i) => {
        if (sec && sec.getBoundingClientRect().top < vh * 0.45) tc = i;
      });
      if (join.getBoundingClientRect().top < vh * 0.6) tc = 2;
      tlinks.forEach((a, i) => a.classList.toggle('on', i === tc));
      let cur = 0;
      secs.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top < vh * 0.4) cur = i;
      });
      links.forEach((a, i) => a.classList.toggle('on', i === cur));
      fills.forEach((ws) => {
        const r = ws[0].parentElement!.getBoundingClientRect();
        const p = RM ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
        const n = Math.round(p * ws.length);
        ws.forEach((w, i) => w.classList.toggle('on', i < n));
      });
      if (!RM && y < vh * 1.2) {
        shot.style.translate = `0 ${y * -0.08}px`;
        g1.style.transform = `translateX(${y * -0.15}px)`;
        g2.style.transform = `translateX(${y * 0.15}px)`;
      }
    };
    const scroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    };
    addEventListener('scroll', scroll, { passive: true });
    onScroll();

    const swipes = [...document.querySelectorAll<HTMLElement>('.swipe')].map((sw) => {
      const box = document.querySelector<HTMLElement>('.' + sw.dataset.for)!;
      const dots = [...sw.querySelectorAll('i')];
      const h = () => {
        const k = Math.round((box.scrollLeft / Math.max(1, box.scrollWidth - box.clientWidth)) * (dots.length - 1));
        dots.forEach((d, i) => d.classList.toggle('on', i === k));
      };
      box.addEventListener('scroll', h, { passive: true });
      return () => box.removeEventListener('scroll', h);
    });

    return () => {
      io.disconnect();
      removeEventListener('scroll', scroll);
      swipes.forEach((off) => off());
    };
  }, []);

  const [sk, st, ss, stxt] = STEPS[si];
  const fx = DAYS[dOn][3];

  return (
    <>
      <nav id="nav" aria-label="Main">
        <div className="wrap">
          <a href="#top" aria-label="5five home">
            <LogoDark className="logo lg-d" />
            <LogoLight className="logo lg-l" />
          </a>
          <ul id="links">
            <li>
              <a href="#top" className="on">
                Home
              </a>
            </li>
            <li>
              <a href="#platform">Who it's for</a>
            </li>
            <li>
              <a href="#how">How it works</a>
            </li>
            <li>
              <a href="#app">The app</a>
            </li>
          </ul>
          <ThemeToggle mode={mode} onToggle={toggleMode} />
          <a className="btn" href="#join">
            <Roll>Join the waitlist</Roll>
          </a>
          <button className="menu" id="menu" aria-label="Menu" aria-expanded={menu} aria-controls="sheet" onClick={() => setMenu(!menu)}>
            <i></i>
          </button>
        </div>
      </nav>
      <div
        id="sheet"
        role="dialog"
        aria-label="Menu"
        className={menu ? 'on' : undefined}
        onClick={(e) => (e.target as HTMLElement).closest('a') && setMenu(false)}
      >
        {[
          ['#platform', "Who it's for"],
          ['#how', 'How it works'],
          ['#scout', 'Scout AI'],
          ['#app', 'The app'],
          ['#faq', 'FAQ'],
        ].map(([h, t], i) => (
          <a key={h} className="l" href={h} style={{ transitionDelay: menu ? `${i * 50}ms` : '0ms' }}>
            {t} <span>0{i + 1}</span>
          </a>
        ))}
        <a className="btn lime" href="#join">
          Join the waitlist
        </a>
      </div>

      <header className="hero" id="top">
        <div className="stage">
          <p className="giant g1" aria-hidden="true">
            <span>GAME</span>
          </p>
          <div className="shot">
            <img src="/img/hero.webp" alt="A footballer volleying a ball behind a phone showing a 5five player profile with a 74 rating" width="926" height="692" />
          </div>
          <p className="giant g2" aria-hidden="true">
            <span>ON</span>
          </p>
          <div className="lede">
            <h1>
              You've played your
              <br /> whole life. <span>Now keep
              <br /> the record.</span>
            </h1>
            <p>
              Log your games, get rated by your peers, people who
              <br /> were there, and build a football profile
              <br /> that coaches and scouts actually believe.
            </p>
            <div className="row">
              <a className="btn lime" href="#join">
                <Roll>Join the waitlist</Roll>
              </a>
              <button type="button" className="btn line vid" aria-haspopup="dialog" onClick={() => setFilm(true)}>
                <Roll>See how it works</Roll>
                <Icon k="play" className="play" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="strip">
        <div className="wrap">
          <h2 className="rv">Everything your game needs, in one app</h2>
        </div>
        <div className="mq">
          <div className="track" id="track">
            {[...FEATURES, ...FEATURES].map(([k, t], i) => (
              <span key={i} aria-hidden={i >= FEATURES.length}>
                <i>
                  <Icon k={k} />
                </i>
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="band about" id="about">
        <div className="wrap">
          <h2 className="big fill" data-fill>
            {'Every player counts. Every game, on record.'.split(' ').map((w, i) => (
              <Fragment key={i}>
                {i ? ' ' : null}
                <span className="w">{w}</span>
              </Fragment>
            ))}
          </h2>
          <div className="cols">
            <div className="rv">
              <p>
                Every weekend somebody scores a screamer that nobody writes down. <b>5five keeps the receipts:</b> every match, goal, assist and rating, backed by the
                people who were there. So real talent finally gets seen by the people who matter to your career.
              </p>
            </div>
            <div className="rv d1">
              <div className="pstats">
                <img
                  src="/img/player-stats.webp"
                  alt="Tunde Okafor's 5five record: rating 74, 25 matches, 9 goals, 7 assists, recent form, and how the stats were verified"
                  width="1031"
                  height="381"
                />
              </div>
              {/* phones: the same picture in two parts, so the labels stay readable */}
              <div className="pswipe">
                {STAT_PARTS.map(([w, h, alt], i) => (
                  <div key={i}>
                    <img src={`/img/player-stats-${i + 1}.webp`} alt={alt} width={w} height={h} loading="lazy" />
                  </div>
                ))}
              </div>
              <p className="swipe" aria-hidden="true" data-for="pswipe">
                <i className="on"></i>
                <i></i>Swipe
              </p>
            </div>
          </div>
        </div>
      </section>

      <FourUsers />

      <section className="band" id="how" style={{ paddingTop: 0 }}>
        <div
          className="wrap sl"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) goSlide(si + (dx < 0 ? 1 : -1));
            touchX.current = null;
          }}
        >
          <span className="q" id="q" aria-hidden="true">
            0{si + 1}
          </span>
          <p className={started ? 'slide' : 'slide in'} id="slide" aria-live="polite" ref={slideRef} key={started ? si : 'idle'}>
            {started &&
              stxt.split(' ').map((w, n) => (
                <Fragment key={n}>
                  {n ? ' ' : null}
                  <span className="w" style={{ transitionDelay: `${n * 18}ms` }}>
                    {w}
                  </span>
                </Fragment>
              ))}
          </p>
          <div className="slctl">
            <button className="circ" id="prev" aria-label="Previous step" onClick={() => goSlide(si - 1)}>
              <Icon k="left" />
            </button>
            <div className="who">
              <span className="av" id="whoIc">
                {started && <Icon k={sk} />}
              </span>
              <span>
                <b id="whoT">{started ? st : ''}</b>
                <small id="whoS">{started ? ss : ''}</small>
              </span>
            </div>
            <span className="cnt">
              <u id="cur">0{si + 1}</u>/04
            </span>
            <button className="circ" id="next" aria-label="Next step" onClick={() => goSlide(si + 1)}>
              <Icon k="right" />
            </button>
          </div>
          <div className="pbar">
            <i id="pb" key={si} className={started && !RM ? 'run' : undefined}></i>
          </div>
        </div>
      </section>

      <section className="wrap edge" aria-label="Verified stats">
        <div className="dk banner rv" id="banner">
          <div className="im">
            <img src="/img/dark.webp" alt="Two phones showing the 5five team wallet and Surulere Stars team hub in dark mode" width="1100" height="831" />
          </div>
          <div className="tx">
            <h2>Every stat, verified in one tap.</h2>
            <p>No more “trust me, I scored.” Every number on your profile shows who backed it up, and the more people who confirm it, the more it counts.</p>
            <div className="ladder" id="ladder">
              {LADDER.map(({ k, t, s, state }, i) => (
                <div key={t} className={`rung${state ? ` ${state}` : ''}`} style={{ '--i': i } as React.CSSProperties}>
                  <Icon k={k} />
                  {t}
                  {s && <small>{s}</small>}
                  {state === 'top' && <Icon k="check" className="ok" />}
                </div>
              ))}
            </div>
          </div>
        </div>
        {SHOW_AI_VIDEO && <AiVideo />}
        <div className="duo">
          <div className="dk rv" id="dayCard">
            <div className="days" id="days" role="tablist" aria-label="Matchdays this week">
              {DAYS.map(([l, d, h], i) => (
                <button key={i} className={`day${i === dOn ? ' on' : ''}`} role="tab" aria-selected={i === dOn} aria-label={`Day ${d}`} onClick={() => setDOn(i)}>
                  <i style={{ '--h': `${h || 50}px` } as React.CSSProperties} data-d={d}></i>
                  {l}
                </button>
              ))}
            </div>
            <div className="fx" id="fx">
              {fx ? (
                <>
                  <span>
                    <b>
                      {DAY_NAMES[dOn]} {DAYS[dOn][1]}
                    </b>
                    <br />
                    {fx}
                  </span>
                  <span className="tg">{dOn === 5 ? 'Match' : dOn === 6 ? 'Friendly' : 'Squad'}</span>
                </>
              ) : (
                <span>
                  <b>
                    {DAY_NAMES[dOn]} {DAYS[dOn][1]}
                  </b>
                  <br />
                  <span style={{ color: '#a6a99f' }}>Rest day. No fixtures.</span>
                </span>
              )}
            </div>
            <h3>Never miss a matchday.</h3>
            <p>Fixtures, call-ups and kick-off times in one place, plus a nudge before you leave the house.</p>
          </div>
          <div className="dk rv d1">
            <div className="statimg" id="statimg">
              <img src="/img/stats.webp" alt="Team stats screen: 18 played, 61% win rate, 41 goals scored" width="560" height="1374" />
            </div>
            <h3>Your team's numbers, live.</h3>
            <p>Wins, goals and clean sheets update the second a result is locked. Bragging rights, sorted.</p>
          </div>
        </div>
        <p className="swipe" aria-hidden="true" data-for="duo">
          <i className="on"></i>
          <i></i>Swipe
        </p>
      </section>

      <section className="band" id="money">
        <div className="wrap money">
          <div>
            <Hl text="Run your team like a club." />
            <p className="sub rv d1">Schedule training, measure how the team is really playing, give your excos their roles and keep contributions in one team wallet. All in one place, not ten group chats.</p>
            <ClubTiles />
            <p className="sample" style={{ marginTop: 12 }}>
              Sample team figures
            </p>
          </div>
          <div className="phones rv" id="mphones">
            <img src="/img/club.webp" alt="Surulere Stars team hub showing the next match, squad, exco, team wallet and invites, with the Exco screen and its officials behind it" width="940" height="1247" loading="lazy" />
            <span className="chipf" style={{ left: '-7%', top: '54%' }}>
              <span className="dt">
                <Icon k="calendar" />
              </span>
              <span>
                <b>Training moved to 6 PM</b>
                <small>Coach Chidi · 18 players in</small>
              </span>
            </span>
            <span className="chipf" style={{ right: '-2%', bottom: '14%', animationDelay: '-3s' }}>
              <span className="dt" style={{ background: '#fff1c9' }}>
                <Icon k="star" />
              </span>
              <span>
                <b>Top scorer: Dayo Ade</b>
                <small>15 goals this season</small>
              </span>
            </span>
          </div>
        </div>
      </section>

      <section className="wrap edge band" id="scout" style={{ paddingBottom: 0 }}>
        <div className="dk scout">
          <span className="wm2" aria-hidden="true">
            5five AI
          </span>
          <div className="grid">
            <div className="rv">
              <span className="badge">
                <i></i>On the roadmap
              </span>
              <h2>The scout that never sleeps.</h2>
              <p className="tagl">Finds the player before anyone's looking.</p>
              <p className="b1">
                Somewhere in Ajegunle or Mokola is a player nobody is watching yet. Built on thousands of real, verified games, 5five's intelligence is designed to spot the
                talent that would otherwise go unseen.
              </p>
              <p className="b2">
                It doesn't wait for one breakout game to go viral. It finds the quietly excellent ones, the ones with no connections, no highlight reel and no luck, and puts
                them in front of the people who decide careers.
              </p>
            </div>
            <div className="ph rv d1" style={{ position: 'relative' }}>
              <img src="/img/attrs.webp" alt="Player profile screen with an attribute radar chart and an Open to trials switch" width="877" height="659" />
              <span className="spot">
                <span className="av">CE</span>
                <span>
                  <b>Chidi Eze</b>
                  <span className="up">71 → 81</span>
                  <small>Rising midfielder · sample</small>
                </span>
              </span>
            </div>
          </div>
          <div className="pts3">
            <div className="rv">
              <span className="ic">
                <Icon k="eye" />
              </span>
              <b>Open to trials</b>
              <span>Flip the switch and verified scouts can find you in search.</span>
            </div>
            <div className="rv d1">
              <span className="ic">
                <Icon k="ball" />
              </span>
              <b>Attributes from real games</b>
              <span>Pace, finishing, passing and more, rated after every match.</span>
            </div>
            <div className="rv d2">
              <span className="ic">
                <Icon k="shield" />
              </span>
              <b>Safe for young players</b>
              <span>Under-18s need a guardian's okay, and scouts can't message them directly.</span>
            </div>
          </div>
          <p className="swipe" aria-hidden="true" data-for="pts3">
            <i className="on"></i>
            <i></i>
            <i></i>Swipe
          </p>
        </div>
      </section>

      <section className="band" id="app">
        <div className="wrap app">
          <div className="phones rv">
            <img src="/img/teams.webp" alt="Teams screen with an invite from Yaba Rovers FC, and the Surulere Stars team hub" width="707" height="712" />
          </div>
          <div>
            <Hl text="Your whole game, in your pocket." />
            <p className="rv d1">Player card, teams, live scores, ratings and team wallet in one app. Built to work on any phone, even when the network is acting up.</p>
            <div className="stores rv d2">
              <span className="store">
                <Icon k="apple" />
                <span>
                  <small>Coming soon to</small>App Store
                </span>
              </span>
              <span className="store">
                <Icon k="gplay" />
                <span>
                  <small>Coming soon to</small>Google Play
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="faq" style={{ paddingTop: 0 }}>
        <div className="wrap faq">
          <Hl text="Questions, answered." />
          <div id="faqs" className="rv d1">
            {FAQS.map(([q, a], i) => (
              <div key={q} className={`qa${open[i] ? ' on' : ''}`}>
                <button type="button" aria-expanded={open[i]} onClick={() => setOpen((o) => o.map((v, j) => (j === i ? !v : v)))}>
                  <span className="no">{String(i + 1).padStart(2, '0')}</span>
                  <span>{q}</span>
                  <span className="ci">
                    <Icon k="plus" />
                  </span>
                </button>
                <div className="ans">
                  <div>
                    <p>{a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap edge" id="join">
        <div className="dk rv">
          <div className="join">
            <div className="jhead">
              <div>
                <h2>
                  Let every
                  <br /> game <span>count.</span>
                </h2>
                <p className="tagl">Track your stats and performance.</p>
              </div>
              <img className="kick" src="/img/player-juggling.webp" alt="" aria-hidden="true" width="798" height="1080" loading="lazy" />
            </div>
            <div className="jrow">
              <div>
                <h3>Get in early. It's free.</h3>
                <p className="pitch">Drop your details and we'll hit you up on WhatsApp the moment 5five lands near you. No payment, ever.</p>
              </div>
              <WaitlistForm from="landing" />
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap" style={{ position: 'relative' }}>
          <div className="fgrid">
            <div>
              <LogoLight className="logo" style={{ width: 120 }} />
              <p>The football profile for grassroots players, teams, organisers and scouts.</p>
            </div>
            <div>
              <h4>For you</h4>
              <ul>
                <li>
                  <a href="#platform">Players</a>
                </li>
                <li>
                  <a href="#money">Teams</a>
                </li>
                <li>
                  <a href="#platform">Organisers</a>
                </li>
                <li>
                  <a href="#scout">Scouts</a>
                </li>
              </ul>
            </div>
            <div>
              <h4>Explore</h4>
              <ul>
                <li>
                  <a href="#how">How it works</a>
                </li>
                <li>
                  <a href="#scout">Scout AI</a>
                </li>
                <li>
                  <a href="#app">The app</a>
                </li>
              </ul>
            </div>
            <div>
              <h4>Help</h4>
              <ul>
                <li>
                  <a href="#faq">FAQ</a>
                </li>
                <li>
                  <a href="#join">Join the waitlist</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="fbot">
            <span className="wm" aria-hidden="true">
          5FIVE
        </span>
            <span>© 2026 5five · Made in Nigeria</span>
          </div>
        </div>
      </footer>

      {film && <FilmDialog onClose={() => setFilm(false)} />}
      <JoinPopover />

      <nav className="tabbar" id="tabbar" aria-label="Sections">
        <a href="#top">
          <span className="i">
            <Icon k="home" />
            <Icon k="homeOn" />
          </span>
          Home
        </a>
        <a href="#platform">
          <span className="i">
            <Icon k="users" />
            <Icon k="usersOn" />
          </span>
          Users
        </a>
        <a href="#join" className="jn">
          <span className="i">
            <Icon k="plus" />
          </span>
          Join
        </a>
        <a href="#how">
          <span className="i">
            <Icon k="help" />
            <Icon k="helpOn" />
          </span>
          How
        </a>
        <a href="#app">
          <span className="i">
            <Icon k="phone" />
            <Icon k="phoneOn" />
          </span>
          App
        </a>
      </nav>
    </>
  );
}
