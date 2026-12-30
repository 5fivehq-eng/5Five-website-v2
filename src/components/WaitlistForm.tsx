import { useId, useRef, useState, type FormEvent } from 'react';
import type { Role } from '../data';
import { ApiError, joinWaitlist, ROLE_KEY } from '../lib/api';
import { okEmail, okPhone, toE164 } from '../lib/contact';
import { Icon } from '../icons';
import { Dropdown } from './Dropdown';

const ROLES: Role[] = ['Player', 'Team', 'Organiser', 'Scout'];
type Field = 'role' | 'name' | 'phone' | 'email';

/** Join the waitlist: user type, name, WhatsApp, email. Used in the page section and in the pop-up. */
export function WaitlistForm({ pick, from, onJoined }: { pick?: { role: Role | '' }; from: string; onJoined?: () => void }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [role, setRole] = useState<Role | ''>(pick?.role ?? '');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [bad, setBad] = useState<Field | ''>('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ title: string; text: string; code: string | null } | null>(null);
  const [copyTxt, setCopyTxt] = useState('Copy link for your team');

  // opened again from another button: take its user type, keep everything already typed
  const [seen, setSeen] = useState(pick);
  if (pick !== seen) {
    setSeen(pick);
    if (pick?.role) setRole(pick.role);
  }

  const check = (): [Field, string] | null => {
    if (!role) return ['role', 'Choose who you’re joining as.'];
    if (!name.trim()) return ['name', 'Add your name so we know who to welcome.'];
    if (!phone.trim()) return ['phone', 'Add your WhatsApp number so we can reach you.'];
    if (!okPhone(phone)) return ['phone', 'Use a Nigerian number like 0802 555 0147.'];
    if (!email.trim()) return ['email', 'Add your email address.'];
    if (!okEmail(email.trim())) return ['email', 'That email doesn’t look right. Check it and try again.'];
    return null;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const problem = check();
    setBad('');
    setErr(problem?.[1] ?? '');
    if (problem || !role) {
      if (problem) {
        requestAnimationFrame(() => setBad(problem[0])); // re-add so the shake replays
        form.current?.querySelector<HTMLElement>(`[name=${problem[0]}]`)?.focus();
      }
      return;
    }
    const q = new URLSearchParams(location.search);
    const nm = name.trim();
    setBusy(true);
    try {
      const d = await joinWaitlist({
        name: nm,
        phone: toE164(phone),
        email: email.trim(),
        role: ROLE_KEY[role],
        source: q.get('utm_source')?.slice(0, 60) || from,
        ref: q.get('ref')?.slice(0, 20) || undefined,
        website: trap || undefined,
      });
      const later = 'We’ll hit you up when 5five lands near you.';
      onJoined?.();
      setDone({
        title: `You’re in, ${nm.split(' ')[0]}!`,
        text: d.position ? `${d.alreadyJoined ? 'You’re already on the list at' : 'You’re'} number ${d.position}${d.alreadyJoined ? '' : ' on the list'}. ${later}` : later,
        code: d.referralCode,
      });
    } catch (x) {
      setErr(
        x instanceof ApiError && x.status >= 400 && x.status < 500
          ? x.message
          : 'We couldn’t add you just now. Check your connection and try again. Nothing was lost.',
      );
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    const base = location.href.split('#')[0].split('?')[0];
    try {
      await navigator.clipboard.writeText(done?.code ? `${base}?ref=${done.code}` : base);
      setCopyTxt('Link copied');
    } catch {
      setCopyTxt('Copy the address from your browser');
    }
  };

  if (done) {
    return (
      <div className="done on" role="status">
        <span className="tick">
          <svg viewBox="0 0 256 256" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M40 144l56 56L224 72" pathLength="30" />
          </svg>
        </span>
        <h3>{done.title}</h3>
        <p>{done.text}</p>
        <button type="button" onClick={copy}>
          {copyTxt}
        </button>
      </div>
    );
  }

  const field = (f: Field) => ({
    id: `${id}${f}`,
    name: f,
    className: `in-f${bad === f ? ' bad' : ''}`,
    'aria-invalid': bad === f || undefined,
    'aria-describedby': bad === f ? `${id}err` : undefined,
  });

  return (
    <form className="wl" ref={form} noValidate onSubmit={submit}>
      {/* spam trap: hidden from people, bots fill it in */}
      <input className="sr" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} />
      <div>
        <label id={`${id}rolelabel`} htmlFor={`${id}role`} className="sr">
          I’m joining as
        </label>
        <Dropdown {...field('role')} placeholder="I’m joining as…" options={ROLES} value={role} onChange={setRole} />
      </div>
      <div>
        <label htmlFor={`${id}name`} className="sr">
          Your name
        </label>
        <input {...field('name')} autoComplete="name" placeholder="Your name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`${id}phone`} className="sr">
          WhatsApp number
        </label>
        <input {...field('phone')} type="tel" autoComplete="tel" placeholder="WhatsApp number" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`${id}email`} className="sr">
          Email address
        </label>
        <input {...field('email')} type="email" autoComplete="email" placeholder="Email address" maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <p className="err" id={`${id}err`} role="alert">
        {err}
      </p>
      <button type="submit" className="btn lime" disabled={busy}>
        {busy ? 'Joining…' : 'Join waitlist'}
        <Icon k="right" />
      </button>
      <p className="consent">We'll only use this to tell you about 5five. Leave the list any time.</p>
    </form>
  );
}
