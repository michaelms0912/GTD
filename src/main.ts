// PROTOTYPE - NOT FOR PRODUCTION. Wires everything together: the loop, the mouse and keys, and what happens on screen.
const app = { scene: 'title', world: null as World | null, me: 0, local: false, net: null as Net | null, pal: {} as Record<string, number>, daily: false, sel: 0, placing: '', aim: '', hover: null as [number, number] | null, hoverTower: 0, hoverZ: 0, low: 0, speed: 1, streak: 0, dirty: true };
let R: Renderer, R2: Renderer | null = null, live: [string, number, number, number, number][] = [], acc = 0, lastT = 0, clock = 0, netT = 0, outbox: Ev[] = [], count: Record<string, number> = {}, countT = 0, refused = 9, ghost: [number, number] = [0, 0];
const guest = () => !!app.net && !app.net.host;

// ---- what happens on screen when something happens in the battle
const plus = (id: string, n = 1) => { count[id] = (count[id] || 0) + n; };
const wheelSpot = (): [number, number] => { const e = document.getElementById('wheel') || document.getElementById('ring'); if (!e) return [innerWidth / 2, innerHeight / 2]; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function onEvent(e: Ev) {
  const [n, x, z] = e, w = app.world!, me = (p: number) => app.scene === 'game' && (p === app.me || app.local);
  switch (n) {
    case 'build': sfx('fall'); if (me(e[4])) { if (TD[e[5]] && !TD[e[5]].hero && !profile.built.includes(e[5])) { profile.built.push(e[5]); record('built', profile.built.length); keep(); } if (w.lamps.some(l => Math.hypot(l[0] - x, l[1] - z) < 1.15)) later(FALL, () => scenery(w)); } break;
    case 'lvl': say(x, z, e[3], e[4]); column(x, z, e[4], .9, 4.6, .6); burst(x, .5, z, e[4], 10, 1.4, .1, { g: -2 }); ring(x, z, 1.7, e[4], .4); sfx('lvl'); break;
    case 'evo': { const c = e[3], name = e[4], hop = e[6] || !e[6] && w.towers.some(t => Math.hypot(t.x - x, t.z - z) < .1 && (feels.get(t.id)?.drop ?? 0) > FALL); sfx('charge'); column(x, z, c, 1.1, 7, hop ? MORPH + .3 : .7); later(hop ? MORPH : FALL, () => { burst(x, 1.4, z, c, 60, 4.6, .15); burst(x, 1.4, z, '#ffffff', 16, 3, .1); ring(x, z, 3.6, c, .8, .16); ring(x, z, 2.2, '#ffffff', .5); column(x, z, c, 1.5, 11, .9); flash(x, z, c, 6); say(x, z, name, '#ffe9a8', true); sfx('evo'); R.shake = Math.max(R.shake, .22); }); if (e[6] && me(e[5])) { tally('evos'); if (e[6] === 3) tally('evo3'); } break; }
    case 'ult': later(FALL, () => { burst(x, 1, z, '#fff3b0', 130, 7, .2); ring(x, z, 6, '#fff3b0', 1.2, .2); column(x, z, '#fff3b0', 2.4, 14, 1.4); flash(x, z, '#fff3b0', 10); sfx('evo'); sfx('boss'); R.shake = .5; }); banner('Ultimate fusion', '', '#ffe9a8'); if (me(e[3])) tally('ults'); break;
    case 'gspin': if (e[2] === app.me) { ui.gres = null; spinWheel(e[3], e[4], e[6], TUNE.gambleTime); } break;
    case 'gres': {
      const [, , , win, lost, p, lv, , id] = e, v = feels.get(id); if (v) { if (win) v.won = 0; else if (lost !== 'safe') v.lost = 0; }
      const text = win ? lv ? `Won ${many(lv, 'level')}` : 'Won' : lost === 'safe' ? 'Your safety net caught it' : lost ? `Lost ${many(lv, 'level')} and ${lost}` : lv ? `Lost ${many(lv, 'level')}` : 'Missed'; say(x, z, win ? `+${lv}` : lost === 'safe' ? 'Saved' : `-${lv}`, win ? '#5dffb0' : lost === 'safe' ? '#c9d8ee' : '#ff5a72', true);
      if (win) { burst(x, 1.4, z, '#5dffb0', 30, 3.4); column(x, z, '#5dffb0', 1.2, 7, .9); ring(x, z, 2.6, '#5dffb0', .6); sfx('win'); } else { burst(x, .5, z, '#ff4d6a', 18, 2.4); dust(x, z, 12, 2.4); sfx('lose'); R.shake = Math.max(R.shake, .16); }
      if (p === app.me && app.scene === 'game') { if (ui.modal === 'gamble' && ui.gid === id) { ui.gres = { ok: win || lost === 'safe', text: text + '.' }; const [a, b] = wheelSpot(); if (win) confetti(a, b, 90); else shakeBox(); } else toast(text + '.', win ? 'good' : 'bad'); if (win) { tally('gwins'); if (e[7] === 5) tally('g5'); } } break; }
    case 'txt': say(x, z, e[3], e[4]); break;
    case 'combo': say(x, z, e[3], '#ffe27a'); ring(x, z, 1.6, '#ffe27a', .4); burst(x, .7, z, '#ffe27a', 9, 3); sfx('boom'); if (app.scene === 'game') plus('combos'); break;
    case 'die': { const boss = !!e[6], c = boss ? '#ffc53d' : TIER_COL[e[4] - 1] || '#ffffff'; if (boss || calm || app.scene !== 'game') { burst(x, .7, z, c, boss ? 150 : 8, boss ? 7 : 2.4, boss ? .22 : .13); burst(x, .6, z, '#3a3048', boss ? 40 : 4, 2, .13, { e: .2 }); } sfx(boss ? 'evo' : 'die'); if (app.scene !== 'game') break; plus('kills'); if (e[5] > 0) { if (boss || e[3] === 'gold') say(x, z, '+$' + money(e[5]), '#ffd66b', boss); if (boss || e[3] === 'gold' || Math.random() < .12) { const [a, b] = pageAt(x, .8, z); coins(a, b, boss ? 16 : e[3] === 'gold' ? 6 : 1); } } if (boss) { plus('bosses'); R.shake = .6; banner(`${e[6]} is down`, '', '#ffc53d'); flash(x, z, '#ffc53d', 10); ring(x, z, 6, '#ffc53d', 1, .2); column(x, z, '#ffc53d', 2, 12, 1.2); } break; }
    case 'boom': burst(x, .4, z, e[3], Math.round(8 + e[4] * 5), 1.6 + e[4] * 1.2, .15); ring(x, z, e[4], e[3], .3); flash(x, z, e[3], 2 + e[4] * 1.5); sfx('boom'); break;
    case 'pop': burst(x, e[2], e[3], e[4], 4, 1.6, .09); break;
    case 'shot': sfx('shot'); break;
    case 'zap': beamTo([e[1], e[2], e[3]], [e[4], e[5], e[6]], e[7], .16, .07, true); sfx('zap'); break;
    case 'beam': beamTo([e[1], e[2], e[3]], [e[4], e[5], e[6]], e[7], .14, .09); if (Math.random() < .4) burst(e[4], e[5], e[6], e[7], 1, 1.5, .08); break;
    case 'ray': beamTo([e[1], e[2], e[3]], [e[4], e[5], e[6]], e[7], .22, .1); break;
    case 'rail': case 'wavehit': beamTo([e[1], e[2], e[3]], [e[4], e[5], e[6]], e[7], .3, n === 'rail' ? Math.min(.24, e[8] || .2) : .5); for (let i = 1; i < 6; i++) { const k = i / 6; burst(e[1] + (e[4] - e[1]) * k, .7, e[3] + (e[6] - e[3]) * k, e[7], 3, 1.4, .1); } sfx('rail'); break;
    case 'cone': for (let i = 0; i < 9 && fx.bits.length < 700; i++) { const a = e[3] + (Math.random() - .5) * .9, v = e[4] / .5 * (.7 + Math.random() * .5); fx.bits.push({ x, y: 1.5, z, vx: Math.sin(a) * v, vy: -1.4 + Math.random(), vz: Math.cos(a) * v, t: 0, T: .42 + Math.random() * .12, s: .16 + Math.random() * .16, c: mixc(e[5], '#ffffff', Math.random() * .3), e: 1.3, g: 0 }); } sfx('cone'); break;
    case 'sky': column(x, z, e[3], .9 + e[4] * .5, 13, .45); ring(x, z, e[4], e[3], .35); burst(x, .3, z, e[3], 10, 2.4, .11); flash(x, z, e[3], 3); sfx('rail'); break;
    case 'ring': ring(x, z, e[3], e[4]); break;
    case 'bite': burst(x, .7, z, '#ffffff', 5, 1.6, .1); ring(x, z, .7 * e[3], e[4], .22); sfx('pop'); break;
    case 'suck': ring(x, z, e[3], e[4], .4); ring(x, z, e[3] * .6, '#ffffff', .25); sfx('zap'); break;
    case 'burst': burst(x, .9, z, '#cfeeff', 12, 2.2, .11); ring(x, z, e[3], '#bfe8ff', .3); sfx('pop'); break;
    case 'toot': dust(x, z, 8, 1.6); sfx('toot'); break;
    case 'nova': ring(x, z, e[3], e[4], .6, .22); ring(x, z, e[3] * .7, '#ffffff', .45); flash(x, z, e[4], e[3]); burst(x, .4, z, e[4], 40, e[3] * 1.5, .16, { up: .5 }); dust(x, z, 20, 4); R.shake = Math.max(R.shake, .16); sfx('boom'); break;
    case 'grab': ring(x, z, .8, e[4], .5, .3); burst(x, .4, z, e[4], 8, 1.6); break;
    case 'exec': say(x, z, 'Finished', '#ff8aa0'); ring(x, z, 1.1, '#ff4d6a', .3, .3); burst(x, 1, z, '#ff4d6a', 12, 3.4); break;
    case 'blink': ring(x, z, .9, '#5affea', .4, .2); burst(x, .8, z, '#5affea', 8, 1.6); break;
    case 'jack': { say(x, z, '+$' + money(e[3]), '#ffd66b', true); burst(x, 1, z, '#ffc53d', 14, 2.6, .14); if (app.scene === 'game') { const [a, b] = pageAt(x, 1, z); coins(a, b, 5); } sfx('coin'); break; }
    case 'splash': burst(x, .6, z, '#7fc8ff', 14, 2.6); sfx('splash'); break; case 'whoosh': sfx('whoosh'); break;
    case 'tide': fx.tide = 0; sfx('splash'); break;
    case 'shake': R.shake = Math.max(R.shake, e[1]); break;
    case 'ability': { const A = ABILITIES[e[3]]; banner(A.name, '', e[4]); sfx('ability'); R.shake = Math.max(R.shake, .25); column(x, z, e[4], 1.6, 14, 1); for (let i = 0; i < 3; i++) later(i * .12, () => ring(x, z, 8 + i * 7, e[4], 1, .035)); sweep(A.icon, w, e[4]); break; }
    case 'power': powered(e[2], e[3], e[4], w); if (app.scene === 'game' && (e[1] === app.me || app.local)) { if (have(e[2])) { profile.inv[e[2]]--; keep(); } tally('used'); } break;
    case 'wave': banner(`Round ${e[1]}`, e[2] ? `${e[2]} is coming` : '', e[2] ? '#ff4d6a' : '#ffffff'); sfx('wave'); if (ui.modal === 'bets') ui.modal = ''; break;
    case 'rule': toast(`The House says: ${e[1]}.`, '', icon('dice')); break;
    case 'boss': sfx('boss'); R.shake = .4; break;
    case 'skull': toast(`${e[3]}.`, 'bad', icon('skull')); say(x, z, 'Skull broken', '#ffc53d', true); ring(x, z, 3, '#ff4d6a', .7, .2); burst(x, 2, z, '#ffffff', 26, 4); R.shake = Math.max(R.shake, .3); sfx('shield'); break;
    case 'clear': cleared(e); break;
    case 'bet': if (e[1] === app.me) { ui.log.push(`<span class="${e[2] ? 'good' : 'bad'}">${e[2] ? '+' : '-'}$${money(e[4])}</span>`); toast(e[2] ? `${e[3]}: your bet won $${money(e[4])}.` : `${e[3]}: your bet lost $${money(e[4])}.`, e[2] ? 'good' : 'bad', icon('bet')); sfx(e[2] ? 'win' : 'bad'); if (e[2]) { coins(innerWidth * .4, innerHeight * .5, 10); tally('betw'); } } break;
    case 'leak': R.shake = Math.max(R.shake, .2); if (e[1] > 0) { say(e[2], e[3], '-' + e[1], '#ff4d6a', true); $('hurt').classList.remove('go'); void $('hurt').offsetWidth; $('hurt').classList.add('go'); const q = document.getElementById('c-life'); if (q && !calm) q.animate([0, -6, 6, -4, 4, 0].map(d => ({ translate: d + 'px 0' })), { duration: 300 }); } sfx('leak'); break;
    case 'slot': if (e[1] === app.me || app.local) { ui.slot = { rank: e[2], stat: e[3], amt: e[4] }; spinReels(e[2], e[3], e[4]); later(calm ? .05 : 2.25, () => { sfx(e[2] === 0 ? 'bad' : e[2] >= 4 ? 'evo' : 'win'); const b = document.getElementById('reels')?.getBoundingClientRect(); if (e[2] === 0) shakeBox(); else if (e[2] >= 3 && b) confetti(b.left + b.width / 2, b.top + b.height / 2, 30 + e[2] * 25); if (!b) toast(`${RANKS[e[2]][0]}: ${signed(e[4])} ${BUFFS.find(q => q[0] === e[3])![1]}.`, e[2] ? 'good' : 'bad'); }); if (e[2] === 0) tally('curses'); if (e[2] === 6) tally('divine'); } break;
    case 'wheel': if (e[1] === app.me) { const [, , r, m, win, st, ch] = e; ui.mres = null; moneyRing.at = performance.now(); moneyRing.r = r; spinWheel(r, ch, win, TUNE.wheelTime); later(TUNE.wheelTime + .05, () => { ui.mres = { ok: win, text: win ? `You won $${money(st * m)}.` : `You lost $${money(st)}.` }; sfx(win ? 'win' : 'lose'); if (ui.modal === 'wheel') { const [a, b] = wheelSpot(); if (win) { confetti(a, b, 60 + m * 14); coins(a, b, Math.min(24, 6 + m * 3), 'cash', 120); } else shakeBox(); } else toast(ui.mres.text, win ? 'good' : 'bad'); if (win && m === 10) tally('w10'); }); } break;
    case 'toast': toast(e[1] + (/[.!]$/.test(e[1]) ? '' : '.')); break;
    case 'won': case 'over': {
      countUp(); ui.modal = 'end'; app.placing = app.aim = ''; ui.again = ''; let back: any = null; if (n === 'over' && !app.net && !app.daily && w.tries > 0 && w.mark) { back = JSON.parse(w.mark); back.tries = w.tries - 1; back.lives = Math.max(back.lives, Math.ceil(w.diff.lives * TUNE.tryLives)); ui.again = JSON.stringify(back); }
      if (!app.net && !app.daily && !app.local) { profile.game = back; keep(); } if (n === 'won') { if (w.mode.id !== 'sandbox') tally('wins'); sfx('evo'); sfx('plat'); party(); } else { sfx('lose'); R.shake = .5; } break; }
  }
}
function party() { for (let i = 0; i < 6; i++) later(i * .4, () => confetti(innerWidth * (.15 + Math.random() * .7), innerHeight * .75, 60, 900)); }
function shakeBox() { const m = document.querySelector('.modal'); if (m && !calm) m.animate([0, -9, 9, -6, 6, -3, 0].map(d => ({ translate: d + 'px 0' })), { duration: 380 }); }
function countUp() { for (const k in count) tally(k, count[k]); count = {}; }
/** The end of a round: pay out, save the game, and see whether the daily challenge is done. */
function cleared(e: Ev) {
  const w = app.world!, real = w.mode.id !== 'sandbox', got = real ? Math.ceil(e[3] * (1 + .08 * perkLv('plat'))) : 0; countUp(); earn(got); ui.earned += got; sfx('clear'); toast(`Round ${e[1]} cleared. +$${money(e[2])}${got ? ` and ${got} platinum` : ''}.`, 'good', icon('check')); const r = $('gl').getBoundingClientRect(); coins(r.left + r.width / 2, r.top + r.height * .4, 8, 'cash', 80); if (got) { later(.2, () => coins(r.left + r.width / 2, r.top + r.height * .4, Math.min(12, 2 + got / 4), 'plat', 80)); sfx('plat'); }
  if (real) { clearedRound(w); app.streak = e[4] ? 0 : app.streak + 1; record('clean', app.streak); }
  if (ui.repeat && w.phase === 'prep' && !w.auto) issue({ t: 'bet', b: ui.betType, stake: Math.floor(w.betCap() * ui.betPart) });
  if (app.daily && e[1] >= DAILY.rounds) { ui.modal = 'end'; if (profile.daily !== today()) { profile.daily = today(); earn(DAILY.plat); ui.earned += DAILY.plat; tally('dailies'); } party(); sfx('plat'); }
  else if (!app.net && !app.local && !app.daily && w.phase !== 'won') { profile.game = JSON.parse(JSON.stringify(w.save())); keep(); }
}
/** Something that washes over the whole map. */
function sweep(ic: string, w: World, c: string) { const all = w.enemies.slice(0, 40); if (ic === 'flame' || ic === 'rocket') all.forEach((e, i) => later(i * .02, () => { burst(e.x, .5, e.z, '#ff8a2a', 8, 2.4); column(e.x, e.z, '#ff6a1f', .8, 5, .5); })); else if (ic === 'snow' || ic === 'clock') all.forEach(e => burst(e.x, .8, e.z, '#bfeeff', 8, 2)); else if (ic === 'sun') all.forEach(e => column(e.x, e.z, '#fff3b0', .8, 10, .8)); else if (ic === 'bolt') w.towers.forEach(t => { column(t.x, t.z, '#ffe14a', .9, 5, .7); ring(t.x, t.z, 1.8, '#ffe14a', .6); }); else all.forEach(e => burst(e.x, .8, e.z, c, 5, 2)); }
function powered(k: string, x: number, z: number, w: World) {
  const P = PW[k]; sfx(k === 'freeze' || k === 'glue' ? 'splash' : k === 'shock' || k === 'roller' ? 'whoosh' : P.wave ? 'ability' : 'buy'); if (P.wave) banner(P.name, '', '#ffc53d');
  if (k === 'strike') { w.enemies.slice(0, 40).forEach((e, i) => later(i * .03, () => { column(e.x, e.z, '#ff5a3a', 1, 14, .5); burst(e.x, .4, e.z, '#ff8a3a', 10, 3); })); R.shake = .5; } else if (k === 'shock') { for (let i = 0; i < 4; i++) later(i * .12, () => ring(0, 0, 24, '#8fe0ff', .9, .06)); R.shake = .4; } else if (P.wave) sweep(P.icon, w, '#ffc53d');
  if (P.aim) { ring(x, z, 2, '#ffc53d', .6, .2); dust(x, z, 14, 2.6); burst(x, .5, z, '#ffc53d', 14, 2.4); }
}

// ---- doing things. Every player action goes through here, so a guest's reach the host.
function issue(c: any): boolean { const w = app.world; if (!w) return false; c.p = app.me; if (guest()) { app.net!.send({ c }); return true; } return runCmd(c, true); }
function runCmd(c: any, mine: boolean): boolean { if (c.t === 'speed') { app.speed = app.speed % 3 + 1; return true; } const er = app.world!.apply(c); if (er) { if (mine) refuse(er); else app.net!.send({ er }); } return !er; }
function refuse(why: string) { toast(why + '.', 'bad'); sfx('bad'); nope(); refused = 0; }
function select(id: number) { if (id !== app.sel) { ui.fuse = []; if (id) sfx('pick'); else if (app.sel) sfx('close'); } app.sel = id; const v = feels.get(id); if (v) v.sel = 0; }
function openBox(m: string) { if (ui.modal === m) return; ui.modal = m; ui.gres = ui.mres = null; if (m === 'slots') ui.slot = null; sfx('open'); ui.tip = ''; }
function startGame(map: string, nP: number, o: Partial<GameOpt> = {}, seed = (Date.now() % 1e9) | 0, from?: World) {
  const w = app.world = from || new World(map, nP, seed, o); app.daily = !!w.opt.daily; app.sel = 0; app.placing = app.aim = ''; app.speed = 1; app.streak = 0; app.hover = null; acc = 0; ui.modal = ''; ui.tray = false; ui.earned = 0; ui.log = []; ui.fuse = []; ui.slot = ui.gres = ui.mres = null; wheel.spin = null; reelsDone = 0; waveKey = ''; timers = []; count = {};
  clearFx(); arriving = true; loadMap(w); cam.z = 1; cam.x = cam.y = 0; cam.t = 0; const g = w.roads[0].at(outIn(w.roads[0], 1)); cam.from = [g.x, g.z]; go('game'); if (app.net && app.net.host) app.net.send({ start: { map, o: w.opt, seed } });
}
const myGame = (): Partial<GameOpt> => ({ diff: ui.diff, mode: ui.mode, perks: [profile.perks, app.net ? app.pal : profile.perks] });
let shown = '';
function loadMap(w: World) { const m = w.map; if (shown !== m.id) { shown = m.id; const [a, b] = paintMap(m, w.roads); R.ground(a, b); const dim = m.mech === 'dark' || m.mech === 'grotto'; R.sunC = m.theme.sun.map((q, i) => dim ? q + .25 : q * .75 + [.42, .38, .32][i]) as V3; R.amb = m.theme.amb.map((q, i) => dim ? q + .14 : q * .5 + [.3, .31, .36][i]) as V3; R.fog = [0, 0, 0]; R.gloss = ({ tile: .9, metal: .7, ice: 1, swamp: .35, rock: .25, grass: .06, sand: .1 } as Record<string, number>)[m.theme.pattern]; } scenery(w); }
function scenery(w: World) { R.clearStatic(); R.table = w === demo; live = placeProps(R.spen, w.map, w, R.table); }
function go(s: string) {
  const was = app.scene; app.scene = s; document.body.className = s === 'game' ? 'in' : 'out'; if (s !== 'game') { ui.modal = ''; if (s !== 'coop' || was === 'game') { if (!demo) demo = makeDemo(); clearFx(); loadMap(demo); } } ui.tip = ''; app.dirty = true; for (const id of ['side', 'hud', 'dock']) if (s !== 'game') patch(id, ''); ui.drawer = false; shell(); layout();
}
/** Change scene behind a closing and opening shutter. */
function travel(f: () => void) { sfx('whoosh'); wipe(f); }
function quit() { ui.modal = ''; if (app.net) { app.net.close(); app.net = null; } app.world = null; app.me = 0; app.local = false; flush(); go('menu'); }
/** Is the tower menu tucked away? It slides back over the map when asked for, or when a tower is chosen. */
const wide = () => app.scene === 'game' && !profile.pinned, drawer = () => wide() && !app.placing && !app.aim && (ui.drawer || !!app.sel);
function shell() { const c = document.body.classList; c.toggle('wide', wide()); c.toggle('drawer', drawer()); c.toggle('card', app.scene === 'game' && !!app.world && !!app.sel && !!app.world.tw(app.sel)); }
function layout() { const r = $('stage').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); const hh = r.height * d, g = profile.set.gfx === 'fast' ? 2 : profile.set.gfx === 'sharp' ? 0 : app.low; R.resize(r.width * d, hh, g ? Math.round(Math.min(Math.max(hh, TUNE.sharp), hh * 2) * [1, .72, .5][g]) : 0); const ov = $('ov') as HTMLCanvasElement; ov.width = r.width * d; ov.height = r.height * d; if (app.scene !== 'game') { R.zoom = 1; R.pan = [0, 0]; } R.fit(Math.min(.14, 62 / r.height), Math.min(.12, 58 / r.height)); }

// ---- the battle going on behind the menus
let demo: World | null = null;
function makeDemo() {
  const w = new World('plaza', 1, 5), spots: number[][] = []; w.round = 12; w.phase = 'wave'; w.lives = 1e9;
  // towers stand along the road at the back and the sides, so the middle stays clear for the buttons
  for (let x = -18; x <= 18; x += .5) for (let z = -10; z <= 6; z += .5) { const d = w.roads[0].dist(x, z); if (d > 1.7 && d < 2.8 && Math.hypot(x, z) > 5.4 && !(z > 1 && Math.abs(x) < 8) && spots.every(q => Math.hypot(q[0] - x, q[1] - z) > 4.1)) spots.push([x, z]); }
  const ks: [string, number[]][] = [['frost', [0, 0]], ['fire', [0, 1]], ['gale', [0]], ['cards', [0]], ['storm', [0]], ['prism', [1]], ['bandit', [0]], ['bubble', [0]], ['train', [0]], ['knight', [1]], ['light', [0]], ['thorn', [1]], ['hawk', [0]], ['tide', [0]]];
  spots.slice(0, ks.length).forEach(([x, z], i) => w.addTower(ks[i][0], x, z, 0, 8 + i, ks[i][1], 0)); w.syncUnits(); w.ev = []; return w;
}
function tickDemo(dt: number) {
  const w = demo!; w.lives = 1e9; w.phase = 'wave'; if (w.enemies.length < 16 && Math.random() < dt * 1.6) { const ks = Object.keys(ZOMBIES).filter(k => k !== 'titan'), e = w.spawn(ks[Math.floor(Math.random() * ks.length)], 1 + Math.floor(Math.random() * 6)); e.hp = e.max = 900; e.gold = 0; } w.queue = [{ k: 'walker', tier: 1, t: 1e9 }]; w.tick(dt);
  const was = muted; muted = true; const ev = w.ev; w.ev = []; const keepEv = ['zap', 'beam', 'ray', 'rail', 'wavehit', 'ring', 'nova', 'boom', 'pop', 'cone', 'sky', 'grab', 'die', 'blink']; app.world = w; for (const e of ev) if (keepEv.includes(e[0])) onEvent(e); app.world = null; muted = was;
}

// ---- the camera
const cam = { z: 1, x: 0, y: 0, t: 9, from: [0, 0] };
function runCam(dt: number) {
  if (app.scene !== 'game') return; if (calm) cam.t = 9; if (cam.t < 2.2) { cam.t += dt; const k = clamp((cam.t - .35) / 1.8), u = k * k * (3 - 2 * k); R.zoom = 2 - u; R.pan = [cam.from[0] * (1 - u), cam.from[1] * (1 - u)]; R.view(); return; }
  const hx = TUNE.mapX * (1 - 1 / cam.z), hz = TUNE.mapZ * (1 - 1 / cam.z); cam.x = clamp(cam.x, -hx, hx); cam.y = clamp(cam.y, -hz, hz); const k = 1 - Math.pow(.00002, dt); R.zoom += (cam.z - R.zoom) * k; R.pan = [R.pan[0] + (cam.x - R.pan[0]) * k, R.pan[1] + (cam.y - R.pan[1]) * k];
  // when a card slides over the tower that was just chosen, the map moves aside so the tower can still be seen
  const t = app.scene === 'game' && app.world && app.sel && !app.placing && !app.aim ? app.world.tw(app.sel) : undefined, W = $('gl').clientWidth; let aside = 0; if (t) { const u = (R.project(t.x + 1, 0, t.z)[0] - R.project(t.x, 0, t.z)[0]) * W; aside = Math.max(0, (R.project(t.x, 0, t.z)[0] * W + R.slide * u - ($('side').offsetLeft - $('stage').offsetLeft - 70)) / u); } R.slide += (aside - R.slide) * (calm ? 1 : Math.min(1, dt * 7)); R.view();
}

// ---- drawing the battle
function orbiter(p: Pen, k: string, x: number, y: number, z: number, a: number, t: number, c: string | V3) {
  p.at(x, y, z, -a, 1.25); switch (k) {
    case 'blade': p.ry(t * 14); p.put('cyl', 0, 0, 0, .5, .07, .5, '#dfe6ff', .2); for (let i = 0; i < 6; i++) { p.ry(1.0472); p.push().move(.3, 0, 0).rz(-1.57).rx(.3); p.put('pyr', 0, .06, 0, .18, .26, .06, '#ffffff', .3); p.pop(); } p.put('cyl', 0, 0, 0, .18, .1, .18, c, 1); break;
    case 'dice': p.rx(t * 3).rz(t * 2.2); dieBlock(p, .62, '#ff3db8', .35); break; case 'earth': p.rx(t * 4); ballAt(p, .36, '#9a7e54', '#6f5836'); break; case 'frost': p.put('gem', 0, 0, 0, .4, .8, .4, '#bff2ff', .6); break; case 'swarm': p.ry(1.57); flierAt(p, t * 2, { body: '#ffc23a', wing: '#e8f8ff', head: '#3a2a10', eye: '#ff6a3a' }); break; case 'cards': p.ry(t * 4); cardFace(p, .42, true, .5); break; case 'grave': skullAt(p, .44, '#7fffc8'); break;
    case 'thorn': p.rx(t * 3); p.put('gem', 0, 0, 0, .44, .44, .44, '#3fae52', .2); for (let i = 0; i < 4; i++) { p.rx(1.571); p.put('pyr', 0, .3, 0, .12, .2, .12, '#b8ff9a', .4); } break; case 'magnet': p.rx(1.57); gearAt(p, .34, '#9aa0ae', '#ff5a4a', t * 5); break; case 'knight': p.rx(1.4); swordAt(p, .9, '#ffd24a', .2); break; default: p.ry(t * 3); p.put('gem', 0, 0, 0, .42, .6, .42, c, 1.1);
  }
}
function drawWorld(w: World, dt: number) {
  const t = clock, T = w.map.theme, p = R.pen, play = app.scene === 'game', dark = w.map.mech === 'dark'; R.begin(); R.time = t; R.fov = play ? TUNE.viewFov : .62; let lamps = 0;
  if (w.map.mech !== 'grotto') for (const [x, z] of w.lamps) { if (w.towers.some(q => Math.hypot(q.x - x, q.z - z) < 1.15)) continue; R.orb(x, 1.7, z, .9, T.lamp, dark ? .26 : .1); if (dark) R.glow(x, z, 1.7, T.lamp, .12); if (lamps++ < 11) R.light(x, 1.6, z, dark ? 5.5 : 3.5, T.lamp, dark ? 2.2 : .45); }
  for (const [k, x, z, s, yaw] of live) drawProp(p, k, x, z, s, yaw, T, t);
  for (const f of fx.flashes) { f.t += dt; R.light(f.x, 1.2, f.z, f.r * 1.6, f.c, 1.6 * Math.max(0, 1 - f.t / .3)); } fx.flashes = fx.flashes.filter(f => f.t < .3);
  for (const z of w.zones) { if (z.kind === 'spikes' && !guest()) { const q = z as any; if (q.born === undefined || q.born > t) q.born = t; } drawZone(p, z, t); if ((z.kind === 'pool') && R.lights.length < 24) R.light(z.x, .6, z.z, 3, TD[z.k] ? TD[z.k].color : '#ff6a1f', .7); }
  for (const it of w.items) { drawItem(p, it, t, T); if (it.kind === 'shroom' && it.n > 0 && R.lights.length < 22) R.light(it.x, 1.2, it.z, 5, '#7affd8', 1.2); }
  for (const m of w.movers) drawMover(p, m, t); for (const u of w.units) { const tw = u.kind === 'turret' ? undefined : w.tw(u.tw), pt = tw && tw.parts[u.i]; drawUnit(p, u, t, pt ? w.color(pt) : '#ff9a4d', pt ? pt.evo : []); }
  // towers
  for (const o of w.towers) {
    const v = feels.get(o.id), pt = o.parts[0], c = w.color(pt); if (v && v.drop < 0) continue; const was = v && v.evo < MORPH; p.flash = v && v.evo > MORPH - .2 && v.evo < MORPH + .14 ? 1 : 0;
    if (o.ult) drawUlt(p, o, t); else drawTower(p, pt.k, was ? v!.was : pt.evo, o.x, o.z, o.aim, t, o.fire, 1, 0, v ? poseOf(v, o) : undefined); p.flash = 0;
    // towers that stand close together share their glow, so a packed corner does not wash out to white
    let near = 0; for (const q of w.towers) if (q !== o && Math.hypot(q.x - o.x, q.z - o.z) < 4) near++; const dim = 1 / (1 + .3 * near);
    R.glow(o.x, o.z, 1.7, c, .06 * dim); if (w.players.length > 1) R.ring(o.x, o.z, 1.2, o.p ? '#ff8ad0' : '#8ad8ff', .4, .1, 0); if (o.fire > 0) R.orb(o.x, 2.4, o.z, .7, c, .14 * dim); if (R.lights.length < 25) R.light(o.x, 2, o.z, 3.4, c, (o.fire > 0 ? .35 : .12) * dim);
    if (o.jam > 0) { R.ring(o.x, o.z, 1.3, '#ff3b4e', 1, .12, 8); R.orb(o.x, 2.2, o.z, .6, '#ff3b4e', .5 + .5 * Math.sin(t * 20)); } if (o.boost > 0 || w.over > 0) { R.ring(o.x, o.z, 1.3 + Math.sin(t * 9) * .1, '#ffe14a', .9, .12); if (Math.random() < dt * 6) burst(o.x, .4, o.z, '#ffe14a', 1, 1, .08, { g: -3 }); } if (o.lock > 0) R.ring(o.x, o.z, 1.5, '#ffc53d', 1, .12, 6);
    o.parts.forEach((q, i) => { const s = w.stats(o, i), qc = w.color(q); for (let j = 0; j < s.orb; j++) { const a = w.time * 2.2 + j * TAU / s.orb, r = 1.75 + s.orb * .06, x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; orbiter(p, q.k, x, .85, z, a, t, qc); R.orb(x, .85, z, .7, qc, .25); } for (let j = 0; j < s.spin; j++) { const a = w.time * .9 + j * TAU / s.spin, L = s.atk === 'snipe' ? 6 : s.range * 1.1, b: V3 = [o.x + Math.cos(a) * L, .7, o.z + Math.sin(a) * L], f: V3 = [o.x, 2.1, o.z]; p.line(f, b, .16, qc, 1.8); p.line(f, b, .07, '#ffffff', 1.2); R.orb(...b, .7, qc, .6); } });
  }
  for (const g of gone) { g.a += dt; const k = g.a / .4, pt = g.t.parts[0]; if (k < 1 && !g.t.ult) drawTower(p, pt.k, pt.evo, g.t.x, g.t.z, g.t.aim, t, 0, Math.max(.02, 1 - k * k), 0, { y: k * 1.4, w: 1 - k * .4, h: 1 + k * .3, spin: k * k * 9, tilt: k * .3 }); } gone = gone.filter(g => g.a < .4);
  // the ring round the chosen tower
  const sel = play ? w.tw(app.sel) : undefined; if (sel) { const s = w.stats(sel, 0), v = feels.get(sel.id), k = v && !calm ? easeBack(v.sel / .35) : 1, c = w.color(sel.parts[0]); if (s.atk !== 'snipe' || s.adm || s.asp) { R.ring(sel.x, sel.z, s.range * k, c, .9, .04, 0); R.glow(sel.x, sel.z, s.range * k, c, .07); } R.ring(sel.x, sel.z, 1.3 + Math.sin(t * 4) * .06, '#ffffff', 1, .1, 6); }
  // zombies
  for (const e of w.enemies) {
    const o = e as any; if (o.nx !== undefined) { e.x += (o.nx - e.x) * Math.min(1, dt * 14); e.z += (o.nz - e.z) * Math.min(1, dt * 14); } if (Math.abs(e.x) > TUNE.gateX + 1.1 || Math.abs(e.z) > TUNE.gateZ + 1.1) continue; const a = zSeen.get(e.id)?.a ?? 9, pop = calm ? 1 : easeBack(a / (e.boss ? .8 : .35)), lift = e.lift > 0 ? Math.sin(Math.min(1, e.lift * 2) * Math.PI / 2) * .9 : 0;
    drawZombie(p, e, t * (play ? app.speed : 1), { s: Math.max(.05, pop), y: lift, spin: e.bub > 0 ? Math.sin(t * 2 + e.id) * .8 : e.lift > 0 && e.k !== 'flyer' ? t * 5 : 0 }); if (e.under > 0) continue; if (e.bub > 0) R.bubble(e.x, .8 * e.size + lift, e.z, 1.05 * e.size + .1, '#bfe6ff', 1.3); const g = e.k === 'gold' ? '#ffd24a' : TIER_COL[e.tier - 1] || '#ffffff'; R.ring(e.x, e.z, .5 * e.size, e.boss ? '#ff3b4e' : g, e.boss ? 1 : .16, .14, e.boss ? 10 : 0);
    if (e.boss) { if (R.lights.length < 28) R.light(e.x, 2, e.z, 6, g, 2); R.glow(e.x, e.z, 3, '#ff3b4e', .4); } if (e.k === 'gold') R.orb(e.x, .8, e.z, 1, '#ffd24a', .4); if (e.stunT > 0 && !(e.iceT > 0)) for (let i = 0; i < 3; i++) { const q = t * 5 + i * 2.1; R.orb(e.x + Math.cos(q) * .4 * e.size, 1.7 * e.size, e.z + Math.sin(q) * .4 * e.size, .2, '#ffe14a', .9); } if (e.shield > 0) R.orb(e.x, .8 * e.size, e.z, 1.1 * e.size, '#4aa8ff', .3); if (e.vulT > 0) R.ring(e.x, e.z, .75 * e.size, '#ff8a2a', .7, .16, 4);
  }
  for (const d of zDead) {
    // a quick swell, then it bursts into a handful of blocks
    d.a += dt; const k = d.a / .1, e = d.e, z = e.size; if (k < 1) { drawZombie(p, { ...e, hurt: .12 }, 0, { s: 1 + .22 * k, h: 1 - .12 * k }); continue; } if (d.way) continue; d.way = 1;
    const g = e.k === 'gold' ? '#ffd24a' : TIER_COL[e.tier - 1] || '#ffffff', n = e.boss ? 0 : Math.min(16, Math.round(8 * Math.sqrt(z))); burst(e.x, .6 * z, e.z, '#6fc7ba', n, 2.2, .25 * Math.sqrt(z), { e: .15, up: 1.3 }); burst(e.x, .6 * z, e.z, '#3d4a6a', n / 2, 1.9, .22 * Math.sqrt(z), { e: .1, up: 1.2 }); burst(e.x, .8 * z, e.z, g, 5, 1.8, .1, { e: 1.6, g: 5 }); ring(e.x, e.z, .75 * z, g, .28, .09);
  } zDead = zDead.filter(d => !d.way);
  // shots and effects
  for (const s of w.shots) { if (s.t < 0 || s.y === undefined) continue; drawShot(p, s, t); if (Math.random() < .5 && fx.bits.length < 500) { const c = s.c || TD[s.k]?.color || '#ffffff'; fx.bits.push({ x: s.x, y: s.y, z: s.z, vx: 0, vy: .2, vz: 0, t: 0, T: .25, s: .09, c: rgb(c), e: 1.5, g: 2 }); } }
  for (const h of w.holes) { const k = Math.min(1, h.t * 2); p.at(h.x, .5, h.z, 0); p.put('gem', 0, 0, 0, .9 * k, .9 * k, .9 * k, '#020005', 0); R.ring(h.x, h.z, h.r * k, '#b06bff', 1.1, .25, 0, .1); for (let i = 0; i < 3; i++) R.ring(h.x, h.z, h.r * ((1 - (t * 1.2 + i / 3) % 1)) * k + .1, '#8a3dff', .8, .12, 5, .08); if (R.lights.length < 28) R.light(h.x, 1, h.z, 4, '#8a3dff', 3); }
  for (const b of fx.bits) { b.t += dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .05) { b.y = .05; b.vy *= -.4; b.vx *= .7; b.vz *= .7; } if (b.g < 4) { const k = Math.pow(.08, dt); b.vx *= k; b.vz *= k; } const s = b.s * (1 - b.t / b.T); p.at(b.x, b.y, b.z, b.t * 8); p.box(0, 0, 0, s, s, s, b.c, b.e); } fx.bits = fx.bits.filter(b => b.t < b.T);
  for (const l of fx.lines) { l.t += dt; const k = 1 - l.t / l.T; if (k <= 0) continue; if (l.zig) { let q = l.a; const n = 5; for (let i = 1; i <= n; i++) { const u = i / n, j = i < n ? .35 : 0, v: V3 = [l.a[0] + (l.b[0] - l.a[0]) * u + (Math.random() - .5) * j, l.a[1] + (l.b[1] - l.a[1]) * u + (Math.random() - .5) * j, l.a[2] + (l.b[2] - l.a[2]) * u + (Math.random() - .5) * j]; p.line(q, v, l.w, l.c, 2.5); q = v; } } else { p.line(l.a, l.b, l.w * k, l.c, 2); p.line(l.a, l.b, l.w * k * .45, '#ffffff', 1.6); } R.orb(...l.b, .6, l.c, .7 * k); } fx.lines = fx.lines.filter(l => l.t < l.T);
  for (const q of fx.rings) { q.t += dt; const k = q.t / q.T; if (k < 1) R.ring(q.x, q.z, q.r * (.2 + .8 * easeOut(k)), q.c, 1.2 * (1 - k), q.w); } fx.rings = fx.rings.filter(q => q.t < q.T);
  for (const q of fx.cols) { q.t += dt; const k = q.t / q.T; if (k < 1) R.beam(q.x, q.z, q.w * (1 - k * .5), q.h * easeOut(k * 2.4), q.c, .9 * (1 - k)); } fx.cols = fx.cols.filter(q => q.t < q.T);
  // gates, portals and each map's own trick
  for (const Q of w.roads) { const s = Q.at(outIn(Q, 1)); R.light(s.x, 1.5, s.z, 4, '#ff3b4e', .4); if (Q.lines.length > 1) for (const q of [Q.lines[0][Q.lines[0].length - 1], Q.lines[1][0]]) { R.beam(q[0], q[1], 1.1, 4, '#b04dff', .8); R.ring(q[0], q[1], 1.1, '#c77dff', 1, .3, 6); } const e = Q.at(outIn(Q, -1));  }
  if (play && w.phase === 'prep') for (const g of w.gates(w.round + 1)) { const Q = w.roads[g], d0 = outIn(Q, 1); for (let i = 0; i < 4; i++) { const k = (t * .5 + i / 4) % 1, q = Q.at(d0 + .6 + k * 6); R.ring(q.x, q.z, .34, '#ff5a72', 1.1 * Math.sin(k * Math.PI), .5); } }
  trick(w, t, dt);
  // what is about to be placed
  if (play && app.hover && app.placing) {
    const D = TD[app.placing], [hx, hz] = app.hover, ok = w.canPlace(hx, hz) && w.players[app.me].cash >= w.cost(app.placing, app.me), k = Math.min(1, dt * 24), lean = clamp((hx - ghost[0]) * .35, -.4, .4); ghost = [ghost[0] + (hx - ghost[0]) * k, ghost[1] + (hz - ghost[1]) * k]; const no = refused < .4 && !calm ? Math.sin(refused * 50) * .16 * (1 - refused / .4) : 0, x = ghost[0] + no, z = ghost[1], r = rawStats(app.placing, []).range;
    p.tint = ok ? null : rgb('#ff2030'); drawTower(p, app.placing, [], x, z, 0, t, 0, 1, 0, { y: .3 + Math.sin(t * 5) * .09, w: 1, h: 1, spin: 0, tilt: -lean }); p.tint = null; const c = ok ? D.color : '#ff3b4e'; if (D.atk !== 'snipe') { R.ring(x, z, r, c, 1, .05); R.glow(x, z, r, c, .12); } R.ring(x, z, 1.1, c, 1, .12, 8);
  } else if (play && app.hover && app.aim) {
    const P = PW[app.aim]; let [x, z] = app.hover, ok = true; if (P.aim === 'road') { let best = 9; for (const Q of w.roads) { const q = Q.near(app.hover[0], app.hover[1]); if (q.q < best) { best = q.q; const s = Q.at(q.d); x = s.x; z = s.z; } } ok = best < 1.7; } else if (P.aim === 'field') ok = w.canPlace(x, z); else { const o = w.towers.find(q => q.p === app.me && Math.hypot(q.x - x, q.z - z) < 1.3); ok = !!o; if (o) { x = o.x; z = o.z; } }
    const c = ok ? '#ffc53d' : '#ff3b4e', r = P.id === 'totem' ? 4.5 : P.id === 'sentry' ? 4 : P.id === 'glue' ? 1.9 : 1.3; R.ring(x, z, r + Math.sin(t * 6) * .06, c, 1.1, .1, 8); R.glow(x, z, r, c, .25); R.beam(x, z, .7, 3, c, .5); if (P.aim === 'tower') for (const o of w.towers) if (o.p === app.me) R.ring(o.x, o.z, 1.5, '#ffc53d', .6, .1, 6);
  }
  for (let i = 0; i < 12; i++) { const q = (t * .06 + i * .137) % 1; R.orb(Math.sin(i * 12.9) * 19, .3 + q * 4, Math.cos(i * 7.7) * 13 + Math.sin(t + i) * .4, .13, T.glow, .3 * Math.sin(q * 3.14)); }
  R.shake *= Math.pow(.02, dt); if (R.shake < .004 || !profile.set.shake) R.shake = 0; if (!calm) for (let i = 0; i < 10; i++) { const a = i * 2.399, r = 4 + (i * 7.3) % 22, x = Math.cos(a + t * .03) * r * 1.1 + Math.sin(t * .4 + i) * .6, z = Math.sin(a + t * .03) * r * .8, y = 1 + (i % 5) * .6 + Math.sin(t * .7 + i * 2) * .5; R.orb(x, y, z, .16, i % 3 ? T.glow : T.lamp, .35 + .35 * Math.sin(t * 1.7 + i * 3)); }
  R.render();
}
/** The moving part of each map's special rule. */
function trick(w: World, t: number, dt: number) {
  const p = R.pen, m = w.map;
  if (m.mech === 'clock') { const a = w.time * .9 * w.clockRate(); for (const [l, q, c] of [[2.1, a, '#ffd98a'], [1.4, a * .2, '#ffffff']] as [number, number, string][]) p.line([0, .1, 0], [Math.sin(q) * l, .1, 0 - Math.cos(q) * l], .1, c, 1.2); R.ring(0, 0, 2.5, '#ffb347', .8, .05, 12); }
  if (m.mech === 'magma' && w.vent < 1.2 && w.phase === 'wave') R.glow(0, 0, 18, '#ff3a0a', .15 + .1 * Math.sin(t * 16));
  for (const [x, z, r] of m.discs || []) { const a = -w.turn * Math.PI / 3; for (let i = 0; i < 24; i++) { const q = i * TAU / 24 + a; p.at(x + Math.cos(q) * (r + .2), .1, z + Math.sin(q) * (r + .2), -q); p.box(0, 0, 0, .5, .22, .34, i % 2 ? '#a8743a' : '#8a5a2a'); } if (w.turn > 0) R.ring(x, z, r, m.theme.glow, 1, .06, 12); }
  if (m.mech === 'belts') for (const Q of w.roads) for (let d = 1; d < Q.total - 1; d += 2.4) { const fast = w.belt(d) > 1, q = Q.at(Math.min(Q.total - .5, d + (t * (fast ? 2.2 : .8)) % 2.4)); R.glow(q.x, q.z, .55, fast ? '#3dffb0' : '#ff9a3d', .55); }
  if (fx.tide < 2.6) { fx.tide += dt; const k = fx.tide / 2.6, z = 18 - Math.sin(k * Math.PI) * 15; for (let i = -38; i <= 38; i++) { const q = z + Math.sin(i * .6 + t * 3) * .5; p.at(i, .2, q, 0); p.box(0, 0, 0, 1.05, .4 * Math.sin(k * Math.PI) + .06, .5, i % 2 ? '#eaf6ff' : '#8fd0ff', .5); R.glow(i, q + 1.6, 2.6, '#2f7fd0', .22); } }
}
const FONT = '"Avenir Next","Segoe UI",system-ui,sans-serif';
function drawOverlay(w: World, dt: number) {
  const cv = $('ov') as HTMLCanvasElement, c = cv.getContext('2d')!, W = cv.width, H = cv.height, u = W / Math.max(1, cv.clientWidth) * clamp(R.zoom, 1, 1.5); c.clearRect(0, 0, W, H); if (app.scene !== 'game') return; const at = (x: number, y: number, z: number) => { const [a, b] = R.project(x, y, z); return [a * W, b * H]; }; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const e of w.enemies) { const hp = zSeen.get(e.id)?.hp ?? e.hp; if (e.boss || (hp >= e.max * .999 && e.shield <= 0) || e.x < -90 || e.under > 0) continue; const [x, y] = at(e.x, 1.9 * e.size + (e.k === 'flyer' ? 1 : 0), e.z), bw = 26 * u * Math.sqrt(e.size); c.fillStyle = '#0c0d15d0'; c.beginPath(); c.roundRect(x - bw / 2 - u, y - u, bw + 2 * u, 5 * u, 3 * u); c.fill(); c.fillStyle = TIER_COL[e.tier - 1] || '#ffffff'; c.fillRect(x - bw / 2, y, bw * clamp(hp / e.max), 3 * u); if (e.shield > 0) { c.fillStyle = '#6ab8ff'; c.fillRect(x - bw / 2, y - 3 * u, bw * e.shield / e.smax, 2 * u); } }
  for (const t of w.towers) { const v = feels.get(t.id); if (v && v.drop < FALL) continue; const gt = t.p === app.me && w.gate(t); if (!gt && t.id !== app.sel && t.id !== app.hoverTower) continue; const [x, y] = at(t.x, 0, t.z + 1.1), s = gt ? 'Evolve' : t.ult ? 'Ultimate' : String(t.lvl); c.font = `700 ${11 * u}px ${FONT}`; const bw = c.measureText(s).width + 12 * u, lift = gt && !calm ? Math.abs(Math.sin(clock * 5)) * 4 * u : 0; c.fillStyle = gt ? '#ffc53d' : '#12141fd9'; c.beginPath(); c.roundRect(x - bw / 2, y - 8 * u - lift, bw, 16 * u, 8 * u); c.fill(); c.fillStyle = gt ? '#2a1c00' : '#f2f4fb'; c.fillText(s, x, y + .5 * u - lift); }
  const hov = app.hover && !app.placing && !app.aim && app.hoverTower ? w.tw(app.hoverTower) : null; if (hov && hov.id !== app.sel) { const n = hov.ult ? 'Ultimate' : towerName(hov.parts[0].k, hov.parts[0].evo), [x, y] = at(hov.x, 3.6 + hov.parts[0].evo.length * .5, hov.z); c.font = `700 ${13 * u}px ${FONT}`; const bw = c.measureText(n).width + 22 * u; c.fillStyle = '#12141fe8'; c.beginPath(); c.roundRect(x - bw / 2, y - 13 * u, bw, 26 * u, 8 * u); c.fill(); c.fillStyle = '#f2f4fb'; c.fillText(n, x, y + u); }
  // the zombie under the mouse says what it is and how much it has left
  app.hoverZ = 0; if (app.hover && !app.hoverTower && !app.placing && !app.aim) { const b = cv.getBoundingClientRect(), mx = (lastX - b.left) * W / b.width, my = (lastY - b.top) * H / b.height; let best = 20 * u, pick: Enemy | null = null; for (const e of w.enemies) { if (e.x < -90 || e.under > 0) continue; const [x, y] = at(e.x, .8 * e.size, e.z), d = Math.hypot(x - mx, y - my) / Math.sqrt(e.size); if (d < best) { best = d; pick = e; } }
    if (pick) { const e: Enemy = pick, n = e.boss || ZOMBIES[e.k].name, h = `${money(Math.max(1, Math.ceil(e.hp + Math.max(0, e.shield))))} health`, [x, y] = at(e.x, 2.5 * e.size + (e.k === 'flyer' ? 1 : 0), e.z); app.hoverZ = e.id; c.font = `700 ${12.5 * u}px ${FONT}`; const a = c.measureText(n).width, q = c.measureText(h).width, bw = a + q + 30 * u, l = clamp(x - bw / 2, 6 * u, W - bw - 6 * u); c.fillStyle = '#12141fe8'; c.beginPath(); c.roundRect(l, y - 13 * u, bw, 26 * u, 8 * u); c.fill(); c.textAlign = 'left'; c.fillStyle = '#f2f4fb'; c.fillText(n, l + 11 * u, y + u); c.fillStyle = TIER_COL[e.tier - 1] || '#ffffff'; c.fillText(h, l + a + 19 * u, y + u); c.textAlign = 'center'; } }
  for (const t of fx.texts) { t.t += dt; const T = t.big ? 1.4 : .85, [x, y] = at(t.x, 1.8 + t.t * 1.5, t.z), k = calm ? 1 : easeBack(t.t / .18); c.globalAlpha = clamp((T - t.t) * 3); c.font = `800 ${(t.big ? 22 : 13) * u * Math.max(.1, k)}px ${FONT}`; c.lineWidth = 4 * u; c.strokeStyle = '#0c0d15'; c.lineJoin = 'round'; c.strokeText(t.s, x, y); c.fillStyle = t.c; c.fillText(t.s, x, y); } c.globalAlpha = 1; fx.texts = fx.texts.filter(t => t.t < (t.big ? 1.4 : .85));
}

// ---- pictures for the menus
function extents(r: Renderer): [number, number] { let top = .5, wide = .5; for (const s of SHAPES) { const b = r.bat['d' + s], D = b.data; for (let i = 0; i < b.n; i++) { const o = i * 16, hx = .5 * (Math.abs(D[o]) + Math.abs(D[o + 1]) + Math.abs(D[o + 2])), hy = .5 * (Math.abs(D[o + 4]) + Math.abs(D[o + 5]) + Math.abs(D[o + 6])), hz = .5 * (Math.abs(D[o + 8]) + Math.abs(D[o + 9]) + Math.abs(D[o + 10])); top = Math.max(top, D[o + 7] + hy); wide = Math.max(wide, Math.abs(D[o + 3]) + hx, Math.abs(D[o + 11]) + hz * .8); } } return [top, wide]; }
function makePic(key: string) {
  const [kind, a, b] = key.split(':'); let cv: HTMLCanvasElement;
  if (kind === 'm') cv = mapPic(MAPS.find(m => m.id === a)!);
  else {
    if (!R2) { R2 = new Renderer(document.createElement('canvas'), true); R2.sunC = [1.15, 1.08, .98]; R2.amb = [.46, .46, .56]; R2.sun = norm3([.5, 1, .9]); R2.sat = 1.2; } const q = R2; q.resize(200, 200, 200); q.begin();
    if (kind === 't') drawTower(q.pen, a, (b || '').split('').map(Number), 0, 0, .45, 1.3, 0); else { const i = +a, boss = kind === 'b'; drawZombie(q.pen, { k: boss ? 'walker' : a, tier: boss ? i + 1 : 2, x: 0, z: 0, yaw: .4, size: 1, hurt: 0, slowT: 0, stunT: 0, shield: 1, smax: 1, boss: boss ? BOSSES[i] : '', fast: boss && i % 2 === 1, id: 1, dotT: 0 }, 1); }
    const [h, w] = extents(q), e = .46, s = .42; q.fov = .4; const need = Math.max((h * Math.cos(e) + w * 1.1 * Math.sin(e)) / 2, w * 1.02) * 1.12, d = need / Math.tan(q.fov / 2); q.tgt = [0, h * .47, 0]; q.eye = [Math.sin(s) * Math.cos(e) * d, h * .47 + Math.sin(e) * d, Math.cos(s) * Math.cos(e) * d]; q.render({ ground: false, shadow: 5 }); cv = q.cv;
  }
  cv.toBlob(x => { if (!x) return; pics[key] = URL.createObjectURL(x); document.querySelectorAll(`img[data-pic="${key}"]`).forEach(o => { (o as HTMLImageElement).src = pics[key]; }); waveKey = ''; app.dirty = true; }, kind === 'm' ? 'image/jpeg' : 'image/png', .86);
}
function runPics() { const end = performance.now() + (app.scene === 'game' ? 4 : 9); while (picQueue.length) { makePic(picQueue.shift()!); if (performance.now() > end) break; } }

// ---- the loop
function frame(now: number) { requestAnimationFrame(frame); step(Math.min(.1, (now - lastT) / 1000 || 0)); lastT = now; }
let paintT = 0, speedT = -4, speedN = 0;
/** On a slow computer, draw a smaller picture so that the game stays smooth. */
function watchSpeed(dt: number) { if (profile.set.gfx !== 'auto' || app.low > 1 || document.hidden) { speedT = -2; speedN = 0; return; } if ((speedT += dt) < 0) return; speedN++; if (speedT < 4) return; if (speedN / speedT < 38) { app.low++; layout(); speedT = -2; } else speedT = 0; speedN = 0; }
const mood = () => { const w = app.world; return app.scene !== 'game' || !w || w.phase === 'over' || w.phase === 'won' ? 0 : w.phase === 'prep' ? 1 : w.enemies.some(e => e.boss) ? 3 : 2; };
function step(dt: number) {
  watchSpeed(dt); tickMusic(mood());
  clock += dt; refused += dt; runTimers(dt); runCam(dt); const w = app.world;
  if (app.scene === 'game' && w) {
    const still = ['pause', 'end', 'set', 'report'].includes(ui.modal) && !app.net; if (!guest() && !still) { acc += dt * app.speed; let n = 0; while (acc >= 1 / 60 && n++ < 16) { acc -= 1 / 60; w.tick(1 / 60, 1 / 60 / app.speed); } if (acc > .5) acc = 0; }
    const ev = w.ev; w.ev = []; for (const e of ev) onEvent(e); if (app.net && app.net.host) { outbox.push(...ev); netT -= dt; if (netT <= 0) { netT = .08; app.net.send(snapshot(w, outbox.splice(0), app.speed)); } }
    shell(); trackTowers(w, dt); trackZombies(w, dt); drawWorld(w, dt); drawOverlay(w, dt); if ((countT += dt) > 1) { countT = 0; countUp(); }
    const me = w.players[app.me]; roll('n-cash', Math.floor(me.cash), money, 5); roll('n-life', w.lives, money); roll('n-plat', profile.plat, money);
    patch('side', sideHtml()); patch('hud', hudHtml()); patch('dock', dockHtml());
  } else if (demo) { tickDemo(Math.min(dt, .05)); const a = calm ? 0 : Math.sin(clock * .11) * .34; const sx = app.scene === 'menu' ? -6.5 : 0; R.tgt = [sx, .4, .6]; R.eye = [Math.sin(a) * 25 + sx, 17, Math.cos(a) * 25]; drawWorld(demo, dt); drawOverlay(demo, dt); roll('n-plat', profile.plat, money); }
  if (app.scene !== 'game' && (app.dirty || (paintT += dt) > .5)) { paintT = 0; app.dirty = false; patch('scene', sceneHtml()); } else if (app.scene === 'game') patch('scene', '');
  patch('modals', modalHtml()); if (ui.modal === 'slots') fillReels();
  if (ui.modal === 'gamble' && w) { const t = w.tw(ui.gid); if (t) runWheel(dt, w.gambleOdds(t, ui.step), '+' + ui.step, '-' + Math.max(0, t.lvl - Math.max(1, t.lvl - w.gambleDrop(t.lvl)))); } else if (ui.modal === 'wheel' && w) { runRing(); runWheel(dt, w.wheelOdds(app.me, ui.mult), 'x' + ui.mult, 'Lose'); } else if (wheel.spin) runWheel(dt, wheel.ch, '', '');
  runRolls(dt); runPics(); drawPage(dt); placeTip(); if ((saveT += dt) > 2) { saveT = 0; flush(); }
}
let tipEl: HTMLElement | null = null, tipAt = 0;
function placeTip() {
  const box = $('tip'); if (!tipEl || !tipEl.isConnected || app.placing || app.aim || clock < tipAt) { box.className = ''; return; } const id = tipEl.dataset.tip || ''; patch('tip', tipHtml(id)); const r = tipEl.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, side = tipEl.closest('#side'), x = side ? side.getBoundingClientRect().left - w - 12 : clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10), y = side ? clamp(r.top - 24, 10, innerHeight - h - 10) : r.top > innerHeight / 2 ? r.top - h - 12 : r.bottom + 12;
  box.style.left = x + 'px'; box.style.top = y + 'px'; box.className = id.startsWith('say') ? 'on small' : 'on';
}

// ---- buttons
function act(a: string) {
  const i = a.indexOf(':'), c = i < 0 ? a : a.slice(0, i), v = i < 0 ? '' : a.slice(i + 1), w = app.world; app.dirty = true; if (c === 'restart' && ui.modal === 'pause' && !ui.sure) { ui.sure = true; sfx('click'); return; } ui.sure = false; if (!['level', 'gamble', 'spin', 'evo', 'sell', 'start', 'buy', 'perk', 'hero', 'modal', 'close', 'desel', 'sel', 'pause', 'tray', 'drawer', 'pin', 'undo', 'tree', 'power', 'ab', '-'].includes(c)) sfx('click');
  switch (c) {
    case 'go': if (v === 'coop') { ui.coop = { mode: '', code: '', msg: '' }; if (app.net) { app.net.close(); app.net = null; } } if (app.scene === 'title') travel(() => go(v)); else go(v); break;
    case 'solo': ui.mapFor = 'solo'; go('maps'); break; case 'diff': ui.diff = v; break; case 'gm': ui.mode = v; break;
    case 'map': { const solo = ui.mapFor === 'solo'; app.local = ui.mapFor === 'local'; app.me = 0; if (ui.mapFor !== 'host' && app.net) { app.net.close(); app.net = null; } travel(() => startGame(v, solo ? 1 : 2, myGame())); break; }
    case 'daily': { const d = dailyGame(); app.local = false; app.me = 0; travel(() => startGame(d.map.id, 1, { diff: 'medium', mode: 'standard', perks: [profile.perks], allowed: d.allowed, daily: true }, d.seed)); break; }
    case 'continue': if (profile.game) { app.local = false; app.me = 0; travel(() => { try { const o = JSON.parse(JSON.stringify(profile.game)); startGame(o.map, 1, {}, 1, World.load(o)); } catch { profile.game = null; keep(); toast('That saved game could not be opened.', 'bad'); } }); } break;
    case 'cx': ui.codex = v; break; case 'tab': ui.tab = v; break; case 'tree': ui.codex = v; openBox('tree'); break; case 'shop': ui.tab = v || 'power'; if (app.scene === 'game') openBox('shop'); else go('shop'); break;
    case 'buy': { const P = PW[v]; if (pay(P.price)) { profile.inv[v] = have(v) + 1; keep(); bought(P.name); } else broke(); break; }
    case 'perk': { const P = PERKS.find(q => q.id === v)!; if (perkLv(v) < P.max) { if (pay(perkPrice(P, perkLv(v)))) { profile.perks[v] = perkLv(v) + 1; keep(); bought(P.name); } else broke(); } break; }
    case 'hero': if (!profile.heroes.includes(v)) { if (pay(HERO_PRICE[v])) { profile.heroes.push(v); keep(); bought(TD[v].name); } else broke(); } break;
    case 'pick': app.placing = app.placing === v ? '' : v; app.aim = ''; select(0); sfx('pick'); if (app.placing && w && w.players[app.me].cash < w.cost(v, app.me)) { app.placing = ''; refuse('Not enough money'); } if (app.placing) ui.drawer = false; break;
    case 'sel': select(+v); break; case 'desel': select(0); ui.drawer = false; break; case 'drawer': if (drawer()) { ui.drawer = false; select(0); sfx('close'); } else { ui.drawer = true; sfx('open'); } break; case 'pin': profile.pinned = v !== '0'; ui.drawer = false; if (!profile.pinned) select(0); keep(); sfx(profile.pinned ? 'open' : 'close'); shell(); layout(); break;
    case 'level': issue({ t: 'level', id: app.sel, n: +v || 1 }); break; case 'evo': issue({ t: 'evo', id: app.sel, n: +v }); break; case 'mode': issue({ t: 'mode', id: app.sel, m: +v }); break;
    case 'gamble': { const t = w && w.tw(app.sel); if (t && t.p === app.me && !t.ult && !w!.hero(t) && t.lvl < TUNE.maxLevel) { if (w!.gate(t)) { refuse('Pick an evolution first'); break; } ui.gid = t.id; ui.step = 1; openBox('gamble'); } break; }
    case 'step': ui.step = +v; ui.gres = null; break; case 'spin': issue({ t: 'gamble', id: ui.gid, n: ui.step }); break;
    case 'sell': case 'undo': { const t = w && (c === 'sell' ? w.tw(app.sel) : w.towers.filter(q => q.p === app.me && w.fresh(q)).pop()); if (t && t.p === app.me) { const [x, y] = pageAt(t.x, 1.2, t.z), name = towerName(t.parts[0].k, t.parts[0].evo); if (issue({ t: 'sell', id: t.id })) { coins(x, y, 8); sfx('sell'); if (app.sel === t.id || c === 'sell') select(0); if (c === 'undo') toast(`${name} taken back.`, '', icon('undo')); } } else if (c === 'undo') refuse('Nothing to take back'); break; }
    case 'fuse': { const q = +v; ui.fuse = ui.fuse.includes(q) ? ui.fuse.filter(o => o !== q) : ui.fuse.length < 3 ? [...ui.fuse, q] : ui.fuse; break; } case 'ult': if (issue({ t: 'ult', ids: ui.fuse })) { ui.fuse = []; select(0); } break;
    case 'ab': issue({ t: 'ability', id: +v.split(':')[0], n: +v.split(':')[1] }); break; case 'power': usePower(v); break; case 'tray': ui.tray = !ui.tray; sfx(ui.tray ? 'open' : 'close'); break;
    case 'start': if (w && w.phase === 'prep') { sfx('pick'); issue({ t: 'start' }); } else { sfx('click'); issue({ t: 'speed' }); } break; case 'speed': issue({ t: 'speed' }); break; case 'auto': issue({ t: 'auto' }); break; case 'send': if (issue({ t: 'send', n: 100 })) sfx('coin'); break; case 'swap': app.me = 1 - app.me; select(0); app.placing = ''; break;
    case 'modal': if (v === 'bets' && w && w.phase !== 'prep') { refuse('Bets close when the round starts'); break; } if (ui.modal === v) shutBox(); else { const was = ui.modal; openBox(v); ui.from = was === 'pause' || was === 'end' ? was : ''; } break; case 'close': shutBox(); break; case 'pause': openBox('pause'); break;
    case 'slot': issue({ t: 'slot' }); break; case 'stake': ui.stake = +v; ui.mres = null; break; case 'mult': ui.mult = +v; ui.mres = null; break; case 'mwheel': issue({ t: 'wheel', stake: Math.floor(w!.players[app.me].cash * ui.stake / 100), mult: ui.mult }); break;
    case 'bt': ui.betType = +v; break; case 'bp': ui.betPart = +v; break; case 'bet': if (issue({ t: 'bet', b: ui.betType, stake: Math.floor(w!.betCap() * ui.betPart) })) { sfx('buy'); toast(`Bet placed on ${BET_NAMES[ui.betType]}.`, 'good', icon('bet')); ui.modal = ''; } break; case 'unbet': issue({ t: 'bet', b: 0, stake: 0 }); break; case 'rep': ui.repeat = !ui.repeat; break;
    case 'mute': muted = !muted; try { localStorage.setItem('gtd-mute', muted ? '1' : '0'); } catch { /* blocked */ } volume(); break; case 'gfx': profile.set.gfx = v; app.low = 0; speedT = -2; speedN = 0; keep(); layout(); break; case 'shake': profile.set.shake = v === 'on'; keep(); break; case 'full': try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); p.catch(() => refuse('Full screen is not allowed here')); } catch { refuse('Full screen is not allowed here'); } break;
    case 'free': issue({ t: 'free' }); ui.modal = ''; break; case 'restart': if (w) { const o = w.opt, n = w.players.length, m = w.map.id; travel(() => startGame(m, n, { ...o, perks: myGame().perks })); } break; case 'quit': travel(quit); break;
    case 'retry': if (ui.again) { const o = JSON.parse(ui.again), got = ui.earned; travel(() => { startGame(o.map, o.players.length, {}, 1, World.load(o)); ui.earned = got; later(.9, () => banner(`Round ${o.round + 1} again`, o.tries ? `${o.tries} ${o.tries > 1 ? 'tries' : 'try'} left` : 'This is your last try')); }); } break;
    case 'cc': coopAct(v); break;
  }
}
function shutBox() { if (ui.modal === 'end') return; if (ui.modal) sfx('close'); ui.modal = ui.modal === 'pause' ? '' : ui.from; ui.from = ''; }
function bought(name: string) { sfx('buy'); toast(`${name} is yours.`, 'good', icon('check')); for (const e of Array.from(document.querySelectorAll('.bal'))) bump(e, 1.12); if (lastBtn) bump(lastBtn.closest('.item'), 1.03); }
function broke() { sfx('bad'); nope(); toast('Not enough platinum. You earn it for every round you clear.', 'bad'); }
function usePower(id: string) { const P = PW[id], w = app.world; if (!w || !have(id)) return; if ((w.used[app.me][id] || 0) >= TUNE.powerLimit) { refuse(`Only ${TUNE.powerLimit} of each per game`); return; } if (P.wave && w.phase !== 'wave') { refuse('Wait for a round to start'); return; } app.placing = ''; select(0); if (P.aim) { app.aim = app.aim === id ? '' : id; sfx('pick'); } else issue({ t: 'power', k: id, x: 0, z: 0 }); ui.drawer = false; }
async function coopAct(v: string) {
  const c = ui.coop, show = () => { app.dirty = true; }, val = () => ($('c2') as HTMLTextAreaElement).value;
  try {
    if (v === 'local') { ui.mapFor = 'local'; go('maps'); return; }
    if (v === 'copy') { await navigator.clipboard.writeText(c.code); toast('Copied.'); return; }
    if (v === 'host') { c.mode = 'host'; show(); const n = app.net = new Net(true); n.onmsg = m => { if (m.hi) app.pal = m.hi; if (m.c && app.world) { m.c.p = 1; runCmd(m.c, false); } }; n.onopen = () => { ui.mapFor = 'host'; toast('Your friend is here.', 'good'); go('maps'); }; n.onclose = lost; c.code = await n.invite(); show(); return; }
    if (v === 'join') { c.mode = 'join'; show(); return; }
    if (v === 'answer') { const n = app.net = new Net(false); n.onopen = () => { n.send({ hi: profile.perks }); c.msg = 'Connected. The host is picking a map.'; show(); }; n.onclose = lost; n.onmsg = m => { if (m.start) { app.local = false; startGame(m.start.map, 2, m.start.o, m.start.seed); app.me = 1; } else if (m.er) refuse(m.er); else if (m.s && app.world) { applySnapshot(app.world, m); app.speed = m.speed; } }; const code = await n.join(val()); c.code = code; c.msg = 'Waiting for the host.'; show(); return; }
    if (v === 'accept') { await app.net!.accept(val()); toast('Connecting.'); }
  } catch { toast('That code did not work.', 'bad'); }
}
function lost() { toast('Your friend left the game.', 'bad'); }

// ---- mouse and keys
function towerAt(w: World, x: number, z: number): Tower | undefined { let best: Tower | undefined, d = .95; for (const t of w.towers) for (const up of [0, .9, 1.7 + t.parts[0].evo.length * .2]) { const q = Math.hypot(t.x - x, t.z - up - z) + up * .06; if (q < d) { d = q; best = t; } } return best; }
function listen() {
  const cv = $('gl') as HTMLCanvasElement, stage = $('stage'); let pan = false, drag = false, px = 0, py = 0, far = 0;
  const pos = (e: { clientX: number; clientY: number }): [number, number] => { const r = cv.getBoundingClientRect(); return R.pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, over = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom; };
  const place = (e: PointerEvent) => { const w = app.world!, [x, z] = pos(e), n = w.towers.length, k = app.placing; if (issue({ t: 'build', k, x, z }) && (guest() || w.towers.length > n) && !(e.shiftKey && w.players[app.me].cash >= w.cost(k, app.me) && !TD[k].hero)) app.placing = ''; };
  document.addEventListener('pointerdown', e => {
    const el = e.target as HTMLElement; if (el.classList.contains('veil')) { shutBox(); return; } const b = el.closest('[data-a]') as HTMLButtonElement | null; if (!b) return; if (b.disabled) return; e.preventDefault(); px = e.clientX; py = e.clientY; far = 0; press(b, e.clientX, e.clientY); tipEl = null; act(b.dataset.a!); if (app.placing && b.dataset.a!.startsWith('pick:')) { drag = true; ghost = pos(e); }
  });
  document.addEventListener('pointermove', e => {
    if (app.scene !== 'game' || !app.world) { app.hover = null; return; } far = Math.max(far, Math.hypot(e.clientX - px, e.clientY - py));
    if (pan && (e.buttons & 7)) { const a = pos({ clientX: lastX, clientY: lastY }), q = pos(e); cam.x += a[0] - q[0]; cam.y += a[1] - q[1]; R.pan = [cam.x, cam.y]; R.view(); } else pan = false; lastX = e.clientX; lastY = e.clientY;
    const on = e.target === cv || (drag && over(e)); app.hover = on ? pos(e) : null; const t = on && !app.placing && !app.aim ? towerAt(app.world, app.hover![0], app.hover![1]) : undefined, it = on && !app.placing && app.world.items.some(q => (q.kind === 'pumpkin' || q.n < 4) && Math.hypot(q.x - app.hover![0], q.z - app.hover![1]) < 1); app.hoverTower = t ? t.id : 0; cv.style.cursor = pan ? 'grabbing' : t || it ? 'pointer' : app.placing || app.aim ? 'none' : '';
  });
  document.addEventListener('pointerup', e => { if (drag && app.placing && app.scene === 'game' && far > 30 && over(e) && e.target === cv) place(e); drag = false; pan = false; });
  cv.addEventListener('pointerdown', e => {
    if (app.scene !== 'game' || !app.world) return; const w = app.world, [x, z] = pos(e); lastX = e.clientX; lastY = e.clientY; cam.t = 9; if (e.button === 2) { if (app.placing || app.aim) { app.placing = app.aim = ''; sfx('close'); } else pan = true; return; } if (e.button === 1) { pan = true; return; }
    if (app.aim) { const k = app.aim, before = w.used[app.me][k] || 0; issue({ t: 'power', k, x, z }); if (guest() || (w.used[app.me][k] || 0) > before) app.aim = ''; return; } if (app.placing) { place(e); return; }
    const it = w.items.find(q => (q.kind === 'pumpkin' || q.n < 4) && Math.hypot(q.x - x, q.z - z) < 1), t = towerAt(w, x, z); if (it && !t) { issue({ t: 'click', id2: it.id }); return; } select(t ? t.id : 0); if (!t) { pan = true; ui.tray = false; ui.drawer = false; }
  });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  stage.addEventListener('wheel', e => { if (app.scene !== 'game' || ui.modal) return; e.preventDefault(); cam.t = 9; const g = pos(e), z = clamp(cam.z * Math.exp(-e.deltaY * .0016), 1, 2.6), k = cam.z / z; cam.x = g[0] + (cam.x - g[0]) * k; cam.y = g[1] + (cam.y - g[1]) * k; cam.z = z; if (z < 1.01) cam.x = cam.y = 0; }, { passive: false });
  document.addEventListener('pointerover', e => { const t = (e.target as HTMLElement).closest?.('[data-tip]') as HTMLElement | null; if (t !== tipEl) { if (t && !tipEl) tipAt = clock + .14; tipEl = t; } });
  document.addEventListener('input', e => { const el = e.target as HTMLInputElement, k = el.dataset && el.dataset.set as 'sound' | 'music'; if (!k) return; profile.set[k] = +el.value / 100; if (muted && +el.value) { muted = false; try { localStorage.setItem('gtd-mute', '0'); } catch { /* blocked */ } } keep(); volume(); app.dirty = true; if (k === 'sound') sfx('pick'); });
  document.addEventListener('keydown', e => {
    const b = document.activeElement as HTMLElement | null; if (b && b.tagName === 'TEXTAREA') return; if ((e.key === 'Enter' || e.key === ' ') && b && b.dataset && b.dataset.a) { e.preventDefault(); const r = b.getBoundingClientRect(); press(b, r.left + r.width / 2, r.top + r.height / 2); act(b.dataset.a); return; }
    if (app.scene === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return act('go:menu'); } if (app.scene !== 'game') { if (e.key === 'Escape' && ui.modal) shutBox(); else if (e.key === 'Escape' && app.scene !== 'title') { sfx('close'); go('menu'); } return; }
    const hit = (a: string, fallback = a) => { const q = document.querySelector(`[data-a="${fallback}"]`) as HTMLElement | null; if (q) { const r = q.getBoundingClientRect(); press(q, r.left + r.width / 2, r.top + r.height / 2); } act(a); };
    if (e.key === ' ') { e.preventDefault(); if (ui.modal === 'gamble') hit('spin'); else if (ui.modal === 'wheel') hit('mwheel'); else if (ui.modal === 'slots') hit('slot'); else if (!ui.modal) hit('start'); } else if (e.key === 'u' && app.sel) hit('level:1'); else if (e.key === 'g') { if (ui.modal === 'gamble') hit('spin'); else if (app.sel && !ui.modal) hit('gamble'); } else if (e.key === 'Tab' && app.local) { e.preventDefault(); hit('swap'); } else if (e.key === 'Escape') { if (app.placing || app.aim) { app.placing = app.aim = ''; sfx('close'); } else if (ui.modal) shutBox(); else if (ui.tray) ui.tray = false; else if (app.sel) select(0); else if (drawer()) { ui.drawer = false; sfx('close'); } else openBox('pause'); } else if (e.metaKey || e.ctrlKey || e.altKey) return; else if (e.key.toLowerCase() === 'z' && !ui.modal) act('undo'); else if (e.key.toLowerCase() === 'm') act('mute'); else if ((e.key === 'Backspace' || e.key === 'Delete') && app.sel && !ui.modal) hit('sell'); else if ((e.key === '1' || e.key === '2') && app.sel && !ui.modal) hit('evo:' + (+e.key - 1)); else if (e.key.toLowerCase() === 'f' && !ui.modal && !e.metaKey && !e.ctrlKey) { if (profile.pinned) act('pin:0'); else act('drawer'); }
  });
}
let lastX = 0, lastY = 0;
function boot() {
  R = new Renderer($('gl') as HTMLCanvasElement); listen(); addEventListener('resize', layout); new ResizeObserver(layout).observe($('stage')); for (const d of TOWERS) pic('t:' + d.id + ':'); for (const d of HEROES) pic('t:' + d.id + ':'); for (const m of MAPS) pic('m:' + m.id); for (const k in ZOMBIES) pic('z:' + k);
  const q = new URLSearchParams(location.search), map = q.get('map'); if (map) { app.local = q.get('players') === '2'; startGame(map, app.local ? 2 : 1, { diff: q.get('diff') || 'medium', mode: q.get('mode') || 'standard', perks: [profile.perks, profile.perks] }, +(q.get('seed') || 7)); } else go(q.get('scene') || 'title');
  (window as any).game = { app, ui, fx, cam, act, issue, step, onEvent, feels, wheel, profile, World, get R() { return R; } }; if (!q.get('manual')) requestAnimationFrame(frame);
}
boot();
