import type { IconName } from './icons';

/** Page content, copied from the design's script (index.html). */

/** The moving ribbon: what 5five does, two words at most. */
export const FEATURES: [IconName, string][] = [
  ['user', 'Player card'],
  ['star', 'Match ratings'],
  ['doc', 'Football profile'],
  ['play', 'Live scores'],
  ['wallet', 'Team wallet'],
  ['shield', 'Verified stats'],
  ['trophy', 'Tournaments'],
  ['calendar', 'Fixtures'],
  ['eye', 'Open trials'],
  ['users', 'Squad lists'],
  ['chart', 'Attributes'],
  ['piggy', 'Contributions'],
  ['bell', 'Call-ups'],
  ['whistle', 'Match control'],
  ['search', 'Scout search'],
  ['card', 'Prize payouts'],
];

export type Role = 'Player' | 'Team' | 'Organiser' | 'Scout';

export type User = {
  t: string;
  k: IconName;
  lb: string;
  no: string;
  big: string;
  mid: string;
  cls: string;
  lead: string;
  get: string;
  feed: string;
  lead2: string;
  cta: string;
  role: Role;
};

export const USERS: User[] = [
  {
    t: 'Players',
    k: 'user',
    lb: 'Player card',
    no: '5F •••• •••• 0074',
    big: '74',
    mid: 'Tunde Okafor · 5five Rating',
    cls: 't4',
    lead: 'Every game you play becomes proof of how good you really are.',
    get: 'A verified player card. Your stats, your history, all yours.',
    feed: 'Just show up and ball. Teammates and organisers log the rest.',
    lead2: 'A deep record puts you in front of people who can change your career.',
    cta: 'Join as a player',
    role: 'Player',
  },
  {
    t: 'Teams',
    k: 'users',
    lb: 'Team card',
    no: 'SSFC •••• 24 players',
    big: '₦148,500',
    mid: 'Surulere Stars team wallet',
    cls: 't3',
    lead: 'Run your squad like a proper club, minus the WhatsApp wahala.',
    get: 'Squad list, team wallet, contributions, fixtures and a public team page.',
    feed: 'Log your games and friendlies. Every result builds the team’s record.',
    lead2: 'Better fixtures, tournament invites and players who actually want to join you.',
    cta: 'Join as a team',
    role: 'Team',
  },
  {
    t: 'Organisers',
    k: 'trophy',
    lb: 'Tournament card',
    no: 'LCUP •••• 31 fixtures',
    big: '16 teams',
    mid: 'Lagos Cup · quarter-finals',
    cls: 't2',
    lead: 'Run the whole tournament from one phone, from sign-up to prize money.',
    get: 'Registration, fees, fixtures, live match control and prize payouts.',
    feed: 'Lock results as you play. They become the most trusted stats on 5five.',
    lead2: 'A reputation teams can see, so the best sides keep coming back.',
    cta: 'Join as an organiser',
    role: 'Organiser',
  },
  {
    t: 'Scouts & academies',
    k: 'search',
    lb: 'Scout card',
    no: 'U21 •••• strikers',
    big: '312',
    mid: 'Verified players near you',
    cls: 't1',
    lead: 'Find talent with real numbers behind it, not just a highlight reel.',
    get: 'Search by position, area, age and rating, using verified stats only.',
    feed: 'Shortlist players and follow their form week by week.',
    lead2: 'First look at rising players before anyone else is watching.',
    cta: 'Join as a scout',
    role: 'Scout',
  },
];

/** [icon, title, subtitle, text] */
export const STEPS: [IconName, string, string, string][] = [
  ['whistle', 'The organiser logs it', 'Step 1 · On the touchline', 'Goals, cards and who played get logged from the touchline, then the result is locked. Nobody can quietly edit it later.'],
  [
    'user',
    'It lands on your card',
    'Step 2 · Straight after the whistle',
    'Every goal and assist goes to the right player, marked Organiser-verified, and the people who were there rate your game out of 100.',
  ],
  ['trophy', 'Your history stacks up', 'Step 3 · Week after week', 'Match by match, your record, rating and attributes grow into a football profile you can share with one link.'],
  [
    'search',
    'The right people find you',
    'Step 4 · When it counts',
    '5five spots players in real form and puts them in front of coaches, academies and scouts who are looking for exactly that.',
  ],
];

/** How a stat gets verified, weakest first. `state` marks the strongest one and what isn't out yet. */
export const LADDER: { k: IconName; t: string; s?: string; state?: 'top' | 'soon' }[] = [
  { k: 'user', t: 'Self-reported', s: 'You said it' },
  { k: 'users', t: 'Peer-confirmed', s: 'Players agreed' },
  { k: 'trophy', t: 'Tournament organiser-verified', state: 'top' },
  { k: 'video', t: 'Video analysed by AI', s: 'Coming soon', state: 'soon' },
];

/** [letter, date, bar height, fixture] */
export const DAYS: [string, number, number, string][] = [
  ['M', 10, 44, ''],
  ['T', 11, 60, 'Training · Ojuelegba · 6:00 PM'],
  ['W', 12, 52, ''],
  ['T', 13, 72, 'In-team rotation · Ojuelegba · 7:00 PM'],
  ['F', 14, 46, ''],
  ['S', 15, 0, 'Surulere Stars v Yaba Rovers · Lagos Cup QF · 4:30 PM'],
  ['S', 16, 60, 'Sunday friendly v Mushin Stars · 8:00 AM'],
];
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** [class, icon, label, prefix, value, up, suffix, ghost] */
export const FAQS: [string, string][] = [
  ['What is 5five?', 'A football app that keeps a proper record of the games you play. Players get a verified football profile; teams, organisers and scouts get the tools that feed it.'],
  ['When can I use it?', 'Soon. We’re opening area by area. Join the waitlist and you’ll be the first to know when it lands near you.'],
  ['Is it free?', 'Yes for players, always. Teams and organisers get the core tools free; money features like collecting entry fees carry a small fee that’s shown before you pay.'],
  ['Do I need to play in a big league?', 'Not at all. Street games, Sunday friendlies, team runs and local cups all count. That’s the whole point.'],
  ['How do ratings stay fair?', 'Ratings come from people who were actually at the match, and every stat shows who backed it up. Organisers can’t rate competitions their own team plays in.'],
  ['Can players under 18 join?', 'Yes, with a parent or guardian’s okay. Scouts can’t message under-18 players directly.'],
];
