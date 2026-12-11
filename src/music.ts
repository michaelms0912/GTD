// PROTOTYPE - NOT FOR PRODUCTION. Soft lounge music, made up as it plays: an electric piano, a bass, brushes and now and then a few bells.
/** For each chord, the bass note and the notes the piano plays. 60 is middle C. */
const CHORDS: Record<string, [number, number[]]> = {
  F: [41, [57, 60, 64, 67]], Dm: [38, [53, 57, 60, 64]], Gm: [43, [53, 57, 58, 62]], C: [36, [52, 57, 58, 62]], Am: [45, [55, 60, 64, 67]],
  D: [38, [54, 57, 60, 64]], Bb: [46, [57, 60, 62, 65]], A: [45, [55, 58, 61, 64]], G: [43, [53, 57, 59, 64]], Eb: [39, [55, 58, 62, 65]],
};
const TUNES: Record<string, string[]> = { lounge: 'F Dm Gm C Am D Gm C Bb A Dm G Gm C F C'.split(' '), boss: 'Dm Dm Bb A Gm Dm Eb A'.split(' ') };
const BELLS = [69, 72, 74, 77, 79, 81, 84], COMP = [[0, 1.64], [0, 2.64], [0, 1.64, 3], [.64, 2], [0]];
interface Band { c: BaseAudioContext; keys: AudioNode; low: AudioNode; bell: AudioNode; air: AudioBuffer; }
/** Set the instruments up, all of them playing into one place. */
function makeBand(c: BaseAudioContext, out: AudioNode): Band {
  const soft = c.createBiquadFilter(), pan = c.createStereoPanner(), sway = c.createOscillator(), deep = c.createGain(), low = c.createBiquadFilter(), bell = c.createGain(), echo = c.createDelay(1), back = c.createGain(), wet = c.createGain();
  soft.type = 'lowpass'; soft.frequency.value = 1900; sway.frequency.value = 4.2; deep.gain.value = .22; sway.connect(deep).connect(pan.pan); sway.start(); soft.connect(pan).connect(out); low.type = 'lowpass'; low.frequency.value = 520; low.connect(out); bell.connect(out);
  echo.delayTime.value = .33; back.gain.value = .3; wet.gain.value = .24; bell.connect(echo); pan.connect(echo); echo.connect(back).connect(echo); echo.connect(wet).connect(out);
  const air = c.createBuffer(1, c.sampleRate / 2, c.sampleRate), q = air.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; return { c, keys: soft, low, bell, air };
}
function playNote(b: Band, kind: 'keys' | 'low' | 'bell', t: number, n: number, len: number, v: number) {
  const c = b.c, f = 440 * Math.pow(2, (n - 69) / 12), o = c.createOscillator(), g = c.createGain(), end = t + len + (kind === 'low' ? .09 : .35); o.frequency.value = f; o.connect(g).connect(b[kind]);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (kind === 'bell' ? .006 : .016)); g.gain.exponentialRampToValueAtTime(v * (kind === 'low' ? .5 : .3), t + len); g.gain.exponentialRampToValueAtTime(.0001, end);
  if (kind === 'low') o.type = 'triangle'; else { const m = c.createOscillator(), d = c.createGain(), k = kind === 'bell' ? .5 : .85; m.frequency.value = f * (kind === 'bell' ? 4 : 1); d.gain.setValueAtTime(f * k, t); d.gain.exponentialRampToValueAtTime(f * k * .1, t + .5); m.connect(d).connect(o.frequency); m.start(t); m.stop(end); }
  o.start(t); o.stop(end);
}
function brush(b: Band, t: number, len: number, v: number) { const c = b.c, s = c.createBufferSource(), h = c.createBiquadFilter(), g = c.createGain(); s.buffer = b.air; h.type = 'highpass'; h.frequency.value = 5200; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(h).connect(g).connect(b.bell); s.start(t, Math.random() * .2); s.stop(t + len); }
let bellAt = 3;
/** One bar of four beats. Mood 0 is the menus, 1 between rounds, 2 a round and 3 a boss. */
function playBar(b: Band, t: number, beat: number, chord: string, next: string, mood: number) {
  const [root, notes] = CHORDS[chord], to = CHORDS[next][0], r = Math.random, hits = COMP[mood > 1 ? Math.floor(r() * 4) : Math.floor(r() * COMP.length)];
  hits.forEach((h, i) => { const len = Math.min(2.2, (hits[i + 1] ?? 4) - h) * beat * .86; notes.forEach((n, j) => playNote(b, 'keys', t + h * beat + j * .014, n, len, (i ? .036 : .046) * (.85 + r() * .3))); });
  if (mood < 2) { playNote(b, 'low', t, root, beat * 1.7, .13); if (r() < .75) playNote(b, 'low', t + beat * 2, root + (r() < .5 ? 7 : 0) - (root > 43 ? 12 : 0) + (root > 43 && r() < .5 ? 12 : 0), beat * 1.5, .1); }
  else { const low = (n: number) => { n = n % 12 + 36; return n < 38 && r() < .5 ? n + 12 : n; }; [root, low(notes[r() < .5 ? 0 : 1]), low(notes[2]), to + (r() < .6 ? -1 : 1)].forEach((n, i) => playNote(b, 'low', t + beat * i, n, beat * .82, i ? .105 : .13)); for (let i = 0; i < 4; i++) { brush(b, t + beat * i, i % 2 ? .16 : .06, i % 2 ? .03 : .011); if (i % 2) brush(b, t + beat * (i + .64), .05, .013); } }
  if (r() < (mood === 3 ? .15 : .34)) { let at = Math.floor(r() * 3) * .5 + .5; for (let i = 0, n = 2 + Math.floor(r() * 3); i < n && at < 4; i++) { bellAt = Math.max(0, Math.min(BELLS.length - 1, bellAt + Math.floor(r() * 5) - 2)); playNote(b, 'bell', t + (Math.floor(at) + (at % 1 ? .64 : 0)) * beat, BELLS[bellAt], beat * 1.1, .026); at += r() < .5 ? .5 : 1; } }
}
const music = { band: null as Band | null, next: 0, bar: 0, tune: '' };
/** Called every frame: when the bar that is playing is about to end, write the next one. */
function tickMusic(mood: number) {
  if (!ac || !musicOut || ac.state !== 'running' || muted || profile.set.music <= 0) { music.next = 0; return; }
  if (!music.band) music.band = makeBand(ac, musicOut); const now = ac.currentTime; if (music.next < now) music.next = now + .1; if (music.next - now > .3) return;
  const tune = mood === 3 ? 'boss' : 'lounge', L = TUNES[tune], beat = 60 / (mood === 3 ? 104 : mood === 2 ? 94 : 86); if (music.tune !== tune) { music.tune = tune; music.bar = 0; }
  playBar(music.band, music.next, beat, L[music.bar % L.length], L[(music.bar + 1) % L.length], mood); music.bar++; music.next += beat * 4;
}
