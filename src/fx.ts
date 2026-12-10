// PROTOTYPE - NOT FOR PRODUCTION. Sparks, rings, coins and confetti, and how towers and zombies move when something happens to them.
interface Bit { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; T: number; s: number; c: V3; e: number; g: number; }
interface Coin { x: number; y: number; mx: number; my: number; t: number; T: number; kind: string; }
interface Paper { x: number; y: number; vx: number; vy: number; a: number; va: number; w: number; c: string; t: number; }
const fx = {
  bits: [] as Bit[], lines: [] as { a: V3; b: V3; c: string; t: number; T: number; w: number; zig: boolean }[], rings: [] as { x: number; z: number; r: number; c: string; t: number; T: number; w: number }[], flashes: [] as { x: number; z: number; c: string; t: number; r: number }[],
  texts: [] as { x: number; z: number; s: string; c: string; t: number; big: boolean }[], cols: [] as { x: number; z: number; w: number; h: number; c: string; t: number; T: number }[], coins: [] as Coin[], paper: [] as Paper[], tide: 9, zap: 0,
};
function burst(x: number, y: number, z: number, c: string | V3, n: number, v: number, s = .13, o: { e?: number; g?: number; up?: number } = {}) { for (let i = 0; i < n && fx.bits.length < 800; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random() * .7); fx.bits.push({ x, y, z, vx: Math.cos(a) * q, vy: (o.up ?? 1) + Math.random() * v * 1.2 * (o.up ?? 1), vz: Math.sin(a) * q, t: 0, T: .35 + Math.random() * .5, s: s * (.5 + Math.random()), c: rgb(c), e: o.e ?? 1.5, g: o.g ?? 9 }); } }
/** A puff of dust that rolls outward along the ground. */
function dust(x: number, z: number, n = 18, v = 3.4) { for (let i = 0; i < n && fx.bits.length < 800; i++) { const a = i / n * TAU + Math.random() * .3, q = v * (.7 + Math.random() * .5), k = .5 + Math.random() * .4; fx.bits.push({ x: x + Math.cos(a) * .7, y: .18, z: z + Math.sin(a) * .7, vx: Math.cos(a) * q, vy: .8 + Math.random() * .8, vz: Math.sin(a) * q, t: 0, T: .45 + Math.random() * .3, s: .2 + Math.random() * .2, c: [.34 * k, .3 * k, .36 * k], e: 0, g: 2.4 }); } }
const ring = (x: number, z: number, r: number, c: string, T = .45, w = .12) => { if (fx.rings.length < 60) fx.rings.push({ x, z, r, c, t: 0, T, w }); };
const flash = (x: number, z: number, c: string, r: number) => { if (fx.flashes.length < 6) fx.flashes.push({ x, z, c, t: 0, r }); };
const column = (x: number, z: number, c: string, w = .9, h = 4.5, T = .6) => { if (fx.cols.length < 40) fx.cols.push({ x, z, w, h, c, t: 0, T }); };
const beamTo = (a: V3, b: V3, c: string, T: number, w: number, zig = false) => { if (fx.lines.length < 140) fx.lines.push({ a, b, c, t: 0, T, w, zig }); };
function say(x: number, z: number, s: string, c: string, big = false) { if (fx.texts.length > 26 || fx.texts.some(t => t.t < .4 && t.s === s && Math.hypot(t.x - x, t.z - z) < 1)) return; fx.texts.push({ x, z, s, c, t: 0, big }); }
// ---- coins that fly to the counters, and confetti. These are drawn over the whole page.
function pageAt(x: number, y: number, z: number): [number, number] { const r = $('gl').getBoundingClientRect(), [a, b] = R.project(x, y, z); return [r.left + a * r.width, r.top + b * r.height]; }
function coins(px: number, py: number, n: number, kind = 'cash', spread = 26) { if (calm || document.hidden) return; for (let i = 0; i < n && fx.coins.length < 46; i++) fx.coins.push({ x: px + (Math.random() - .5) * spread, y: py + (Math.random() - .5) * spread, mx: (Math.random() - .5) * 120, my: -40 - Math.random() * 90, t: -i * .05 - Math.random() * .04, T: .62 + Math.random() * .2, kind }); }
function confetti(px: number, py: number, n = 90, v = 620) { if (calm) return; const cs = ['#ffc53d', '#ff4d6a', '#22c58b', '#5aa9ff', '#c9d8ee', '#ff8ad8']; for (let i = 0; i < n && fx.paper.length < 320; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, q = v * (.35 + Math.random() * .75); fx.paper.push({ x: px, y: py, vx: Math.cos(a) * q, vy: Math.sin(a) * q, a: Math.random() * 6, va: (Math.random() - .5) * 16, w: 5 + Math.random() * 6, c: cs[i % cs.length], t: 0 }); } }
let fxInk = false;
function drawPage(dt: number) {
  const cv = $('fx') as HTMLCanvasElement; if (!fx.coins.length && !fx.paper.length) { if (fxInk) { cv.getContext('2d')!.clearRect(0, 0, cv.width, cv.height); fxInk = false; } return; } if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  const c = cv.getContext('2d')!; c.clearRect(0, 0, cv.width, cv.height); fxInk = true; const goal: Record<string, [number, number] | null> = {};
  for (const q of fx.coins) {
    q.t += dt; if (q.t < 0) continue; if (goal[q.kind] === undefined) { const e = document.getElementById(q.kind === 'plat' ? 'c-plat' : 'c-cash'), r = e && e.getBoundingClientRect(); goal[q.kind] = r && r.width ? [r.left + 22, r.top + r.height / 2] : null; } const to = goal[q.kind]; if (!to) { q.t = 9; continue; }
    const k = clamp(q.t / q.T), u = k * k * (3 - 2 * k), x = q.x + (to[0] - q.x) * u + q.mx * Math.sin(k * Math.PI), y = q.y + (to[1] - q.y) * u + q.my * Math.sin(k * Math.PI), w = Math.abs(Math.cos(q.t * 11)) * 7 + 1.5;
    if (q.kind === 'plat') { c.fillStyle = '#eef5ff'; c.strokeStyle = '#7f93b8'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * 1.047 + .52) * w, y + Math.sin(i * 1.047 + .52) * 8); c.closePath(); c.fill(); c.stroke(); } else { c.fillStyle = '#b87a10'; c.beginPath(); c.ellipse(x, y + 1, w, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#ffc53d'; c.beginPath(); c.ellipse(x, y, w, 7.4, 0, 0, TAU); c.fill(); c.fillStyle = '#fff0b8'; c.beginPath(); c.ellipse(x - w * .2, y - 1, w * .45, 4, 0, 0, TAU); c.fill(); }
    if (k >= 1) { q.t = 9; sfx(q.kind === 'plat' ? 'tick' : 'coin'); bump(document.getElementById(q.kind === 'plat' ? 'c-plat' : 'c-cash'), 1.08); }
  }
  fx.coins = fx.coins.filter(q => q.t < 8);
  for (const q of fx.paper) { q.t += dt; q.vy += 900 * dt; q.vx *= Math.pow(.25, dt); q.vy = Math.min(q.vy, 330); q.x += q.vx * dt + Math.sin(q.t * 6 + q.a) * .8; q.y += q.vy * dt; q.a += q.va * dt; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.scale(1, Math.cos(q.a * 1.7)); c.globalAlpha = clamp((3 - q.t) * 1.5); c.fillStyle = q.c; c.fillRect(-q.w / 2, -q.w / 3, q.w, q.w * .66); c.restore(); }
  fx.paper = fx.paper.filter(q => q.t < 3 && q.y < innerHeight + 30);
}
// ---- how towers move: seconds since each thing happened to them
const FALL = .3, MORPH = .6;
interface Feel { t: Tower; drop: number; lvl: number; evo: number; sel: number; won: number; lost: number; n: number; now: string; was: number[]; }
const feels = new Map<number, Feel>(); let gone: { t: Tower; a: number }[] = [], arriving = false;
/** Watch the list of towers and start the right animation for anything that changed. Works for a co-op guest too. */
function trackTowers(w: World, dt: number) {
  const here = new Set<number>(); let k = 0;
  for (const t of w.towers) {
    here.add(t.id); const evo = t.parts[0].evo.join(''); let v = feels.get(t.id); if (!v) { v = { t, drop: calm ? 9 : arriving ? -.5 - .08 * k++ : 0, lvl: 9, evo: 9, sel: 9, won: 9, lost: 9, n: t.lvl, now: evo, was: [] }; feels.set(t.id, v); }
    v.t = t; if (t.lvl > v.n) v.lvl = 0; v.n = t.lvl; if (evo !== v.now) { if (evo.length > v.now.length) { v.evo = calm ? 9 : 0; v.was = v.now.split('').map(Number); } v.now = evo; }
    const d = v.drop; v.drop += dt; v.lvl += dt; v.evo += dt; v.sel += dt; v.won += dt; v.lost += dt; if (d < FALL && v.drop >= FALL) { const c = w.color(t.parts[0]); dust(t.x, t.z, t.ult ? 34 : 18, t.ult ? 5.5 : 3.6); ring(t.x, t.z, t.ult ? 4 : 2.1, c, .5, .16); burst(t.x, .3, t.z, c, t.ult ? 40 : 10, 2.6, .1); R.shake = Math.max(R.shake, t.ult ? .5 : .1); sfx('thud'); }
  }
  for (const [id, v] of feels) if (!here.has(id)) { feels.delete(id); gone.push({ t: v.t, a: 0 }); burst(v.t.x, 1, v.t.z, w.color(v.t.parts[0]), 16, 2.4, .12); ring(v.t.x, v.t.z, 1.6, '#ffc53d', .4); if (app.sel === id) app.sel = 0; } arriving = false;
}
function poseOf(v: Feel, t: Tower): Pose {
  const o: Pose = { y: 0, w: 1, h: 1, spin: 0, tilt: 0 }; if (calm) return o; const squash = (n: number) => { o.h *= 1 - n; o.w *= 1 + n * .7; };
  if (v.drop < FALL) { const k = v.drop / FALL; o.y = 7 * (1 - k * k); o.h = 1.22; o.w = .88; } else if (v.drop < 1.3) { const q = v.drop - FALL; squash(.4 * spring(q, 20, 6)); o.y += Math.max(0, Math.sin(q * 12 - .5)) * .5 * Math.exp(-q * 7); }
  if (v.lvl < .9) { const k = v.lvl / .32; if (k < 1) { o.y += Math.sin(k * Math.PI) * .8; squash(-.12 * Math.sin(k * Math.PI)); } else squash(.2 * spring(v.lvl - .32, 22, 8)); }
  if (v.evo < MORPH) { const k = v.evo / MORPH; o.y += 1.2 * easeOut(k); o.spin += k * k * k * 16; o.w *= 1 - .3 * k; o.h *= 1 + .18 * k; } else if (v.evo < MORPH + 1) { const q = v.evo - MORPH, k = easeBack(q / .45); o.w *= .4 + .6 * k; o.h *= .3 + .7 * k; o.y += 1.2 * Math.max(0, 1 - q / .22); if (q > .22) squash(.18 * spring(q - .22, 20, 7)); }
  if (v.sel < .6) squash(.16 * spring(v.sel, 22, 9));
  if (t.lock > 0) { o.tilt += Math.sin(clock * 30) * .07; o.y += Math.abs(Math.sin(clock * 14)) * .12; }
  if (v.won < .9) { const k = v.won / .5; if (k < 1) { o.y += Math.sin(k * Math.PI) * 1.5; o.spin += easeOut(k) * TAU; } else squash(.24 * spring(v.won - .5, 22, 8)); }
  if (v.lost < 1.2) { const k = v.lost / 1.2; squash(.34 * Math.sin(Math.PI * Math.sqrt(k))); o.tilt += .24 * Math.sin(k * 18) * (1 - k); }
  return o;
}
// ---- zombies: they pop up at the gate and topple over when they are beaten
const zSeen = new Map<number, { e: Enemy; a: number; hp: number }>(); let zDead: { e: Enemy; a: number; way: number }[] = [];
function trackZombies(w: World, dt: number) {
  const here = new Set<number>(); for (const e of w.enemies) { here.add(e.id); const v = zSeen.get(e.id); if (v) { v.e = e; v.a += dt; v.hp += (e.hp - v.hp) * (1 - Math.exp(-dt * 7)); } else zSeen.set(e.id, { e, a: 0, hp: e.max }); }
  for (const [id, v] of zSeen) if (!here.has(id)) { zSeen.delete(id); const e = v.e, r = w.roads[e.lane]; if (!calm && e.d > 0 && e.x > -90 && r && r.total - e.d > .6 && zDead.length < 44) zDead.push({ e: { ...e, slowT: 0, stunT: 0, iceT: 0, under: 0, fearT: 0, shield: 0 }, a: 0, way: 0 }); }
}
function clearFx() { fx.bits = []; fx.lines = []; fx.rings = []; fx.flashes = []; fx.texts = []; fx.cols = []; fx.coins = []; gone = []; zDead = []; feels.clear(); zSeen.clear(); fx.tide = 9; }
