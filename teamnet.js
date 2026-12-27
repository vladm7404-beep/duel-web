// Поиск игроков и связь командного боя. Кто первым занял место в очереди, тот хозяин: его телефон ведёт бой, остальные шлют ему свои действия.
import { fill, HEROES, rest } from './team.js';
import { weaponById } from './core.js';

const V = 4, PRE = 'duelcam1-t' + V + '-', QUEUES = 6, WAIT = 15000, num = (v, k) => Number.isFinite(v) ? Math.max(-k, Math.min(k, v)) : 0;
const seatOf = j => ({ hero: HEROES.includes(j?.hero) ? j.hero : 'kon', main: weaponById(j?.main)?.id || 'r3', side: weaponById(j?.side)?.id || 'p1', blade: j?.blade === 'k2' ? 'k2' : 'k1' });
export const pack = i => [+i.mx.toFixed(2), +i.my.toFixed(2), i.a === null ? 9 : +i.a.toFixed(3), i.fire ? 1 : 0, i.swap, i.nade, i.dash, i.load];
export const unpack = d => { const o = rest(); if (!Array.isArray(d)) return o; o.mx = num(d[0], 1); o.my = num(d[1], 1); o.a = d[2] === 9 ? null : num(d[2], 7); o.fire = d[3] === 1; [o.swap, o.nade, o.dash, o.load] = d.slice(4, 8).map(v => num(v, 1e6)); return o; };

/** on: { wait(сколько людей, когда старт), go(места, моё место, номер, связь), fail() }. code: комната друзей. */
export class Lobby {
  constructor({ size, seat, on, code = '', host = null, tag = '' }) { Object.assign(this, { size, on, code, tag }); this.seat = seatOf(seat); this.people = []; this.dead = false; this.n = 0; if (!window.Peer) { setTimeout(() => on.fail('net')); return; } code ? (host ? this.#host(this.#id()) : this.#join(this.#id())) : this.#next(); }
  #id() { return PRE + this.tag + (this.code ? 'c' + this.code : this.size + '-' + this.n); }
  #peer(id) { const p = this.peer = id ? new window.Peer(id) : new window.Peer(); return p; }
  #drop() { clearTimeout(this.timer); clearInterval(this.beat); const p = this.peer; this.peer = null; p?.destroy(); }
  #next() { if (this.dead) return; if (this.n >= QUEUES) return this.on.fail('busy'); this.#host(this.#id()); }
  #skip() { this.#drop(); this.n++; this.#next(); }
  #host(id) {
    const p = this.#peer(id); this.isHost = true;
    p.on('open', () => { if (this.peer !== p) return; this.people = [{ team: 0, ...this.seat, conn: null }]; this.ends = Date.now() + WAIT; this.#tell(); if (!this.code) this.beat = setInterval(() => { if (Date.now() >= this.ends) this.start(); }, 250); });
    p.on('error', e => { if (this.peer !== p || this.started) return; if (e.type === 'unavailable-id' && !this.code) { this.#drop(); this.#join(id); } else this.on.fail(e.type === 'unavailable-id' ? 'busy' : 'net'); });
    p.on('connection', c => {
      c.on('data', d => {
        const who = this.people.find(m => m.conn === c); if (who) { if (this.started) this.link?.got(who, d); return; }
        if (!d || d.v !== V || d.size && d.size !== this.size || this.started || this.people.length >= this.size * 2) { c.send({ no: 1 }); return setTimeout(() => c.close(), 300); }
        const t = [0, 1].map(k => this.people.filter(m => m.team === k).length); this.people.push({ team: t[0] <= t[1] ? 0 : 1, ...seatOf(d.join), conn: c }); if (!this.code) this.ends = Math.max(this.ends, Date.now() + 5000); this.#tell(); if (this.people.length >= this.size * 2) this.start();
      });
      const gone = () => { const k = this.people.findIndex(m => m.conn === c); if (k < 0) return; if (this.started) this.link?.lost(this.people[k]); else { this.people.splice(k, 1); this.#tell(); } }; c.on('close', gone); c.on('error', gone);
    });
  }
  #tell() { const ms = this.code ? 0 : this.ends - Date.now(); this.on.wait(this.people.length, ms, true); for (const m of this.people) if (m.conn?.open) m.conn.send({ n: this.people.length, ms }); }
  #join(id) {
    this.isHost = false; const p = this.#peer(); const miss = why => { if (this.peer !== p || this.started) return; if (this.code) { this.#drop(); this.on.fail(why); } else this.#skip(); };
    p.on('error', e => miss(e.type === 'peer-unavailable' ? 'none' : 'net')); this.timer = setTimeout(() => miss('none'), 9000);
    p.on('open', () => {
      if (this.peer !== p) return; const c = p.connect(id, { reliable: true, serialization: 'json' }); let link = null;
      c.on('open', () => c.send({ v: V, size: this.code ? 0 : this.size, join: this.seat }));
      c.on('data', d => { if (this.peer !== p || !d) return; if (d.no) return miss('full'); if (d.n) { clearTimeout(this.timer); return this.on.wait(d.n, d.ms, false); } if (d.go && !this.started) { clearTimeout(this.timer); this.started = true; if (d.size === 2 || d.size === 5) this.size = d.size; const seats = d.go.slice(0, this.size * 2).map(s => ({ team: s.team ? 1 : 0, bot: !!s.bot, ...seatOf(s) })); link = new Guest(p, c); return this.on.go(seats, d.me, d.seed, link); } link?.got(d); });
      c.on('close', () => { if (link) link.over(); else miss('none'); });
    });
  }
  start() {
    if (this.started || !this.isHost || !this.people.length) return; this.started = true; clearInterval(this.beat); const seats = fill(this.size, this.people.map(({ conn, ...s }) => s)), seed = Math.floor(Math.random() * 1e9); this.people.forEach((m, i) => { m.id = i; m.conn?.send({ go: seats, me: i, seed, size: this.size }); });
    // Имя в очереди освобождаем: следующий бой соберёт следующий игрок. Уже открытые связи при этом живут.
    const p = this.peer; setTimeout(() => { try { p.disconnect(); } catch { /* уже отключён */ } }, 1500); this.link = new Host(p, this.people); this.on.go(seats, 0, seed, this.link);
  }
  cancel() { this.dead = true; if (!this.started) this.#drop(); }
}
/** Хозяин: собирает действия и раздаёт снимки 15 раз в секунду. */
class Host {
  constructor(peer, people) { this.host = true; this.peer = peer; this.people = people.filter(m => m.conn); this.inputs = new Map(this.people.map(m => [m.id, rest()])); this.sent = 0; this.ev = []; this.alive = this.people.length > 0; }
  got(m, d) { m.heard = performance.now(); if (d.i) this.inputs.set(m.id, unpack(d.i)); else if (d.bye) this.lost(m); }
  lost(m) { if (m.gone) return; m.gone = true; this.inputs.delete(m.id); this.onlost?.(m.id); }
  push(battle, now) {
    // Пауза самого хозяина не считается тишиной гостя.
    const gap = now - (this.was || now); this.was = now; for (const m of this.people) { m.heard ??= now; if (gap > 1500) m.heard += gap; if (!m.gone && now - m.heard > 6000) this.lost(m); }
    this.ev.push(...battle.ev); if (now - this.sent < 66) return; this.sent = now; const msg = { s: battle.snap(), e: this.ev }; this.ev = []; for (const m of this.people) if (!m.gone && m.conn.open) m.conn.send(msg); }
  close() { for (const m of this.people) if (m.conn.open) m.conn.send({ bye: 1 }); setTimeout(() => this.peer.destroy(), 250); }
}
class Guest {
  constructor(peer, conn) { this.host = false; this.peer = peer; this.conn = conn; this.heard = performance.now(); this.sent = 0; this.last = ''; this.alive = true; }
  got(d) { this.heard = performance.now(); if (d.s) this.onsnap?.(d.s, Array.isArray(d.e) ? d.e : []); else if (d.bye) this.over(); }
  push(input, now) { if (now - this.heard > 5000) return this.over(); const s = JSON.stringify(pack(input)); if (now - this.sent < 45 || (s === this.last && now - this.sent < 200)) return; this.sent = now; this.last = s; if (this.conn.open) this.conn.send({ i: pack(input) }); }
  over() { if (!this.alive) return; this.alive = false; this.onlost?.(); setTimeout(() => this.peer.destroy(), 200); }
  close() { if (this.conn.open) this.conn.send({ bye: 1 }); this.alive = false; setTimeout(() => this.peer.destroy(), 250); }
}
