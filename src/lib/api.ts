/**
 * The 5Five backend (swve-app-backend). Every response is `{ response: { data, message }, statusCode }`.
 * Set VITE_API_URL to the API's /api base (see .env.example).
 */
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? 'http://localhost:3001/api';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function call<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`${BASE}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'We couldn’t reach 5Five. Check your connection and try again.');
  }
  const json = await r.json().catch(() => null);
  if (!r.ok) {
    const m = json?.response?.message;
    throw new ApiError(r.status, (Array.isArray(m) ? m[0] : m) || 'Something went wrong. Please try again.');
  }
  return json?.response?.data as T;
}

export type WaitlistRole = 'player' | 'owner' | 'organiser' | 'scout' | 'pitch' | 'seller' | 'parent' | 'fan' | 'other';

export type JoinInput = {
  email?: string;
  phone?: string;
  dial?: string;
  name?: string;
  role?: WaitlistRole;
  city?: string;
  country?: string;
  ref?: string;
  source?: string;
  /** spam trap: always empty for people */
  website?: string;
};

export type WaitlistPlace = {
  position: number | null;
  referralCode: string | null;
  referrals?: number;
  name?: string | null;
  total: number;
  alreadyJoined: boolean;
};

export const joinWaitlist = (input: JoinInput) => call<WaitlistPlace>('POST', '/waitlist', input);

/** The design's role chips → the backend's roles. */
export const ROLE_KEY: Record<'Player' | 'Team' | 'Organiser' | 'Scout', WaitlistRole> = { Player: 'player', Team: 'owner', Organiser: 'organiser', Scout: 'scout' };
export const waitlistStats = () => call<{ total: number }>('GET', '/waitlist/stats');
