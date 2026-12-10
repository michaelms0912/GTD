// PROTOTYPE - NOT FOR PRODUCTION. The spinning wheel (level gambles and the Money Wheel) and the slot reels.
const TAU = Math.PI * 2;
interface Spin { at: number; T: number; a0: number; a1: number; win: boolean; ch: number; }
const wheel = { ang: .4, ch: .5, spin: null as Spin | null, peg: 0, flap: 0, doneAt: -9e9, won: false };
/** Send the wheel round so that it stops where the roll landed: r below ch is a win. */
function spinWheel(r: number, ch: number, win: boolean, T: number) {
  const W = TAU / 4, j = Math.floor(r * 997) % 4, u = clamp(win ? r / ch : (r - ch) / (1 - ch)), spot = j * W + (win ? (.07 + .86 * u) * ch * W : ch * W + (.07 + .86 * u) * (1 - ch) * W), a0 = wheel.ang % TAU; let a1 = a0 + TAU * 6; a1 += ((-spot - a1) % TAU + TAU) % TAU;
  wheel.spin = { at: performance.now(), T, a0, a1, win, ch }; wheel.ch = ch; wheel.doneAt = -9e9;
}
/** The Money Wheel stays still and its pointer goes round: 5 turns, then to where the roll landed. Green is the first part of the circle. */
const moneyRing = { at: -9e9, r: 0 };
function runRing() { const e = document.getElementById('ptr'); if (!e) return; const k = clamp((performance.now() - moneyRing.at) / 1000 / TUNE.wheelTime), q = 1 - Math.pow(1 - k, 3); e.style.transform = `rotate(${((moneyRing.at > 0 ? 1800 * q : 0) + moneyRing.r * 360 * q).toFixed(2)}deg)`; }
const spinning = () => !!wheel.spin;
/** Draw the wheel on its canvas, if it is open. */
function runWheel(dt: number, ch: number, good: string, bad: string) {
  const now = performance.now(), s = wheel.spin; let fast = 0;
  if (s) { const k = (now - s.at) / 1000 / s.T, was = wheel.ang; wheel.ang = s.a0 + (s.a1 - s.a0) * (1 - Math.pow(1 - clamp(k), 3.2)); fast = (wheel.ang - was) / Math.max(.001, dt); if (k >= 1) { wheel.spin = null; wheel.doneAt = now; wheel.won = s.win; } } else { wheel.ch += (ch - wheel.ch) * Math.min(1, dt * 9); if (now - wheel.doneAt > 2600) wheel.ang += dt * .12; }
  const peg = Math.floor(wheel.ang / (TAU / 24)); if (peg !== wheel.peg) { wheel.peg = peg; if (s) { wheel.flap = Math.min(.6, .28 + fast * .02); sfx('tick', clamp(1 - fast / 14)); } } wheel.flap *= Math.pow(.0004, dt);
  const cv = document.getElementById('wheel') as HTMLCanvasElement | null; if (!cv) return; const c = cv.getContext('2d')!, S = cv.width, R = S / 2, since = now - wheel.doneAt, shown = since < 2400;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S); c.translate(R, R); const circle = (r: number, col: string | CanvasGradient) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); };
  circle(R * .985, '#c9932a'); circle(R * .965, '#1b1410'); // the rim and its bulbs
  for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, on = shown ? Math.floor(now / 120) % 2 === i % 2 : s ? (i - Math.floor(now / 45)) % 4 === 0 : (i + Math.floor(now / 520)) % 2 === 0; c.fillStyle = on ? shown ? wheel.won ? '#7dffc4' : '#ff8296' : '#ffe9a8' : '#59431f'; c.shadowColor = c.fillStyle; c.shadowBlur = on ? R * .06 : 0; c.beginPath(); c.arc(Math.cos(a) * R * .922, Math.sin(a) * R * .922, R * .021, 0, TAU); c.fill(); } c.shadowBlur = 0;
  const W = TAU / 4, g = wheel.ch; c.save(); c.rotate(wheel.ang - Math.PI / 2);
  for (let j = 0; j < 4; j++) for (const [from, to, col, txt, dark] of [[0, g, j % 2 ? '#1c9d70' : '#22b581', good, '#03251a'], [g, 1, j % 2 ? '#8e2140' : '#a6294b', bad, '#ffd5dd']] as [number, number, string, string, string][]) {
    const a = (j + from) * W, b = (j + to) * W; c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * .87, a, b); c.fill(); c.strokeStyle = '#12141f'; c.lineWidth = R * .012; c.stroke();
    if (b - a > .24) { c.save(); c.rotate((a + b) / 2); c.translate(R * .63, 0); c.rotate(Math.PI / 2); c.fillStyle = dark; c.font = `800 ${R * Math.min(.15, (b - a) * .26)}px "Avenir Next Condensed","Bahnschrift","Arial Narrow",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 0); c.restore(); }
  }
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.fillStyle = '#f3e2b4'; c.beginPath(); c.arc(Math.cos(a) * R * .845, Math.sin(a) * R * .845, R * .012, 0, TAU); c.fill(); } c.restore();
  if (shown && since < 420) { c.globalAlpha = .5 * (1 - since / 420); circle(R * .87, wheel.won ? '#b8ffe0' : '#ff4d6a'); c.globalAlpha = 1; }
  const sh = c.createRadialGradient(0, 0, R * .3, 0, 0, R * .87); sh.addColorStop(0, '#00000066'); sh.addColorStop(.35, '#00000000'); sh.addColorStop(.85, '#00000000'); sh.addColorStop(1, '#00000055'); circle(R * .87, sh); circle(R * .36, '#c9932a'); circle(R * .335, '#12141f');
  c.save(); c.translate(0, -R * .975); c.rotate(-wheel.flap); c.fillStyle = '#ffc53d'; c.strokeStyle = '#12141f'; c.lineWidth = R * .02; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-R * .07, -R * .015); c.lineTo(R * .07, -R * .015); c.lineTo(0, R * .2); c.closePath(); c.fill(); c.stroke(); c.restore();
}
// ---- slot reels
const REEL_H = 104; let reelsDone = 0;
const reelCell = (s: string, col: string) => `<div style="--c:${col}">${s}</div>`;
function reelFace(i: number, rank: number, stat: string, amt: number) { const col = RANKS[rank][3]; return reelCell(i === 0 ? RANKS[rank][0] : i === 1 ? BUFFS.find(b => b[0] === stat)![1] : `${amt > 0 ? '+' : '-'}${Math.abs(Math.round(amt * 100))}%`, col); }
function randomFace(i: number) { const r = Math.floor(Math.random() * 6), b = BUFFS[Math.floor(Math.random() * BUFFS.length)]; return reelFace(i, r, b[0], RANKS[r][2] * b[2]); }
/** Fill the reels with something to look at before the first spin. */
function fillReels() { const box = document.getElementById('reels'); if (!box || box.childElementCount) return; box.innerHTML = [0, 1, 2].map(i => `<div class="reel"><div class="strip">${reelFace(i, [1, 3, 5][i], ['dmg', 'gold', 'rate'][i], .28)}</div></div>`).join(''); }
function spinReels(rank: number, stat: string, amt: number) {
  const end = [900, 1500, 2200]; reelsDone = performance.now() + end[2]; const box = document.getElementById('reels'); if (!box) return; fillReels();
  Array.from(box.children).forEach((reel, i) => { const strip = reel.firstElementChild as HTMLElement, n = 12 + i * 7, keepFace = strip.lastElementChild ? strip.lastElementChild.outerHTML : ''; reel.classList.remove('hit'); strip.getAnimations().forEach(a => a.cancel()); strip.innerHTML = keepFace + Array.from({ length: n }, () => randomFace(i)).join('') + reelFace(i, rank, stat, amt);
    const to = `translateY(${-(n + 1) * REEL_H}px)`, a = strip.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-(n + 1) * REEL_H - 16}px)`, offset: .9, easing: 'ease-out' }, { transform: to }], { duration: calm ? 1 : end[i], easing: 'cubic-bezier(.2,.55,.35,1)', fill: 'forwards' });
    a.onfinish = () => { strip.innerHTML = reelFace(i, rank, stat, amt); a.cancel(); reel.classList.add('hit'); bump(reel, 1.06); sfx('reel'); }; });
}
