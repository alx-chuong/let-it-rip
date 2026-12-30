/** The New Year sample was written for one New Year. Until July this says goodbye to last year, and after that to this one. */
export function newYear(v, now = new Date()) {
  const year = now.getFullYear() - (now.getMonth() < 6), then = +v.name;
  return Object.fromEntries(Object.entries(v).map(([k, t]) => [k, typeof t === 'string' ? t.replace(/\b20\d\d\b/g, n => n - then + year) : t]));
}
