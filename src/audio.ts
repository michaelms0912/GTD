// PROTOTYPE - NOT FOR PRODUCTION. Synth sound effects.
let ac: AudioContext | null = null, muted = (() => { try { return localStorage.getItem('gtd-mute') === '1'; } catch { return false; } })(); const sfxLast: Record<string, number> = {};
function tone(f: number, f2: number, d: number, type: OscillatorType, v: number, at = 0) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(soundOut!); o.start(t); o.stop(t + d); }
let noiseBuf: AudioBuffer | null = null;
/** A burst of air, for thuds, wind and water. */
function hiss(f: number, f2: number, d: number, v: number, at = 0) { if (!ac) return; if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const q = noiseBuf.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = noiseBuf; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(soundOut!); s.start(t, Math.random() * .4); s.stop(t + d); }
const OFTEN = new Set(['shot', 'zap', 'die', 'boom', 'pop', 'coin', 'cone']);
function sfx(n: string, k = 0) {
  if (muted || !ac) return; const now = ac.currentTime; if (now - (sfxLast[n] ?? -9) < (OFTEN.has(n) ? .07 : .03)) return; sfxLast[n] = now;
  switch (n) {
    case 'shot': tone(520, 180, .08, 'square', .014); break; case 'zap': tone(1400, 300, .09, 'sawtooth', .014); break; case 'rail': tone(900, 120, .2, 'sawtooth', .024); break; case 'cone': hiss(900, 400, .16, .03); break;
    case 'boom': tone(160, 40, .22, 'triangle', .07); hiss(700, 120, .18, .03); break; case 'die': tone(240, 70, .14, 'square', .02); break; case 'pop': tone(700, 350, .05, 'sine', .02); break; case 'leak': tone(300, 60, .35, 'square', .06); break;
    case 'toot': tone(620, 600, .16, 'triangle', .05); tone(780, 760, .16, 'triangle', .04); tone(620, 580, .3, 'triangle', .05, .2); hiss(1500, 500, .4, .02); break;
    case 'whoosh': hiss(300, 1400, .3, .06); break; case 'splash': hiss(1800, 300, .45, .07); break; case 'shield': tone(300, 900, .25, 'sine', .05); break;
    case 'fall': hiss(1600, 400, .24, .04); break; case 'thud': tone(150, 45, .2, 'triangle', .16); hiss(420, 120, .16, .08); break; case 'lvl': tone(560, 840, .1, 'triangle', .07); tone(840, 1260, .12, 'triangle', .05, .07); break; case 'sell': [880, 1175, 1568].forEach((f, i) => tone(f, f, .12, 'sine', .05, i * .05)); hiss(1200, 300, .25, .03); break;
    case 'charge': tone(140, 900, .5, 'sawtooth', .03); hiss(300, 2400, .5, .03); break; case 'evo': [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, .34, 'sawtooth', .032, i * .06)); tone(90, 40, .4, 'triangle', .14); break;
    case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'triangle', .07, i * .09)); break; case 'bad': tone(180, 90, .25, 'sawtooth', .05); break; case 'lose': tone(320, 240, .18, 'square', .04); tone(240, 110, .4, 'square', .045, .18); break;
    case 'wave': tone(110, 220, .5, 'sawtooth', .05); break; case 'clear': [659, 784, 988].forEach((f, i) => tone(f, f, .16, 'triangle', .05, i * .07)); break; case 'boss': tone(80, 45, 1.2, 'sawtooth', .11); tone(84, 48, 1.2, 'square', .05); break; case 'ability': tone(220, 880, .35, 'sawtooth', .05); hiss(400, 3000, .5, .06); break;
    case 'click': tone(620, 760, .05, 'sine', .05); break; case 'open': tone(420, 640, .08, 'sine', .045); hiss(900, 2200, .1, .015); break; case 'close': tone(640, 420, .08, 'sine', .04); break; case 'pick': tone(760, 980, .06, 'triangle', .05); break; case 'coin': tone(1250, 1250, .04, 'sine', .022); tone(1870, 1870, .07, 'sine', .018, .035); break; case 'buy': tone(988, 988, .07, 'square', .025); tone(1319, 1319, .2, 'square', .025, .07); break; case 'tick': tone(1500 + k * 300, 1200, .025, 'square', .022); break; case 'reel': tone(260, 180, .06, 'square', .04); break; case 'plat': [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, f, .18, 'sine', .035, i * .06)); break;
  }
}
let soundOut: GainNode | null = null, musicOut: GainNode | null = null;
/** Set how loud the sounds and the music are. */
function volume() { if (!ac || !soundOut || !musicOut) return; const t = ac.currentTime; soundOut.gain.setTargetAtTime(muted ? 0 : profile.set.sound * 1.25, t, .015); musicOut.gain.setTargetAtTime(muted ? 0 : profile.set.music * .9, t, .12); }
function wake() { try { if (!ac) { ac = new AudioContext(); soundOut = ac.createGain(); musicOut = ac.createGain(); musicOut.gain.value = 0; soundOut.connect(ac.destination); musicOut.connect(ac.destination); volume(); } if (ac.state === 'suspended') ac.resume(); } catch { /* no sound */ } }
addEventListener('pointerdown', wake); addEventListener('keydown', wake);
