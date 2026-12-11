// PROTOTYPE - NOT FOR PRODUCTION. Two-player co-op: the host runs the game, the guest sends orders. Players swap two codes; there is no game server.
const E_KEYS = ['id', 'k', 'tier', 'lane', 'd', 'hp', 'max', 'x', 'z', 'yaw', 'slowT', 'stunT', 'dotT', 'hurt', 'shield', 'smax', 'boss', 'fast', 'size', 'under', 'lift', 'iceT', 'fearT', 'strip', 'vulT', 'skulls', 'bub'] as const;
const S_KEYS = ['x', 'y', 'z', 'sx', 'sz', 'tx', 'tz', 'k', 't', 'T', 'kind', 'big', 'sub', 'c', 'el', 'a'] as const, U_KEYS = ['id', 'kind', 'k', 'x', 'y', 'z', 'yaw', 'fire', 'evo', 'tw', 'q', 'tgt'] as const, Z_KEYS = ['id', 'kind', 'x', 'z', 'r', 't', 'T', 'k', 'n', 'cd', 'd', 'lane', 'keep'] as const, M_KEYS = ['id', 'kind', 'k', 'x', 'z', 'yaw', 'r', 'v', 't', 'n'] as const;
const W_KEYS = ['round', 'phase', 'lives', 'players', 'towers', 'buffs', 'spins', 'free', 'bets', 'time', 'waveT', 'par', 'auto', 'items', 'rule', 'turn', 'over', 'rush', 'lantern', 'used', 'clover', 'loaded', 'insure', 'freeplay', 'kills', 'vent', 'leaked'] as const;
class Net {
  pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }); ch: RTCDataChannel | null = null; onmsg: (m: any) => void = () => { }; onopen: () => void = () => { }; onclose: () => void = () => { };
  constructor(public host: boolean) { if (!host) this.pc.ondatachannel = e => this.wire(e.channel); }
  private wire(c: RTCDataChannel) { this.ch = c; c.onopen = () => this.onopen(); c.onclose = () => this.onclose(); c.onmessage = e => { try { this.onmsg(JSON.parse(e.data)); } catch { /* ignore a bad message */ } }; }
  private async code() { if (this.pc.iceGatheringState !== 'complete') await new Promise<void>(res => { const t = setTimeout(res, 4000); this.pc.addEventListener('icegatheringstatechange', () => { if (this.pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); }); return btoa(JSON.stringify(this.pc.localDescription)); }
  async invite() { this.wire(this.pc.createDataChannel('g')); await this.pc.setLocalDescription(await this.pc.createOffer()); return this.code(); }
  async join(code: string) { await this.pc.setRemoteDescription(JSON.parse(atob(code.trim()))); await this.pc.setLocalDescription(await this.pc.createAnswer()); return this.code(); }
  async accept(code: string) { await this.pc.setRemoteDescription(JSON.parse(atob(code.trim()))); }
  send(m: any) { if (this.ch && this.ch.readyState === 'open' && this.ch.bufferedAmount < 600000) this.ch.send(JSON.stringify(m, (k, v) => k === 'tm' ? undefined : typeof v === 'number' ? Math.round(v * 100) / 100 : v)); }
  close() { this.pc.close(); }
}
const pack = (L: any[], keys: readonly string[]) => L.map(o => keys.map(k => o[k])), unpack = (L: any[][], keys: readonly string[]) => L.map(a => { const o: any = {}; keys.forEach((k, i) => o[k] = a[i]); return o; });
function snapshot(w: World, ev: Ev[], speed: number) { const s: any = {}; for (const k of W_KEYS) s[k] = (w as any)[k]; s.holes = w.holes.map(h => ({ x: h.x, z: h.z, r: h.r, t: h.t })); return { s, e: pack(w.enemies, E_KEYS), sh: pack(w.shots, S_KEYS), u: pack(w.units, U_KEYS), zo: pack(w.zones, Z_KEYS), pod: w.zones.filter(z => z.st && z.st.splash > 0).map(z => z.id), mo: pack(w.movers, M_KEYS), q: w.queue.length, ev, speed }; }
function applySnapshot(w: World, m: any) {
  Object.assign(w, m.s); const old = new Map(w.enemies.map(e => [e.id, e])); w.enemies = unpack(m.e, E_KEYS).map(o => { const q = old.get(o.id) as any; o.nx = o.x; o.nz = o.z; if (q && Math.hypot(q.x - o.x, q.z - o.z) < 2) { o.x = q.x; o.z = q.z; } return o; });
  w.shots = unpack(m.sh, S_KEYS); w.units = unpack(m.u, U_KEYS); w.zones = unpack(m.zo, Z_KEYS); w.zones.forEach(z => (z as any).pod = m.pod.includes(z.id)); w.movers = unpack(m.mo, M_KEYS); w.queue = Array.from({ length: m.q }, () => ({ k: 'walker', tier: 1, t: 0 })); w.dirty(); w.ev.push(...m.ev);
}
