// То, что умеет телефон, а не страница: вибрация и незасыпающий экран. В приложении через Capacitor, в браузере чем получится.
const app = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
export const inApp = () => !!app();
export const canFeel = () => !!app()?.Haptics || !!navigator.vibrate && navigator.maxTouchPoints > 0;
const on = { feel: true }; export const setFeel = v => on.feel = v;
// вид: [сила, сколько мс в браузере, пауза перед вторым толчком]
export const FEEL = { tick: ['LIGHT', 8], light: ['LIGHT', 12], medium: ['MEDIUM', 22], heavy: ['HEAVY', 38], hurt: ['HEAVY', 45, 80], quake: ['HEAVY', 60, 110], win: ['SUCCESS', [40, 60, 40, 60, 90]], lose: ['ERROR', [120, 70, 160]] };
const RANK = { LIGHT: 1, MEDIUM: 2, HEAVY: 3, SUCCESS: 4, ERROR: 4 };
let last = -1e6, rank = 0;
/** Толчок в руку. Слабый не перебивает сильный, частые выстрелы не сливаются в гул. */
export function feel(kind, now = performance.now()) {
  const f = FEEL[kind]; if (!f || !on.feel) return false; const r = RANK[f[0]]; if (now - last < (r > rank ? 0 : 45 + rank * 15)) return false; last = now; rank = r;
  const h = app()?.Haptics;
  if (h) { const hit = () => (r === 4 ? h.notification({ type: f[0] }) : h.impact({ style: f[0] }))?.catch?.(() => {}); hit(); if (f[2]) setTimeout(hit, f[2]); }
  else if (canFeel()) navigator.vibrate(f[2] ? [f[1], f[2] - f[1], f[1]] : f[1]); else return false;
  return true;
}
/** Отдача зависит от того, сколько урона уносит один выстрел. */
export const recoil = w => { const n = w.cal.damage * w.pellets; return n >= 40 ? 'heavy' : n >= 13 ? 'medium' : 'light'; };

let lock = null, want = false;
/** Экран не гаснет, пока идёт бой. После сворачивания браузер отпускает его сам, поэтому берём снова. */
export function awake(yes) {
  want = yes; const k = app()?.KeepAwake; if (k) { (yes ? k.keepAwake() : k.allowSleep())?.catch?.(() => {}); return; }
  if (!yes) { lock?.release().catch(() => {}); lock = null; return; }
  navigator.wakeLock?.request('screen').then(l => { if (!want) return l.release().catch(() => {}); if (lock && lock !== l) lock.release().catch(() => {}); lock = l; }).catch(() => {});
}
globalThis.document?.addEventListener('visibilitychange', () => { if (!document.hidden && want) awake(true); });
export async function share(o) { const s = app()?.Share; if (s) return s.share({ title: o.title, text: o.text, url: o.url }); return navigator.share(o); }
export const canShare = () => !!app()?.Share || !!navigator.share;
