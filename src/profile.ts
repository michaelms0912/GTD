// PROTOTYPE - NOT FOR PRODUCTION. What the player keeps between games: platinum, power-ups, upgrades, medals, achievements, a saved game.
interface Profile { plat: number; inv: Record<string, number>; perks: Record<string, number>; heroes: string[]; hero: string; best: Record<string, Record<string, number>>; stats: Record<string, number>; feats: string[]; built: string[]; daily: string; game: any; pinned: boolean; set: { sound: number; music: number; shake: boolean; gfx: string }; }
const PKEY = 'gtd-profile';
const profile: Profile = { plat: 60, inv: {}, perks: {}, heroes: ['ace'], hero: 'ace', best: {}, stats: {}, feats: [], built: [], daily: '', game: null, pinned: true, set: { sound: .8, music: .5, shake: true, gfx: 'auto' } };
const SETTINGS = profile.set;
try { Object.assign(profile, JSON.parse(localStorage.getItem(PKEY) || '{}')); const old = JSON.parse(localStorage.getItem('gtd-best') || '{}'); if (!Object.keys(profile.best).length) for (const k in old) profile.best[k] = { medium: old[k] }; } catch { /* start fresh */ }
profile.set = { ...SETTINGS, ...profile.set };
let unsaved = false, saveT = 0;
const keep = () => { unsaved = true; };
function flush() { if (!unsaved) return; unsaved = false; try { localStorage.setItem(PKEY, JSON.stringify(profile)); } catch { /* storage is full or blocked */ } }
addEventListener('pagehide', flush);
const have = (id: string) => profile.inv[id] || 0, perkLv = (id: string) => profile.perks[id] || 0, stat = (id: string) => profile.stats[id] || 0;
function earn(n: number) { if (n <= 0) return; profile.plat += n; keep(); }
function pay(n: number) { if (profile.plat < n) return false; profile.plat -= n; keep(); return true; }
/** Count something an achievement may be waiting for. */
function tally(id: string, n = 1) { profile.stats[id] = stat(id) + n; keep(); feats(id); }
function record(id: string, v: number) { if (v > stat(id)) { profile.stats[id] = v; keep(); feats(id); } }
function feats(id: string) { for (const f of FEATS) if (f.stat === id && stat(id) >= f.goal && !profile.feats.includes(f.id)) { profile.feats.push(f.id); earn(f.plat); toast(`<b>${f.name}</b> ${f.text}. +${f.plat} platinum`, 'feat', icon('trophy')); sfx('plat'); } }
const bestOn = (map: string, diff?: string) => { const b = profile.best[map] || {}; return diff ? b[diff] || 0 : Math.max(0, ...Object.values(b)); };
function clearedRound(w: World) { const b = profile.best[w.map.id] = profile.best[w.map.id] || {}; if (w.round > (b[w.diff.id] || 0)) b[w.diff.id] = w.round; record('best', w.round); record('toured', MAPS.filter(m => bestOn(m.id) >= 10).length); keep(); }
// ---- the daily challenge: one map, eight towers, the same for everyone that day
const DAILY = { rounds: 25, plat: 80 };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function dailyGame() { let s = 0; for (const c of today()) s = (s * 31 + c.charCodeAt(0)) >>> 0; const r = seeded(s * 7 + 13); for (let i = 0; i < 5; i++) r(); const map = MAPS[Math.floor(r() * 18)], pool = TOWERS.map(t => t.id), allowed: string[] = []; while (allowed.length < 8) { const k = pool[Math.floor(r() * pool.length)]; if (!allowed.includes(k) && (allowed.length > 2 || TOWERS.findIndex(t => t.id === k) < 6)) allowed.push(k); } return { map, allowed, seed: s | 0 }; }
