export const okEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

const strip = (v: string) => v.replace(/[\s()-]/g, '');
/** Nigerian mobile, with or without 0, 234 or +234 in front. */
export const okPhone = (v: string) => /^(\+?234|0)?[789][01]\d{8}$/.test(strip(v));
export const toE164 = (v: string) => '+234' + strip(v).replace(/^\+?234/, '').replace(/^0/, '');
