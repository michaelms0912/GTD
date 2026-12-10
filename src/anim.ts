// PROTOTYPE - NOT FOR PRODUCTION. Animation helpers: page updates that keep buttons alive, springs, rolling numbers, timers.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 3), easeIn = (k: number) => Math.pow(clamp(k), 3);
/** Runs past 1 and settles back. */
const easeBack = (k: number) => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
/** A bounce that dies away: 1 at the start, then swings around 0. */
const spring = (t: number, fast = 24, fade = 7) => Math.exp(-fade * t) * Math.cos(fast * t);
let timers: { t: number; f: () => void }[] = [];
const later = (sec: number, f: () => void) => { timers.push({ t: sec, f }); };
function runTimers(dt: number) { if (!timers.length) return; const due: (() => void)[] = []; timers = timers.filter(q => (q.t -= dt) > 0 || (due.push(q.f), false)); due.forEach(f => f()); }

// ---- page updates. Only what changed is touched, so a button being pressed or animated survives.
const $ = (id: string) => document.getElementById(id)!;
type Leaving = ChildNode & { bye?: boolean };
const keyOf = (n: Node) => n.nodeType === 1 ? (n as Element).getAttribute('data-k') || (n as Element).getAttribute('data-a') || (n as Element).id || '' : '';
function morph(a: Element, b: ParentNode) {
  const free = (Array.from(a.childNodes) as Leaving[]).filter(n => !n.bye), out: Node[] = [];
  for (const n of Array.from(b.childNodes)) {
    const key = keyOf(n), i = free.findIndex(o => o.nodeName === n.nodeName && keyOf(o) === key); if (i < 0) { out.push(n); continue; }
    const o = free.splice(i, 1)[0]; out.push(o); if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; continue; }
    const e = o as unknown as HTMLElement, f = n as HTMLElement, live = e.hasAttribute('data-keep');
    for (const q of Array.from(f.attributes)) if (e.getAttribute(q.name) !== q.value && !(live && q.name === 'style')) e.setAttribute(q.name, q.value);
    for (const q of Array.from(e.attributes)) if (!f.hasAttribute(q.name) && !(live && q.name === 'style')) e.removeAttribute(q.name);
    if (e instanceof HTMLInputElement && document.activeElement !== e) e.value = f.getAttribute('value') || '';
    if (!live) morph(e, f);
  }
  for (const o of free) { const e = o as unknown as HTMLElement; if (o.nodeType === 1 && e.dataset.out !== undefined && !calm) { o.bye = true; e.inert = true; e.classList.add('bye'); setTimeout(() => e.remove(), 180); } else o.remove(); }
  let at: Leaving | null = a.firstChild as Leaving | null; for (const n of out) { while (at && at.bye) at = at.nextSibling as Leaving | null; if (at === n) at = at.nextSibling as Leaving | null; else a.insertBefore(n, at); }
}
const lastHtml: Record<string, string> = {};
function patch(id: string, html: string): boolean { if (lastHtml[id] === html) return false; lastHtml[id] = html; const t = document.createElement('template'); t.innerHTML = html; morph($(id), t.content); return true; }

// ---- things that answer a press
let lastBtn: HTMLElement | null = null, lastBtnAt = 0;
function press(el: HTMLElement, x: number, y: number) {
  lastBtn = el; lastBtnAt = performance.now(); if (calm) return;
  el.animate([{ scale: '1' }, { scale: '.92', offset: .22 }, { scale: '1.05', offset: .58 }, { scale: '1' }], { duration: 280, easing: 'ease-out' });
  const r = el.getBoundingClientRect(), box = document.createElement('i'), dot = document.createElement('u'), far = Math.hypot(r.width, r.height); box.className = 'rip'; box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(el).borderRadius}`; dot.style.cssText = `left:${x - r.left - far}px;top:${y - r.top - far}px;width:${far * 2}px;height:${far * 2}px`; box.append(dot); document.body.append(box);
  dot.animate([{ transform: 'scale(0)', opacity: .34 }, { transform: 'scale(1)', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => box.remove();
}
/** Shake the thing that was just pressed: it did not work. */
function nope(el: HTMLElement | null = performance.now() - lastBtnAt < 600 ? lastBtn : null) { if (el && el.isConnected && !calm) el.animate([0, -7, 7, -5, 5, -2, 0].map(x => ({ translate: x + 'px 0' })), { duration: 340 }); }
function bump(el: Element | null, big = 1.14) { if (el && !calm) el.animate([{ scale: '1' }, { scale: String(big), offset: .3 }, { scale: '.97', offset: .65 }, { scale: '1' }], { duration: 320, easing: 'ease-out' }); }

// ---- numbers that roll up and down
const rolls: Record<string, { v: number; to: number; f: (n: number) => string; s: string; at: number }> = {};
function roll(id: string, to: number, f: (n: number) => string = n => String(n), big = 0) { const r = rolls[id]; if (!r) { rolls[id] = { v: to, to, f, s: '', at: 0 }; return; } if (r.to === to) return; const up = to > r.to, now = performance.now(), far = Math.abs(to - r.to); r.to = to; const el = document.getElementById(id); if (!el || far < big || now - r.at < 140) return; r.at = now; const box = el.closest('.chip,.bal') || el; bump(box, up ? 1.1 : .94); if (!calm) (el as HTMLElement).animate([{ color: up ? '#8dffc4' : '#ff8a9a' }, {}], { duration: 500 }); }
function runRolls(dt: number) { for (const id in rolls) { const r = rolls[id], el = document.getElementById(id); r.v += (r.to - r.v) * Math.min(1, dt * 10); if (calm || Math.abs(r.to - r.v) < .6) r.v = r.to; if (!el) { r.v = r.to; r.s = ''; continue; } const s = r.f(Math.round(r.v)); if (s !== r.s || !el.textContent) { r.s = s; el.textContent = s; } } }

// ---- little messages
function toast(s: string, kind = '', icon = '') { const box = $('toasts'); for (const o of Array.from(box.children)) if (o.textContent === s) { bump(o, 1.05); return; } const e = document.createElement('div'); e.className = 'toast ' + kind; e.innerHTML = icon + `<span>${s}</span>`; box.append(e); while (box.children.length > 3) box.firstChild!.remove(); setTimeout(() => { e.classList.add('bye'); setTimeout(() => e.remove(), 220); }, kind === 'feat' ? 4200 : 2300); }
function banner(a: string, b = '', col = '') { const e = $('banner'); e.innerHTML = `<div style="--c:${col || '#ffffff'}"><b>${a}</b>${b ? `<span>${b}</span>` : ''}</div>`; }
/** Cover the screen, change what is behind, and open up again. */
function wipe(f: () => void) { const e = $('wipe'); if (calm || document.hidden) { f(); return; } e.className = ''; void e.offsetWidth; e.className = 'go'; setTimeout(f, 260); setTimeout(() => { e.className = ''; }, 620); }
