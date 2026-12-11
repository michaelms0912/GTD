// PROTOTYPE - NOT FOR PRODUCTION. The battle. No drawing in here, so it runs headless and over the network.
type Pt = { x: number; z: number; a: number };
class Road { // one lane, possibly in several pieces (a portal joins them)
  segs: { x: number; z: number; l: number; dx: number; dz: number; s: number }[] = []; total = 0; lines: number[][][] = [];
  constructor(pieces: number[][][]) {
    for (const p of pieces) {
      let q = p;
      for (let it = 0; it < 3; it++) { // round the corners
        const o = [q[0]];
        for (let i = 0; i < q.length - 1; i++) { const [a, b] = [q[i], q[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(.3, 1 / L);
          if (i > 0) o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); if (i < q.length - 2) o.push([b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k]); }
        o.push(q[q.length - 1]); q = o;
      }
      this.lines.push(q);
      for (let i = 0; i < q.length - 1; i++) { const dx = q[i + 1][0] - q[i][0], dz = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dz); if (l < 1e-6) continue; this.segs.push({ x: q[i][0], z: q[i][1], l, dx: dx / l, dz: dz / l, s: this.total }); this.total += l; }
    }
  }
  at(d: number): Pt { let lo = 0, hi = this.segs.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.segs[m].s <= d) lo = m; else hi = m - 1; } const g = this.segs[lo], k = Math.min(Math.max(0, d - g.s), g.l); return { x: g.x + g.dx * k, z: g.z + g.dz * k, a: Math.atan2(g.dx, g.dz) }; }
  /** The closest spot on the road: how far along it is, and how far away. */
  near(x: number, z: number) { let b = 99, d = 0; for (const g of this.segs) { const k = Math.max(0, Math.min(g.l, (x - g.x) * g.dx + (z - g.z) * g.dz)), q = Math.hypot(x - g.x - g.dx * k, z - g.z - g.dz * k); if (q < b) { b = q; d = g.s + k; } } return { d, q: b }; }
  dist(x: number, z: number) { return this.near(x, z).q; }
  /** The first and last point of the road inside a circle. */
  span(x: number, z: number, r: number): [number, number] | null { let a = -1, b = -1; for (let d = 3; d < this.total - 1; d += .5) { const p = this.at(d); if (Math.hypot(p.x - x, p.z - z) <= r) { if (a < 0) a = d; b = d; } } return a < 0 ? null : [a, b]; }
}
/** How far along a road its gate stands (way 1), or the house at its end (way -1). */
function outIn(R: Road, way: number) { const o = R.at(way > 0 ? .1 : R.total - .1), off = (q: Pt) => Math.abs(q.x) > TUNE.gateX || Math.abs(q.z) > TUNE.gateZ; let d = way > 0 ? .1 : R.total - .1; if (!off(o)) return way > 0 ? d : R.total - .3; for (let i = 0; i < 80 && off(R.at(d)); i++) d += way * .2; return d; }
interface Part { k: string; evo: number[]; cd: number; n: number; heat: number; tm: Record<string, number>; }
interface Tower { id: number; parts: Part[]; x: number; z: number; lvl: number; aim: number; mode: number; p: number; spent: number; jam: number; boost: number; fire: number; kills: number; dealt: number; ult: boolean; ab: number; cds?: Record<number, number>; lock: number; born?: number; }
interface Enemy { id: number; k: string; tier: number; lane: number; d: number; hp: number; max: number; x: number; z: number; yaw: number; slow: number; slowT: number; stunT: number; stunImm: number; dot: number; dotT: number; dotTw: number; mark: string; markT: number; rxT: number; vul: number; vulT: number; strip: boolean; fearT: number; fearImm: number; under: number; lift: number; iceT: number; orbT: number; spinT: number; skulls: number; shield: number; smax: number; boss: string; fast: boolean; cd: number; size: number; pushed: number; hurt: number; gold: number; lives: number; speed: number; held: number; heldImm: number; bub: number; bubD?: number; bubS?: Stats; bubK?: string; bubTw?: number; } // held: a knight has it; bub: seconds left in a bubble
interface Shot { x: number; y: number; z: number; tgt: number; st: Stats; k: string; tw: number; t: number; T: number; sx: number; sy: number; sz: number; tx: number; tz: number; kind: number; dmg: number; hop: number; seen: number[]; big: boolean; sub: boolean; a: number; R: number; hits: Record<number, number>; c: string; el: string; } // kind: 0 homing, 1 lobbed, 2 falling, 3 boomerang
interface Hole { x: number; z: number; t: number; st: Stats; tw: number; r: number; dmg: number; k: string; }
interface Zone { id: number; kind: string; x: number; z: number; r: number; t: number; T: number; dmg: number; st: Stats; k: string; tw: number; cd: number; n: number; lane: number; d: number; hits: number[]; keep: number; } // keep: rounds it lasts, 0 = only this one
interface Mover { id: number; kind: string; lane: number; d: number; v: number; t: number; r: number; dmg: number; st: Stats; k: string; tw: number; n: number; cd: number; hits: number[]; x: number; z: number; yaw: number; }
interface Unit { id: number; key: string; kind: string; k: string; tw: number; i: number; q: number; x: number; y: number; z: number; yaw: number; cd: number; tgt: number; a: number; fire: number; evo: number; }
interface Item { id: number; kind: string; x: number; z: number; n: number; }
interface Player { cash: number; name: string; }
interface Bet { type: number; stake: number; p: number; ok: boolean; }
interface Pend { t: number; p: number; cash: number; id?: number; n?: number; win?: boolean; }
interface GameOpt { diff: string; mode: string; perks: Record<string, number>[]; allowed: string[] | null; daily: boolean; }
type Cmd = { p: number; t: string; [k: string]: any };
type Ev = any[];
const AIMS = ['First', 'Last', 'Strong', 'Close'];
const BET_NAMES = ['Flawless', 'Speed run', 'Hold the line'];
const BET_TIPS = ['Lose no lives', 'Clear the round in time', 'No zombie passes halfway'];
const HANDS: [string, number, number][] = [['High card', 1, .9], ['Pair', 2, 1], ['Two pair', 4, 1], ['Three of a kind', 3, 1.8], ['Straight', 5, 1.8], ['Flush', 5, 2.2], ['Full house', 5, 3], ['Four of a kind', 4, 6], ['Straight flush', 5, 10], ['Royal flush', 5, 25]];
function lampSpots(roads: Road[]): number[][] { const out: number[][] = []; for (let x = -23; x <= 23; x += 4.6) for (let z = -14; z <= 14; z += 4.6) { const d = Math.min(...roads.map(r => r.dist(x, z))); if (d > 1.5 && d < 3.2 && out.every(q => Math.hypot(q[0] - x, q[1] - z) > 6)) out.push([x, z]); } return out; }
/** Deal five cards and say which of HANDS they make. */
function dealHand(rng: () => number): number {
  const seen = new Set<number>(); while (seen.size < 5) seen.add(Math.floor(rng() * 52)); const cs = [...seen], r = cs.map(c => c % 13).sort((a, b) => a - b), flush = cs.every(c => Math.floor(c / 13) === Math.floor(cs[0] / 13)), n: Record<number, number> = {}; r.forEach(q => n[q] = (n[q] || 0) + 1); const m = Object.values(n).sort((a, b) => b - a), ace = r.join() === '0,9,10,11,12', run = m[0] === 1 && (r[4] - r[0] === 4 || ace);
  return run && flush ? (ace ? 9 : 8) : m[0] === 4 ? 7 : m[0] === 3 && m[1] === 2 ? 6 : flush ? 5 : run ? 4 : m[0] === 3 ? 3 : m[1] === 2 ? 2 : m[0] === 2 ? 1 : 0;
}
const NOST: Stats = { ...ZERO, atk: 'none', dmg: 0, rate: 1, range: 1 };

class World {
  opt: GameOpt; diff: Diff; mode: Mode; map: MapDef; roads: Road[]; lamps: number[][]; seed: number; time = 0; round = 0; phase: 'prep' | 'wave' | 'over' | 'won' = 'prep'; freeplay = false;
  lives: number; players: Player[]; towers: Tower[] = []; enemies: Enemy[] = []; shots: Shot[] = []; holes: Hole[] = []; zones: Zone[] = []; movers: Mover[] = []; units: Unit[] = []; items: Item[] = [];
  queue: { k: string; tier: number; t: number; boss?: string; fast?: boolean }[] = []; waveT = 0; par = 0; leaked = 0;
  buffs: { stat: string; amt: number; rank: number }[] = []; spins: number[]; free: number[]; bets: Bet[] = []; pend: Pend[] = [];
  ev: Ev[] = []; ids = 1; auto = false; autoT = 0; vent = 12; bolt = 9; kills = 0; mechT = 10; turn = 0; rule = 0;
  over = 0; rush = 0; rage = 0; lantern = false; clover: number[]; loaded: number[]; insure: number[]; used: Record<string, number>[]; tries: number; mark = ''; ends: number[][]; barr = { t: 0, cd: 0, pw: 0, tw: 0, k: 'fire' };
  private sc = new WeakMap<Part, [Stats | null, Stats | null]>(); private aur: { x: number; z: number; id: number; s: Stats }[] | null = null; private ris: { t: Tower; s: Stats; k: string }[] | null = null; private tmap = new Map<number, Tower>(); private spans = new Map<string, any>(); private scT = 0;
  constructor(mapId: string, nPlayers = 1, seed = 1, opt: Partial<GameOpt> = {}) {
    this.opt = { diff: 'medium', mode: 'standard', perks: [], allowed: null, daily: false, ...opt }; this.diff = DIFFS.find(d => d.id === this.opt.diff) || DIFFS[1]; this.mode = GAMEMODES.find(d => d.id === this.opt.mode) || GAMEMODES[0];
    this.map = MAPS.find(m => m.id === mapId) || MAPS[0]; const rev = this.mode.id === 'reverse'; this.roads = this.map.paths.map(p => new Road(rev ? p.map(s => s.slice().reverse()).reverse() : p)); this.seed = seed; this.tries = this.diff.lives === 1 ? 0 : TUNE.tries; this.ends = this.roads.flatMap(r => [1, -1].map(q => { const g = r.at(outIn(r, q)); return [g.x, g.z]; })); this.lamps = lampSpots(this.roads); if (this.map.mech !== 'dark' && this.map.mech !== 'grotto') this.lamps = this.lamps.filter((_, i) => i % 3 === 0); // only the dark maps need them all
    const each = <V>(f: (i: number) => V) => Array.from({ length: nPlayers }, (_, i) => f(i)), sand = this.mode.id === 'sandbox';
    this.players = each(i => ({ cash: sand ? 1e8 : Math.round((TUNE.startCash + TUNE.roadCash * (this.map.paths.length - 1) + 60 * this.perk(i, 'cash')) * (nPlayers > 1 ? .75 : 1)), name: 'P' + (i + 1) })); this.spins = each(() => 0); this.free = each(i => this.perk(i, 'spin')); this.clover = each(() => 0); this.loaded = each(() => 0); this.insure = each(() => 0); this.used = each(() => ({}));
    this.lives = sand ? 9999 : this.diff.lives === 1 ? 1 : this.diff.lives + 10 * Math.max(0, ...each(i => this.perk(i, 'lives')));
    if (this.map.mech === 'grotto') this.lamps.forEach(([x, z], i) => this.items.push({ id: this.ids++, kind: 'shroom', x, z, n: i % 4 === 0 ? 4 : 0 }));
  }
  rng() { this.seed = (this.seed + 0x6D2B79F5) | 0; let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed); t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  perk(p: number, id: string) { const q = this.opt.perks[p]; return q && q[id] || 0; }
  buff(s: string) { let n = 0; for (const b of this.buffs) if (b.stat === s) n += b.amt; return n; }
  platMult() { return this.diff.plat * this.mode.plat * TIERS[this.map.tier][1]; }
  tw(id: number) { return this.tmap.get(id) || this.towers.find(t => t.id === id); }
  color(pt: Part) { const L = evoList(pt.k, pt.evo); return L.length ? L[L.length - 1].c : TD[pt.k].color; }
  // ---- prices
  cost(k: string, p = 0) { return Math.round(TD[k].cost * this.diff.price * (1 - .02 * this.perk(p, 'cost')) / 5) * 5; }
  baseCost(t: Tower) { return Math.max(...t.parts.map(p => TD[p.k].cost)); }
  /** Built since the last round and not changed by luck: it can still be taken back for everything it cost. */
  fresh(t: Tower) { return this.phase === 'prep' && t.born === this.round && !t.parts.some((_, i) => this.base(t, i).acost > 0); }
  refund(t: Tower) { return Math.round(t.spent * (this.fresh(t) ? 1 : TUNE.sell + .04 * this.perk(t.p, 'sell'))); }
  private cheaper(t: Tower) { return 1 - Math.min(.4, this.near(t, 'acost')); }
  levelCost(t: Tower) { return Math.max(5, Math.round(this.baseCost(t) * TUNE.levelCost * Math.pow(TUNE.levelGrowth, t.lvl - 1) * this.diff.price * Math.max(.4, 1 + this.buff('cost')) * this.cheaper(t))); }
  gambleCost(t: Tower, n = 1) { return Math.max(3, Math.round(this.levelCost(t) * TUNE.gambleCost * TUNE.gambleMult[Math.max(0, TUNE.gambleSteps.indexOf(n))])); }
  gambleOdds(t: Tower, n = 1) { return Math.min(.95, (Math.max(TUNE.gambleMin, TUNE.gambleTop - TUNE.gambleDrop * t.lvl) + .01 * this.perk(t.p, 'odds') + this.near(t, 'aluck')) * TUNE.gambleOdds[Math.max(0, TUNE.gambleSteps.indexOf(n))]); }
  gambleDrop(lvl: number) { return lvl <= 10 ? 1 : lvl <= 20 ? 2 : 3; }
  evoCost(t: Tower) { return Math.round(this.baseCost(t) * TUNE.evoCost[t.parts[0].evo.length] * this.diff.price * this.cheaper(t)); }
  /** The abilities a tower can use right now. Heroes keep every one they have learned. */
  abils(t: Tower): number[] { if (this.hero(t)) return (HERO_AB[t.parts[0].k] || []).slice(0, t.parts[0].evo.length); return [...new Set(t.parts.map((_, i) => this.stats(t, i).ab).filter(n => n > 0))]; }
  /** Seconds until an ability is ready. */
  wait(t: Tower, n: number) { return Math.max(0, (t.cds && t.cds[n]) || 0); }
  hero(t: Tower) { return !!TD[t.parts[0].k].hero; }
  gate(t: Tower) { const n = t.parts[0].evo.length; return !t.ult && !this.hero(t) && n < 3 && t.lvl >= EVO_LV[n]; }
  slotCost(p: number) { return this.free[p] > 0 ? 0 : TUNE.slotBase + this.round * TUNE.slotRound + this.spins[p] * TUNE.slotSpin; }
  betCap() { return TUNE.betCap + TUNE.betCapStep * (this.round + 1); }
  betMult(b: number) { return [TUNE.betFlawless, TUNE.betFast, TUNE.betWall][b]; }
  wheelOdds(p: number, m: number) { return Math.min(.95, TUNE.wheelEdge / m + (this.loaded[p] > 0 ? .2 : 0)); }
  ultReady(p: number) { return this.towers.filter(t => t.p === p && !t.ult && !this.hero(t) && t.lvl >= TUNE.maxLevel); }
  mintPay(t: Tower, i: number) { const pt = t.parts[i], s = this.stats(t, i); return Math.round(TUNE.mintPay * s.cash * (1 + .12 * (t.lvl - 1)) * [1, 1.5, 2.2, 3.2][pt.evo.length]); }
  // ---- what a tower can do right now
  dirty() { this.sc = new WeakMap(); this.aur = null; this.ris = null; this.spans.clear(); this.tmap = new Map(this.towers.map(t => [t.id, t])); }
  private slot(pt: Part) { let c = this.sc.get(pt); if (!c) this.sc.set(pt, c = [null, null]); return c; }
  /** Stats from level and evolutions only. */
  base(t: Tower, i: number): Stats {
    const pt = t.parts[i], c = this.slot(pt); if (c[0]) return c[0]; const s = { ...rawStats(pt.k, pt.evo) }, up = 1 + .01 * (t.lvl - 1);
    s.dmg *= (1 + TUNE.levelDmg * (t.lvl - 1)) * TUNE.evoDmg[pt.evo.length] * (t.ult ? TUNE.ultPower : 1); s.range *= (1 + .006 * (t.lvl - 1)) * (t.ult ? 1.3 : 1) * (1 + .02 * this.perk(t.p, 'range')); s.adm *= up; s.asp *= up; if (t.lvl >= 20) s.det = 1; if (s.feed) s.dmg *= 1 + Math.min(2, s.feed * t.kills);
    return c[0] = s;
  }
  private auras() { if (!this.aur) { this.aur = []; for (const t of this.towers) t.parts.forEach((_, i) => { const s = this.base(t, i); if (s.adm || s.asp || s.arg || s.adet || s.aluck || s.acost) this.aur!.push({ x: t.x, z: t.z, id: t.id, s }); }); for (const z of this.zones) if (z.kind === 'totem') this.aur.push({ x: z.x, z: z.z, id: -1, s: { ...NOST, range: z.r, asp: .35 } }); } return this.aur; }
  /** How much of a support trait a tower gets from its neighbors. */
  near(t: Tower, k: Trait) { let n = 0; for (const a of this.auras()) if (a.id !== t.id && Math.hypot(a.x - t.x, a.z - t.z) <= a.s.range + .3) n += a.s[k]; return n; }
  /** Stats after buffs, neighbors and the map. */
  stats(t: Tower, i: number): Stats {
    const c = this.slot(t.parts[i]); if (c[1]) return c[1]; const s = { ...this.base(t, i) }, h = HOUSE[this.map.mech === 'house' ? this.rule : 0];
    s.dmg *= Math.max(.3, 1 + this.buff('dmg')) * (1 + Math.min(1, this.near(t, 'adm'))); s.rate *= Math.max(.3, 1 + this.buff('rate')) * (1 + Math.min(1, this.near(t, 'asp'))) * h[3]; s.range *= Math.max(.5, 1 + this.buff('range')) * (1 + Math.min(.5, this.near(t, 'arg'))) * h[4];
    if (this.map.mech === 'dark' && !this.lamps.some(l => Math.hypot(l[0] - t.x, l[1] - t.z) < 3.2)) s.range *= .85;
    if (this.map.mech === 'grotto' && !this.items.some(l => l.n > 0 && Math.hypot(l.x - t.x, l.z - t.z) < 5)) s.range *= .75;
    s.crit += this.buff('crit'); s.slow = Math.min(.75, s.slow); if (this.lantern || this.near(t, 'adet') > 0) s.det = 1; return c[1] = s;
  }
  canPlace(x: number, z: number) { return Math.abs(x) < TUNE.mapX - .6 && Math.abs(z) < TUNE.mapZ - .6 && this.roads.every(r => r.dist(x, z) > 1.5) && this.ends.every(([a, b]) => Math.hypot(a - x, b - z) > 2.4) && this.towers.every(t => Math.hypot(t.x - x, t.z - z) > 1.5) && (this.map.discs || []).every(([a, b, r]) => { const q = Math.hypot(x - a, z - b); return q < r - .6 || q > r + 1; }); }
  /** The stretch of road a tower can reach, on the lane with the most zombies. */
  private reach(t: Tower, r: number): { lane: number; a: number; b: number } | null {
    const key = t.id + ':' + r.toFixed(1); let L = this.spans.get(key) as { lane: number; a: number; b: number }[] | undefined;
    if (!L) { L = []; this.roads.forEach((q, lane) => { const s = q.span(t.x, t.z, r); if (s) L!.push({ lane, a: s[0], b: s[1] }); }); this.spans.set(key, L); }
    if (L.length < 2) return L[0] || null; const n = L.map(q => this.enemies.filter(e => e.lane === q.lane && e.d > q.a - 4 && e.d < q.b).length); return L[n.indexOf(Math.max(...n))];
  }
  // ---- what players do
  addTower(k: string, x: number, z: number, p: number, lvl: number, evo: number[], spent: number) { const t: Tower = { id: this.ids++, parts: [{ k, evo, cd: 0, n: 0, heat: 0, tm: {} }], x, z, lvl, aim: 0, mode: 0, p, spent, jam: 0, boost: 0, fire: 0, kills: 0, dealt: 0, ult: false, ab: 0, lock: 0 }; this.towers.push(t); this.dirty(); this.ev.push(['build', x, z, TD[k].color, p, k]); return t; }
  private loseEvos(t: Tower) { let lost = ''; const ev = t.parts[0].evo; while (ev.length && t.lvl < EVO_LV[ev.length - 1]) { const pk = ev.pop()!; lost = TD[t.parts[0].k].tree[nodeIndex(ev, pk)].name; } return lost; }
  private cap(t: Tower) { const n = t.parts[0].evo.length; return n < 3 && !this.hero(t) ? EVO_LV[n] : TUNE.maxLevel; }
  apply(c: Cmd): string | null {
    const pl = this.players[c.p]; if (!pl) return null; if (c.t === 'free' && this.phase === 'won') { this.freeplay = true; this.phase = 'prep'; return null; }
    if (this.phase === 'over' || this.phase === 'won') return null;
    const t = c.id ? this.towers.find(q => q.id === c.id) : undefined, mine = t && t.p === c.p, pay = (n: number) => { if (pl.cash < n) return false; pl.cash -= n; return true; }, poor = 'Not enough money';
    switch (c.t) {
      case 'build': { const D = TD[c.k]; if (!D || this.opt.allowed && !D.hero && !this.opt.allowed.includes(c.k)) return null; if (D.hero && this.towers.some(q => q.p === c.p && this.hero(q))) return 'You already have a hero'; if (!this.canPlace(c.x, c.z)) return 'Towers go beside the road'; const n = this.cost(c.k, c.p); if (!pay(n)) return poor; this.addTower(c.k, c.x, c.z, c.p, D.hero ? 1 + Math.floor(this.round / 3) : 1 + this.perk(c.p, 'level'), [], n).born = this.round; return null; }
      case 'level': { if (!mine || this.hero(t!) || t!.lock > 0) return null; if (this.gate(t!)) return 'Pick an evolution first'; let did = 0; for (let i = 0; i < (c.n || 1) && t!.lvl < this.cap(t!); i++) { const n = this.levelCost(t!); if (!pay(n)) break; t!.lvl++; t!.spent += n; did++; } if (!did) return t!.lvl >= TUNE.maxLevel ? null : poor; this.dirty(); this.ev.push(['lvl', t!.x, t!.z, `+${did} level${did > 1 ? 's' : ''}`, '#7dffb0']); return null; }
      case 'evo': { if (!mine || !this.gate(t!) || t!.lock > 0 || (c.n !== 0 && c.n !== 1)) return null; const n = this.evoCost(t!); if (!pay(n)) return poor; const pt = t!.parts[0]; pt.evo.push(c.n); pt.tm = {}; t!.spent += n; this.dirty(); this.syncUnits(); this.ev.push(['evo', t!.x, t!.z, this.color(pt), towerName(pt.k, pt.evo), c.p, pt.evo.length]); return null; }
      case 'gamble': {
        if (!mine || t!.ult || this.hero(t!) || t!.lock > 0 || t!.lvl >= TUNE.maxLevel) return null; if (this.gate(t!)) return 'Pick an evolution first'; const n = TUNE.gambleSteps.includes(c.n) ? c.n : 1, cost = this.gambleCost(t!, n); if (!pay(cost)) return poor; t!.born = -1;
        const ch = this.gambleOdds(t!, n), r = this.rng(), win = r < ch; t!.lock = TUNE.gambleTime + .2; this.pend.push({ t: TUNE.gambleTime, p: c.p, cash: 0, id: t!.id, n, win }); this.ev.push(['gspin', t!.id, c.p, r, ch, n, win]); return null; }
      case 'sell': { if (!mine || t!.lock > 0) return null; const n = this.refund(t!); pl.cash += n; this.towers = this.towers.filter(q => q !== t); this.dirty(); this.syncUnits(); this.ev.push(['txt', t!.x, t!.z, '+$' + n, '#ffd24a']); return null; }
      case 'mode': if (mine && c.m >= 0 && c.m < 4) t!.mode = c.m; return null;
      case 'ability': { if (!mine) return null; const L = this.abils(t!), n = c.n ?? L[0]; if (!L.includes(n) || this.wait(t!, n) > 0) return null; if (this.phase !== 'wave') return 'Wait for a round to start'; this.ability(t!, n); return null; }
      case 'power': return this.usePower(c);
      case 'click': { const it = this.items.find(q => q.id === c.id2); if (!it) return null; if (it.kind === 'pumpkin') { const n = Math.round((15 + 4 * this.round) * this.goldMult()); pl.cash += n; this.items = this.items.filter(q => q !== it); this.ev.push(['jack', it.x, it.z, n]); } else if (it.kind === 'shroom' && it.n < 4) { const n = 40; if (!pay(n)) return poor; it.n = 4; this.dirty(); this.ev.push(['lvl', it.x, it.z, 'Lit', '#7affd8']); } return null; }
      case 'ult': { const L = ((c.ids || []) as number[]).map(i => this.towers.find(q => q.id === i)!); if (L.length !== 3 || new Set(c.ids).size !== 3 || L.some(q => !q || q.p !== c.p || q.ult || q.lock > 0 || this.hero(q) || q.lvl < TUNE.maxLevel)) return 'Needs three level 35 towers'; if (!pay(TUNE.ultCost)) return poor;
        const [a] = L; this.towers = this.towers.filter(q => !L.includes(q)); this.towers.push({ ...a, id: this.ids++, parts: L.map(q => ({ ...q.parts[0], cd: 0, tm: {} })), ult: true, born: -1, kills: L.reduce((s, q) => s + q.kills, 0), dealt: L.reduce((s, q) => s + q.dealt, 0), spent: L.reduce((s, q) => s + q.spent, 0) + TUNE.ultCost }); this.dirty(); this.syncUnits(); this.ev.push(['ult', a.x, a.z, c.p]); return null; }
      case 'slot': { const n = this.slotCost(c.p); if (!pay(n)) return poor; if (this.free[c.p] > 0) this.free[c.p]--; else this.spins[c.p]++; const W = RANKS.map((q, i) => i ? q[1] : this.clover[c.p] > 0 ? 0 : q[1] * (1 - .1 * this.perk(c.p, 'curse'))); if (this.clover[c.p] > 0) this.clover[c.p]--;
        let r = this.rng() * W.reduce((a, b) => a + b, 0), i = 0; while (i < 6 && r >= W[i]) { r -= W[i]; i++; } const b = BUFFS[Math.floor(this.rng() * BUFFS.length)], amt = RANKS[i][2] * b[2]; this.buffs.push({ stat: b[0], amt, rank: i }); this.dirty(); this.ev.push(['slot', c.p, i, b[0], amt]); return null; }
      case 'wheel': { const st = Math.floor(c.stake), m = c.mult; if (!(st >= 1) || ![1.5, 2, 3, 5, 10].includes(m)) return null; if (this.pend.some(q => q.p === c.p && !q.id)) return 'Still spinning'; if (!pay(st)) return poor; const ch = this.wheelOdds(c.p, m), r = this.rng(), win = r < ch; if (this.loaded[c.p] > 0) this.loaded[c.p]--; this.pend.push({ t: TUNE.wheelTime, p: c.p, cash: win ? Math.round(st * m) : 0 }); this.ev.push(['wheel', c.p, r, m, win, st, ch]); return null; }
      case 'bet': { if (this.phase !== 'prep') return 'Bets close when the round starts'; const old = this.bets.find(b => b.p === c.p), st = Math.min(Math.floor(c.stake), this.betCap()), have = pl.cash + (old ? old.stake : 0); if (st > have) return poor; pl.cash = have; this.bets = this.bets.filter(b => b.p !== c.p); if (st > 0) { pl.cash -= st; this.bets.push({ type: c.b, stake: st, p: c.p, ok: true }); } return null; }
      case 'send': { const o = this.players[1 - c.p], n = Math.min(Math.floor(c.n), pl.cash); if (o && n > 0) { pl.cash -= n; o.cash += n; this.ev.push(['toast', `${pl.name} sent $${n}`]); } return null; }
      case 'start': if (this.phase === 'prep') this.startWave(); return null;
      case 'auto': this.auto = !this.auto; return null;
    }
    return null;
  }
  // ---- rounds
  makeWave(r: number) {
    let s = (r * 7919 + 13) >>> 0; const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
    const out: World['queue'] = [], tier = Math.min(10, Math.ceil(r / 10)), every = this.mode.id === 'bosses' ? 5 : TUNE.bossEvery, boss = r % every === 0;
    const kinds = Object.keys(ZOMBIES).filter(k => k !== 'gold' && ZOMBIES[k].from <= r), fresh = kinds.find(k => ZOMBIES[k].from === r && r > 1);
    const groups = fresh ? 2 : 1 + Math.min(4, Math.floor(r / 7)), budget = (9 + r * 1.15) * (boss ? .5 : 1) * (r % 5 === 4 ? 1.15 : r % 5 === 1 ? .85 : 1); let t = .5;
    for (let g = 0; g < groups; g++) { const k = fresh && g === groups - 1 ? fresh : g === 0 ? (r < 4 ? 'walker' : kinds[Math.floor(rnd() * Math.min(kinds.length, 4))]) : kinds[Math.floor(rnd() * kinds.length)]; const n = Math.max(1, Math.round(budget / groups / ZOMBIES[k].w)), gap = Math.max(.22, .85 - r * .007) * Math.sqrt(ZOMBIES[k].w); for (let i = 0; i < n; i++) out.push({ k, tier, t: t + i * gap }); t += n * gap * .75 + 1; }
    if (r >= 12 && rnd() < .3) out.push({ k: 'gold', tier, t: 3 });
    if (boss) out.push({ k: 'walker', tier, t: 3, boss: BOSSES[Math.min(9, Math.ceil(r / 10) - 1)], fast: Math.round(r / every) % 2 === 0 });
    return out.sort((a, b) => a.t - b.t);
  }
  startWave() {
    this.mark = this.mode.id === 'sandbox' ? '' : JSON.stringify(this.save()); this.round++; this.queue = this.makeWave(this.round); this.waveT = 0; this.leaked = 0; this.phase = 'wave'; const L = this.queue[this.queue.length - 1].t, long = Math.max(...this.roads.map(r => r.total)); this.par = Math.round(L + long / (1.5 * TUNE.zombieSpeed) * .5); if (this.queue.some(q => q.boss && !q.fast)) this.par += 20;
    this.ev.push(['wave', this.round, this.queue.find(q => q.boss)?.boss || '']); const mech = this.map.mech;
    if (mech === 'farm') for (let i = 0; i < 3 && this.items.length < 8; i++) for (let q = 0; q < 30; q++) { const x = (this.rng() - .5) * 46, z = (this.rng() - .5) * 31; if (this.canPlace(x, z)) { this.items.push({ id: this.ids++, kind: 'pumpkin', x, z, n: 0 }); break; } }
    if (mech === 'grotto') this.items.forEach(q => q.n = Math.max(0, q.n - 1));
    if (mech === 'house') { this.rule = Math.floor(this.rng() * HOUSE.length); this.ev.push(['rule', HOUSE[this.rule][0]]); this.dirty(); }
    for (const t of this.towers) if (this.hero(t) && t.lvl < TUNE.maxLevel) { t.lvl++; const ev = t.parts[0].evo; if (ev.length < 3 && t.lvl >= EVO_LV[ev.length]) { ev.push(0); t.parts[0].tm = {}; this.ev.push(['evo', t.x, t.z, TD[t.parts[0].k].color, evoList(t.parts[0].k, ev).pop()!.name, t.p, 0]); const A = ABILITIES[HERO_AB[t.parts[0].k][ev.length - 1]]; this.ev.push(['toast', `${TD[t.parts[0].k].name} evolved and learned ${A.name}`]); } } this.dirty();
  }
  private pay(n: number, p?: number) { this.players.forEach((q, i) => { if (p === undefined) q.cash += n * (this.players.length > 1 ? TUNE.coopShare : 1); else if (p === i) q.cash += n; }); }
  endWave() {
    const bonus = Math.round((TUNE.clearBase + TUNE.clearStep * Math.min(this.round, 100)) * this.goldMult()); this.pay(bonus);
    this.towers.forEach(t => t.parts.forEach((_, i) => { const s = this.stats(t, i), pl = this.players[t.p]; let n = s.cash ? this.mintPay(t, i) * this.goldMult() : 0; if (s.int) n += Math.min(TUNE.interestCap, pl.cash * s.int); if (n >= 1) { pl.cash += n; this.ev.push(['jack', t.x, t.z, Math.round(n)]); } if (s.life && this.diff.lives > 1) { this.lives += s.life; this.ev.push(['txt', t.x, t.z, `+${s.life} ${s.life > 1 ? 'lives' : 'life'}`, '#ff8a9a']); } }));
    // schools give out free levels, always to whichever tower in reach has the fewest
    for (const t of this.towers) t.parts.forEach((_, i) => { const s = this.stats(t, i); for (let q = 0; q < s.teach; q++) { const o = this.towers.filter(n => n !== t && !n.ult && !this.hero(n) && n.lock <= 0 && n.lvl < this.cap(n) && Math.hypot(n.x - t.x, n.z - t.z) <= s.range + .3).sort((a, b) => a.lvl - b.lvl)[0]; if (!o) break; o.lvl++; this.ev.push(['lvl', o.x, o.z, '+1 level', '#9fe07a']); } });
    if (this.map.mech === 'casino' && this.round % 5 === 0) { this.free = this.free.map(n => n + 1); this.ev.push(['toast', 'You won a free slot spin']); }
    for (const b of this.bets) { const n = Math.round(b.stake * this.betMult(b.type)); if (b.ok) this.players[b.p].cash += n; this.ev.push(['bet', b.p, b.ok, BET_NAMES[b.type], b.ok ? n : b.stake]); } this.bets = [];
    this.zones = this.zones.filter(z => z.kind === 'spikes' || --z.keep > 0); this.units.forEach(u => u.tgt = 0); if (this.map.discs) this.turn = 2;
    const boss = this.round % TUNE.bossEvery === 0, m = this.platMult(); let plat = (TUNE.platRound + Math.floor(Math.min(99, this.round) / 25) + (boss ? TUNE.platBoss + this.round / 5 : 0)) * m; const won = this.round === TUNE.rounds && !this.freeplay; if (won) plat += TUNE.platWin * m;
    this.phase = won ? 'won' : 'prep'; this.ev.push(['clear', this.round, bonus, Math.ceil(plat), this.leaked]); if (won) { this.ev.push(['won']); return; } if (this.auto) { this.autoT = 1.2; }
  }
  goldMult() { return Math.max(.3, 1 + this.buff('gold')) * (this.rush > 0 ? 2 : 1) * (this.mode.id === 'half' ? .5 : 1) * HOUSE[this.map.mech === 'house' ? this.rule : 0][2]; }
  hpAt(r: number) { return TUNE.hpBase * Math.pow(TUNE.hpGrowth, Math.min(r, 100) - 1) * (1 + TUNE.hpEarly * (Math.min(r, 100) - 1)) * Math.pow(TUNE.freeGrowth, Math.max(0, r - 100)) * this.diff.hp * (this.map.hp || 1); }
  spawn(k: string, tier: number, o: { boss?: string; fast?: boolean; d?: number; lane?: number } = {}) {
    const Z = ZOMBIES[k], bossN = this.round / 10; let hp = this.hpAt(this.round) * Z.hp * (this.players.length > 1 ? 1.25 : 1); if (o.boss) hp = this.hpAt(this.round) * (o.fast ? TUNE.bossFast : TUNE.bossTank) * (.5 + .1 * bossN) * (this.players.length > 1 ? 1.25 : 1);
    const G = this.roads.length, open = Math.min(G, 1 + Math.floor(this.round / 8)), lane = o.lane ?? (o.boss ? this.round : this.round + this.ids % open) % G, sh = Z.shield && !o.boss ? hp * Z.shield : 0;
    const e: Enemy = { id: this.ids++, k, tier, lane, d: o.d ?? 0, hp, max: hp, x: -99, z: 0, yaw: 0, slow: 0, slowT: 0, stunT: 0, stunImm: 0, dot: 0, dotT: 0, dotTw: 0, mark: '', markT: 0, rxT: 0, vul: 0, vulT: 0, strip: false, fearT: 0, fearImm: 0, under: 0, lift: 0, iceT: 0, orbT: 0, spinT: 0, skulls: o.boss ? 3 : 0, shield: sh, smax: sh, held: 0, heldImm: 0, bub: 0, boss: o.boss || '', fast: !!o.fast, cd: 3, size: o.boss ? (o.fast ? 1.9 : 2.5) + bossN * .06 : Z.size, pushed: 0, hurt: 0,
      gold: o.boss ? 120 + 60 * bossN * bossN : Z.gold * (1 + TUNE.bountyTier * (tier - 1)), lives: o.boss ? 30 + 5 * bossN : Z.lives * (1 + TUNE.leakTier * (tier - 1)), speed: o.boss ? (o.fast ? 2.5 : 1.15) : Z.speed };
    const p = this.roads[lane].at(e.d); e.x = p.x; e.z = p.z; e.yaw = p.a; this.enemies.push(e); return e;
  }
  /** Which gates the next round comes out of. More of them open as the game goes on. */
  gates(r: number): number[] { const G = this.roads.length, open = Math.min(G, 1 + Math.floor(r / 8)); return Array.from({ length: open }, (_, i) => (r + i) % G); }
  clockRate() { return 1 + .55 * Math.sin(this.time * .55); }
  /** How fast the belt runs at this spot on the road. */
  belt(d: number) { return (Math.floor(d / 12) + Math.floor(this.time / 9)) % 2 ? 1.5 : .6; }
  // ---- damage
  ok(e: Enemy) { return e.hp > 0 && e.d > .5 && e.under <= 0; }
  sees(e: Enemy, s: Stats) { return s.det > 0 || e.boss !== '' || e.strip || !ZOMBIES[e.k].ghost; }
  giant(e: Enemy) { return e.boss !== '' || ZOMBIES[e.k].size >= 1.3; }
  private push(e: Enemy, n: number) { const lim = TUNE.pushMax * (this.map.mech === 'lunar' ? 2 : 1); if (e.boss || e.pushed >= lim) return; n = Math.min(n * (this.map.mech === 'lunar' ? 2 : 1), lim - e.pushed); e.d = Math.max(.6, e.d - n); e.pushed += n; }
  private around(x: number, z: number, r: number) { return this.enemies.filter(e => this.ok(e) && Math.hypot(e.x - x, e.z - z) <= r + e.size * .2); }
  hit(e: Enemy, dmg: number, st: Stats, k: string, tw: Tower | undefined, part = false) {
    if (e.hp <= 0 || e.under > 0) return; const Z = ZOMBIES[e.k]; let crit = false;
    if (e.boss && tw) dmg *= 1 + .04 * this.perk(tw.p, 'boss'); if (st.big && this.giant(e)) dmg *= 1 + st.big; if (st.shat && (e.slowT > 0 || e.stunT > 0)) dmg *= 1 + st.shat;
    if (!part && st.crit > 0 && this.rng() < st.crit) { dmg *= 2.5; crit = true; }
    if (st.strip) { if (!e.strip) { e.strip = true; if (e.shield > 0) this.ev.push(['txt', e.x, e.z, 'Armor off', '#cfe0ff']); } e.shield = 0; }
    if (Z.armor && !e.boss && !e.strip) dmg = Math.max(dmg * .4, dmg - this.hpAt(this.round) * Z.armor);
    e.hurt = .12; const im = this.map.mech === 'ice' ? 2 : 1;
    if (st.mark) { e.vul = Math.max(e.vulT > 0 ? e.vul : 0, st.mark); e.vulT = 3; }
    if (st.slow > 0) { e.slow = Math.max(e.slowT > 0 ? e.slow : 0, st.slow * (e.boss ? .4 : 1)); e.slowT = 1.6 * im; }
    if (!part) {
      const held = e.stunImm <= 0; if (st.ice > 0 && held && this.rng() < st.ice) { e.stunT = (e.boss ? .3 : 1.6) * im; e.iceT = e.stunT; e.stunImm = e.stunT + 1.8; } else if (st.stun > 0 && held && this.rng() < Math.min(.6, st.stun)) { e.stunT = (e.boss ? .25 : .8) * im; e.stunImm = e.stunT + 1.6; }
      if (st.push > 0) this.push(e, st.push);
      if (st.bub > 0 && held && !e.boss && (st.bub > 2 || !this.giant(e)) && e.bub <= 0) { e.bub = e.lift = st.bub; e.stunT = Math.max(e.stunT, st.bub); e.stunImm = Math.max(e.stunImm, st.bub + 1.5); e.bubD = dmg; e.bubS = st; e.bubK = k; e.bubTw = tw ? tw.id : 0; }
      if (st.rewind > 0 && !e.boss && e.pushed < TUNE.pushMax && this.rng() < st.rewind) { this.ev.push(['blink', e.x, e.z, k]); this.push(e, 5); }
      if (st.fear > 0 && !e.boss && e.fearImm <= 0 && this.rng() < st.fear) { e.fearT = 1.5; e.fearImm = 5; }
      if (st.dot > 0) { e.dot = Math.max(e.dotT > 0 ? e.dot : 0, dmg * st.dot * .5); e.dotT = 3; if (tw) e.dotTw = tw.id; }
      if (e.markT > 0 && e.mark !== k && e.rxT <= 0) { const c = COMBOS[e.mark + k]; if (c) { e.rxT = 1.5; e.markT = 0; this.ev.push(['combo', e.x, e.z, c[0]]); if (c[1] === 'boom') { for (const o of this.around(e.x, e.z, 1.6)) if (o !== e) this.hurt(o, dmg * TUNE.reaction, tw, st); dmg *= 1 + TUNE.reaction; } else if (c[1] === 'crit') dmg *= 1 + TUNE.reaction * 1.5; else { dmg *= 1.5; if (e.stunImm <= 0) { e.stunT = e.boss ? .3 : 1.1; e.stunImm = 2.5; } } } }
      e.mark = k; e.markT = 2.5;
    }
    if (crit) this.ev.push(['txt', e.x, e.z, 'CRIT', '#ffef6a']);
    this.hurt(e, dmg, tw, st);
    if (st.exec && !e.boss && e.hp > 0 && e.hp < e.max * st.exec) { this.ev.push(['exec', e.x, e.z, k]); this.hurt(e, e.hp + e.shield + 1, tw, st); }
  }
  hurt(e: Enemy, dmg: number, tw: Tower | undefined, st?: Stats) {
    if (e.hp <= 0) return; if (e.vulT > 0) dmg *= 1 + e.vul; if (tw) tw.dealt += Math.min(dmg, e.hp + e.shield); if (e.shield > 0) { const n = Math.min(e.shield, dmg); e.shield -= n; dmg -= n; } e.hp -= dmg;
    if (e.hp <= 0) this.die(e, tw, st); else if (e.boss) while (e.skulls > 0 && e.hp < e.max * e.skulls * .25) { e.skulls--; this.skull(e); }
  }
  private die(e: Enemy, tw: Tower | undefined, st?: Stats) {
    this.kills++; if (tw) tw.kills++; let g = e.gold * this.goldMult() * (1 + (st ? st.gold : 0)); if (st && st.jack && g > 0 && this.rng() < st.jack) { g *= 5; this.ev.push(['jack', e.x, e.z, Math.round(g)]); } this.pay(g);
    this.ev.push(['die', e.x, e.z, e.k, e.tier, Math.round(g), e.boss]);
    if (e.k === 'splitter') for (let i = 0; i < 3; i++) this.spawn('crawler', e.tier, { d: Math.max(0, e.d - i * .5), lane: e.lane });
    else if (e.k === 'bloater') { this.ev.push(['boom', e.x, e.z, '#b6ff5a', 2.2]); for (const t of this.towers) if (Math.hypot(t.x - e.x, t.z - e.z) < 2.6) t.jam = 1.6; }
    else if (this.map.mech === 'grave' && e.k !== 'crawler' && !e.boss && this.rng() < .16) { const c = this.spawn('crawler', e.tier, { d: e.d, lane: e.lane }); c.gold = 0; }
    if (st && st.boom) { this.ev.push(['boom', e.x, e.z, '#ff8a3a', 1.6]); for (const o of this.around(e.x, e.z, 1.7)) if (o !== e) this.hurt(o, Math.max(st.dmg, st.dmg * st.rate) * st.boom, tw); }
    if (st && st.spread && e.dotT > 0) { let n = st.spread; for (const o of this.around(e.x, e.z, 3.2)) if (o !== e && n-- > 0) { o.dot = Math.max(o.dotT > 0 ? o.dot : 0, e.dot); o.dotT = 3; o.dotTw = e.dotTw; this.ev.push(['zap', e.x, .7, e.z, o.x, .7, o.z, '#9dff3c']); } }
    if (!this.ris) { this.ris = []; for (const t of this.towers) t.parts.forEach((pt, i) => { const s = this.stats(t, i); if (s.rise) this.ris!.push({ t, s, k: pt.k }); }); }
    for (const q of this.ris) if (Math.hypot(q.t.x - e.x, q.t.z - e.z) <= q.s.range * 1.2 && this.rng() < q.s.rise && this.movers.filter(m => m.kind === 'bones').length < 16) { this.move('bones', e.lane, e.d, -1.3, 22, .8, q.s.dmg * (1 + q.s.bone) * 1.2, q.s, q.k, q.t, 4 + q.s.bone * 4); break; }
  }
  private skull(e: Enemy) { const n = (e.id + e.skulls) % 4; this.ev.push(['skull', e.x, e.z, `${e.boss} ${SKULLS[n]}`]); if (n === 0) for (let i = 0; i < 6; i++) this.spawn(this.round > 30 ? 'runner' : 'crawler', e.tier, { d: Math.max(.6, e.d - 1 - i * .5), lane: e.lane }); else if (n === 1) { e.shield = e.smax = e.max * .1; } else if (n === 2) { for (const t of this.towers) if (Math.hypot(t.x - e.x, t.z - e.z) < 5) t.jam = 2.2; this.ev.push(['ring', e.x, e.z, 5, '#ff4d6a']); } else this.rage = 4; }
  targets(t: { x: number; z: number; mode: number }, s: Stats, n: number, r: number, ground = false): Enemy[] {
    const L = this.enemies.filter(e => this.ok(e) && Math.hypot(e.x - t.x, e.z - t.z) <= r + e.size * .2 && this.sees(e, s) && !(ground && !e.boss && ZOMBIES[e.k].fly)); if (L.length < 2) return L; const left = (e: Enemy) => this.roads[e.lane].total - e.d;
    return L.sort([(a: Enemy, b: Enemy) => left(a) - left(b), (a: Enemy, b: Enemy) => left(b) - left(a), (a: Enemy, b: Enemy) => b.hp - a.hp, (a: Enemy, b: Enemy) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z)][t.mode]).slice(0, n);
  }
  // ---- things towers make
  private shoot(o: Partial<Shot> & { st: Stats; k: string; tw: number; dmg: number; sx: number; sz: number; tx: number; tz: number }) {
    if (this.shots.length > 260) return; const far = Math.hypot(o.tx - o.sx, o.tz - o.sz), kind = o.kind || 0; this.shots.push({ x: o.sx, y: o.sy ?? 1.7, z: o.sz, tgt: 0, t: 0, T: kind === 1 ? .55 + far * .05 : kind === 2 ? .55 : far / TUNE.shotSpeed + .04, sy: 1.7, kind, hop: 0, seen: [], big: false, sub: false, a: 0, R: 0, hits: {}, c: '', el: o.k, ...o });
  }
  private move(kind: string, lane: number, d: number, v: number, t: number, r: number, dmg: number, st: Stats, k: string, tw: Tower | undefined, n = 0) { const p = this.roads[lane].at(d); this.movers.push({ id: this.ids++, kind, lane, d, v, t, r, dmg, st, k, tw: tw ? tw.id : 0, n, cd: 0, hits: [], x: p.x, z: p.z, yaw: p.a }); }
  private zone(kind: string, x: number, z: number, r: number, t: number, dmg: number, st: Stats, k: string, tw: number, o: Partial<Zone> = {}) { if (this.zones.length > 120) this.zones.splice(this.zones.findIndex(q => q.kind === 'pool'), 1); const q: Zone = { id: this.ids++, kind, x, z, r, t, T: t, dmg, st, k, tw, cd: 0, n: 1, lane: 0, d: 0, hits: [], keep: 0, ...o }; this.zones.push(q); return q; }
  private pool(x: number, z: number, st: Stats, k: string, tw: Tower | undefined) { const pt = tw && tw.parts.find(q => q.k === k); if (pt) { if ((pt.tm.pool || 0) > this.time) return; pt.tm.pool = this.time + .6; } this.zone('pool', x, z, 1 + Math.min(1, st.splash * .35), st.pool, Math.max(st.dmg, st.dmg * st.rate) * .45, st, k, tw ? tw.id : 0); }
  private meteor(x: number, z: number, st: Stats, k: string, tw: number, dmg: number, wait = 0, c = '') { this.shoot({ kind: 2, st: { ...st, splash: 1.2 + st.splash * .4, frag: 0, hop: 0 }, k, tw, dmg, sx: x + 2.5, sz: z - 4, sy: 10, tx: x, tz: z, t: -wait, sub: true, big: true, c }); }
  /** Keep the sentries, drones, planes and clouds each tower should have. */
  syncUnits() {
    const want = new Map<string, () => Unit>();
    for (const t of this.towers) t.parts.forEach((pt, i) => { const s = this.base(t, i); for (const [kind, n] of [['sent', s.sent], ['dron', s.dron], ['air', s.air], ['cloud', s.cloud], ['knight', s.kn]] as [string, number][]) for (let q = 0; q < n; q++) want.set(`${t.id}:${i}:${kind}:${q}`, () => {
      let x = t.x, z = t.z; if (kind === 'sent') for (let j = 0; j < 24; j++) { const a = q * 6.283 / n + .6 + j * .55, r = 1.45 + (j > 11 ? .5 : 0); x = t.x + Math.cos(a) * r; z = t.z + Math.sin(a) * r; if (this.roads.every(R => R.dist(x, z) > 1.25) && this.towers.every(o => o === t || Math.hypot(o.x - x, o.z - z) > 1) && this.units.every(u => u.kind !== 'sent' || Math.hypot(u.x - x, u.z - z) > .6)) break; }
      return { id: this.ids++, key: `${t.id}:${i}:${kind}:${q}`, kind, k: pt.k, tw: t.id, i, q, x, y: kind === 'sent' || kind === 'knight' ? 0 : 2, z, yaw: 0, cd: q * .2, tgt: 0, a: kind === 'knight' ? 7 : q * 6.283 / Math.max(1, n), fire: 0, evo: pt.evo.length }; }); });
    this.units = this.units.filter(u => u.kind === 'turret' ? this.zones.some(z => z.id === u.tw) : want.has(u.key)); const have = new Set(this.units.map(u => u.key)); want.forEach((f, k) => { if (!have.has(k)) this.units.push(f()); });
  }
  private runUnits(dt: number) {
    const two = this.over > 0 ? 2 : 1;
    for (const u of this.units) {
      u.fire -= dt; u.cd -= dt * two; const turret = u.kind === 'turret', t = turret ? undefined : this.tw(u.tw); if (!turret && !t) continue;
      const s = t ? this.stats(t, u.i) : { ...NOST, dmg: this.hpAt(this.round) * .5, rate: 1, range: 4 }, pw = s.dmg * Math.max(.35, s.rate), fighter = s.atk === 'none', jam = t && t.jam > 0;
      const bolt = (e: Enemy, dmg: number, y: number) => { u.fire = .12; this.shoot({ st: s.pool || s.frag ? { ...s, pool: 0, frag: 0 } : s, k: u.k, tw: t ? t.id : 0, dmg, sx: u.x, sz: u.z, sy: y, tx: e.x, tz: e.z, tgt: e.id, hop: fighter ? s.hop : 0, sub: !fighter, el: u.k }); this.ev.push(['shot', u.k]); };
      if (u.kind === 'sent' || turret) { const L = this.targets({ x: u.x, z: u.z, mode: t ? t.mode : 0 }, s, 1, turret ? 4 : fighter ? s.range * .95 : 3.6); if (L[0]) { u.yaw = Math.atan2(L[0].x - u.x, L[0].z - u.z); if (u.cd <= 0 && !jam) { const r = fighter ? s.rate : 1; u.cd = 1 / r; bolt(L[0], fighter || turret ? s.dmg : pw * .5, .8); } } }
      else if (u.kind === 'dron') {
        const ground = u.k === 'forge', hov = ground ? 0 : 1.7, leash = Math.max(6, s.atk === 'snipe' ? 30 : s.range * 2); let e = this.enemies.find(q => q.id === u.tgt && this.ok(q) && Math.hypot(q.x - t!.x, q.z - t!.z) < leash + 1); if (!e) { const L = this.targets({ x: t!.x, z: t!.z, mode: t!.mode }, s, 8, leash); e = L[u.q % Math.max(1, L.length)]; u.tgt = e ? e.id : 0; }
        u.a += dt * 1.3; const gx = e ? e.x + Math.cos(u.a * 1.2) * 1.2 : t!.x + Math.cos(u.a) * 1.5, gz = e ? e.z + Math.sin(u.a * 1.2) * 1.2 : t!.z + Math.sin(u.a) * 1.5, dx = gx - u.x, dz = gz - u.z, far = Math.hypot(dx, dz), v = Math.min(far, (ground ? 3.2 : 6) * dt); if (far > .02) { u.x += dx / far * v; u.z += dz / far * v; } u.y += (hov + Math.sin(this.time * 3 + u.q) * .15 - u.y) * Math.min(1, dt * 4); if (e) { u.yaw = Math.atan2(e.x - u.x, e.z - u.z); if (u.cd <= 0 && far < 2.4 && !jam) { u.cd = fighter ? this.warm(t!, u.i, s) : .9; for (let q = 0; q <= (fighter ? s.multi : 0); q++) { const o = q ? this.targets({ x: u.x, z: u.z, mode: 3 }, s, q + 1, 3)[q] : e; if (o) bolt(o, fighter ? s.dmg : pw * .5, u.y + .2); } } } else if (far > .1) u.yaw = Math.atan2(dx, dz);
      } else if (u.kind === 'air') { const rx = Math.max(4, s.atk === 'snipe' ? 8 : s.range), rz = rx * .72; u.a += dt * 3.4 / rx; u.x = t!.x + Math.cos(u.a) * rx; u.z = t!.z + Math.sin(u.a) * rz; u.y = 4; u.yaw = Math.atan2(-Math.sin(u.a) * rx, Math.cos(u.a) * rz); if (u.cd <= 0 && !jam) { const L = this.targets({ x: u.x, z: u.z, mode: 3 }, s, 1, 3.4); if (L[0]) { const sky = u.k === 'sky'; u.cd = sky ? this.warm(t!, u.i, s) : .8; const pt = t!.parts[u.i]; pt.n++; const big = s.chg > 0 && pt.n % 5 === 0, dmg = (sky ? s.dmg : pw * .7) * (big ? s.chg : 1); if (s.splash > 0) this.shoot({ kind: 1, T: .55, st: big ? { ...s, splash: s.splash + .6 } : s, k: u.k, tw: t!.id, dmg, sx: u.x, sz: u.z, sy: 4, tx: L[0].x, tz: L[0].z, big, el: u.k }); else bolt(L[0], dmg, 3.8); } } }
      else if (u.kind === 'knight') this.guard(u, t!, s, dt);
      else if (u.kind === 'cloud') { const L = this.targets({ x: t!.x, z: t!.z, mode: 2 }, s, 1 + u.q, s.range * 1.5), e = L[Math.min(u.q, L.length - 1)], gx = e ? e.x : t!.x + Math.cos(u.a + this.time * .4) * 1.8, gz = e ? e.z : t!.z + Math.sin(u.a + this.time * .4) * 1.8, dx = gx - u.x, dz = gz - u.z, far = Math.hypot(dx, dz), v = Math.min(far, 4.2 * dt); if (far > .02) { u.x += dx / far * v; u.z += dz / far * v; } u.y = 3.2; if (e && u.cd <= 0 && far < .8 && !jam) { u.cd = 1.1; u.fire = .2; this.ev.push(['zap', u.x, 3, u.z, e.x, .5, e.z, '#ffe98a']); for (const o of this.around(e.x, e.z, 1)) this.hit(o, pw * 1.2, s, 'storm', t); } }
    }
  }
  /** A knight: holds one zombie on the road and hits it. u.a is the strength it has left; below zero it is resting. */
  private guard(u: Unit, t: Tower, s: Stats, dt: number) {
    const r = this.reach(t, s.range); if (!r) return; const n = Math.max(1, s.kn), gap = Math.min(1.25, (r.b - r.a) / n), home = this.roads[r.lane].at(Math.max(r.a + .3, Math.min(r.b - .3, (r.a + r.b) / 2 + (u.q - (n - 1) / 2) * gap)));
    if (u.a < 0) { u.a += dt; u.y = -3; u.x = t.x; u.z = t.z; if (u.a >= 0) { u.a = 7; u.y = 0; } return; } u.y = 0;
    const can = (q: Enemy) => !this.giant(q) && !ZOMBIES[q.k].fly && q.heldImm <= 0; let e = this.enemies.find(q => q.id === u.tgt && this.ok(q) && Math.hypot(q.x - home.x, q.z - home.z) < 2.6);
    if (!e) { const L = this.enemies.filter(q => this.ok(q) && this.sees(q, s) && Math.hypot(q.x - home.x, q.z - home.z) < 1.9); e = L.find(q => can(q) && q.held <= 0) || L[0]; u.tgt = e ? e.id : 0; }
    const gx = e ? e.x + Math.sin(e.yaw) * .75 : home.x, gz = e ? e.z + Math.cos(e.yaw) * .75 : home.z, dx = gx - u.x, dz = gz - u.z, far = Math.hypot(dx, dz), v = Math.min(far, 4.5 * dt); if (far > .02) { u.x += dx / far * v; u.z += dz / far * v; }
    if (!e) { u.yaw = far > .1 ? Math.atan2(dx, dz) : home.a + Math.PI; u.a = Math.min(7, u.a + dt); return; }
    u.yaw = Math.atan2(e.x - u.x, e.z - u.z); if (far > .9) return; if (can(e)) { e.held = .15; u.a -= dt; }
    if (u.cd <= 0 && !(t.jam > 0)) { u.cd = 1 / s.rate; u.fire = .2; this.hit(e, s.dmg, s, u.k, t); this.ev.push(['pop', e.x, .8, e.z, '#eef2ff']); }
    if (u.a <= 0) { e.heldImm = 1.5; e.held = 0; u.tgt = 0; u.a = -4.5; }
  }
  private popBubble(e: Enemy) { const st = e.bubS!, r = 1 + st.splash * .4, tw = this.tw(e.bubTw || 0); e.bub = 0; e.lift = 0; this.ev.push(['burst', e.x, e.z, r]); for (const o of this.around(e.x, e.z, r)) this.hit(o, e.bubD!, st, e.bubK!, tw, true); }
  /** Seconds to a helper's next shot. Towers that warm up make their helpers warm up too. */
  private warm(t: Tower, i: number, s: Stats) { const pt = t.parts[i]; if (s.ramp) pt.heat = Math.min(1, pt.heat + .06); return 1 / (s.rate * (1 + s.ramp * pt.heat)); }
  // ---- towers
  private run(t: Tower, i: number, dt: number) {
    const pt = t.parts[i], D = TD[pt.k], s = this.stats(t, i), two = this.over > 0 || t.boost > 0 ? 2 : 1, pw = s.dmg * Math.max(.35, s.rate), c = this.color(pt), y = t.ult ? 3 : 1.7 + pt.evo.length * .3, tm = pt.tm;
    const any = (k: number) => this.enemies.some(e => this.ok(e) && Math.hypot(e.x - t.x, e.z - t.z) < s.range * k), rd = (key: string, first = 1.5) => { const v = Math.max(0, (tm[key] ?? first) - dt * two); tm[key] = v; return v <= 0; };
    // extra attacks on their own timers
    if (s.met && rd('met') && any(1.5)) { tm.met = 4; const L = this.enemies.filter(e => this.ok(e) && this.sees(e, s) && Math.hypot(e.x - t.x, e.z - t.z) < s.range * 1.5); for (let q = 0; q < s.met && L.length; q++) { const e = L[Math.floor(this.rng() * L.length)], p = this.roads[e.lane].at(e.d + (e.stunT > 0 ? 0 : e.speed * .5)); this.meteor(p.x, p.z, s, pt.k, t.id, pw * 2, q * .18, c); } }
    if (s.nova && rd('nova', 2) && any(1)) { tm.nova = 6; this.ev.push(['nova', t.x, t.z, s.range, c]); t.fire = .3; const st = { ...s, stun: Math.max(.6, s.stun), frag: 0 }; for (const e of this.around(t.x, t.z, s.range)) this.hit(e, pw * 2.8 * s.nova, st, pt.k, t); }
    if (s.grab && rd('grab') && any(1)) { tm.grab = 3.2; for (const e of this.targets(t, s, s.grab, s.range)) { if (!e.boss) { e.stunT = Math.max(e.stunT, 1.5); e.stunImm = Math.max(e.stunImm, 2.4); e.lift = 1.4; } this.ev.push(['grab', e.x, e.z, pt.k, c]); this.hit(e, pw * 2.2, s, pt.k, t, true); } }
    for (const [key, n, sec, first] of [['tor', s.tor, 5, 1.5], ['surge', s.surge, 5, 2], ['roll', s.roll, 4, 1]] as [string, number, number, number][]) if (n && rd(key, first) && any(1.3)) { const r = this.reach(t, s.range * 1.15); if (!r) continue; tm[key] = sec; for (let q = 0; q < n; q++) { const d = Math.max(r.a + 1, r.b - q * 2.4); if (key === 'tor') this.move('tor', r.lane, d, -2.6, 5.5, 1.4, pw * .28, s, pt.k, t); else if (key === 'surge') this.move('wave', r.lane, d + 2, -6, 2.2, 1.5, pw * 2.2, s, pt.k, t); else this.move('rock', r.lane, d, -4.5, 3.6, 1, pw * 2.6, s, pt.k, t); } this.ev.push([key === 'surge' ? 'splash' : 'whoosh', t.x, t.z]); }
    if (s.wall && rd('wall') && any(1.1) && !this.zones.some(z => z.kind === 'wall' && z.tw === t.id)) { const r = this.reach(t, s.range); if (r) { tm.wall = 11; let lead = 0; for (const e of this.enemies) if (e.lane === r.lane && e.d > r.a - 3 && e.d < r.b) lead = Math.max(lead, e.d); const d = Math.min(r.b, Math.max((r.a + r.b) / 2, lead + 1.4)), p = this.roads[r.lane].at(d); this.zone('wall', p.x, p.z, 1.2, 2 + s.wall * 1.2, 0, s, pt.k, t.id, { lane: r.lane, d, n: 3 + s.wall * 2.5, cd: p.a }); this.ev.push(['boom', p.x, p.z, c, 1.2]); } }
    if (s.orb) { const n = s.orb, r = 1.75 + n * .06; for (const e of this.enemies) if (this.ok(e) && e.orbT <= 0 && this.sees(e, s)) for (let q = 0; q < n; q++) { const a = this.time * 2.2 + q * 6.283 / n; if (Math.hypot(e.x - t.x - Math.cos(a) * r, e.z - t.z - Math.sin(a) * r) < .75 + e.size * .15) { e.orbT = .4; this.hit(e, pw * .8, s, pt.k, t); this.ev.push(['pop', e.x, .8, e.z, c]); break; } } }
    if (s.spin) { const n = s.spin, len = s.atk === 'snipe' ? 6 : s.range * 1.1; for (const e of this.enemies) if (this.ok(e) && e.spinT <= 0 && this.sees(e, s)) { const dx = e.x - t.x, dz = e.z - t.z; if (Math.hypot(dx, dz) < len + .3) for (let q = 0; q < n; q++) { const a = this.time * .9 + q * 6.283 / n, u = dx * Math.cos(a) + dz * Math.sin(a), v = Math.abs(dx * Math.sin(a) - dz * Math.cos(a)); if (u > 0 && v < .5 + e.size * .1) { e.spinT = .35; this.hit(e, pw * .45, s, pt.k, t); this.ev.push(['pop', e.x, .8, e.z, c]); break; } } } }
    // the main attack
    if (s.atk === 'none') { if (s.ramp) pt.heat = Math.max(0, pt.heat - dt * .04); return; } pt.cd -= dt * two * (1 + s.ramp * pt.heat);
    if (pt.cd > 0) { if (s.ramp) pt.heat = Math.max(0, pt.heat - dt * .02); return; }
    if (s.atk === 'mine') { const r = this.reach(t, s.range); if (!r || this.zones.filter(z => z.kind === 'spikes' && z.tw === t.id).length >= 6 + s.multi * 5) { pt.cd = .4; return; } pt.cd = 1 / s.rate; pt.n++; t.fire = .15; const big = s.chg > 0 && pt.n % 5 === 0; for (let q = 0; q <= s.multi; q++) { const d = r.a + this.rng() * (r.b - r.a), p = this.roads[r.lane].at(d), o = (this.rng() - .5) * 1.1; this.zone('spikes', p.x + Math.cos(p.a) * o, p.z - Math.sin(p.a) * o, .75, 999, s.dmg * (big ? s.chg : 1), s, pt.k, t.id, { n: 4, T: 999, cd: big ? 1 : 0 }); } return; }
    const ts = this.targets(t, s, s.atk === 'pulse' || s.atk === 'pull' ? 999 : 1 + s.multi, s.atk === 'snipe' ? 99 : s.range, s.atk === 'lob'); if (!ts.length) { pt.cd = .08; pt.heat = Math.max(0, pt.heat - .08); return; }
    pt.heat = Math.min(1, pt.heat + Math.min(.12, .16 / s.rate)); pt.cd = 1 / s.rate; pt.n++; const a = ts[0]; t.aim = Math.atan2(a.x - t.x, a.z - t.z); t.fire = .15; const big = s.chg > 0 && pt.n % 5 === 0; let dmg = s.dmg * (big ? s.chg : 1), st = big ? { ...s, splash: s.splash + .6 } : s, boomy = big, el = pt.k; if (s.wild) el = WILD[Math.floor(this.rng() * WILD.length)]; if (big) this.ev.push(['txt', t.x, t.z, 'x' + s.chg, c]);
    if (pt.k === 'dice') { const roll = () => Math.max(s.load >= 2 ? 5 : s.load ? 3 : 1, 1 + Math.floor(this.rng() * 6)), r = roll(); dmg *= [0, .2, .6, .9, 1.2, 1.7, 3.6][r]; if (s.dbl && r === roll()) { dmg *= 2; st = { ...st, splash: st.splash + 1.1 }; boomy = true; this.ev.push(['txt', t.x, t.z, 'Doubles', '#ff4fd8']); } else if (r === 6) this.ev.push(['txt', t.x, t.z, '6', '#ff4fd8']); }
    const at = (e: Enemy, q: number, d: number, o: Partial<Shot> = {}) => this.shoot({ st, k: pt.k, tw: t.id, dmg: d, sx: t.x, sz: t.z, sy: y, tx: e.x, tz: e.z, tgt: e.id, t: -q * .08, hop: st.hop, big: boomy, el, ...o });
    switch (s.atk) {
      case 'bolt': for (let q = 0; q <= s.multi; q++) at(ts[q % ts.length], q, dmg); this.ev.push(['shot', pt.k]); break;
      case 'lob': for (let q = 0; q <= s.multi; q++) { const e = ts[q % ts.length], T = .55 + Math.hypot(e.x - t.x, e.z - t.z) * .05, p = this.roads[e.lane].at(e.d + (e.stunT > 0 ? 0 : e.speed * TUNE.zombieSpeed * T * (1 - (e.slowT > 0 ? e.slow : 0)))); at(e, q, dmg, { kind: 1, tx: p.x, tz: p.z }); } this.ev.push(['shot', pt.k]); break;
      case 'card': { let best = 0; for (let q = 0; q <= s.load; q++) best = Math.max(best, dealHand(() => this.rng())); const H = HANDS[best], L = this.targets(t, s, 5, s.range); if (best >= 4) this.ev.push(['txt', t.x, t.z, H[0], '#ffd24a']); for (let q = 0; q < H[1] + s.multi; q++) at(L[q % L.length], q, dmg * H[2], { big: best >= 6, el: s.wild ? WILD[Math.floor(this.rng() * WILD.length)] : el }); this.ev.push(['shot', pt.k]); break; }
      case 'boomer': for (let q = 0; q <= s.multi; q++) { const A = t.aim + (q - s.multi / 2) * .5; this.shoot({ kind: 3, st, k: pt.k, tw: t.id, dmg, sx: t.x, sz: t.z, sy: 1, tx: t.x, tz: t.z, a: A, R: s.range * 1.15, T: s.range * 2.4 / TUNE.shotSpeed + .3, big: boomy, el }); } this.ev.push(['shot', pt.k]); break;
      case 'chain': for (let w = 0; w <= s.multi && w < ts.length; w++) { let cur: Enemy | undefined = ts[w], px = t.x, pz = t.z, py = y; const done = new Set<Enemy>(); for (let n = 0; n <= s.chain && cur; n++) { done.add(cur); this.ev.push(['zap', px, py, pz, cur.x, .7, cur.z, c]); px = cur.x; pz = cur.z; py = .7; const e: Enemy = cur; this.hit(e, dmg * Math.pow(.88, n), st, el, t); cur = undefined; let b = 2.9; for (const o of this.enemies) { const q = Math.hypot(o.x - e.x, o.z - e.z); if (q < b && this.ok(o) && !done.has(o) && this.sees(o, s)) { b = q; cur = o; } } } } break;
      case 'pulse': this.ev.push(['ring', t.x, t.z, s.range, c]); for (const e of ts) this.hit(e, dmg, st, el, t); if (s.pool) this.pool(a.x, a.z, s, pt.k, t); break;
      case 'beam': for (const e of ts) { this.ev.push(['beam', t.x, y + .4, t.z, e.x, .7, e.z, c, t.id]); this.hit(e, dmg, st, el, t); this.bounce(e, s.hop, dmg, st, el, t, c, 'beam'); if (s.pool) this.pool(e.x, e.z, s, pt.k, t); } break;
      case 'snipe': for (const e of ts) { this.ev.push(['rail', t.x, y, t.z, e.x, .7, e.z, c, .09]); this.hit(e, dmg, st, el, t); this.bounce(e, s.hop, dmg, st, el, t, c, 'zap'); } break;
      case 'rail': { const L = s.range * 1.25; for (let q = 0; q <= s.multi; q++) { const b = ts[q % ts.length], A = Math.atan2(b.x - t.x, b.z - t.z) + (q >= ts.length ? (q % 2 ? .3 : -.3) * q : 0), dx = Math.sin(A), dz = Math.cos(A), w = pt.k === 'tide' ? .95 : .75; this.ev.push([pt.k === 'tide' ? 'wavehit' : 'rail', t.x, y, t.z, t.x + dx * L, .6, t.z + dz * L, c, boomy ? .5 : .2]); let one = true; for (const e of this.enemies.slice()) { const u = (e.x - t.x) * dx + (e.z - t.z) * dz, v = Math.abs((e.x - t.x) * dz - (e.z - t.z) * dx); if (u > 0 && u < L && v < w && this.ok(e) && this.sees(e, s)) { this.hit(e, dmg, st, el, t); if (one && s.frag) { one = false; this.burst(e.x, e.z, s.frag, dmg, st, pt.k, t); } } } if (s.pool) this.pool(b.x, b.z, s, pt.k, t); } break; }
      case 'cone': for (let q = 0; q <= s.multi; q++) { const b = ts[q % ts.length], A = Math.atan2(b.x - t.x, b.z - t.z) + (q >= ts.length ? .8 * (q % 2 ? 1 : -1) : 0); this.ev.push(['cone', t.x, t.z, A, s.range, c]); for (const e of this.around(t.x, t.z, s.range)) { let g = Math.atan2(e.x - t.x, e.z - t.z) - A; g = Math.atan2(Math.sin(g), Math.cos(g)); if (Math.abs(g) < .5 && this.sees(e, s)) this.hit(e, dmg, st, el, t); } } break;
      case 'fan': { const n = 5 + s.multi; for (let q = 0; q < n; q++) { const A = t.aim + (q - (n - 1) / 2) * .15, dx = Math.sin(A), dz = Math.cos(A), L = s.range * 1.1; this.ev.push(['ray', t.x, y, t.z, t.x + dx * L, .6, t.z + dz * L, c]); let left = 3; for (const e of this.enemies.slice()) { const u = (e.x - t.x) * dx + (e.z - t.z) * dz, v = Math.abs((e.x - t.x) * dz - (e.z - t.z) * dx); if (left > 0 && u > 0 && u < L && v < .5 && this.ok(e) && this.sees(e, s)) { left--; this.hit(e, dmg, st, el, t); if (s.frag && q % 2 === 0 && left === 2) this.burst(e.x, e.z, s.frag, dmg, st, pt.k, t); } } } this.ev.push(['shot', pt.k]); break; }
      case 'sky': for (let q = 0; q <= s.multi; q++) { const e = ts[q % ts.length], r = Math.max(1, st.splash); this.ev.push(['sky', e.x, e.z, c, r]); for (const o of this.around(e.x, e.z, r)) if (this.sees(o, s)) this.hit(o, dmg, st, el, t); if (s.pool) this.pool(e.x, e.z, s, pt.k, t); if (s.frag) this.burst(e.x, e.z, s.frag, dmg, st, pt.k, t); } break;
      case 'bite': for (let q = 0; q <= s.multi && q < ts.length; q++) { const e = ts[q]; this.ev.push(['bite', e.x, e.z, e.size, c]); this.hit(e, dmg, st, el, t); if (st.splash > 0) { this.ev.push(['boom', e.x, e.z, c, st.splash]); for (const o of this.around(e.x, e.z, st.splash)) if (o !== e) this.hit(o, dmg * .6, st, el, t); } } break;
      case 'pull': { const to: Record<number, number> = {}; this.ev.push(['suck', t.x, t.z, s.range, c]); for (const e of ts) { const d = to[e.lane] ??= this.roads[e.lane].near(t.x, t.z).d; if (e.d > d + .2) this.push(e, Math.min(e.d - d, s.pull)); this.hit(e, dmg, st, el, t); } break; }
      case 'charm': for (let q = 0; q <= s.multi && q < ts.length; q++) { const e = ts[q], { lane, d } = e; this.ev.push(['ray', t.x, y, t.z, e.x, .8, e.z, '#e0a6ff']); this.hit(e, dmg, st, el, t); if (this.giant(e) || e.hp > 0 && e.hp + e.shield > dmg * s.charm) continue; if (e.hp > 0) this.hurt(e, (e.hp + e.shield + 1) * 2, t, st); if (this.movers.filter(m => m.kind === 'puppet').length < 14) this.move('puppet', lane, d, -1.5, 16, .9, dmg * .8, st, pt.k, t, 2 + Math.round(s.charm)); } this.ev.push(['shot', pt.k]); break;
      case 'train': { const r = this.reach(t, s.range); if (!r) break; const n = 1 + s.cars, d0 = Math.min(r.b, this.roads[r.lane].total - 1 - n * 1.25), end = Math.max(.7, r.a - 2); for (let q = 0; q < n; q++) this.move('train', r.lane, d0 + q * 1.25, -5, (d0 + q * 1.25 - end) / 5, 1, dmg * (q ? .6 : 1), st, el, t, q); this.ev.push(['toot', t.x, t.z]); break; }
      case 'reel': { // three reels: a pair hits harder, three alike win a prize
        const spin = () => Math.floor(this.rng() * 5), A = spin(), lucky = this.rng() < s.luck, b = lucky ? A : spin(), d = lucky ? A : spin(), pair = A === b || b === d || A === d;
        if (!(A === b && b === d)) { for (let q = 0; q <= s.multi; q++) at(ts[q % ts.length], q, dmg * (pair ? 2.2 : 1), { big: pair || boomy }); this.ev.push(['shot', pt.k]); break; }
        const all = this.targets(t, s, 99, s.range); this.ev.push(['txt', t.x, t.z, ['Cherries', 'Bells', 'Bars', 'Stars', 'Sevens'][A], '#ffd24a']);
        if (A === 0) { this.ev.push(['boom', a.x, a.z, '#ff4a5a', 2]); for (const e of this.around(a.x, a.z, 2)) this.hit(e, dmg * 3, st, el, t); }
        else if (A === 1) { this.ev.push(['ring', t.x, t.z, s.range, '#ffe07a']); for (const e of all) { if (e.stunImm <= 0) { e.stunT = e.boss ? .4 : 1.5; e.stunImm = e.stunT + 1.6; } this.hit(e, dmg, st, el, t); } }
        else if (A === 2) { const g = Math.round((12 + 2.5 * this.round) * this.goldMult()); this.players[t.p].cash += g; this.ev.push(['jack', t.x, t.z, g]); this.hit(a, dmg * 3, st, el, t); }
        else if (A === 3) { this.ev.push(['zap', t.x, y, t.z, a.x, .7, a.z, '#ffe14a']); this.hit(a, dmg * 3, st, el, t); this.bounce(a, 6, dmg * 2.5, st, el, t, '#ffe14a', 'zap'); }
        else { this.ev.push(['nova', t.x, t.z, s.range, '#ff4a6a']); for (const e of all) this.hit(e, dmg * 4, st, el, t); } break; }
      case 'hole': for (let q = 0; q <= s.multi; q++) { const e = ts[q % ts.length]; this.holes.push({ x: e.x + (q ? this.rng() - .5 : 0), z: e.z + (q ? this.rng() - .5 : 0), t: 1.6, st, tw: t.id, r: Math.max(1.3, s.splash), dmg, k: pt.k }); } this.ev.push(['shot', 'void']); break;
    }
  }
  /** Jump from one zombie to the next, n times. */
  private bounce(e: Enemy, n: number, dmg: number, st: Stats, k: string, t: Tower | undefined, c: string, how: string) { const done = new Set([e]); let cur = e; for (let i = 0; i < n; i++) { const o = this.around(cur.x, cur.z, 3.4).filter(q => !done.has(q) && this.sees(q, st)).sort((a, b) => Math.hypot(a.x - cur.x, a.z - cur.z) - Math.hypot(b.x - cur.x, b.z - cur.z))[0]; if (!o) return; done.add(o); this.ev.push(how === 'beam' ? ['beam', cur.x, .7, cur.z, o.x, .7, o.z, c, 0] : ['zap', cur.x, .7, cur.z, o.x, .7, o.z, c]); dmg *= .85; this.hit(o, dmg, st, k, t); cur = o; } }
  /** Throw n small pieces out of a hit. */
  private burst(x: number, z: number, n: number, dmg: number, st: Stats, k: string, t: Tower | undefined) { const L = this.around(x, z, 3.2), sub = (st as any).sub || ((st as any).sub = { ...st, frag: 0, hop: 0, pool: 0, splash: st.splash ? .5 : 0, sub: undefined }); for (let q = 0; q < n; q++) { const e = L[q % Math.max(1, L.length)], a = q * 6.283 / n + x; this.shoot({ st: sub, k, tw: t ? t.id : 0, dmg: dmg * .35, sx: x, sz: z, sy: .8, tx: e && q < L.length ? e.x : x + Math.cos(a) * 1.5, tz: e && q < L.length ? e.z : z + Math.sin(a) * 1.5, tgt: e && q < L.length ? e.id : 0, sub: true, kind: 1, T: .35 }); } }
  private land(s: Shot) {
    const tw = this.tw(s.tw), st = s.st, e = this.enemies.find(q => q.id === s.tgt); let on: Enemy | undefined = e && this.ok(e) && Math.hypot(e.x - s.tx, e.z - s.tz) < 1.2 ? e : undefined;
    if (st.splash > 0) { this.ev.push(['boom', s.tx, s.tz, s.c || TD[s.k]?.color || '#ffffff', st.splash]); for (const o of this.around(s.tx, s.tz, st.splash)) if (!(s.kind === 1 && !o.boss && ZOMBIES[o.k].fly && !s.sub && TD[s.k]?.atk === 'lob')) this.hit(o, s.dmg, st, s.el, tw); }
    else if (on) { this.hit(on, s.dmg, st, s.el, tw); this.ev.push(['pop', on.x, .8, on.z, TD[s.k]?.color || '#ffffff']); }
    if (st.frag && !s.sub) this.burst(s.tx, s.tz, st.frag, s.dmg, st, s.k, tw); if (st.pool && !s.sub && tw) this.pool(s.tx, s.tz, st, s.k, tw);
    if (s.hop > 0 && e) { const seen = [...s.seen, e.id], o = this.around(s.tx, s.tz, 3.4).filter(q => !seen.includes(q.id) && this.sees(q, st)).sort((a, b) => Math.hypot(a.x - s.tx, a.z - s.tz) - Math.hypot(b.x - s.tx, b.z - s.tz))[0]; if (o) this.shoot({ st, k: s.k, tw: s.tw, dmg: s.dmg * .85, sx: s.tx, sz: s.tz, sy: .8, tx: o.x, tz: o.z, tgt: o.id, hop: s.hop - 1, seen, sub: true, el: s.el }); }
  }
  // ---- abilities and power-ups
  private ability(t: Tower, n: number) {
    const i = Math.max(0, t.parts.findIndex((_, q) => this.stats(t, q).ab === n)), pt = t.parts[i], s = this.stats(t, i), A = ABILITIES[n], pw = s.dmg * Math.max(.35, s.rate), c = this.color(pt); t.cds = { ...t.cds, [n]: A.cd }; const all = this.enemies.filter(e => this.ok(e)); this.ev.push(['ability', t.x, t.z, n, c]);
    if (A.do) { this.heroic(A.do, t, all, pw, s, c); return; }
    if (n === 1) for (const e of all) { this.hit(e, pw * 5, { ...s, dot: Math.max(1.2, s.dot) }, pt.k, t); }
    else if (n === 2) this.freezeAll(4); else if (n === 3) for (const e of all) this.push(e, 9); else if (n === 4) this.over = Math.max(this.over, 8);
    else if (n === 5) { const g = Math.round((200 + 45 * this.round) * this.goldMult()); this.players[t.p].cash += g; this.ev.push(['jack', t.x, t.z, g]); }
    else if (n === 6) { const e = all.sort((a, b) => b.hp - a.hp)[0]; if (e) this.holes.push({ x: e.x, z: e.z, t: 3.5, st: s, tw: t.id, r: 4, dmg: s.dmg * 5, k: pt.k }); }
    else if (n === 7) for (const e of all) { if (!e.boss) { e.fearT = 3; e.fearImm = 6; } } else if (n === 8) { if (this.diff.lives > 1) this.lives += 10; for (const e of all) this.hit(e, pw * 5, s, pt.k, t); }
    else if (n === 9) { for (const e of all) { e.stunT = e.boss ? .8 : 2.5; e.stunImm = e.stunT + 1; this.hit(e, pw * 3.5, s, pt.k, t, true); } } else if (n === 10) this.barr = { t: 3, cd: 0, pw: pw * 1.8, tw: t.id, k: pt.k };
  }
  private heroic(q: Record<string, number>, t: Tower, all: Enemy[], pw: number, s: Stats, c: string) {
    const k = t.parts[0].k; if (q.over) this.over = Math.max(this.over, q.over); if (q.rush) this.rush = Math.max(this.rush, q.rush); if (q.lives && this.diff.lives > 1) { this.lives += q.lives; this.ev.push(['txt', t.x, t.z, `+${q.lives} lives`, '#7dffb0']); }
    if (q.cash) { const g = Math.round((200 + 45 * this.round) * q.cash * this.goldMult()); this.players[t.p].cash += g; this.ev.push(['jack', t.x, t.z, g]); } if (q.barr) this.barr = { t: 3, cd: 0, pw: pw * 2.4, tw: t.id, k };
    if (q.big) { const e = all.slice().sort((a, b) => b.hp - a.hp)[0]; if (e) { this.ev.push(['sky', e.x, e.z, c, 1.6]); this.hurt(e, (e.boss ? .08 : q.big) * e.max, t); } }
    for (const e of all) {
      if (q.strip) { e.strip = true; e.shield = 0; } if (q.vul) { e.vul = Math.max(e.vulT > 0 ? e.vul : 0, .5); e.vulT = q.vul; } if (q.slow) { e.slow = Math.max(e.slowT > 0 ? e.slow : 0, e.boss ? .25 : .6); e.slowT = q.slow; } if (q.fear && !e.boss) { e.fearT = q.fear; e.fearImm = q.fear + 3; }
      if (q.stun) { e.stunT = e.boss ? q.stun * .3 : q.stun; e.stunImm = e.stunT + 1; } if (q.push) this.push(e, q.push); if (q.back && !e.boss) e.d = Math.max(.6, e.d - q.back);
      if (q.exec) { if (e.boss) this.hurt(e, e.max * .05, t); else if (e.hp < e.max * q.exec) this.hurt(e, e.hp + e.shield + 1, t); } if (q.dmg) this.hit(e, pw * q.dmg, s, k, t, true);
    }
  }
  freezeAll(sec: number) { for (const e of this.enemies) { e.stunT = Math.max(e.stunT, e.boss ? sec * .38 : sec); e.iceT = e.stunT; e.stunImm = e.stunT + 1; } }
  private usePower(c: Cmd): string | null {
    const P = PW[c.k], p = c.p, x = +c.x, z = +c.z; if (!P) return null; if ((this.used[p][c.k] || 0) >= TUNE.powerLimit) return `Only ${TUNE.powerLimit} of each per game`; if (P.wave && this.phase !== 'wave') return 'Wait for a round to start';
    const all = this.enemies.filter(e => e.hp > 0); let lane = 0, d = 0, rx = x, rz = z, ra = 0;
    if (P.aim === 'road') { let b = 9; this.roads.forEach((R, i) => { const q = R.near(x, z); if (q.q < b) { b = q.q; lane = i; d = q.d; } }); if (b > 1.7) return 'Click on the road'; const q = this.roads[lane].at(d); rx = q.x; rz = q.z; ra = q.a; }
    if (P.aim === 'field' && !this.canPlace(x, z)) return 'Click beside the road'; const tw = P.aim === 'tower' ? this.towers.filter(t => t.p === p && Math.hypot(t.x - x, t.z - z) < 1.3).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] : undefined; if (P.aim === 'tower' && !tw) return 'Click one of your towers';
    const fire = { ...NOST, dot: 0 };
    switch (P.id) {
      case 'strike': for (const e of all) this.hurt(e, (e.boss ? .08 : .6) * e.max, undefined); break;
      case 'freeze': this.freezeAll(8); break; case 'over': this.over = 15; break; case 'shock': for (const e of all) this.push(e, 14); break; case 'rush': this.rush = 30; break; case 'medkit': if (this.diff.lives === 1) return 'You only get one life on Impossible'; this.lives += 25; break;
      case 'roller': this.roads.forEach((R, i) => this.move('roller', i, R.total - 2, -7, R.total / 7, 1.6, 0, NOST, 'forge', undefined)); break;
      case 'crate': { const n = 250 + 60 * this.round; this.players[p].cash += n; this.ev.push(['toast', `Cash crate: +$${n}`]); break; }
      case 'ticket': { if (this.hero(tw!) || tw!.ult || tw!.lock > 0) return 'That tower cannot use a ticket'; const n = Math.min(3, this.cap(tw!) - tw!.lvl); if (n < 1) return 'That tower needs an evolution first'; tw!.lvl += n; this.dirty(); this.ev.push(['lvl', tw!.x, tw!.z, `+${n} levels`, '#7dffb0']); break; }
      case 'spikes': for (let q = 0; q < 3; q++) { const r = this.roads[lane].at(Math.max(1, d - 1 + q)); this.zone('spikes', r.x, r.z, .9, 999, this.hpAt(Math.max(1, this.round)) * .9, NOST, 'power', 0, { n: 10, T: 999 }); } break;
      case 'glue': this.zone('glue', rx, rz, 1.9, 60, 0, { ...NOST, slow: .6 }, 'power', 0, { keep: 3 }); break; case 'napalm': for (let q = -2; q <= 2; q++) { const r = this.roads[lane].at(Math.max(1, d + q * 1.6)); this.zone('pool', r.x, r.z, 1.4, 15, this.hpAt(Math.max(1, this.round)) * .55, fire, 'fire', 0, { keep: 2 }); } break;
      case 'wall': this.zone('wall', rx, rz, 1.2, 40, 0, NOST, 'power', 0, { lane, d, n: 30, cd: ra, keep: 3 }); break; case 'mine': this.zone('bomb', rx, rz, 1.1, 999, 0, NOST, 'power', 0, { keep: 99 }); break;
      case 'totem': this.zone('totem', x, z, 4.5, 9999, 0, NOST, 'power', 0, { keep: 5 }); this.dirty(); break;
      case 'sentry': { const q = this.zone('post', x, z, 1, 9999, 0, NOST, 'power', 0, { keep: 5 }); this.units.push({ id: this.ids++, key: 'p' + q.id, kind: 'turret', k: 'forge', tw: q.id, i: 0, q: 0, x, y: 0, z, yaw: 0, cd: 0, tgt: 0, a: 0, fire: 0, evo: 1 }); break; }
      case 'lantern': this.lantern = true; this.dirty(); break; case 'clover': this.clover[p] += 3; break; case 'loaded': this.loaded[p]++; break; case 'insure': this.insure[p] += 3; break;
      case 'box10': case 'box20': case 'box30': { const n = +P.id.slice(3) / 10, pool = this.opt.allowed || TOWERS.map(t => t.id), k = pool[Math.floor(this.rng() * pool.length)], evo = Array.from({ length: n }, () => this.rng() < .5 ? 0 : 1), t = this.addTower(k, x, z, p, n * 10, evo, TD[k].cost); this.syncUnits(); this.ev.push(['evo', x, z, this.color(t.parts[0]), towerName(k, evo), p, 0]); break; }
    }
    this.used[p][c.k] = (this.used[p][c.k] || 0) + 1; this.ev.push(['power', p, c.k, rx, rz]); return null;
  }
  // ---- one step
  private settle(q: Pend) { // a wheel stopped spinning
    if (!q.id) { this.players[q.p].cash += q.cash; return; } const t = this.towers.find(o => o.id === q.id); if (!t) return; t.lock = 0; let lost = '', n = 0;
    if (q.win) { n = Math.min(q.n!, this.cap(t) - t.lvl); t.lvl += n; } else if (this.insure[q.p] > 0) { this.insure[q.p]--; lost = 'safe'; } else { const was = t.lvl; t.lvl = Math.max(1, t.lvl - this.gambleDrop(t.lvl)); n = was - t.lvl; const e = this.loseEvos(t); if (e) lost = e; }
    this.dirty(); this.syncUnits(); this.ev.push(['gres', t.x, t.z, q.win, lost, q.p, n, q.n, t.id]);
  }
  tick(dt: number, rdt = dt) {
    this.time += dt; if ((this.scT -= dt) <= 0) { this.scT = .3; this.dirty(); this.syncUnits(); }
    if (this.pend.length) { for (const q of this.pend) { q.t -= rdt; if (q.t <= 0) this.settle(q); } this.pend = this.pend.filter(q => q.t > 0); }
    if (this.turn > 0) { const n = Math.min(dt, this.turn); this.turn -= n; for (const [x, z, r] of this.map.discs || []) { const a = n * Math.PI / 3, co = Math.cos(a), si = Math.sin(a); for (const o of [...this.towers, ...this.units.filter(u => u.kind === 'sent')]) { const dx = o.x - x, dz = o.z - z; if (Math.hypot(dx, dz) < r) { o.x = x + dx * co - dz * si; o.z = z + dx * si + dz * co; } } } }
    for (const t of this.towers) t.lock = Math.max(0, t.lock - rdt);
    if (this.phase !== 'wave') { this.shots = []; this.holes = []; this.movers = []; for (const t of this.towers) t.fire = Math.max(0, t.fire - dt); this.runUnits(dt); if (this.phase === 'prep' && this.auto && this.round > 0 && (this.autoT -= rdt) <= 0) this.startWave(); return; }
    this.waveT += dt; while (this.queue.length && this.queue[0].t <= this.waveT) { const q = this.queue.shift()!; this.spawn(q.k, q.tier, q); if (q.boss) this.ev.push(['boss', q.boss]); }
    this.over -= dt; this.rush -= dt; this.rage -= dt; if (this.barr.t > 0) { this.barr.t -= dt; if ((this.barr.cd -= dt) <= 0) { this.barr.cd = .12; const L = this.enemies.filter(e => this.ok(e)), e = L[Math.floor(this.rng() * L.length)]; if (e) this.meteor(e.x, e.z, NOST, this.barr.k, this.barr.tw, this.barr.pw); } }
    this.mech(dt); if (!this.walk(dt)) return;
    this.bets.forEach(b => { if (b.type === 1 && this.waveT > this.par) b.ok = false; });
    for (const t of this.towers) { t.fire -= dt; t.boost -= dt; if (t.cds) for (const k in t.cds) t.cds[k] -= dt; if (t.jam > 0) { t.jam -= dt; continue; } for (let i = 0; i < t.parts.length; i++) this.run(t, i, dt); }
    this.runUnits(dt); this.fly(dt); this.runZones(dt); this.runMovers(dt);
    for (const h of this.holes) { h.t -= dt; const tw = this.tw(h.tw); for (const e of this.around(h.x, h.z, h.r)) { if (!e.boss && e.pushed < TUNE.pushMax) { const n = e.speed * TUNE.zombieSpeed * dt * .85; e.d = Math.max(.6, e.d - n); e.pushed += n; } this.hit(e, h.dmg * dt / 1.6, h.st, h.k, tw, true); if (!e.mark) e.mark = h.k; if (h.t <= 0) this.hit(e, h.dmg * .3, h.st, h.k, tw); } if (h.t <= 0) this.ev.push(['boom', h.x, h.z, '#8a3dff', h.r]); }
    this.holes = this.holes.filter(h => h.t > 0); this.enemies = this.enemies.filter(e => e.hp > 0);
    if (!this.queue.length && !this.enemies.length) this.endWave();
  }
  private mech(dt: number) {
    const m = this.map.mech;
    if (m === 'magma') { this.vent -= dt; if (this.vent <= 0) { this.vent = 12; const p = this.roads[0].at(this.rng() * this.roads[0].total * .8 + 4); this.ev.push(['boom', p.x, p.z, '#ff6a1f', 3]); for (const e of this.around(p.x, p.z, 3)) this.hurt(e, (e.boss ? .05 : .35) * e.max, undefined); } }
    if (m === 'storm') { this.bolt -= dt; if (this.bolt <= 0 && this.towers.length) { this.bolt = 9; const t = this.towers[Math.floor(this.rng() * this.towers.length)]; t.boost = 5; this.ev.push(['zap', t.x, 14, t.z, t.x, 1, t.z, '#ffe14a']); this.ev.push(['txt', t.x, t.z, 'Overcharged', '#ffe14a']); } }
    if (m === 'race' && (this.mechT -= dt) <= 0) { this.mechT = 16; this.move('car', 0, 1, 15, this.roads[0].total / 15, 1.1, 0, NOST, 'power', undefined); this.ev.push(['whoosh', 0, 0]); }
    if (m === 'tide' && (this.mechT -= dt) <= 0) { this.mechT = 22; this.ev.push(['tide']); for (const e of this.enemies) if (e.z > 2 && this.ok(e)) { this.push(e, 4); e.slow = Math.max(e.slow, .4); e.slowT = 2; } }
  }
  /** Move every zombie. False when the game has just been lost. */
  private walk(dt: number): boolean {
    const mech = this.map.mech, sp = TUNE.zombieSpeed * this.diff.speed * Math.max(.5, 1 + this.buff('espeed')) * (mech === 'clock' ? this.clockRate() : mech === 'ice' ? 1.2 : mech === 'house' ? HOUSE[this.rule][1] : 1) * (this.rage > 0 ? 1.4 : 1), walls = this.zones.filter(z => z.kind === 'wall');
    for (const e of this.enemies) {
      e.hurt -= dt; e.markT -= dt; e.rxT -= dt; e.slowT -= dt; e.stunT -= dt; e.stunImm -= dt; e.vulT -= dt; e.fearT -= dt; e.fearImm -= dt; e.under -= dt; e.lift -= dt; e.iceT -= dt; e.orbT -= dt; e.spinT -= dt; e.held -= dt; e.heldImm -= dt; const R = this.roads[e.lane];
      if (e.dotT > 0) { e.dotT -= dt; this.hurt(e, e.dot * dt * (mech === 'swamp' ? 1.5 : 1), this.tw(e.dotTw)); }
      if (e.bub > 0 && (e.bub -= dt) <= 0) this.popBubble(e);
      if (e.hp <= 0) continue; if (mech === 'swamp' && !e.boss) e.hp = Math.min(e.max, e.hp + e.max * .015 * dt);
      if (e.stunT <= 0 && e.held <= 0) { const v = e.speed * sp * (e.slowT > 0 ? 1 - e.slow : 1) * (mech === 'belts' ? this.belt(e.d) : 1) * (e.fearT > 0 ? -.8 : 1); let nd = Math.max(.6 * +(e.fearT > 0), e.d + v * dt); if (v > 0 && !(ZOMBIES[e.k].fly && !e.boss)) for (const w of walls) if (w.lane === e.lane && e.d <= w.d - .3 && nd > w.d - .4) { nd = Math.max(e.d, w.d - .4); w.n -= dt * (e.boss ? 8 : Math.max(.6, e.size)); } e.d = nd; }
      const p = R.at(e.d); e.x = p.x; e.z = p.z; e.yaw = p.a + (e.fearT > 0 ? Math.PI : 0);
      if (e.d > R.total * .5) this.bets.forEach(b => { if (b.type === 2) b.ok = false; });
      if (e.d >= R.total) { e.hp = -1; e.d = -9; const n = this.mode.id === 'sandbox' ? 0 : Math.round(e.lives); this.lives -= n; this.leaked += n; this.bets.forEach(b => { if (b.type === 0) b.ok = false; }); this.ev.push(['leak', n, p.x, p.z]); if (this.lives <= 0) { this.lives = 0; this.phase = 'over'; this.ev.push(['over']); return false; } continue; }
      e.cd -= dt; if (e.cd <= 0) {
        if (e.boss) { e.cd = e.fast ? 2.4 : 3.4; for (let i = 0; i < 2; i++) this.spawn('crawler', Math.max(1, e.tier), { d: Math.max(.6, e.d - 1 - i * .6), lane: e.lane }); }
        else if (e.k === 'medic') { e.cd = 2; for (const o of this.around(e.x, e.z, 2.5)) if (o !== e && !o.boss) o.hp = Math.min(o.max, o.hp + o.max * .12); this.ev.push(['ring', e.x, e.z, 2.5, '#5effa0']); }
        else if (e.k === 'jammer') { e.cd = 5; const t = this.towers.filter(q => Math.hypot(q.x - e.x, q.z - e.z) < 4)[0]; if (t) { t.jam = 1.6; this.ev.push(['zap', e.x, 1.2, e.z, t.x, 1.5, t.z, '#ff3b4e']); } }
        else if (e.k === 'digger') { e.cd = 5.5; if (e.d > 4 && e.bub <= 0) { e.under = 2.2; this.ev.push(['pop', e.x, .2, e.z, '#8a6a4a']); } }
        else if (e.k === 'necro') { e.cd = 4.5; if (this.enemies.length < 160) for (let i = 0; i < 2; i++) { const c = this.spawn('walker', e.tier, { d: Math.max(.6, e.d - 1 - i * .5), lane: e.lane }); c.gold = 1; c.hp = c.max *= .6; } this.ev.push(['ring', e.x, e.z, 1.6, '#b06bff']); }
      }
    }
    return true;
  }
  private fly(dt: number) {
    for (const s of this.shots) {
      s.t += dt; if (s.t < 0) continue; const k = s.T > 0 ? s.t / s.T : 1;
      if (s.kind === 3) { if (k >= 1) { s.T = -1; continue; } const u = Math.sin(k * Math.PI) * s.R, v = Math.sin(k * Math.PI * 2) * s.R * .28, dx = Math.sin(s.a), dz = Math.cos(s.a); s.x = s.sx + dx * u + dz * v; s.z = s.sz + dz * u - dx * v; s.y = 1; const tw = this.tw(s.tw); for (const e of this.enemies) if (this.ok(e) && Math.hypot(e.x - s.x, e.z - s.z) < .7 + e.size * .2 && (s.hits[e.id] ?? -9) < s.t - .5 && this.sees(e, s.st)) { s.hits[e.id] = s.t; const st = s.st; this.hit(e, s.dmg, st, s.el, tw); this.ev.push(['pop', e.x, .8, e.z, TD[s.k].color]); if (st.splash > 0) { this.ev.push(['boom', e.x, e.z, TD[s.k].color, st.splash]); for (const o of this.around(e.x, e.z, st.splash)) if (o !== e) this.hit(o, s.dmg * .6, st, s.el, tw); } if (st.frag && (tw && (tw.parts[0].tm.fr || 0) < this.time)) { if (tw) tw.parts[0].tm.fr = this.time + .25; this.burst(e.x, e.z, st.frag, s.dmg, st, s.k, tw); } } continue; }
      const q = Math.min(1, k); if (s.kind === 0) { const e = this.enemies.find(o => o.id === s.tgt); if (e && e.hp > 0) { s.tx = e.x; s.tz = e.z; } } s.x = s.sx + (s.tx - s.sx) * q; s.z = s.sz + (s.tz - s.sz) * q; s.y = s.kind === 1 ? s.sy * (1 - q) + Math.sin(q * Math.PI) * (s.sub ? 1 : 2.8) : s.sy + (.6 - s.sy) * q; if (k >= 1) { s.T = -1; this.land(s); }
    }
    this.shots = this.shots.filter(s => s.T > 0 || s.t < 0);
  }
  private runZones(dt: number) {
    for (const z of this.zones) {
      if (z.T < 900) z.t -= dt; const tw = z.tw ? this.tw(z.tw) : undefined;
      if (z.kind === 'pool' || z.kind === 'glue') { z.cd -= dt; if (z.cd <= 0) { z.cd = .25; for (const e of this.around(z.x, z.z, z.r)) this.hit(e, z.dmg * .25, z.st, z.k, tw, true); } }
      else if (z.kind === 'spikes') { for (const e of this.enemies) if (z.n > 0 && this.ok(e) && !(ZOMBIES[e.k].fly && !e.boss) && !z.hits.includes(e.id) && Math.hypot(e.x - z.x, e.z - z.z) < z.r + e.size * .15) { z.hits.push(e.id); z.n--; const st = z.st; if (st.splash > 0) { z.n -= 1; this.ev.push(['boom', z.x, z.z, z.cd ? '#ff8a1f' : '#ffb03d', st.splash]); for (const o of this.around(z.x, z.z, st.splash)) this.hit(o, z.dmg * 1.5, st, z.k, tw); if (st.frag) this.burst(z.x, z.z, st.frag, z.dmg, st, z.k, tw); if (st.pool) this.pool(z.x, z.z, st, z.k, tw); } else { this.hit(e, z.dmg, st, z.k, tw); this.ev.push(['pop', e.x, .3, e.z, '#3ddc6a']); if (st.pool) this.pool(z.x, z.z, st, z.k, tw); } } if (z.n <= 0) z.t = -1; }
      else if (z.kind === 'bomb') { if (this.around(z.x, z.z, z.r).some(e => this.giant(e))) { z.t = -1; z.T = 1; this.ev.push(['boom', z.x, z.z, '#ff5a3a', 4]); this.ev.push(['shake', .4]); for (const o of this.around(z.x, z.z, 3.5)) this.hurt(o, o.boss ? o.max * .2 : o.max * 2, undefined); } }
      else if (z.kind === 'wall' && z.n <= 0) { z.t = -1; this.ev.push(['boom', z.x, z.z, '#a89880', 1]); }
    }
    this.zones = this.zones.filter(z => z.t > 0);
  }
  private runMovers(dt: number) {
    for (const m of this.movers) {
      const R = this.roads[m.lane], tw = m.tw ? this.tw(m.tw) : undefined; m.t -= dt; m.cd -= dt; const was = m.d; m.d += m.v * dt; if (m.d < .5 || m.d > R.total) { m.t = -1; continue; } const p = R.at(m.d); m.x = p.x; m.z = p.z; m.yaw = p.a + (m.v < 0 ? Math.PI : 0);
      if (m.kind === 'tor') { const hurt = m.cd <= 0; if (hurt) m.cd = .3; for (const e of this.around(m.x, m.z, m.r)) { if (!e.boss && e.pushed < TUNE.pushMax * (this.map.mech === 'lunar' ? 2 : 1)) { const n = -m.v * dt + e.speed * TUNE.zombieSpeed * dt; e.d = Math.max(.6, e.d - n); e.pushed += n * .6; e.lift = .25; } if (hurt) this.hit(e, m.dmg, m.st, m.k, tw, true); } }
      else if (m.kind === 'bones' || m.kind === 'puppet') { const e = this.around(m.x, m.z, m.r)[0]; if (e) { m.d = was; if (!e.boss) e.stunT = Math.max(e.stunT, .25); if (m.cd <= 0) { m.cd = .5; m.n -= e.boss ? 2 : 1; this.hit(e, m.dmg, m.st, m.k, tw, true); this.ev.push(['pop', e.x, .8, e.z, '#d8ffe8']); if (m.n <= 0) m.t = -1; } } }
      else for (const e of this.around(m.x, m.z, m.r)) if (!m.hits.includes(e.id)) { m.hits.push(e.id); if (m.kind === 'train') { this.hit(e, m.dmg, m.st, m.k, tw); this.ev.push(['pop', e.x, .7, e.z, '#ffd9a0']); if (m.st.pool && !m.n) this.pool(m.x, m.z, m.st, m.k, tw); } else if (m.kind === 'wave') { this.push(e, 2.4); this.hit(e, m.dmg, m.st, m.k, tw); } else if (m.kind === 'rock') { this.push(e, .5); this.hit(e, m.dmg, m.st, m.k, tw); this.ev.push(['pop', e.x, .6, e.z, '#b08a5a']); } else if (m.kind === 'car') this.hurt(e, (e.boss ? .015 : .3) * e.max, undefined); else if (m.kind === 'roller') this.hurt(e, e.boss ? e.max * .08 : e.max + e.shield + 1, undefined); }
    }
    this.movers = this.movers.filter(m => m.t > 0);
  }
  // ---- saving
  save() { const o: any = { map: this.map.id, v: 2 }; for (const k of SAVED) o[k] = (this as any)[k]; o.zones = this.zones.filter(z => z.kind === 'spikes' || z.kind === 'totem').map(z => ({ ...z, hits: [] })); return o; }
  static load(o: any): World { const w = new World(o.map, o.players.length, o.seed, o.opt); for (const k of SAVED) if (o[k] !== undefined) (w as any)[k] = o[k]; w.zones = o.zones || []; if ((o.v || 1) < 2) { /* the roads moved in version 2: old towers are paid back in full */ for (const t of w.towers) w.players[t.p].cash += t.spent; w.towers = []; w.zones = []; w.items = []; if (w.map.mech === 'grotto') w.items = new World(o.map, 1, o.seed, o.opt).items; } w.units = []; w.dirty(); w.syncUnits(); return w; }
}
const SAVED = ['opt', 'seed', 'time', 'round', 'lives', 'players', 'towers', 'buffs', 'spins', 'free', 'ids', 'kills', 'lantern', 'clover', 'loaded', 'insure', 'used', 'items', 'freeplay', 'pend', 'bets', 'tries'];
