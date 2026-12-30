// Панель боя: портрет, здоровье, мана, пассивка, мини-карта, кнопки способностей. Расположение по макету хозяина игры.
import { tr } from './words.js';
import { CLASS, K as CL } from './cls.js';
import { KIT } from './icons.js';
const $ = i => document.getElementById(i), css = document.createElement('style');
css.textContent = `
:root{--br:#b8986a;--br2:#6d5535;--ink:#120d0a;--el:#7cc8ff}
#hp,#hud #q,#menu,#cls,#ammo,#Z,#D{display:none!important}
.rim{border-radius:50%;background:#0d0a09;box-shadow:0 0 0 2px var(--ink),0 0 0 3.5px var(--br),0 0 0 5px var(--ink),0 6px 18px #000a}
#who{position:absolute;left:calc(env(safe-area-inset-left) + 16px);top:calc(env(safe-area-inset-top) + 16px);display:flex;align-items:center}
#who .pic{width:58px;height:58px;flex:none;z-index:1;overflow:hidden;background-size:cover;background-position:50% 12%}
#lvl{position:absolute;left:38px;top:40px;z-index:2;min-width:24px;height:24px;padding:0 4px;display:grid;place-items:center;border-radius:12px;background:#0d0a09;box-shadow:0 0 0 2px var(--br);font:900 12px Montserrat,system-ui;color:#f4f1ea}
#who .bars{margin-left:-7px;display:grid;gap:4px}
.gb{position:relative;height:17px;width:122px;background:#0b0908e0;clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%);padding:2px 0}
.gb i{position:absolute;inset:2px auto 2px 0;background:var(--c);clip-path:polygon(0 0,100% 0,calc(100% - 7px) 100%,0 100%);transition:width .15s}
.gb i:after{content:"";position:absolute;inset:0 0 55% 0;background:#fff3}
.gb b{position:absolute;inset:0;padding-left:16px;font:800 11.5px/17px Montserrat,system-ui;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}
.gb.m{height:11px;width:104px}.gb.m b{display:none}
#pas{position:absolute;left:182px;top:12px;width:34px;height:34px;display:grid;place-items:center}#pas svg{width:22px;height:22px}
#map{position:absolute;right:calc(env(safe-area-inset-right) + 34px);top:calc(env(safe-area-inset-top) + 16px);width:88px;height:88px;overflow:hidden}
#map canvas{position:static;width:100%;height:100%}
#gear{position:absolute;right:calc(env(safe-area-inset-right) + 2px);top:calc(env(safe-area-inset-top) + 2px);width:44px;height:44px;border:0;background:none;padding:8px;z-index:2;pointer-events:auto;opacity:.8}
#goal{position:absolute;right:calc(env(safe-area-inset-right) + 16px);top:calc(env(safe-area-inset-top) + 116px);font:800 13px Montserrat,system-ui;color:#f4f1ea;text-shadow:0 1px 4px #000,0 0 3px #000}#goal b{color:var(--acid);margin-left:5px}
#L{width:112px!important;height:112px!important;margin:-56px 0 0 -56px!important;left:calc(env(safe-area-inset-left) + 84px);top:calc(100% - env(safe-area-inset-bottom) - 84px);opacity:.6!important}
#L:before{border-width:2.5px!important;border-color:var(--br)!important}
#L b{left:35px!important;top:35px!important;width:42px!important;height:42px!important}
.act{opacity:1!important;overflow:visible!important}.act:active{transform:scale(.93)}
#F{width:calc(var(--fs)*var(--q))!important;height:calc(var(--fs)*var(--q))!important;right:calc(env(safe-area-inset-right) + (var(--fx) - var(--fs)/2)*var(--q))!important;bottom:calc(env(safe-area-inset-bottom) + (var(--fy) - var(--fs)/2)*var(--q))!important;background:radial-gradient(circle at 50% 32%,#3a2f26,#14100d 70%)!important;box-shadow:0 0 0 2px var(--ink),0 0 0 4.5px var(--br),0 0 0 6px var(--ink),0 8px 22px #000b!important}
#F svg{width:46px!important;margin:12px auto 0!important}#F .am{display:block;font:900 15px/1 Montserrat,system-ui;color:#f4f1ea;margin-top:1px}
.sk{position:absolute;pointer-events:auto;touch-action:none;border:0;padding:0;width:calc(var(--s)*var(--q));height:calc(var(--s)*var(--q));right:calc(env(safe-area-inset-right) + (var(--x) - var(--s)/2)*var(--q));bottom:calc(env(safe-area-inset-bottom) + (var(--y) - var(--s)/2)*var(--q));border-radius:50%;background:#0d0a09;box-shadow:0 0 0 1.5px var(--ink),0 0 0 3.5px var(--br),0 0 0 5px var(--ink),0 6px 16px #000a}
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
@media(orientation:portrait){#boss{margin-top:132px!important}}
#buff{left:calc(env(safe-area-inset-left) + 18px)!important;top:calc(env(safe-area-inset-top) + 88px)!important}
#sn{position:absolute;right:calc(env(safe-area-inset-right) + 18px);bottom:calc(env(safe-area-inset-bottom) + var(--ny));font:900 17px Montserrat,system-ui;color:#fff;text-shadow:0 0 10px var(--el),0 2px 6px #000,0 0 3px #000;opacity:0;transition:opacity .3s}#sn.on{opacity:1;transition:opacity .08s}
:root{--q:.86;--fx:119px;--fy:93px;--fs:86px;--ny:300px}
@media(orientation:landscape){:root{--fx:46px;--fy:46px;--fs:68px;--ny:10px}#sn{right:auto;left:50%;transform:translateX(-50%)}}
#over #q{display:none}.pz #over #q{display:block;opacity:1;background:#2a2628;font:700 14px Montserrat,system-ui;width:min(340px,100%);min-height:44px;border:0;color:#cfc8c0}
.sk{--x:var(--px);--y:var(--py);--s:var(--ps)}@media(orientation:landscape){.sk{--x:var(--lx);--y:var(--ly);--s:var(--ls)}}
#F svg{width:52%!important;margin:14% auto 0!important}#F .am{font-size:calc(15px*var(--q))}.sk em{font-size:calc(20px*var(--q))}.sk .co{font-size:10px;bottom:-8px;padding:2px 4px;min-width:20px}
#map{width:76px!important;height:76px!important;right:calc(env(safe-area-inset-right) + 46px)}#goal{top:calc(env(safe-area-inset-top) + 102px)!important}#L{width:96px!important;height:96px!important;margin:-48px 0 0 -48px!important;left:calc(env(safe-area-inset-left) + 72px);top:calc(100% - env(safe-area-inset-bottom) - 76px)}#L b{left:30px!important;top:30px!important;width:36px!important;height:36px!important}
@media(orientation:landscape) and (max-height:430px){#who{transform:scale(.82);transform-origin:0 0;top:calc(env(safe-area-inset-top) + 10px)!important}#buff{top:calc(env(safe-area-inset-top) + 72px)!important}#gear{right:calc(env(safe-area-inset-right) + 4px)!important}#map{width:64px!important;height:64px!important;top:calc(env(safe-area-inset-top) + 10px)!important;right:calc(env(safe-area-inset-right) + 104px)!important}#goal{right:calc(env(safe-area-inset-right) + 182px)!important;top:calc(env(safe-area-inset-top) + 18px)!important}#L{width:84px!important;height:84px!important;margin:-42px 0 0 -42px!important;left:calc(env(safe-area-inset-left) + 60px);top:calc(100% - env(safe-area-inset-bottom) - 58px)}#L b{left:26px!important;top:26px!important;width:32px!important;height:32px!important}}
.sk>img{display:block;width:100%;height:100%;border-radius:50%;pointer-events:none}#dod>img{width:78%;height:78%;margin:11%}.sk.no{animation:no .25s}@keyframes no{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}.sk:active{transform:scale(.93)}`;
document.head.append(css);
const el = (t, p = {}, ...k) => { const e = document.createElement(t); Object.assign(e, p); e.append(...k); return e; }, htm = (s, c) => { const e = el('div', { innerHTML: s }); const n = e.firstElementChild; if (c) n.classList.add(c); return n; };
/** Места кнопок: [справа, снизу] до центра, стоя и лёжа. Три способности треугольником над ударом, ульта и кувырок справа сверху. */
const SPOT = { a: [[169, 166], [126, 36]], b: [[118, 219], [115, 88]], c: [[76, 160], [80, 126]], ult: [[50, 306], [62, 182]], roll: [[44, 232], [29, 128]] };
const AXE = '<path d="M6.5 22 15 5" stroke="#c9a878" stroke-width="2.2" stroke-linecap="round"/><path d="M13.3 6.5C10.5 5.8 8.2 6.6 6.2 9c-.8-3.8.6-7 4-8.4 1.5 1.6 3 2.3 5 2.4zM16.2 4.2c1.8 1.6 2.5 3 2.6 5.4 3-1.4 4.5-4.2 4-7.8-2.6 1-4.3 1-6.2.4z" fill="#f4f1ea" stroke="#8fb8dc" stroke-width=".7" stroke-linejoin="round"/>', TWIN = '<path d="M4 3c6 4 10 9 11.5 14l-2 1.200C10.5 13 7 9 4 3z" fill="#f4f1ea" stroke="#ff5a6a" stroke-width=".8"/><path d="M20 3c-6 4-10 9-11.5 14l2 1.200C13.5 13 17 9 20 3z" fill="#f4f1ea" stroke="#ff5a6a" stroke-width=".8"/><path d="M14.5 18l2 3.500M9.5 18l-2 3.5" stroke="#c9a878" stroke-width="2.2" stroke-linecap="round"/>';
const FACE = { torg: 'axe', ella: 'twin' };
export function makeHud(who, L) { const Q = KIT[who], S = L.skills, hud = $('hud'), root = document.documentElement.style; root.setProperty('--el', Q.el);
  const top = el('div', { id: 'who' }); top.innerHTML = `<div class="pic rim" style="background-image:url(art/p_${who}.webp)${CLASS ? `;--br:${CL.c}` : ''}"></div><b id="lvl">${S.lv}</b><div class="bars"><div class="gb" id="gh"><i></i><b></b></div><div class="gb m" style="--c:linear-gradient(90deg,#2a6fd8,#6fb6ff)"><i></i></div></div>`; if (Q.pas) top.append(el('div', { id: 'pas', className: 'rim', innerHTML: Q.pas }));
  const map = el('div', { id: 'map', className: 'rim' }), cv = el('canvas', { width: 200, height: 200 }); map.append(cv);
  const gear = el('button', { id: 'gear', type: 'button', innerHTML: '<svg viewBox="0 0 24 24" fill="none" stroke="#e6d3b2" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.6"/><path d="M12 2.300v3M12 18.700v3M2.3 12h3M18.7 12h3M5.1 5.100l2.1 2.100M16.8 16.800l2.1 2.100M18.9 5.100l-2.1 2.100M7.2 16.800l-2.1 2.1"/></svg>' }); gear.setAttribute('aria-label', tr('Меню')); gear.onclick = () => { document.body.classList.add('pz'); $('menu').click(); }; $('go').addEventListener('click', () => document.body.classList.remove('pz')); $('go2')?.addEventListener('click', () => document.body.classList.remove('pz')); $('over').append($('q'));
  const goal = el('div', { id: 'goal' }), name = el('div', { id: 'sn' }); hud.append(top, map, gear, goal, name); let nt = 0;
  const fit = () => { const w = innerWidth, h = innerHeight; root.setProperty('--q', (w > h ? Math.max(.74, Math.min(1.15, h / 285)) : Math.max(.74, Math.min(.9, h / 810))).toFixed(3)); }; fit(); addEventListener('resize', fit);
  const put = (e, [s, z], [p, l]) => { for (const [k, v] of [['--ps', s], ['--ls', z], ['--px', p[0]], ['--py', p[1]], ['--lx', l[0]], ['--ly', l[1]]]) e.style.setProperty(k, v + 'px'); hud.append(e); return e; }, n = Q.sk.length, spots = [SPOT.a, SPOT.b, SPOT.c];
  const press = (b, i) => { b.setAttribute('aria-label', tr(S.KIT[i].name)); b.onpointerdown = e => { e.preventDefault(); tap(i); }; }, tap = i => { if (S.use(i)) { name.textContent = tr(S.KIT[i].name); name.classList.add('on'); nt = 1.3; } else { const b = i < n ? sks[i] : ult; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } };
  const sks = Q.sk.map((q, i) => { const b = put(el('button', { type: 'button', className: 'sk', innerHTML: q.i + `<span class="cd"></span><em></em><span class="co">${S.cost(i)}</span>` }), [58, 44], spots[i]); press(b, i); return b; });
  const ult = put(el('button', { type: 'button', className: 'sk ult', innerHTML: '<span class="ch"></span>' + Q.ult.i }), [66, 52], SPOT.ult); press(ult, n);
  const dod = put(el('button', { type: 'button', className: 'sk', id: 'dod', innerHTML: '<img src="art/k_roll.webp" alt="" draggable="false"><span class="cd"></span>' }), [54, 42], SPOT.roll); dod.setAttribute('aria-label', tr('Перекат')); dod.onpointerdown = e => { e.preventDefault(); L.roll(); };
  const F = $('F'), am = el('span', { className: 'am' }); F.append(am); if (FACE[who] === 'axe') F.querySelector('svg').innerHTML = AXE; if (FACE[who] === 'twin') F.querySelector('svg').innerHTML = TWIN;
  const g = cv.getContext('2d'), hp = top.querySelectorAll('.gb i'), num = top.querySelector('.gb b'), gh = $('gh'), was = {}, set = (k, v, f) => { if (was[k] !== v) { was[k] = v; f(v); } }; let mt = 0;
  function plan() { const M = L.map, st = L.st(), p = st.p, D = plan.v ??= new M.T.Vector3(); M.cam.getWorldDirection(D); const w = Math.atan2(D.x, D.z), co = Math.cos(w), si = Math.sin(w), k = 4.7, to = (x, z) => { const X = x - p.x, Z = z - p.z; return [100 + (-X * co + Z * si) * k, 100 - (X * si + Z * co) * k]; }; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0808'; g.fillRect(0, 0, 200, 200);
    if (M.round) { const [x, y] = to(0, 0); g.beginPath(); g.arc(x, y, M.round * k, 0, 7); g.fillStyle = '#5f564b'; g.fill(); }
    for (const c of M.chunks || []) { if (c.x0 - p.x > 24 || p.x - c.x1 > 24 || c.z0 - p.z > 24 || p.z - c.z1 > 24) continue; for (const o of c.cells) { const X = o.x - p.x, Z = o.z - p.z; if (!o.walk || X * X + Z * Z > 520) continue; const [x, y] = to(o.x, o.z), a = k + .5; g.fillStyle = o.c === '~' ? '#1d4a68' : o.drop > .3 ? '#0a0808' : o.ramp ? '#7d7060' : '#5f564b'; g.beginPath(); g.moveTo(x + (-co + si) * a, y - (si + co) * a); g.lineTo(x + (co + si) * a, y - (-si + co) * a); g.lineTo(x + (co - si) * a, y - (-si - co) * a); g.lineTo(x + (-co - si) * a, y - (si - co) * a); g.fill(); } }
    const dot = (x, y, r, f) => { g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.fillStyle = '#0a0808'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); }; for (const i of M.items || []) if (!i.got && 'KC'.includes(i.k)) dot(...to(i.x, i.z), 4.6, i.k === 'K' ? '#ffe27a' : '#c9963a'); for (const f of M.foes) if (f.on && Math.hypot(f.x - p.x, f.z - p.z) < 20) dot(...to(f.x, f.z), f.champ || f.D?.elite ? 6.5 : 4.4, '#ff4430'); if (st.phase === 'boss' && !st.b.dead) dot(...to(st.b.x, st.b.z), 8, '#ff2a20');
    g.save(); g.translate(100, 100); g.rotate(w - p.f); g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 4.5); g.lineTo(-8, 9); g.closePath(); g.fillStyle = '#d6ff2e'; g.strokeStyle = '#0a0808'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore(); }
  function draw(dt) { const p = L.st().p, h = Math.max(0, Math.round(p.hp)); set('hp', h, v => { hp[0].style.width = v + '%'; num.textContent = v; gh.style.setProperty('--c', v > 30 ? 'linear-gradient(90deg,#a8d61a,#d6ff2e)' : 'linear-gradient(90deg,#b81a12,#ff4a30)'); }); set('m', Math.round(S.mana), v => { hp[1].style.width = v + '%'; });
    sks.forEach((b, i) => { const c = S.cds[i], w = S.wait(i); set('c' + i, c > 0 ? Math.round(c / w * 90) / 90 : 0, v => b.querySelector('.cd').style.setProperty('--k', v)); set('t' + i, c > 0 ? Math.ceil(c) : '', v => { b.querySelector('em').textContent = v; }); set('d' + i, S.mana < S.cost(i), v => b.classList.toggle('dry', v)); });
    set('u', Math.round(S.ult * 100) / 100, v => { ult.querySelector('.ch').style.setProperty('--u', v); ult.classList.toggle('full', v >= 1); }); set('r', Math.round((p.rcd || 0) * 30), () => dod.querySelector('.cd').style.setProperty('--k', L.rollK?.() ?? 0)); set('a', L.fight.W.n ? L.fight.re > 0 ? '…' : String(L.fight.n) : '', v => { am.textContent = v; });
    if (nt > 0 && (nt -= dt) <= 0) name.classList.remove('on'); if ((mt -= dt) <= 0) { mt = .1; plan(); const [t, k] = L.goal(); set('g', t + k, () => { goal.textContent = tr(t); if (k !== undefined) goal.append(el('b', { textContent: k })); }); } }
  return { draw, tap }; }
