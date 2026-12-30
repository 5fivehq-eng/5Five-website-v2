/** One picture per user type for the numbered panels. Sample data, matching the rest of the page. */

const LIME = '#c8e64c';

/* ---------- Players: attributes as six wedges, one per attribute ---------- */
const ATTRS: [string, number][] = [
  ['Finishing', 68],
  ['Movement', 77],
  ['Dribbling', 72],
  ['Vision', 70],
  ['Pace', 80],
  ['Work rate', 79],
];
const CX = 200;
const CY = 180;
const R = 132;
const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`;
};
const hex = (r: number) => [0, 60, 120, 180, 240, 300].map((d) => at(d, r)).join(' ');

export function PlayerRadar() {
  return (
    <svg viewBox="0 0 400 360" role="img" aria-label={`Attributes: ${ATTRS.map(([n, v]) => `${n} ${v}`).join(', ')}`}>
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} points={hex(R * k)} fill="none" stroke="#4c4e48" strokeDasharray={k === 1 ? undefined : '4 5'} />
      ))}
      {[0, 60, 120].map((d) => (
        <line key={d} x1={at(d, R).split(',')[0]} y1={at(d, R).split(',')[1]} x2={at(d + 180, R).split(',')[0]} y2={at(d + 180, R).split(',')[1]} stroke="#4c4e48" />
      ))}
      <g className="grow">
        {ATTRS.map(([n, v], i) => {
          const a = -120 + i * 60;
          const r = (R * v) / 100;
          return (
            <g key={n}>
              <polygon points={`${CX},${CY} ${at(a, r)} ${at(a + 60, r)}`} fill={LIME} fillOpacity={0.1 + (i % 3) * 0.07} />
              <polyline points={`${at(a, r)} ${at(a + 60, r)}`} fill="none" stroke={LIME} strokeWidth="2.5" strokeLinecap="round" />
            </g>
          );
        })}
      </g>
      {ATTRS.map(([n, v], i) => {
        const [x, y] = at(-90 + i * 60, R * 0.866 + 26)
          .split(',')
          .map(Number);
        const anchor = i === 0 || i === 3 ? 'middle' : i < 3 ? 'start' : 'end';
        const dx = anchor === 'start' ? -6 : anchor === 'end' ? 6 : 0;
        return (
          <text key={n} x={x + dx} y={y} textAnchor={anchor} fill="#c9cbc4" fontSize="14" fontWeight="600">
            {n}
            <tspan x={x + dx} dy="19" fill="#fff" fontSize="16" fontWeight="800">
              {v}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}

/* ---------- Teams: this week's line-up on the pitch, with ratings ---------- */
const LINEUP: [string, number, number, number][] = [
  ['Tunde', 74, 200, 62],
  ['Kunle', 76, 105, 140],
  ['Sola', 70, 295, 140],
  ['Emeka', 73, 200, 212],
  ['Bayo', 71, 200, 296],
];
export function TeamPitch() {
  return (
    <svg viewBox="0 0 400 360" role="img" aria-label={`Sunday line-up: ${LINEUP.map(([n, r]) => `${n} ${r}`).join(', ')}`}>
      <g fill="none" stroke="#4c4e48" strokeWidth="1.5">
        <rect x="40" y="8" width="320" height="344" rx="18" />
        <path d="M40 180h320M140 8v44h120V8M140 352v-44h120v44" />
        <circle cx="200" cy="180" r="42" />
      </g>
      <path d="M200 296L200 212L105 140L200 62L295 140L200 212" fill="none" stroke={LIME} strokeOpacity=".45" strokeWidth="2" strokeDasharray="4 6" />
      {LINEUP.map(([n, r, x, y]) => (
        <g key={n} className="pop" style={{ transformOrigin: `${x}px ${y}px` }}>
          <circle cx={x} cy={y} r="22" fill={n === 'Kunle' ? LIME : '#fff'} />
          <text x={x} y={y + 5.5} textAnchor="middle" fill="#1b1c1a" fontSize="16" fontWeight="800">
            {r}
          </text>
          <text x={x} y={y + 40} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="600" stroke="#1b1c1a" strokeWidth="5" paintOrder="stroke">
            {n}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ---------- Organisers: the knockout bracket ---------- */
type Tie = [string, string, string, string];
const QF: Tie[] = [
  ['Surulere Stars', '', 'Yaba Rovers', ''],
  ['Mushin Stars', '2', 'Agege City', '0'],
  ['Ikeja United', '1', 'Bariga FC', '3'],
  ['Ketu Boys', '0', 'Festac FC', '2'],
];
const SF: Tie[] = [
  ['Winner QF1', '', 'Mushin Stars', ''],
  ['Bariga FC', '', 'Festac FC', ''],
];
function TieBox({ t, x, y, w, next }: { t: Tie; x: number; y: number; w: number; next?: boolean }) {
  const [a, as, b, bs] = t;
  const line = (n: string, s: string, o: string, dy: number) => (
    <>
      <text x={x + 12} y={y + dy} fill={s && +s < +o ? '#7c8077' : '#fff'} fontSize="13" fontWeight="600">
        {n}
      </text>
      <text x={x + w - 12} y={y + dy} textAnchor="end" fill={s && +s > +o ? LIME : '#7c8077'} fontSize="13" fontWeight="800">
        {s}
      </text>
    </>
  );
  return (
    <g>
      <rect x={x} y={y} width={w} height="62" rx="12" fill="#262723" stroke={next ? LIME : '#3a3b37'} strokeWidth={next ? 2 : 1} />
      <path d={`M${x + 12} ${y + 31}h${w - 24}`} stroke="#3a3b37" />
      {line(a, as, bs, 21)}
      {line(b, bs, as, 49)}
    </g>
  );
}
export function CupBracket() {
  return (
    <svg viewBox="0 0 400 360" role="img" aria-label="Lagos Cup knockout bracket: Surulere Stars v Yaba Rovers is next, Saturday 4:30 PM">
      <g fill="none" stroke="#4c4e48" strokeWidth="1.5">
        <path d="M158 43h14v88h-14M172 87h14M158 219h14v88h-14M172 263h14M318 87h22v64M318 263h22v-64" />
      </g>
      {QF.map((t, i) => (
        <TieBox key={i} t={t} x={2} y={[12, 100, 188, 276][i]} w={156} next={i === 0} />
      ))}
      {SF.map((t, i) => (
        <TieBox key={i} t={t} x={186} y={i ? 232 : 56} w={132} />
      ))}
      <g className="pop" style={{ transformOrigin: '340px 175px' }}>
        <circle cx="340" cy="175" r="26" fill={LIME} />
        <g transform="translate(327 162) scale(1.08)" fill="none" stroke="#1b1c1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
          <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4" />
        </g>
      </g>
      <g transform="translate(186 12)">
        <rect width="128" height="28" rx="14" fill={LIME} fillOpacity=".14" />
        <text x="64" y="19" textAnchor="middle" fill={LIME} fontSize="13" fontWeight="700">
          Next: Sat 4:30
        </text>
      </g>
      <text x="372" y="222" textAnchor="end" fill="#c9cbc4" fontSize="13" fontWeight="600" stroke="#1b1c1a" strokeWidth="5" paintOrder="stroke">
        Final
      </text>
    </svg>
  );
}

/* ---------- Scouts: filters and a ranked shortlist with form ---------- */
const SHORTLIST: [string, string, number, string, string][] = [
  ['Femi Ade', '19 · Yaba', 78, '+6', '0,20 14,17 28,18 42,10 56,8 70,3'],
  ['Sadiq Bello', '20 · Mushin', 76, '+4', '0,18 14,19 28,13 42,14 56,8 70,6'],
  ['Tobi Ojo', '18 · Agege', 73, '+9', '0,22 14,20 28,15 42,11 56,6 70,2'],
  ['Ife Cole', '20 · Ikeja', 71, '+2', '0,14 14,16 28,12 42,13 56,10 70,9'],
];
export function ScoutList() {
  return (
    <div className="sl-list" role="img" aria-label={`Shortlist: ${SHORTLIST.map(([n, , r]) => `${n} ${r}`).join(', ')}`}>
      <div className="sl-f">
        {['Striker', '18 to 21', 'Lagos', '70+'].map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
      {SHORTLIST.map(([n, m, r, up, pts], i) => (
        <div className={`sl-r${i === 0 ? ' top' : ''}`} key={n}>
          <span className="sl-a">
            {n
              .split(' ')
              .map((w) => w[0])
              .join('')}
          </span>
          <span className="sl-n">
            <b>{n}</b>
            <small>{m}</small>
          </span>
          <svg viewBox="-3 -2 76 28" aria-hidden="true">
            <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sl-s">
            <b>{r}</b>
            <small>{up}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
