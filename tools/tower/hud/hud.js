// Панель боя: портрет, здоровье, мана, пассивка, мини-карта и дуга кнопок под большой палец.
const $ = i => document.getElementById(i), css = document.createElement('style');
css.textContent = `
:root{--br:#b8986a;--br2:#6d5535;--ink:#120d0a;--el:#7cc8ff}
#hp,#q,#menu,#cls,#ammo,#buff{display:none!important}
.rim{border-radius:50%;background:#0d0a09;box-shadow:0 0 0 2px var(--ink),0 0 0 3.5px var(--br),0 0 0 5px var(--ink),0 6px 18px #000a}
#who{position:absolute;left:calc(env(safe-area-inset-left) + 16px);top:calc(env(safe-area-inset-top) + 16px);display:flex;align-items:center}
#who .pic{width:58px;height:58px;flex:none;z-index:1;overflow:hidden;background-size:cover;background-position:50% 12%}
#who .bars{margin-left:-7px;display:grid;gap:4px}
.gb{position:relative;height:17px;width:148px;background:#0b0908e0;clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%);padding:2px 0}
.gb i{position:absolute;inset:2px auto 2px 0;background:var(--c);clip-path:polygon(0 0,100% 0,calc(100% - 7px) 100%,0 100%);transition:width .15s}
.gb i:after{content:"";position:absolute;inset:0 0 55% 0;background:#fff3}
.gb b{position:absolute;inset:0;padding-left:16px;font:800 11.5px/17px Montserrat,system-ui;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}
.gb.m{height:11px;width:122px}.gb.m b{display:none}
#pas{position:absolute;left:12px;top:68px;width:34px;height:34px;display:grid;place-items:center;flex:none}#pas svg{width:22px;height:22px}
#map{position:absolute;right:calc(env(safe-area-inset-right) + 18px);top:calc(env(safe-area-inset-top) + 18px);width:88px;height:88px;overflow:hidden}
#map canvas{position:static;width:100%;height:100%}
#gear{position:absolute;right:calc(env(safe-area-inset-right) + 118px);top:calc(env(safe-area-inset-top) + 14px);width:44px;height:44px;border:0;background:none;padding:9px;pointer-events:auto;opacity:.8}
#goal{position:absolute;right:calc(env(safe-area-inset-right) + 16px);top:calc(env(safe-area-inset-top) + 116px);font:800 13px Montserrat,system-ui;color:#f4f1ea;text-shadow:0 1px 4px #000,0 0 3px #000}#goal b{color:var(--acid);margin-left:5px}
#L{width:112px!important;height:112px!important;margin:-56px 0 0 -56px!important;left:calc(env(safe-area-inset-left) + 84px);top:calc(100% - env(safe-area-inset-bottom) - 84px);opacity:.6!important}
#L:before{border-width:2.5px!important;border-color:var(--br)!important}
#L b{left:35px!important;top:35px!important;width:42px!important;height:42px!important}
.act{opacity:1!important;overflow:visible!important}.act:active{transform:scale(.93)}
#F{width:84px!important;height:84px!important;right:calc(env(safe-area-inset-right) + 22px)!important;bottom:calc(env(safe-area-inset-bottom) + 24px)!important;background:radial-gradient(circle at 50% 32%,#3a2f26,#14100d 70%)!important;box-shadow:0 0 0 2px var(--ink),0 0 0 4.5px var(--br),0 0 0 6px var(--ink),0 8px 22px #000b!important}
#F svg{width:46px!important;margin:12px auto 0!important}#F .am{display:block;font:900 15px/1 Montserrat,system-ui;color:#f4f1ea;margin-top:1px}
.sk{position:absolute;pointer-events:auto;touch-action:none;border:0;padding:0;width:var(--s);height:var(--s);right:calc(env(safe-area-inset-right) + var(--x));bottom:calc(env(safe-area-inset-bottom) + var(--y));border-radius:50%;background:#0d0a09;box-shadow:0 0 0 1.5px var(--ink),0 0 0 3.5px var(--br),0 0 0 5px var(--ink),0 6px 16px #000a}
.sk>svg.ic{display:block;width:100%;height:100%;border-radius:50%}
.sk .cd{position:absolute;inset:0;border-radius:50%;background:conic-gradient(#050404d0 calc(var(--k,0)*360deg),#0000 0)}
.sk em{position:absolute;inset:0;display:grid;place-items:center;font:900 20px Montserrat,system-ui;color:#fff;text-shadow:0 2px 5px #000,0 0 3px #000}
.sk .co{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);min-width:22px;padding:2px 5px;font:800 10.5px/1.1 Montserrat,system-ui;color:#cfe6ff;background:#0d0a09;box-shadow:0 0 0 1.5px var(--br);clip-path:none;border-radius:3px;text-align:center}
.sk.dry .ic{filter:grayscale(.9) brightness(.55)}
.sk.ult{box-shadow:0 0 0 2px var(--ink),0 0 0 4.5px var(--br2),0 0 0 6px var(--ink),0 6px 18px #000a}
.sk.ult .ch{position:absolute;inset:-7px;border-radius:50%;background:conic-gradient(var(--el) calc(var(--u,0)*360deg),#0000 0);-webkit-mask:radial-gradient(closest-side,#0000 calc(100% - 5px),#000 calc(100% - 4.5px));mask:radial-gradient(closest-side,#0000 calc(100% - 5px),#000 calc(100% - 4.5px))}
.sk.ult.full{box-shadow:0 0 0 2px var(--ink),0 0 0 4.5px var(--el),0 0 26px 5px var(--el)}.sk.ult.full:after{content:"";position:absolute;inset:-12px;border-radius:50%;border:2px solid var(--el);animation:pul 1.5s ease-out infinite}@keyframes pul{from{opacity:.9;transform:scale(.9)}to{opacity:0;transform:scale(1.3)}}
@media(prefers-reduced-motion:reduce){.sk.ult.full:after{animation:none}}
#dod svg{width:62%;height:62%;margin:19%}
@media(orientation:landscape){#goal{right:calc(env(safe-area-inset-right) + 122px);top:calc(env(safe-area-inset-top) + 64px)}}
@media(orientation:portrait){#boss{margin-top:132px!important}}`;
document.head.append(css);
const el = (t, p = {}, ...k) => { const e = document.createElement(t); Object.assign(e, p); e.append(...k); return e; }, htm = (s, c) => { const e = el('div', { innerHTML: s }); const n = e.firstElementChild; if (c) n.classList.add(c); return n; };
let gid = 0;
/** Значок: тёмный круг со светом стихии, поверх рисунок в три тона: свечение, цвет, белая сердцевина. */
const icon = (c, d, body) => { const g = 'g' + gid++; return `<svg class="ic" viewBox="0 0 64 64"><defs><radialGradient id="${g}" cx=".5" cy=".55" r=".62"><stop offset="0" stop-color="${c}" stop-opacity=".62"/><stop offset=".5" stop-color="${d}"/><stop offset="1" stop-color="#070608"/></radialGradient><filter id="${g}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter></defs><rect width="64" height="64" fill="url(#${g})"/><g filter="url(#${g}b)" opacity=".95">${body(c, c, 4)}</g>${body(c, '#fff', 0)}</svg>`; };
const P = (d, f, s, w, x = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const B = '#7cc8ff', BD = '#12325c', I = '#9fe6ff', ID = '#0f3a58';
export const KIT = {
  torg: { el: B, pas: `<svg viewBox="0 0 24 24"><path d="M13.5 2 5 13.500h5L8.5 22 18 9.800h-5.200z" fill="${B}"/><path d="M3 6l2 1.500M2.5 12h2M21 18l-2-1.500M21.5 12h-2" stroke="${B}" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    sk: [
      { cost: 20, i: icon(B, BD, (c, w, q) => P('M8 40 20 25l4 9 12-17 3 11 17-14', 'none', q ? c : '#d9efff', q ? 6 : 3) + (q ? '' : P('M20 25l-3-11M24 34l3 14M36 17l2-8M39 28l9 12-3 10', 'none', c, 1.8) + `<g fill="#fff"><circle cx="8" cy="40" r="4"/><circle cx="24" cy="34" r="3"/><circle cx="39" cy="28" r="3"/><circle cx="56" cy="14" r="4"/></g>`)) },
      { cost: 35, i: icon(B, BD, (c, w, q) => P('M32 48 16 43 5 48M32 48l-10 8-3 6M32 48l8 8 1 6M32 48l16-5 11 5', 'none', q ? c : '#d9efff', q ? 5 : 2.6) + P('M45 7 33 33', 'none', q ? c : '#c9a878', q ? 6 : 4) + P('M27 26c8-1 13 1 18 7 1 9-4 15-13 17-9-3-14-9-13-17 3-4 5-6 8-7z', q ? c : '#f0f8ff', q ? c : '#4f86bd', q ? 3 : 1.6)) }],
    ult: { i: icon(B, '#0c2a55', (c, w, q) => P('M10 23c0-7 7-10 12-7 3-7 15-8 19-1 8-2 14 3 13 9-1 5-5 6-9 6H18c-5 0-8-3-8-7z', q ? c : '#26456e', q ? c : '#a9d8ff', q ? 2 : 1.6) + P('M34 26 22 43h9l-5 17 17-22h-9l7-12z', q ? c : '#f2fbff', q ? c : '#7cc8ff', q ? 3 : 1.4) + P('M16 34l-4 9h4l-3 9M50 33l-4 9h4l-3 9', 'none', q ? c : '#cfeaff', q ? 4 : 2)) } },
  vados: { el: I, pas: null, sk: [
      { cost: 25, i: icon(I, ID, (c, w, q) => P('M32 6 42 20 39 45 32 57 25 45 22 20z', q ? c : '#d8f6ff', q ? c : '#5fb4d8', q ? 3 : 1.4) + (q ? '' : P('M32 6v51M22 20l10 6 10-6', 'none', '#7cc9e8', 1.5) + P('M32 6 22 20l10 6z', '#fff', 'none', 0)) + P('M10 57l6-6 5 6M43 57l5-6 6 6', 'none', q ? c : '#d8f6ff', q ? 4 : 2.2)) },
      { cost: 30, i: icon(I, ID, (c, w, q) => ['M8 54 10 28 17 17 23 30 22 54z', 'M22 54 23 22 32 7 41 22 42 54z', 'M42 54 41 30 47 17 54 28 56 54z'].map((d, i) => P(d, q ? c : ['#8fd3ee', '#d8f6ff', '#79c2e0'][i], q ? c : '#2e7ba0', q ? 2 : 1.3)).join('') + (q ? '' : P('M32 7l-3 20 3 27M17 17l-1 37M47 17l1 37', 'none', '#fff9', 1.6))) },
      { cost: 15, i: icon(I, ID, (c, w, q) => P('M6 50C18 50 18 38 30 38S44 24 58 13', 'none', q ? c : '#8fdcf6', q ? 9 : 6) + P('M8 50C19 49 19 37 31 36S45 23 58 13', 'none', q ? c : '#f4fdff', q ? 3 : 2) + P('M14 40l-3-8M24 34l-2-9M36 46l4 8M46 36l7 5M40 25l-5-8', 'none', q ? c : '#d8f6ff', q ? 4 : 2.2)) }],
    ult: { i: icon(I, '#0a3050', (c, w, q) => [0, 60, 120].map(a => `<g transform="rotate(${a} 32 32)">` + P('M32 8v48M32 16l-6-6M32 16l6-6M32 48l-6 6M32 48l6 6M32 24l-5-5M32 24l5-5M32 40l-5 5M32 40l5 5', 'none', q ? c : '#f2fdff', q ? 5 : 2.4) + '</g>').join('') + P('M8 20C14 8 28 3 40 6M56 44C50 56 36 61 24 58', 'none', q ? c : '#8fdcf6', q ? 5 : 2.6)) } } };
export function makeHud(who, face, probe) { const K = KIT[who], hud = $('hud'); document.documentElement.style.setProperty('--el', K.el);
  hud.querySelector('#Z').style.display = hud.querySelector('#D').style.display = 'none';
  const W = el('div', { id: 'who' }); W.innerHTML = `<div class="pic rim" style="background-image:url(${face})"></div><div class="bars"><div class="gb" style="--c:linear-gradient(90deg,#a8d61a,#d6ff2e)"><i></i><b></b></div><div class="gb m" style="--c:linear-gradient(90deg,#2a6fd8,#6fb6ff)"><i></i></div></div>`; if (K.pas) { const p = el('div', { id: 'pas', className: 'rim', innerHTML: K.pas }); W.append(p); }
  const map = el('div', { id: 'map', className: 'rim' }), cv = el('canvas', { width: 264, height: 264 }); map.append(cv);
  const gear = htm('<button id="gear" type="button" aria-label="Пауза"><svg viewBox="0 0 24 24" fill="none" stroke="#e6d3b2" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.500v3M12 18.500v3M2.5 12h3M18.5 12h3M5.3 5.300l2.1 2.100M16.6 16.600l2.1 2.100M18.7 5.300l-2.1 2.100M7.4 16.600l-2.1 2.1"/><circle cx="12" cy="12" r="6.6"/></svg></button>'), goal = el('div', { id: 'goal' }); hud.append(W, map, gear, goal);
  const C = 22 + 42, CY = 24 + 42, put = (e, s, a, r) => { a *= Math.PI / 180; e.style.setProperty('--s', s + 'px'); e.style.setProperty('--x', C - Math.cos(a) * r - s / 2 + 'px'); e.style.setProperty('--y', CY + Math.sin(a) * r - s / 2 + 'px'); hud.append(e); return e; };
  const n = K.sk.length, sks = K.sk.map((q, i) => put(el('button', { type: 'button', className: 'sk', innerHTML: q.i + `<span class="cd"></span><em></em><span class="co">${q.cost}</span>` }), 56, n === 3 ? 183 - i * 34 : 176 - i * 42, 114));
  const dod = put(el('button', { type: 'button', className: 'sk', id: 'dod', innerHTML: '<svg viewBox="0 0 24 24" fill="none" stroke="#d6ff2e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13a7 7 0 1 1 3 5.7"/><path d="M3 8.5 4 13l4.4-1.2"/><path d="M14 20h7M18.5 17.5 21 20l-2.5 2.5"/></svg><span class="cd"></span>' }), 52, 81, 112);
  const ult = put(el('button', { type: 'button', className: 'sk ult', innerHTML: '<span class="ch"></span>' + K.ult.i }), 72, 118, 196), F = $('F'), am = el('span', { className: 'am' }); F.append(am);
  F.querySelector('svg').innerHTML = who === 'torg' ? '<path d="M6.5 22 15 5" stroke="#c9a878" stroke-width="2.2" stroke-linecap="round"/><path d="M13.3 6.5C10.5 5.8 8.2 6.6 6.2 9c-.8-3.8.6-7 4-8.4 1.5 1.6 3 2.3 5 2.4zM16.2 4.2c1.8 1.6 2.5 3 2.6 5.4 3-1.4 4.5-4.2 4-7.8-2.6 1-4.3 1-6.2.4z" fill="#f4f1ea" stroke="#8fb8dc" stroke-width=".7" stroke-linejoin="round"/>' : '<circle cx="12" cy="12" r="6.5"/><path d="M12 1.500v6M12 16.500v6M1.5 12h6M16.5 12h6"/><circle cx="12" cy="12" r="1.6" fill="#ff6a4a" stroke="none"/>';
  const g = cv.getContext('2d'); function draw(S = {}) { const st = probe.st, p = st.p, [a, b] = W.querySelectorAll('.gb i'); a.style.width = p.hp + '%'; W.querySelector('.gb b').textContent = Math.round(p.hp); b.style.width = (S.mana ?? 100) + '%'; am.textContent = S.ammo ?? '';
    (S.cd || []).forEach((q, i) => { if (!sks[i]) return; sks[i].style.setProperty('--k', q ? q[0] / q[1] : 0); sks[i].querySelector('em').textContent = q ? Math.ceil(q[0]) : ''; }); K.sk.forEach((q, i) => sks[i].classList.toggle('dry', q.cost > (S.mana ?? 100))); ult.querySelector('.ch').style.setProperty('--u', S.ult ?? 0); ult.classList.toggle('full', (S.ult ?? 0) >= 1);
    // карта: повёрнута так же, как камера, чтобы «вверх» совпадало с экраном
    const D = new probe.T.Vector3(); probe.cam.getWorldDirection(D); const w = Math.atan2(D.x, D.z), co = Math.cos(w), si = Math.sin(w), k = 6.2, to = (x, z) => { const X = x - p.x, Z = z - p.z; return [132 + (-X * co + Z * si) * k, 132 - (X * si + Z * co) * k]; }; g.fillStyle = '#0a0808'; g.fillRect(0, 0, 264, 264);
    for (const c of probe.chunks) for (const o of c.cells) { if (!o.walk || Math.abs(o.x - p.x) > 26 || Math.abs(o.z - p.z) > 26) continue; const [x, y] = to(o.x, o.z); g.save(); g.translate(x, y); g.rotate(w); g.fillStyle = o.c === '~' ? '#1d4a68' : o.ramp ? '#75695a' : `hsl(32 12% ${34 + Math.min(20, (o.y || 0) * 5)}%)`; g.fillRect(-k - .6, -k - .6, 2 * k + 1.2, 2 * k + 1.2); g.restore(); }
    const dot = (x, y, r, f) => { g.beginPath(); g.arc(x, y, r + 2.5, 0, 7); g.fillStyle = '#0a0808'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); }; for (const i of probe.items) if (!i.got && 'KC'.includes(i.k)) dot(...to(i.x, i.z), 6, '#ffcf5a'); let near = 0; for (const f of probe.foes) if (f.on && Math.hypot(f.x - p.x, f.z - p.z) < 21) { near++; dot(...to(f.x, f.z), 6, '#ff4430'); }
    g.save(); g.translate(132, 132); g.rotate(Math.PI - p.f + w); g.beginPath(); g.moveTo(0, -15); g.lineTo(11, 12); g.lineTo(0, 6); g.lineTo(-11, 12); g.closePath(); g.fillStyle = '#d6ff2e'; g.strokeStyle = '#0a0808'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore(); goal.innerHTML = `Врагов рядом<b>${near}</b>`; }
  return { draw }; }
