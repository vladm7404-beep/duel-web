L=open('/home/claude/bashnya_src/old.js').read().split('\n')
g=lambda a,b:'\n'.join(L[a-1:b])
head=g(1,115);hero=g(164,175);grav=g(177,186);snd=g(188,191);game=g(193,205);mid=g(238,253);bossf=g(254,267);heros=g(268,273);tail='\n'.join(L[274:])
def r(s,a,b,n=1):
    assert s.count(a)==n,(a[:90],s.count(a));return s.replace(a,b)
# --- голова
head=r(head,L[0],"// Башня предела: этажи 1–9. Карты в maps.js, этажи в levels.js, враги в foes.js; пятый этаж заканчивается ареной Гравена.")
head=r(head,"import { loadGraven } from './skin.js';","import { LEVELS } from './levels.js';\nimport { MAPS } from './maps.js';\nimport { makeFoes } from './foes.js';\nimport { loadModels } from './models.js';\nimport { dress } from './heroes.js';\nimport { loadProps, makeProps } from './props.js';\nconst FL = +(location.hash.match(/\\d+/) || [1])[0], LV = LEVELS[FL] || LEVELS[1], HALL = !!LV.hall;\nfor (const k of ['key', 'moon']) LV[k] = '#' + new T.Color(LV[k]).lerp(new T.Color('#ffffff'), .42).getHexString(); // рисованные камни уже цветные, свет почти белый")
head=r(head,"new T.Color('#060509'); scene.fog = new T.Fog('#060509', 42, 80)","new T.Color(LV.sky); scene.fog = new T.Fog(LV.sky, 42, 80)")
head=r(head,"'#2b1a14', .42","'#3a2a24', 1.15");head=r(head,"60, .46, .55, 1.7","60, .8, .8, 1.7");head=r(head,"60, .68, .9, 1.7","60, .86, .9, 1.7")
head=r(head,"new T.SpotLight('#a9c8ff'","new T.SpotLight(LV.moon");head=r(head,"new T.SpotLight('#ffcf98'","new T.SpotLight(LV.key")
head=r(head,"const cutS =","M.stone.color.set(LV.stone); M.rock.color.set(LV.rock); M.floor.color.set(LV.slab); M.wall.color.set(LV.stone);\nconst cutS =")
head=r(head,"'darkX', 'rockX']) M[k].custom","'darkX', 'rockX', 'colm', 'chan', 'tor', 'port', 'braz', 'crat', 'cage', 'stat', 'root', 'shel', 'tome', 'vulc', 'icec', 'dtree', 'gear', 'maw'].filter(k => M[k])) M[k].custom")
head=r(head,"const cutS =","const PG = await loadProps(M, LV.stone, LV.deco);\nconst cutS =")
head=r(head,"const torches = [], solids = []","const PR = makeProps(PG, { mesh, G, M, R, glowM: new T.MeshBasicMaterial({ color: LV.lamp }) });\nconst torches = [], solids = []")
head=r(head,"const oz = brazier ? 0 : .56, oy = brazier ? .55 : .72;","const oz = brazier ? 0 : PG.tor ? .49 : .56, oy = brazier ? PG.braz ? .66 : .55 : PG.tor ? .8 : .72;")
head=r(head,"[.6, .1, .6]); } else { mesh(","[.6, .1, .6]); } else if (!PR.torch(g)) { mesh(")
head=r(head,"if (brazier) { mesh(","if (brazier && PR.brazier(g)) ; else if (brazier) { mesh(")
head=r(head,"scene.add(g); mesh(G.box, M.rock, g, 0, .2, 0, [2 * r + .4, .4, 2 * r + .4]); mesh(","scene.add(g); if (!PR.column(g, 0, 0, 0, h + .5, 2 * r + .4)) mesh(")
head=r(head,"{ const f = mesh(new T.CircleGeometry(RAD + .6, 72)","if (HALL) { const f = mesh(new T.CircleGeometry(RAD + .6, 72)")
head=r(head,"wy>.745&&wz","wy>cutH&&wz");head=r(head,"&&wy>.75&&e<1.","&&wy>cutH&&e<1.");head=r(head,"cutP = { value: 1e4 };","cutP = { value: 1e4 }, cutH = { value: .75 };");head=r(head,"q.uniforms.cutP = cutP;","q.uniforms.cutP = cutP; q.uniforms.cutH = cutH;");head=r(head,"uniform float cutP;","uniform float cutP,cutH;")
head=r(head,"function torchAt(x, z, ry, brazier) { const g = new T.Group(), y = brazier ? .55 : 2.7;","function torchAt(x, z, ry, brazier, y0 = 0, q = null) { const g = new T.Group(), y = y0 + (brazier ? .55 : 2.7);")
head=r(head,"y: brazier ? 2 : 3.7,","y: y0 + (brazier ? 2 : 3.7), q, y0,")
head=r(head,"['#ff5a14', '#ff9b2e', '#fff0b8'][i]","FLAME[i]");head=r(head,"color: '#ff7a24', opacity: .32","color: LV.lamp, opacity: .32");head=r(head,"new T.PointLight('#ff8a36', 0, 17, 1.6)","new T.PointLight(LV.lamp, 0, 17, 1.6)")
head=r(head,"const torches = [], solids = [];","const torches = [], solids = [], FLAME = (() => { const a = new T.Color(LV.lamp), h = {}; a.getHSL(h); return [new T.Color().setHSL(h.h, Math.min(1, h.s * 1.1), .5), a.clone().lerp(new T.Color('#fff'), .15), a.clone().lerp(new T.Color('#fff'), .75)]; })();")
for a in ("for (const d of [-1.17, -.13, .65, 1.43]) torch","for (let i = -6; i <= 6; i++) { const a = BACK","for (const d of [-.65, .13, 1.69]) {","for (const [x, z, h, r] of [[-7.6, 5.6"): head=r(head,a,"if (HALL) "+a)
head=r(head,"niche(GATE, true); for","if (HALL) niche(GATE, true); if (HALL) for")
head=r(head,"{ const list = []; for (const [x, z, y0, y1]","if (HALL) { const list = []; for (const [x, z, y0, y1]")
head=r(head,"solids.push({ x, z, r: r + .25 });","solids.push({ x, z, r: r + .25, y: 0, h: h + .6 });")
head=r(head,"{ const m = new T.InstancedMesh(G.rock, M.rock, 210)","if (HALL) { const m = new T.InstancedMesh(G.rock, M.rock, 210)")
for a in ("sword(-12, 7.6","helm(-10.8","skull(-9.6"):
    i=head.index(a);j=head.index('\n',i);head=head[:i]+"if (HALL) { "+head[i:j]+" }"+head[j:]
head=r(head,"const PUDS = [{ x: 3.4, z: 4 }, { x: -4.6, z: -2.4 }]","const PUDS = HALL ? [{ x: 3.4, z: 4 }, { x: -4.6, z: -2.4 }] : []")
head=r(head,"{ const [x, z] = onWall(GATE, RAD), geo","if (HALL) { const [x, z] = onWall(GATE, RAD), geo")
head=r(head,"if (q.y < .04 && q.g) { q.y = .04;","if (q.g && q.y < gy0 + .04 && q.y > gy0 - 1) { q.y = gy0 + .04;");head=r(head,"function particles(n, blend)","let gy0 = 0; function particles(n, blend)")
head=r(head,"function mark(x, z, s, col, o = .6)","function mark(x, z, s, col, o = .6, y = 0)");head=r(head,"m.position.set(x, .015 + marks","m.position.set(x, y + .015 + marks")
head=r(head,"q.y = Math.max(.06, q.y); p.push(q);","p.push(q);")
# --- Гравен только на пятом
grav=r(grav,"await loadGraven()","await (await import('./skin5.js')).loadGraven()")
grav=r(grav,"$('go').textContent = 'Загружаю Гравена…';","$('go').textContent = HALL ? 'Загружаю Гравена…' : 'Загружаю этаж…';")
grav=r(grav,"const H = hero(),","const H = hero(); await dress(H, { mesh, G, M, bake }); const")
grav=r(grav,"B = await graven();","B = HALL ? await graven() : null;");grav=r(grav,"$('go').textContent = 'Начать этаж';","$('go').textContent = 'Начать этаж';")
# --- игра
game=r(game,"let st = {},","let st = { p: {} , b: {} },")
game=r(game,"B.g.rotation.set(0, 0, 0); B.g.position.y = 0;","if (B) { B.g.rotation.set(0, 0, 0); B.g.position.y = 0; }")
i=game.index("const bars =");j=game.index("\n",i);game=game[:i]+"const bars = () => { $('hp').firstElementChild.style.width = clamp(st.p.hp, 0, 100) + '%'; const e = st.elite; $('bossbar').style.width = clamp(e ? e.hp / e.max : st.b.hp / MAX, 0, 1) * 100 + '%'; };"+game[j:]
i=game.index("const START =");j=game.index("const msg =");game=game[:i]+"""/** Начать с куска карты cp: 0 это вход. */
function reset(from = cp) { cp = clamp(from, 0, chunks.length - 1); const q = chunks[cp], e = q.entry, x = (e[0].x + e.at(-1).x) / 2, z = e[0].z - (cp ? 1.4 : 0), y = H0(x, z) ?? e[0].y; st = { p: { x, z, y, px: x, pz: z, f: PI, hp: 100, cd: 0, zap: 0, w: 0, v: 0, inv: 0, dead: 0, hero: 1, safe: [x, y, z], vx: 0, vz: 0 }, phase: 'walk', ci: cp, elite: null }; resetBoss(); H.g.rotation.set(0, 0, 0); H.ring.visible = true; if (!cp) runT = 0;
  for (const f of foes) { f.on = false; f.rig.g.visible = false; if (f.ring) f.ring.forEach(m => m.visible = false); } for (const a of arrows) scene.remove(a.m); arrows.length = 0; for (const z of zones) scene.remove(z.a, z.b, z.c); zones.length = 0; for (const b of rocks) { b.on = false; b.m.visible = false; } for (const c of tiles) { c.drop = c.t = c.back = 0; }
  for (const [i, k] of chunks.entries()) { k.live = 0; k.open = 0; k.done = i < cp ? 1 : 0; for (const d of [k.gIn, k.gOut, k.gEnd]) if (d) { d.shut = false; d.y = 3.05; } if (k.gKey) { k.gKey.shut = i >= cp; k.gKey.y = k.gKey.shut ? 0 : 3.05; } } for (const it of items) { { const n = chunks.indexOf(it.q); it.got = n < cp || cp > 0 && n === cp && it.k === 'K' && it.got; } it.g.visible = !it.got || it.k === 'C'; it.halo.visible = !it.got; if (it.lid) it.lid.rotation.x = it.got ? -1.9 : 0; } for (const k of chunks) if (k.gKey && k.keys.every(q => q.got)) { k.gKey.shut = false; k.gKey.y = 3.05; } objsReset(cp); tgC = null; flowT = 0; $('boss').hidden = true; bars(); }
"""+game[j:]
i=game.index("function push(o, r) {");j=game.index("function hurtBoss");game=game[:i]+game[j:]
# --- урон, выстрел, молния
mid=r(mid,"if (p.dead || p.inv > 0 || st.b.dead) return;","if (p.dead || p.inv > 0 || st.b.dead || st.won) return; if (p.buff?.k === 'shield') { p.inv = .4; sparks(V(p.x, p.y + 1.1, p.z), 14, 5, [.4, .7, 1]); return; }")
mid=r(mid,"num(V(p.x, 2, p.z), n,","num(V(p.x, p.y + 2, p.z), n,");mid=r(mid,"sparks(V(p.x, 1.2, p.z), 24, 6, [1, .4, .2]);","sparks(V(p.x, p.y + 1.2, p.z), 24, 6, [1, .4, .2]);")
i=mid.index("for (const f of foes) if (f.on && f.s !== 'rise') ray(");j=mid.index("const e = V(p.x + dx * best, what === 'b'");mid=mid[:i]+"""const tg = target(), slope = tg && tg !== b ? (tg.y + (tg.k ? tg.h : 1.1) - p.y - 1.2) / Math.max(1, Math.hypot(tg.x - p.x, tg.z - p.z)) : 0; for (const f of foes) if (f.on && f.s !== 'rise' && f.s !== 'dive' && Math.abs(f.y - p.y - slope * Math.hypot(f.x - p.x, f.z - p.z)) < 1.6) ray(f.x, f.z, f.r + .12, f); if (tg?.k === 'H') { best = Math.hypot(tg.x - p.x, tg.z - p.z); what = tg; } for (const o of objs) if (!o.dead && !o.fall && (o === tg || o.k === 'T' && Math.abs(o.y - p.y) < 1.2) && o.k !== 'H') ray(o.x, o.z, o.r + .1, o); for (let l = .8; l < best; l += .35) { const x = p.x + dx * l, z = p.z + dz * l, y = p.y + 1.2 + slope * l, c = at(x, z), h = c ? c.c === 'x' || c.c === 'k' ? -99 : c.c === 'W' && !c.walk ? 99 : c.ramp ? c.lo : c.y : inHall(x, z, -.6) ? 0 : 99; if (what?.k && l > best - 1.3) break; if (h > y || c?.gate?.shut || solids.some(s => Math.abs(s.x - x) < 1.2 && Math.hypot(s.x - x, s.z - z) < s.r - .25 && s.y + s.h > y && s.y < y)) { best = l; what = 'w'; } }
  """+mid[j:]
mid=r(mid,"what === 'b' ? R(1.3, 2.5) : R(.9, 1.5), p.z + dz * best)","what === 'b' ? R(1.3, 2.5) : p.y + 1.2 + slope * best + R(-.2, .3), p.z + dz * best)")
mid=r(mid,"else if (what.type) {","else if (what.k) { hitObj(what, R(9, 13)); S.hit(); } else if (what.type) {")
mid=r(mid,"let best = 40, what = '';","let best = 34, what = '';");mid=r(mid,"hurtBoss(R(8, 12),","hurtBoss(R(8, 12) * (p.buff?.k === 'power' ? 1.8 : 1),")
i=mid.index("if (tg !== b) {");j=mid.index("if (b.dead) return; p.zap = 4;");mid=mid[:i]+"""if (tg !== b) { if (!tg) return; if (tg.k) { p.zap = 4; H.gun.localToWorld(muzzle.set(0, .02, .66)); const e = V(tg.x, tg.y + tg.h, tg.z); for (let k = 0; k < 3; k++) bolt(muzzle.clone(), e, .4, .04, .2 + k * .05); arcLight.position.copy(e); arcLight.intensity = 130; S.zap(); hitObj(tg, 200); return; } p.zap = 4; H.gun.localToWorld(muzzle.set(0, .02, .66)); p.f = Math.atan2(tg.x - p.x, tg.z - p.z); let from = muzzle.clone(), cur = tg; const seen = new Set(), wet = LV.liquid === 'water' && at(tg.x, tg.z)?.c === '~'; for (let i = 0; i < (wet ? 9 : 5) && cur; i++) { seen.add(cur); const e = V(cur.x, cur.y + 1.2, cur.z); for (let k = 0; k < 3; k++) bolt(from.clone(), e, .4, .04, .2 + k * .05); arcLight.position.copy(e); arcLight.intensity = 130; sparks(e, 16, 7, [.5, .75, 1]); hurtFoe(cur, cur.D.elite ? 110 : wet ? 130 : 80, 0, 0, '#9fd0ff', 30); from = e; cur = foes.filter(f => f.on && f.s !== 'rise' && f.s !== 'dive' && !seen.has(f)).map(f => [Math.hypot(f.x - e.x, f.z - e.z) + Math.abs(f.y - e.y), f]).filter(q => q[0] < 7).sort((m, n) => m[0] - n[0])[0]?.[1]; } S.zap(); shake = Math.max(shake, .35); return; } """+mid[j:]
# --- герой: высота, лёд, паутина, падение
heros=r(heros,"sway(H.coat, .74, time, 1.1, .32 * p.v); sway(H.tail, .7, time * 1.4, 2.4, .1);","if (H.tick) H.tick(p, dt, rel, go, inp.fire); else { sway(H.coat, .74, time, 1.1, .32 * p.v); sway(H.tail, .7, time * 1.4, 2.4, .1); }")
heros=r(heros,"if (!p.dead) { p.x += mx * 4.9 * dt; p.z += mz * 4.9 * dt; }","{ const c = at(p.x, p.z), ice = p.liq === 'ice', sp = 5.1 * (p.liq === 'web' ? .52 : 1) * (p.buff?.k === 'speed' ? 1.35 : 1), k = ice ? 1.5 : 26; p.vx = damp(p.vx, p.dead ? 0 : mx * sp, k, dt); p.vz = damp(p.vz, p.dead ? 0 : mz * sp, k, dt); if (!p.dead) { p.x += p.vx * dt; p.z += p.vz * dt; } }")
heros=r(heros,"if (!b.dead && p.z < 20) {","if (HALL && !b.dead && p.z < 18 && st.phase !== 'walk') {")
heros=r(heros,"push(p, .4);","{ const c0 = at(p.x, p.z); push(p, .4); const c = at(p.x, p.z), h = H0(p.x, p.z); if (c?.c === 'k' && c.drop > .3) { p.fall = (p.fall || 0) + dt; p.y -= (2 + p.fall * 22) * dt; if (p.fall > .55) { p.fall = 0; const [x, y, z] = p.safe; p.x = p.px = x; p.y = y; p.z = p.pz = z; p.inv = 0; p.vx = p.vz = 0; hurtHero(18, 0, 0); } } else if (h !== null) { p.fall = 0; p.y = h < p.y - .25 ? Math.max(h, p.y - (p.fv = (p.fv || 2) + 26 * dt) * dt) : damp(p.y, h, 22, dt); if (h >= p.y - .25) p.fv = 2; if (c && '.0123eazF'.includes(c.c) && Math.abs(p.y - h) < .1) p.safe = [c.x, c.y, c.z]; } }")
heros=r(heros,"H.g.position.x = p.x; H.g.position.z = p.z;","H.g.position.set(p.x, p.y, p.z);")
heros=r(heros,"H.g.position.y = .2 * q; }","H.g.position.y = p.y + .2 * q; }")
heros=r(heros,"inPud(p.x, p.z) && R() < dt * 12) fire.add({ x: p.x, y: .1,","(p.liq === 'water' || inPud(p.x, p.z)) && R() < dt * 12) fire.add({ x: p.x, y: p.y + .1,")
heros=r(heros,"p.cd = .105;","p.cd = p.buff?.k === 'speed' ? .075 : .105;")
# --- шаг
T0=tail
T0=r(T0,"B.g.visible = !on || look.z < 40; if (on)","gy0 = st.p.y || 0; if (B) B.g.visible = !on || look.z < 40; if (on)")
T0=r(T0,"if (st.phase !== 'boss' && !st.b.dead) {","if (!HALL) { fireStep(dt); floorStep(dt); } else { if (st.phase !== 'boss' && !st.b.dead) {")
i=T0.index("boss(dt); fireStep(dt); floorStep(dt); }");j=T0.index("\n",i);k=T0.index("  if (st.soak > 0) {",j)
T0=T0[:i]+"""boss(dt); fireStep(dt); floorStep(dt); } } else { const q = chunks[Math.min(1, chunks.length - 1)]; for (const [i, c] of chunks.entries()) c.g.visible = i < 2; H.g.position.set(0, -99, 0); for (const d of doors) d.g.visible = false; for (const s of spin) s.q.rotation.z += s.v * dt; }
"""+T0[k:]
T0=r(T0,"PUDS[0].mat.bumpMap.offset.set(time * .02, time * .013);","PUDS[0]?.mat.bumpMap.offset.set(time * .02, time * .013);")
T0=r(T0,"Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz)).slice(0, 4)","Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz)).slice(0, 4)") 
T0=r(T0,"t.g.visible = !(on && t.back && t.z > st.p.z + 1.4); if (!t.g.visible","t.g.visible = !(on && t.back && t.z > st.p.z + 1.4) && !(on && t.q && !t.q.g.visible); if (!t.g.visible")
T0=r(T0,"r: 1.4, gr: .6, b: .15 }); }","r: EMB[0], gr: EMB[1], b: EMB[2] }); }")
i=T0.index("  if (R() < raw * 9) {");j=T0.index("  fire.step(dt); smoke.step(dt);");T0=T0[:i]+"  ambient(raw);\n"+T0[j:]
T0=r(T0,"finish(st.b.dead > 0)","finish(!!st.won || st.b.dead > 0)")
i=T0.index("  const p = st.p, b = st.b, por = innerHeight");j=T0.index("  shake = Math.max(0, shake - raw * 1.9);") if "  shake = Math.max(0, shake - raw * 1.9);" in T0 else T0.index("shake = Math.max(0, shake - raw * 1.9);")
T0=T0[:i]+"""  const p = st.p, b = st.b, por = innerHeight > innerWidth, arena = st.phase !== 'walk', intro = st.phase === 'intro' && st.it > .7, eli = st.elite, dst = (arena ? por ? 35 : 27 : eli ? por ? 34 : 27 : por ? 31.5 : 25) * (on ? 1 : por ? 1.05 : .95); zoom = damp(zoom, on && (b.dead || intro) ? .56 : eli && eli.s === 'rise' ? .7 : 1, 2.6, raw); let tx, ty = 1, tz;
  if (!on) { const q = chunks[1], a = time * .12; tx = (q.x0 + q.x1) / 2 + Math.sin(a) * 5; tz = (q.z0 + q.z1) / 2 + Math.cos(a * .8) * 6 + (por ? 4 : 0); ty = q.y; } else if (b.dead) { tx = b.x - Math.sin(b.f) * 1.6; tz = b.z - Math.cos(b.f) * 1.6; } else if (intro) { tx = b.x; tz = b.z; ty = 1.8; } else if (arena || eli) { const o = arena ? b : eli, far = Math.hypot(o.x - p.x, o.z - p.z), sh = Math.min(.5, (por ? 4.6 : 6.4) / (far || 1)); tx = p.x + (o.x - p.x) * sh - (por ? 0 : .9); tz = p.z + (o.z - p.z) * sh - (por ? 0 : .9); ty = p.y + 1.2; } else { const t = target(), q = por ? 1.5 : 1; tx = p.x + (t ? clamp((t.x - p.x) * .25, -2, 2) : 0) - q * .4; tz = p.z + (t ? clamp((t.z - p.z) * .25, -2, 2) : -1) - q; ty = p.y + 1; }
  tmp.set(tx, ty, tz); look.lerp(tmp, on ? 1 - Math.exp(-(intro ? 3 : 5) * raw) : 1);
  { const hall = HALL && on && p.z < 21, k = 1 - Math.exp(-4 * raw), Y = hall ? 0 : on ? p.y : look.y, cx0 = hall ? 0 : on ? p.x : look.x, cz0 = hall ? 0 : on ? p.z : look.z, near = Math.hypot(key.target.position.x - cx0, key.target.position.z - cz0) < 25 ? k : 1; tmp.set(cx0, Y, cz0); key.target.position.lerp(tmp, near); key.position.copy(key.target.position).add(hall ? V(5, 20, -5) : V(4, 17, -5)); key.intensity = damp(key.intensity, hall ? 560 : 440, 3, raw); if (hall) { moon.position.set(Math.sin(GATE) * 16, 10, Math.cos(GATE) * 16); moon.target.position.set(1.5, 0, 1); moon.intensity = 1500; } else { const q = chunks[on ? st.ci : 1]; const mx = on ? p.x : (q.x0 + q.x1) / 2, mz = on ? p.z : (q.z0 + q.z1) / 2, my = on ? p.y : q.y; moon.position.set(mx - 12, my + 15, mz - 10); moon.target.position.set(mx, my, mz); moon.intensity = damp(moon.intensity, 1100, 2, raw); } }
  """+T0[j:].lstrip()
T0=r(T0,"tmp.set(p.x, 1, p.z).project(cam), e =","tmp.set(p.x, (p.y || 0) + 1, p.z).project(cam), e =");T0=r(T0,"tmp.set(p.x, 1, p.z).addScaledVector(DIR, 1.3)","tmp.set(p.x, (p.y || 0) + 1, p.z).addScaledVector(DIR, 1.3)");T0=r(T0,"cutP.value = on ? p.z : 1e4;","cutP.value = on ? p.z : 1e4; cutH.value = (p.y || 0) + .8;")
i=T0.index("function finish(win)");j=T0.index("// ---------- управление");T0=T0[:i]+"""const tell = o => { try { parent !== window && parent.postMessage(o, '*'); } catch {} };
const EMB = rgb(LV.lamp).map(v => v * 1.6); function ambient(raw) { const k = LV.amb, x = look.x + R(-11, 11), z = look.z + R(-11, 11), y = look.y; if (R() < raw * (k === 'snow' || k === 'ash' ? 30 : 12)) { if (k === 'snow') fire.add({ x, y: y + R(2, 7), z, vx: R(-.4, .4), vy: R(-1.4, -.7), vz: R(-.4, .4), s: R(.05, .13), life: 4, fadeIn: true, r: .8, gr: .95, b: 1.1 }); else if (k === 'ash') fire.add({ x, y: y + R(1, 6), z, vx: R(-.5, .5), vy: R(-.6, -.1), vz: R(-.5, .5), s: R(.05, .12), life: 4, fadeIn: true, r: R(.3, 1.4), gr: R(.25, .5), b: .15 }); else fire.add({ x, y: y + R(0, 4), z, vx: R(-.2, .2), vy: R(.05, k === 'embers' ? 1.2 : .3), vz: R(-.2, .2), s: R(.05, .12), life: 3.5, fadeIn: true, a: .8, r: FX[0], gr: FX[1], b: FX[2] }); } if (R() < raw * (k === 'mist' ? 3.4 : 1.2)) smoke.add({ x, y: y + R(-.4, .3), z, vx: R(-.25, .25), vz: R(-.25, .25), s: R(3, 5), grow: .3, life: 6, fadeIn: true, a: k === 'mist' ? .12 : .06, r: .4 + FX[0] * .2, gr: .4 + FX[1] * .2, b: .45 + FX[2] * .2 }); }
function finish(win) { on = false; $('hud').hidden = true; $('over').hidden = false; $('t1').textContent = win ? `Этаж ${FL} пройден` : 'Вы пали'; $('t2').textContent = win ? `${HALL ? 'Гравен повержен. ' : ''}Время: ${mmss(runT)}. В среднем ${Math.round(avg)} кадров в секунду.` : `${LV.hint} В среднем ${Math.round(avg)} кадров в секунду.`; $('go').textContent = win ? 'Следующий этаж' : 'Продолжить отсюда'; st.next = win; $('go2').hidden = false; $('go2').textContent = win ? 'Пройти ещё раз' : 'Начать этаж сначала'; if (win) { cp = 0; tell({ win: FL, time: Math.round(runT) }); } const nx = win; reset(cp); st.next = nx; slow = 1; zoom = 1; }
function begin(from) { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} reset(from); look.set(st.p.x, st.p.y + 1, st.p.z - 1); on = true; frames = 0; sum = 0; $('over').hidden = true; $('hud').hidden = false; msg(cp ? 'Дальше!' : LV.name, 2200); }
$('t1').textContent = `Этаж ${FL}. ${LV.name}`; $('t2').textContent = LV.hint; const resume = () => { window.hold = 0; last = 0; $('over').hidden = true; $('hud').hidden = false; }; let paused = 0; $('menu').onclick = () => { paused = 1; window.hold = 1; inp.fire = false; $('hud').hidden = true; $('over').hidden = false; $('t1').textContent = 'Пауза'; $('t2').textContent = LV.hint; $('go').textContent = 'Продолжить'; $('go2').hidden = false; }; $('go').onclick = () => { if (paused) { paused = 0; resume(); } else st.next ? tell({ go: FL + 1 }) : begin(cp); }; $('go2').onclick = () => { if (paused) { paused = 0; resume(); } begin(0); }; $('go3').onclick = () => tell({ menu: 1 });

"""+T0[j:]
i=T0.index("reset(0); quality(2);");j=T0.index("\n",i);T0=T0[:i]+"$('go').textContent = 'Начать этаж'; reset(0); quality(2); for (const f of foes) f.rig.g.visible = true; for (const c of chunks) c.g.visible = true; gl.compile(scene, cam); for (const f of foes) f.rig.g.visible = false;"+T0[j:]
i=T0.index("window.probe = {");j=T0.index("\n",i) if "\n" in T0[i:] else len(T0);T0=T0[:i]+"window.probe = { vec: V, step, draw: () => gl.render(scene, cam), get st() { return st; }, inp, zap, hurtBoss, hurtFoe, reset, begin, foes, chunks, at, H0, zones, items, rocks, flowMap, get flowT() { return flowT; }, objs, target, hitObj, look, cp: () => cp, info: () => gl.info.render };"+T0[j:]
out=head+"\n"+open('/tmp/level_block.js').read()+"\n"+hero+"\n\n"+grav+"\n\n"+snd+"\n\n"+game+"\n"+open('/tmp/game_block.js').read()+mid+"\n"+bossf+"\n"+heros+"\n\n"+T0
open('play.js','w').write(out)
h=open('/home/claude/etazh5/index.html').read()
def q(a,b):
    global h
    assert h.count(a)==1,(a[:60],h.count(a));h=h.replace(a,b)
i=h.index("<title>");j=h.index("\n",h.index("claude:search"));h=h[:i]+"<title>Этаж башни</title>"+h[j:]
q('src="room.js"','src="play.js"');q("Гравен, палач забытых<div",'<span id="bossname"></span><div')
i=h.index('<button id="go"');j=h.index('</div>',i);h=h[:i]+'<button id="go" type="button">Начать этаж</button><button id="go2" class="b2" type="button" hidden>Начать сначала</button><button id="go3" class="b2" type="button">В меню башни</button>'+h[j:]
q("#go2{border:0;",".b2{border:0;");q('<div id="msg"></div>','<div id="buff" hidden></div><div id="msg"></div>')
q('<button id="q" type="button">','<button id="menu" class="tb" type="button" aria-label="В меню">Меню</button><button id="q" type="button">')
q("#q{pointer-events:auto;","#buff{position:absolute;left:14px;top:calc(env(safe-area-inset-top) + 60px);font-weight:800;font-size:14px;text-shadow:0 2px 5px #000}.tb{pointer-events:auto;margin-left:auto;background:#0009;color:inherit;border:0;font:inherit;font-size:13px;min-height:44px;padding:0 12px;opacity:.7}#q{pointer-events:auto;")
open('play.html','w').write(h)
