import { Icon } from '../icons';
import { Roll } from './Roll';

const INK = '#1b1c1a';
const LIME = '#c8e64c';

/** Players on the sample frame: x and y at the feet, size, shirt colour, whether this one is being tracked. */
const MEN: { x: number; y: number; s: number; c: string; run: number; on?: boolean }[] = [
  { x: 118, y: 150, s: 0.72, c: '#fff', run: 1 },
  { x: 246, y: 138, s: 0.68, c: LIME, run: -1 },
  { x: 410, y: 152, s: 0.74, c: '#fff', run: -1 },
  { x: 150, y: 262, s: 1.05, c: LIME, run: 1 },
  { x: 300, y: 236, s: 1, c: LIME, run: 1, on: true },
  { x: 446, y: 268, s: 1.08, c: '#fff', run: -1 },
];

function Man({ x, y, s, c, run }: (typeof MEN)[number]) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s * run} ${s})`}>
      <ellipse cx="0" cy="1" rx="17" ry="4" fill="#000" opacity=".35" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-1 -27l9 11 -3 14M-2 -27l-7 13 -10 3" stroke="#e9eae4" strokeWidth="6" />
        <path d="M2 -48l-12 7 -5 9M3 -48l11 8 8 -5" stroke="#7a5138" strokeWidth="5" />
        <path d="M1 -47L-2 -28" stroke={c} strokeWidth="14" />
      </g>
      <circle cx="5" cy="-62" r="7" fill="#7a5138" />
    </g>
  );
}

/** Drawn stand-in for a match video being read by the AI. Swap for real footage when there is some. */
function Frame() {
  return (
    <svg viewBox="0 0 560 340" role="img" aria-label="Example match video with each player tracked, and one player's sprint and pass picked out">
      <defs>
        <clipPath id="aiclip">
          <rect width="560" height="340" rx="22" />
        </clipPath>
        <linearGradient id="aiscan" x1="0" x2="1">
          <stop offset="0" stopColor={LIME} stopOpacity="0" />
          <stop offset="1" stopColor={LIME} stopOpacity=".28" />
        </linearGradient>
      </defs>
      <g clipPath="url(#aiclip)">
        <rect width="560" height="340" fill="#20211e" />
        <path d="M0 96h560v244H0z" fill="#2b2f24" />
        <path d="M0 96h560v26H0zM0 156h560v44H0zM0 252h560v88H0z" fill="#30352a" />
        <g fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="2">
          <path d="M-20 108h600M280 108L268 340" />
          <ellipse cx="275" cy="196" rx="92" ry="34" />
        </g>
        {MEN.map((m, i) => (
          <g key={i}>
            <Man {...m} />
            <rect
              className={m.on ? 'ai-box on' : 'ai-box'}
              x={m.x - 27 * m.s}
              y={m.y - 76 * m.s}
              width={54 * m.s}
              height={82 * m.s}
              rx="7"
              fill="none"
              stroke={m.on ? LIME : '#fff'}
              strokeOpacity={m.on ? 1 : 0.45}
              strokeWidth={m.on ? 2.5 : 1.5}
            />
          </g>
        ))}
        <path className="ai-run" d="M206 300C232 286 262 262 292 240" fill="none" stroke={LIME} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 8" />
        <path d="M326 236C356 214 384 196 398 164" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeDasharray="5 6" />
        <circle cx="334" cy="230" r="6" fill="#fff" />
        <g transform="translate(273 134)">
          <rect width="98" height="25" rx="12.5" fill={LIME} />
          <text x="49" y="17" textAnchor="middle" fill={INK} fontSize="13" fontWeight="700">
            Tunde · 9
          </text>
        </g>
        <g className="ai-scan">
          <rect x="-90" width="90" height="340" fill="url(#aiscan)" />
          <path d="M0 0v340" stroke={LIME} strokeWidth="2" />
        </g>
        <g transform="translate(18 18)">
          <rect width="140" height="28" rx="14" fill="#000" fillOpacity=".6" />
          <circle cx="16" cy="14" r="4.5" fill={LIME} className="ai-dot" />
          <text x="28" y="18.5" fill="#fff" fontSize="13" fontWeight="600">
            Analysing 34:12
          </text>
        </g>
        <path d="M22 318h516" stroke="#fff" strokeOpacity=".22" strokeWidth="4" strokeLinecap="round" />
        <path d="M22 318h198" stroke={LIME} strokeWidth="4" strokeLinecap="round" />
        <circle cx="220" cy="318" r="7" fill="#fff" />
      </g>
    </svg>
  );
}

const FOUND: [string, string][] = [
  ['7.4 km', 'Distance'],
  ['31/36', 'Passes'],
  ['5', 'Shots'],
];

/** Coming soon: upload a match video and the AI pulls the stats out of it. */
export function AiVideo() {
  return (
    <div className="aiv rv" id="ai-video">
      <div className="tx">
        <span className="soon">Coming soon</span>
        <h2>Upload the game. AI does the stats.</h2>
        <p>Film your match and drop the video in. 5five’s AI will watch every minute, follow each player and turn it into real stats and performance on their card.</p>
        <p>We’re also working on our own match-day hardware to make filming easy.</p>
        <a className="btn" href="#join">
          <Roll>Get early access</Roll>
          <Icon k="ne" className="arr" />
        </a>
      </div>
      <div className="vis">
        <Frame />
        <dl>
          {FOUND.map(([v, l]) => (
            <div key={l}>
              <dd>{v}</dd>
              <dt>{l}</dt>
            </div>
          ))}
        </dl>
        <small>Concept picture with sample figures</small>
      </div>
    </div>
  );
}
