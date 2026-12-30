import { Icon, type IconName } from '../icons';

const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
/** 3 = Thursday training, 5 = Saturday match */
const MARK: Record<number, string> = { 3: 'tr', 5: 'mt' };
const EXCO: [string, string][] = [
  ['EM', 'Captain'],
  ['CH', 'Coach'],
  ['TU', 'Secretary'],
  ['BO', 'Treasurer'],
];

function Head({ k, t, s }: { k: IconName; t: string; s: string }) {
  return (
    <div className="ch">
      <span className="ic">
        <Icon k={k} />
      </span>
      <div>
        <b>{t}</b>
        <small>{s}</small>
      </div>
    </div>
  );
}

/** What running a team like a club covers: training, performance, exco and, last, the wallet. Sample figures. */
export function ClubTiles() {
  return (
    <div className="tiles club">
      <div className="tile d rv">
        <Head k="calendar" t="Training, scheduled" s="Everyone knows when and where" />
        <div className="cb">
          <div className="wk" role="img" aria-label="This week: training on Thursday, match on Saturday">
            {WEEK.map((d, i) => (
              <span key={i} className={MARK[i]}>
                {d}
              </span>
            ))}
          </div>
          <p>
            <b>Thu, 6 PM</b> · Ojuelegba · 18 players in
          </p>
        </div>
      </div>

      <div className="tile rv d1">
        <Head k="chart" t="Performance, measured" s="Team and player stats, every game" />
        <div className="cb">
          <div className="wr">
            <span className="v">
              <span className="count" data-to={61}>
                61
              </span>
              %
            </span>
            <span className="fm" role="img" aria-label="Last five: won, won, drew, lost, won">
              {['W', 'W', 'D', 'L', 'W'].map((r, i) => (
                <i key={i} className={r}>
                  {r}
                </i>
              ))}
            </span>
          </div>
          <p>
            <b>Win rate</b> · 18 played, 41 goals
          </p>
        </div>
      </div>

      <div className="tile rv">
        <Head k="users" t="Excos, set up" s="Clear roles, each with its own access" />
        <ul className="cb ex">
          {EXCO.map(([a, r]) => (
            <li key={r}>
              <span>{a}</span>
              {r}
            </li>
          ))}
        </ul>
      </div>

      <div className="tile d rv d1">
        <Head k="wallet" t="Team wallet, open to all" s="Dues, contributions and entry fees" />
        <div className="cb">
          <span className="v up">
            ₦
            <span className="count" data-to={148500}>
              148,500
            </span>
          </span>
          <p>Every member can see what comes in and goes out</p>
        </div>
      </div>
    </div>
  );
}
