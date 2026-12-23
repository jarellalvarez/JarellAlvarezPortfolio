// /makersights/film: Jarell's narration drives seven scenes drawn on one canvas.
// Everything you see is a function of the audio time T, so seeking, scrolling between scenes and changing speed all just work.
// Live bits (the gate's tabs, the mattress physics, pointer reactions) run on real time on top of that.
import { GX, GY, FEELS, bed, drop, reset as resetBed, step } from './film-physics.mjs';

const stage = document.querySelector('.film'), cv = stage.querySelector('canvas'), x = cv.getContext('2d');
const $ = s => stage.querySelector(s);
const gate = $('.film-gate'), meter = $('.film-meter'), endEl = $('.film-end'), ccEl = $('.film-cc'), ccIn = $('.film-cc span'), srEl = $('.film-sr'), rwBtn = $('.film-rewatch');
const bar = $('.film-bar'), pp = $('.film-pp'), seekEl = $('.film-seek'), timeEl = $('.film-time'), ccBtn = $('.film-ccb');
const taskEl = $('.film-task'), taskSay = $('.film-task p'), sceneEl = $('.film-scene'), actBtn = $('.film-act'), goBtn = $('.film-go'), skipBtn = $('.film-skipg');
const rateBtn = $('.film-rate'), rates = $('.film-rates'), topEl = $('.film-top'), workTop = $('.film-work-top'), muteBtn = $('.film-mute');
const txEl = $('.film-tx'), txBtn = $('.film-txb'), endH = $('.film-end-h');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 900, H = 600; // design space; scaled to fit the stage

// ---------- small helpers ----------
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = p => 1 - Math.pow(1 - cl(p), 3);
const io = p => { p = cl(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const back = p => { p = cl(p); const s = 1.9; return 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2); };
const seg = (t, a, b) => cl((t - a) / (b - a));
function rnd(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
let C = {}, FONT = 'sans-serif';
function colors() {
  const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
  C = { bg: v('--bg'), ink: v('--ink'), ink2: v('--ink-2'), pop: v('--pop'), surf: v('--surface'), line: v('--line') };
  FONT = v('--display') || 'sans-serif';
}
const font = (size, w = 700) => { x.font = `${w} ${size}px ${FONT}`; };
function txt(s, X, Y, size, col = C.ink, w = 700, al = 'center') { font(size, w); x.fillStyle = col; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, X, Y); }
function rr(X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
// a word or line that springs in at time `at` (and can leave at `out`)
function pop(s, X, Y, size, at, o = {}) {
  const p = seg(T, at, at + .45); if (p <= 0) return 0;
  const q = o.out ? 1 - seg(T, o.out, o.out + .35) : 1; if (q <= 0) return 0;
  x.save(); x.globalAlpha = Math.min(1, p * 2) * q; x.translate(X, Y + (1 - ease(p)) * 18);
  const sc = o.slam ? lerp(2.2, 1, back(p)) : lerp(.85, 1, back(p)); x.scale(sc, sc); if (o.rot) x.rotate(o.rot);
  txt(s, 0, 0, size, o.col || C.ink, o.w || 700, o.al || 'center'); x.restore(); return p;
}

// ---------- sound effects (made here, nothing to download); quiet under the voice ----------
let ac = null;
function sfx(kind, vol = 1) {
  if (!ac || muted) return;
  const t0 = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
  const env = (peak, dur) => { g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(peak * vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); };
  const osc = (type, f0, f1, dur, at = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0 + at); o.frequency.exponentialRampToValueAtTime(f1, t0 + at + dur); o.connect(g); o.start(t0 + at); o.stop(t0 + at + dur + .05); };
  const noise = (dur, f, q = 1) => { const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; s.buffer = b; s.connect(bp); bp.connect(g); s.start(t0); };
  if (kind === 'thud') { env(.5, .45); osc('sine', 110, 38, .4); noise(.12, 200, .7); }
  else if (kind === 'boing') { env(.12, .5); osc('triangle', 180, 420, .12); osc('triangle', 420, 160, .35, .12); }
  else if (kind === 'clink') { env(.16, .9); osc('sine', 2400, 2350, .8); osc('sine', 3520, 3480, .6); osc('sine', 5200, 5150, .3); }
  else if (kind === 'spill') { env(.1, .7); noise(.7, 900, .6); }
  else if (kind === 'whoosh') { env(.08, .5); noise(.5, 1200, .4); }
  else if (kind === 'pop') { env(.07, .2); osc('sine', 660, 990, .08); osc('sine', 990, 1320, .08, .06); }
  else if (kind === 'stamp') { env(.22, .3); osc('square', 90, 50, .15); noise(.1, 500, .8); }
}

// ---------- canvas sizing and pointer, in design space ----------
let dpr = 1, sc = 1, ox = 0, oy = 0, ptr = { x: W / 2, y: H / 2, in: false };
function fit() {
  const r = stage.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  // during the film: the drawing sits between the captions and scene card on top and the player below; the gate keeps its own room
  const on = started && !exited;
  // captions ride just above the player; the drawing stops above them
  const barTop = bar.getBoundingClientRect().top; ccEl.style.bottom = `${r.bottom - barTop + 8}px`;
  const low = on ? (ccEl.hidden ? barTop : ccEl.getBoundingClientRect().top) : 0;
  const top = on ? topEl.getBoundingClientRect().bottom - r.top + 12 : 64, bottom = on ? r.bottom - low + 8 : Math.max(70, r.bottom - gate.getBoundingClientRect().top - Math.min(90, r.width * .12));
  sc = Math.max(.2, Math.min(r.width / W, (r.height - top - bottom) / H));
  ox = (r.width - W * sc) / 2; oy = top + Math.max(0, (r.height - top - bottom - H * sc) / 2);
}
addEventListener('resize', fit);
{ const ro = new ResizeObserver(() => fit()); [topEl, ccEl, bar, gate].forEach(el => ro.observe(el)); }
cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); ptr = { x: (e.clientX - r.left - ox) / sc, y: (e.clientY - r.top - oy) / sc, in: true }; });
cv.addEventListener('pointerleave', () => { ptr.in = false; });
const toDesign = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / sc, y: (e.clientY - r.top - oy) / sc }; };
// each frame, scenes register what can be clicked or dragged (design-space boxes); the last one drawn wins
let HIT = [], held = null;
const hit = (X, Y, w, h, o) => HIT.push({ X, Y, w, h, ...o });
// hover play: how far the pointer is into a target, eased in and out, so the thing itself can wiggle and say "this one"
const HOV = {}, HOVT = {};
function hov(key, X, Y, w, h) {
  const on = ptr.in && !held && Math.abs(ptr.x - X) <= w / 2 && Math.abs(ptr.y - Y) <= h / 2, v = HOV[key] ?? 0;
  if (on && !HOVT[key]) HOVT[key] = now; else if (!on) HOVT[key] = 0;
  return reduce ? 0 : (HOV[key] = v + ((on ? 1 : 0) - v) * .2);
}
// the wiggle plays once as you arrive, then again every 1.5 s while you stay: 0 between, a short swell during
const beat = key => { if (!HOVT[key] || reduce) return 0; const t = (now - HOVT[key]) % 1.5; return t < .6 ? Math.sin(Math.PI * t / .6) : 0; };
const wob = (v, i = 0, k = .06) => Math.sin(now * 12 + i) * k * v; // a small back-and-forth tilt
const under = p => HIT.findLast(b => Math.abs(p.x - b.X) <= b.w / 2 && Math.abs(p.y - b.Y) <= b.h / 2);
cv.addEventListener('pointerdown', e => { const p = toDesign(e), b = under(p); if (!b) return; ac?.resume?.();
  if (b.drag) { held = b; cv.setPointerCapture(e.pointerId); b.drag(p); } else b.click?.(p); });
cv.addEventListener('pointermove', e => { const p = toDesign(e); if (held) held.drag(p); else cv.style.cursor = under(p) ? (under(p).drag ? 'grab' : 'pointer') : 'default'; });
cv.addEventListener('pointerup', e => { if (held) { held.drop?.(toDesign(e)); held = null; } });
// an interrupted drag (a phone call, a system gesture) puts things back instead of dropping them somewhere
cv.addEventListener('pointercancel', () => { if (!held) return; held = null; Object.assign(BALL, { x: 450, y: 170, home: true }); if (!got.ev) evPos = { ...EV0 }; });

// ---------- timeline from the narration ----------
let nar, audio, S = [], T = 0, prevT = 0, started = false, now = 0, maxT = 0, cur = 0, waitAt = -1, autoT = 0; // cur: the scene you're in; the audio never runs past its end
let exited = false, live = false, goAt = -1; // exited: "Skip to my work" was pressed; live: this scene's task target is on screen and can be used
const cueT = (k) => nar.cues.find(c => c.do === k)?.t ?? 0;
const said = (re, from = 0) => nar.words.find(w => w.s >= from && re.test(w.w.replace(/[^\w’'-]/g, '')))?.s ?? from;
const crossed = t => started && !audio.paused && prevT < t && T >= t;
const SCENES = { 'ms-top': 'hello', 'ms-sheetfig': 'sheet', 'ms-compare': 'lab', 'ms-flipsec': 'flip', 'ms-loop': 'loop', 'ms-talk': 'talk', 'ms-craft': 'close' };
const TITLES = { hello: 'Hello', sheet: 'My mattress spreadsheet', lab: 'The mattress lab', flip: 'Flip it around', loop: 'The loop I use at work', talk: 'How I share it', close: 'Why MakerSights' };
const sceneAt = t => { let i = 0; S.forEach((s, k) => { if (t >= s.a - .001) i = k; }); return i; };

// ---------- scene 0: the gate. A heap of my tabs that you blow away (or skip) ----------
const R0 = rnd(11), TABS = ['Casper review', 'r/Mattress: help', 'Firmness 6.3?', '365-night trial', 'Best of 2025', 'Price drop alert', 'Warranty fine print',
  'Side sleeper tips', 'Logan & Cove', 'Hybrid vs foam', 'Teardown video', 'Return policy', 'Cooling covers', 'Coupon code', 'Edge support test', 'Puffy Lux'];
const heap = TABS.map((n, i) => ({ n, x: 290 + R0() * 320, y: 175 + R0() * 140, r: (R0() - .5) * .9, vx: 0, vy: 0, vr: 0, i }));
heap.forEach(t => { t.home = [t.x, t.y, t.r]; }); // where each tab sits, for starting over
let wind = 0, gust = 0, gone = 0;
function drawTab(n, i, X, Y, r, s = 1, a = 1, shut = false) {
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(r); x.scale(s, s);
  x.shadowColor = 'rgba(0,0,0,.16)'; x.shadowBlur = 14; x.shadowOffsetY = 6;
  rr(-74, -24, 148, 48, 10); x.fillStyle = C.surf; x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = C.line; x.lineWidth = 1.5; x.stroke();
  rr(-74, -24, 148, 13, [10, 10, 0, 0]); x.fillStyle = i % 4 === 0 ? C.pop : C.line; x.fill();
  for (let d = 0; d < 3; d++) { x.beginPath(); x.arc(-64 + d * 7, -17.5, 2, 0, 7); x.fillStyle = i % 4 === 0 ? C.surf : C.ink2; x.fill(); }
  txt(n, -64, 5, 13, C.ink, 600, 'left'); x.fillStyle = C.line; x.fillRect(-64, 14, 60 + (i * 17) % 50, 3);
  // a real close button, so it's obvious the tab can be closed
  if (shut) { x.beginPath(); x.arc(60, -17.5, 8, 0, 7); x.fillStyle = C.ink; x.fill(); x.strokeStyle = C.bg; x.lineWidth = 1.8; x.lineCap = 'round';
    x.beginPath(); x.moveTo(57, -20.5); x.lineTo(63, -14.5); x.moveTo(63, -20.5); x.lineTo(57, -14.5); x.stroke(); }
  x.restore();
}
function gateScene(dt) {
  const w = Math.max(wind, gust); gust *= Math.pow(.2, dt);
  // the welcome sits above the heap; my name waits underneath it
  pop('Welcome,', W / 2, 44, 30, -1, { w: 600, col: C.ink2 }); pop('MakerSights team', W / 2, 100, 68, -1, { col: C.pop });
  pop('I’m Jarell.', W / 2, 250, 64, -1);
  gone = 0;
  heap.forEach((t, i) => {
    if (w > .08) { const dx = t.x - W / 2, dy = t.y - 360, d = Math.hypot(dx, dy) || 1, f = w * 2600 * (.6 + (i % 5) * .12);
      t.vx += (dx / d) * f * dt + (i % 2 ? 1 : -1) * 90 * w * dt; t.vy += ((dy / d) * f - 700 * w) * dt; t.vr += (i % 2 ? 1 : -1) * w * 6 * dt; }
    t.vx *= Math.pow(.25, dt); t.vy *= Math.pow(.25, dt); t.vr *= Math.pow(.3, dt);
    t.x += t.vx * dt; t.y += t.vy * dt; t.r += t.vr * dt;
    // a breath of idle jiggle so it looks alive
    const j = reduce ? 0 : Math.sin(now * 2 + i) * .012;
    if (t.x < -120 || t.x > W + 120 || t.y < -80 || t.y > H + 80) gone++; else drawTab(t.n, i, t.x, t.y, t.r + j);
  });
  if (gone >= heap.length * .75 && !started) start();
}

// ---------- your turn: each scene waits for one hands-on move before "Next point" unlocks ----------
const got = { tabs: 0, dial: false, beds: new Set(), flag: false, ship: false, ev: false }; // flag: picked an evidence source; ship: tested the idea
const TASK = {
  hello: { say: 'Ten tabs is too many. Close one with its X.', act: 'Close a tab', nice: 'Better already. One less tab.',
    done: () => got.tabs >= 1, run: () => closeTab(), at: () => { const b = fall.findLast(t => !t.shut && t.bx); return b && [b.bx, b.by]; } },
  sheet: { say: 'My note says 6.3. Set the firmness dial there.', act: 'Set the dial to 6.3', nice: 'Locked in at 6.3.',
    done: () => got.dial, run: () => setDial(6.3), at: () => [680 + Math.cos(Math.PI * (1 + dial / 10)) * 58, 380 + Math.sin(Math.PI * (1 + dial / 10)) * 58] },
  lab: { say: 'Drop the bowling ball on a mattress and watch whether the wine glass stays up. Drag it as high as you like.', act: 'Drop it on a bed',
    nice: 'Same ball, different beds, different result. Try another, or move on.', many: true,
    done: () => got.beds.size >= 1, run: () => dropOn([0, 1, 2].find(i => !got.beds.has(i)) ?? 0), at: () => [BALL.x, BALL.y, 1] },
  flip: { say: 'Pick an evidence source to see where the insight comes from.', act: 'Open the reviews', nice: 'Every insight can show where it came from. Try another, or move on.', many: true,
    done: () => got.flag, run: () => flagChip(0), at: () => [640, 150] },
  loop: { say: 'Try the idea before building it. Test it.', act: 'Test the idea', nice: 'Tested. Now engineering helps refine it.',
    done: () => got.ship, run: () => ship(), at: () => [590, 320] },
  talk: { say: 'A claim lands better with proof beside it. Drag the evidence into the empty spot under the claim.', act: 'Attach the evidence', nice: 'Claim and proof, side by side.',
    done: () => got.ev, run: () => attach(), at: () => [evPos.x, evPos.y] },
};
// scenes with nothing to do still say what's on offer
const NOTE = { close: 'Explore my work, or ask my AI assistant a question.' };

// ---------- scene 1: hello ----------
const R1 = rnd(7), fall = TABS.slice(0, 10).map((n, i) => ({ n, x: 120 + R1() * 660, r: (R1() - .5) * 1, d: i * .06 + R1() * .05, py: 400 + R1() * 70 - (i % 4) * 12, ox: 0, oy: 0, shut: 0 }));
// closing a tab flicks it up and away
function closeTab(b = fall.findLast(t => !t.shut)) { if (!b || b.shut) return; b.shut = now; got.tabs++; sfx('pop'); }
function hello(s) {
  const hi = said(/^(Hi|Hey)$/i), jar = said(/Jarell/i), lit = said(/literally/i), ten = said(/^ten$/i, s.a + 3), buy = said(/buy/i, s.a + 3);
  const up = ease(seg(T, lit - .2, lit + .4)) * 90;
  pop('Hey MakerSights,', W / 2, 200 - up, 64, hi - .1, { out: buy });
  pop('I’m Jarell.', W / 2, 272 - up, 64, jar - .1, { col: C.pop, out: buy });
  if (crossed(lit + .3)) sfx('stamp', .6);
  pop('My family calls me', W / 2, 250, 30, lit, { out: buy, col: C.ink2, w: 600 });
  pop('“the researcher.”', W / 2, 315, 78, lit + .3, { slam: true, rot: -.05, col: C.ink, out: buy });
  pop('Someone wants to buy something?', W / 2, 130, 34, buy, { w: 700 });
  const come = said(/come/i, buy); // the tabs start piling in on "they come to me" and land before the scene ends
  if (T > come - .2) {
    pop('Ten tabs. Minimum.', W / 2, 180, 26, ten, { col: C.pop, w: 700 });
    if (crossed(come)) sfx('whoosh', .8);
    fall.forEach((b, i) => {
      const f = seg(T, come + b.d, come + b.d + .5); if (f <= 0) return;
      const y = lerp(-60, b.py, f * f) - Math.sin(seg(T, come + b.d + .5, come + b.d + .8) * Math.PI) * 16;
      // the pointer chases the pile around as it lands, for about a second, then the tabs settle so the X is easy to hit
      if (f >= 1 && !b.land) b.land = now;
      if (ptr.in && !reduce && (f < 1 || now - b.land < 1)) { const dx = b.x + b.ox - ptr.x, dy = y + b.oy - ptr.y, d = Math.hypot(dx, dy); if (d < 110) { b.ox += dx / d * 4; b.oy += dy / d * 4; } }
      b.ox *= .96; b.oy *= .96;
      const k = b.shut ? ease((now - b.shut) / .45) : 0; if (k >= 1) return;
      const v = f >= 1 && !b.shut ? hov('tab' + i, b.x + b.ox, y + b.oy, 140, 44) : 0;
      const X = b.x + b.ox, Y = y + b.oy - k * 260 - v * 5;
      drawTab(b.n, i, X, Y, b.r + k * 1.5 + (reduce ? 0 : Math.sin(now * 1.5 + i) * .01) + wob(beat('tab' + i), i, .04), .9 * (1 + v * .06), 1 - k, f >= 1 && !b.shut);
      if (f >= 1 && !b.shut) { live = true; hit(X, Y, 140, 44, { click: () => closeTab(b) });
        // where the X button really is on the tilted tab (drawn at 60, -17.5, scaled .9)
        const rt = b.r + Math.sin(now * 1.5 + i) * (reduce ? 0 : .01) + wob(beat('tab' + i), i, .04), c = Math.cos(rt) * .9 * (1 + v * .06), sn = Math.sin(rt) * .9 * (1 + v * .06);
        b.bx = X + 60 * c + 17.5 * sn; b.by = Y + 60 * sn - 17.5 * c; } else b.bx = 0;
    });
    // every X gets its own 44px target on top of all the tabs, so clicking an X always closes that tab
    fall.forEach(b => { if (b.bx) hit(b.bx, b.by, 44, 44, { click: () => closeTab(b) }); });
  }
}

// ---------- scene 2: my real spreadsheet, then the sticky note ----------
const ROWS = [['Logan & Cove', '120 nights', '$1,099', '15 years', '5.5 or 7.5'], ['Ghostbed Flex', '101 nights', '$1,596', '25 years', '5 to 6'],
  ['Simba 5000', '100 nights', '$1,999', '10 years', '6.5'], ['Casper Nova Hybrid', '100 nights', '$3,495', '10 years', '?'],
  ['Puffy Lux', '101 nights', '$2,149', 'Lifetime', ''], ['Silk and Snow Organic', '100 nights', '$1,400', '15 years', '6'],
  ['The Hush', '100 nights', '$1,450', '', '7'], ['DreamCloud Premier Rest', '365 nights', '$1,599', 'Lifetime', '6.5']];
const COLS = [['Brand', 0], ['Trial', 190], ['Price', 300], ['Warranty', 380], ['Firmness', 480]];
let dial = 0, dialV = 0;
// the dial is yours to set: land it on my 6.3 and it locks in
function setDial(v) { dialV = cl(v, 0, 10); if (!got.dial && Math.abs(dialV - 6.3) < .25) { dialV = 6.3; got.dial = true; sfx('pop'); burst(680, 330); } }
function sheet(s) {
  const t0 = cueT('sheet'), needs = cueT('needs'), side = needs > 0 ? ease(seg(T, needs - .1, needs + .7)) : 0;
  // the sheet: a plain window, rows flying in one after another
  x.save(); x.translate(lerp(400, 290, side), lerp(330, 340, side)); x.scale(lerp(1, .78, side), lerp(1, .78, side));
  const p = ease(seg(T, t0, t0 + .5)); x.globalAlpha = p; x.translate(0, (1 - p) * 40);
  x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 40; x.shadowOffsetY = 18;
  rr(-310, -200, 620, 400, 16); x.fillStyle = C.surf; x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = C.line; x.lineWidth = 1.5; x.stroke();
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.beginPath(); x.arc(-288 + i * 16, -178, 5, 0, 7); x.fillStyle = c; x.fill(); });
  txt('Mattress research.xlsx · my real notes, prices as I found them then', 0, -178, 13, C.ink2, 600);
  COLS.forEach(([h, cx]) => txt(h, -290 + cx, -140, 13, C.ink, 700, 'left'));
  ROWS.forEach((r, i) => {
    const q = back(seg(T, t0 + .3 + i * .22, t0 + .75 + i * .22)); if (q <= 0) return;
    x.save(); x.globalAlpha = cl(q); x.translate((1 - q) * 120, 0);
    const y = -100 + i * 38; x.fillStyle = C.line; x.fillRect(-296, y - 19, 592, 1);
    r.forEach((v, k) => txt(v || '—', -290 + COLS[k][1], y, 13, k === 4 && v === '?' ? C.pop : C.ink, k ? 500 : 600, 'left'));
    x.restore();
  });
  if (crossed(t0 + .3)) sfx('whoosh', .6);
  x.restore();
  // the numbers, as they're said
  const fourteen = said(/Fourteen/i, s.a), months = said(/months/i, s.a), fun = said(/fun/i, s.a);
  if (side < .5) {
    const n = Math.round(14 * ease(seg(T, fourteen, fourteen + .8)));
    if (T > fourteen) { pop(String(n), 790, 190, 96, fourteen, { col: C.pop }); pop('mattresses', 790, 245, 18, fourteen + .1, { w: 600, col: C.ink2 }); }
    pop('4', 790, 330, 96, months - .3); pop('months', 790, 385, 18, months - .2, { w: 600, col: C.ink2 });
    pop('for fun.', 790, 470, 34, fun - .1, { rot: reduce ? 0 : Math.sin(now * 4) * .05, col: C.pop });
  }
  // the sticky note with what I needed, and a dial you can push around
  if (needs > 0 && T > needs) {
    const q = back(seg(T, needs, needs + .5)); if (crossed(needs + .1)) sfx('pop');
    x.save(); x.translate(680, 300 + (1 - q) * -260); x.rotate(.05 + (1 - q) * -.4); x.scale(lerp(1.3, 1, cl(q)), lerp(1.3, 1, cl(q)));
    x.shadowColor = 'rgba(0,0,0,.2)'; x.shadowBlur = 24; x.shadowOffsetY = 10; x.fillStyle = '#fde68a'; x.fillRect(-150, -170, 300, 340); x.shadowColor = 'transparent';
    x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(-45, -182, 90, 24);
    txt('What I need', -120, -130, 22, '#1c1a17', 700, 'left');
    [['Side sleeping', /Side/i], ['Cooling', /cooling/i]].forEach(([l, re], i) => {
      const at = said(re, needs), c = seg(T, at, at + .3), y = -85 + i * 40;
      x.strokeStyle = '#1c1a17'; x.lineWidth = 2; x.strokeRect(-120, y - 10, 20, 20);
      if (c > 0) { x.beginPath(); x.moveTo(-116, y); x.lineTo(-110, y + 6); x.lineTo(lerp(-110, -98, c), lerp(y + 6, y - 10, c)); x.stroke(); }
      txt(l, -88, y, 18, '#1c1a17', 600, 'left');
    });
    // dial: when I say 6.3 a marker appears; you drag the needle onto it
    const six = said(/six/i, needs), mark = T > six;
    dial += (dialV - dial) * (reduce ? 1 : .25);
    if (T > needs + .5) live = true;
    // hovering over the dial moves the needle to where the pointer is, same as dragging it
    if (T > needs + .5 && !held && hov('dial', 680, 350, 220, 140) > .5) setDial(10 * (Math.atan2(cl(ptr.y - 380, -200, -1), ptr.x - 680) + Math.PI) / Math.PI);
    if (T > needs + .5) hit(680, 350, 220, 140, { drag: p => setDial(10 * (Math.atan2(cl(p.y - 380, -200, -1), p.x - 680) + Math.PI) / Math.PI) });
    x.translate(0, 80); x.lineWidth = 10; x.lineCap = 'round';
    x.strokeStyle = 'rgba(28,26,23,.15)'; x.beginPath(); x.arc(0, 0, 70, Math.PI, 0); x.stroke();
    x.strokeStyle = C.pop; x.beginPath(); x.arc(0, 0, 70, Math.PI, Math.PI + Math.PI * dial / 10); x.stroke();
    if (mark) { const m = Math.PI + Math.PI * .63, q = back(seg(T, six, six + .4)); x.save(); x.globalAlpha = cl(q); x.lineWidth = 3; x.strokeStyle = '#1c1a17';
      x.beginPath(); x.moveTo(Math.cos(m) * 80, Math.sin(m) * 80); x.lineTo(Math.cos(m) * 96, Math.sin(m) * 96); x.stroke();
      txt('my 6.3', Math.cos(m) * 112, Math.sin(m) * 112 - 4, 13, '#1c1a17', 700); x.restore(); }
    const a = Math.PI + Math.PI * dial / 10; x.lineWidth = 3; x.strokeStyle = '#1c1a17'; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 58, Math.sin(a) * 58); x.stroke();
    x.beginPath(); x.arc(0, 0, 6, 0, 7); x.fillStyle = '#1c1a17'; x.fill();
    txt(dial.toFixed(1) + ' / 10', 0, 30, 24, '#1c1a17', 700); txt('feel', 0, 54, 13, '#1c1a17', 500);
    x.restore();
    pop('(very specific, I know)', 680, 520, 16, said(/specific/i, needs), { w: 500, col: C.ink2 });
  }
}

// ---------- scene 3: the mattress lab. Three beds, three wine glasses, one bowling ball ----------
const BEDS = ['A', 'B', 'C'].map((k, i) => ({ k, b: bed(FEELS[k]), cx: 170 + i * 280, cy: 360, price: ['$1,200', '$1,650', '$850'][i], tipT: 0 }));
function proj(X, Y, Z, cx, cy) { const yaw = -.42, pitch = .5, ca = Math.cos(yaw), sa = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = X * ca - Z * sa, z1 = X * sa + Z * ca, y1 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp, f = 800 / (800 + z2); return [cx + x1 * f, cy + y1 * f, f]; }
const BW = 210, BD = 140, BH = 34, HS = .55;
function bedPoint(B, gx, gy, lift = 0) { const i = Math.round(gy) * GX + Math.round(gx);
  return proj((gx / (GX - 1) - .5) * BW, -BH / 2 + (B.b.h[i] || 0) * HS - lift, (gy / (GY - 1) - .5) * BD, B.cx, B.cy); }
function drawBed(B, a) {
  const { h } = B.b, P = [];
  for (let j = 0; j < GY; j++) { P[j] = []; for (let i = 0; i < GX; i++) P[j][i] = proj((i / (GX - 1) - .5) * BW, -BH / 2 + h[j * GX + i] * HS, (j / (GY - 1) - .5) * BD, B.cx, B.cy); }
  const bot = (i, j) => proj((i / (GX - 1) - .5) * BW, BH / 2, (j / (GY - 1) - .5) * BD, B.cx, B.cy);
  x.save(); x.globalAlpha = a; x.lineJoin = 'round';
  // floor shadow
  x.fillStyle = 'rgba(0,0,0,.08)'; x.beginPath(); x.ellipse(B.cx + 8, B.cy + 52, 150, 26, 0, 0, 7); x.fill();
  const side = (pts, b1, b2, shade) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(b2[0], b2[1]); x.lineTo(b1[0], b1[1]); x.closePath(); x.fillStyle = shade; x.fill(); x.strokeStyle = C.ink; x.lineWidth = 1.3; x.stroke(); };
  side(P[0], bot(0, 0), bot(GX - 1, 0), '#e7dcc8'); // the near long side
  side(P.map(r => r[GX - 1]), bot(GX - 1, 0), bot(GX - 1, GY - 1), '#d6c8ae');
  for (let j = 0; j < GY - 1; j++) for (let i = 0; i < GX - 1; i++) {
    const a1 = P[j][i], b1 = P[j][i + 1], c1 = P[j + 1][i + 1], d1 = P[j + 1][i], dip = cl((h[j * GX + i] || 0) * .6, -30, 40);
    const v = Math.round(250 - ((i + j) % 2) * 5 - dip); x.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
    x.beginPath(); x.moveTo(a1[0], a1[1]); x.lineTo(b1[0], b1[1]); x.lineTo(c1[0], c1[1]); x.lineTo(d1[0], d1[1]); x.closePath(); x.fill();
  }
  x.strokeStyle = 'rgba(28,26,23,.14)'; x.lineWidth = .8;
  for (let j = 0; j < GY; j += 3) { x.beginPath(); P[j].forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); }
  for (let i = 0; i < GX; i += 3) { x.beginPath(); P.forEach((r, j) => j ? x.lineTo(r[i][0], r[i][1]) : x.moveTo(r[i][0], r[i][1])); x.stroke(); }
  x.strokeStyle = C.ink; x.lineWidth = 1.4; x.beginPath();
  [...P[0], ...P.map(r => r[GX - 1]), ...P[GY - 1].slice().reverse(), ...P.map(r => r[0]).reverse()].forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.stroke();
  x.restore();
}
function drawGlass(B, a) {
  const g = B.b.glass, [gx0, gy0, f] = bedPoint(B, g.x, g.y);
  const fallA = g.down ? g.dir * Math.PI / 2 * (reduce ? 1 : 1 - Math.pow(1 - g.fall, 3) * Math.cos(g.fall * 9) * (1 - g.fall)) : g.th * 1.4;
  x.save(); x.globalAlpha = a;
  if (g.down) { const s = ease(g.fall); x.fillStyle = 'rgba(142,27,44,.75)'; x.beginPath(); x.ellipse(gx0 + g.dir * 40 * f, gy0 + 4, 46 * s * f, 12 * s * f, 0, 0, 7); x.fill(); }
  x.translate(gx0, gy0); x.rotate(fallA); x.scale(f * 1.1, f * 1.1);
  x.strokeStyle = C.ink; x.lineWidth = 1.5;
  x.beginPath(); x.ellipse(0, 0, 11, 3, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -22); x.stroke();
  // bowl, with wine that sloshes against the tilt
  x.beginPath(); x.moveTo(0, -22); x.bezierCurveTo(-16, -24, -15, -46, -12, -56); x.lineTo(12, -56); x.bezierCurveTo(15, -46, 16, -24, 0, -22); x.closePath();
  x.fillStyle = 'rgba(255,255,255,.4)'; x.fill();
  if (!g.down || g.fall < .4) { x.save(); x.clip(); x.rotate(-fallA * .8); x.fillStyle = '#8e1b2c'; x.fillRect(-30, -40 + (g.down ? g.fall * 30 : 0), 60, 40); x.restore(); }
  x.stroke(); x.restore();
}
function drawBall(B) {
  const ball = B.b.ball; if (!ball) return;
  const [bx, by, f] = bedPoint(B, ball.x, ball.y, Math.max(0, ball.z) * .9 + 14), r = 15 * f;
  const [sx, sy] = bedPoint(B, ball.x, ball.y); x.fillStyle = `rgba(0,0,0,${cl(.25 - ball.z / 400, .05, .25)})`; x.beginPath(); x.ellipse(sx, sy, r * 1.1, r * .35, 0, 0, 7); x.fill();
  const gr = x.createRadialGradient(bx - r * .35, by - r * .4, r * .1, bx, by, r); gr.addColorStop(0, '#5b6b8f'); gr.addColorStop(1, '#151a2b');
  x.fillStyle = gr; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill();
  [[-.25, -.35], [.1, -.45], [-.05, -.1]].forEach(([u, v]) => { x.beginPath(); x.arc(bx + u * r, by + v * r, r * .11, 0, 7); x.fillStyle = '#05070d'; x.fill(); });
}
const BALL = { x: 450, y: 170, home: true, t: 0 };
function ballAt(X, Y, r) {
  const gr = x.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r); gr.addColorStop(0, '#6b7ba3'); gr.addColorStop(1, '#151a2b');
  x.fillStyle = gr; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1; x.stroke();
  [[-.25, -.35], [.1, -.45], [-.05, -.1]].forEach(([u, v]) => { x.beginPath(); x.arc(X + u * r, Y + v * r, r * .11, 0, 7); x.fillStyle = '#05070d'; x.fill(); });
}
// where the ball would land: the bed under it, the spot straight below, and how high above the bed it is
function aim() {
  const i = BEDS.findIndex(B => Math.abs(BALL.x - B.cx) < 125); if (i < 0 || BALL.home) return null;
  const B = BEDS[i]; let gx = 1, d = 1e9;
  for (let g = 1; g < GX - 1; g++) { const e = Math.abs(bedPoint(B, g, GY / 2)[0] - BALL.x); if (e < d) { d = e; gx = g; } }
  const [sx, sy] = bedPoint(B, gx, GY / 2), z = (sy - BALL.y - 14) / .9;
  return z < 0 ? null : { i, gx, sx, sy, z: Math.min(z, 420) };
}
// let go above a bed and it falls from there; anywhere else it floats home
function letGo() {
  const a = aim(); if (a) dropOn(a.i, a.gx, GY / 2, a.z);
  Object.assign(BALL, { x: 450, y: 170, home: true, t: now });
}
function dropOn(i, gx = 6 + Math.random() * 3, gy = 3 + Math.random() * 6, z = 70) {
  const B = BEDS[i]; ac?.resume?.();
  resetBed(B.b); B.tipT = 0; drop(B.b, gx, gy, z); got.beds.add(i);
}
function labScene(s, dt) {
  const rise = i => back(seg(T, s.a + .2 + i * .15, s.a + .8 + i * .15)), budget = cueT('pri:budget'), feel = cueT('pri:feel'), trial = cueT('pri:trial');
  pop('So here’s a simplified version.', W / 2, 70, 28, s.a, { out: budget });
  const crown = T >= feel ? 1 : T >= budget ? 2 : -1;
  if (crossed(budget) || crossed(feel)) sfx('pop');
  BEDS.forEach((B, i) => {
    const q = rise(i); if (q <= 0) return;
    // physics runs on real time, so you can play with it while the film is paused
    for (const e of step(B.b, Math.min(dt, 1 / 30))) {
      if (e === 'thud') { sfx('thud', .9); if (B.k === 'C') sfx('boing'); }
      if (e === 'tip') { B.tipT = now; sfx('clink'); setTimeout(() => sfx('spill'), 250); }
    }
    const bv = q >= 1 ? hov('bed' + i, B.cx, B.cy, 250, 130) : 0;
    x.save(); x.translate(0, (1 - cl(q)) * 120 - Math.abs(Math.sin(now * 8)) * 6 * bv); x.globalAlpha = cl(q);
    drawBed(B, 1);
    const g = B.b.glass, [gx0, gy0] = bedPoint(B, g.x, g.y);
    const ball = B.b.ball, before = ball && bedPoint(B, ball.x, ball.y)[1] < gy0;
    if (before) drawBall(B); drawGlass(B, 1); if (!before) drawBall(B);
    txt(`${B.k} · ${FEELS[B.k].name}`, B.cx, B.cy + 92, 18, C.ink, 700);
    if (T > budget) pop(B.price, B.cx, B.cy + 118, 16, budget + i * .12, { w: 600, col: C.ink2 });
    if (i === crown) { const y = B.cy - 124 + (reduce ? 0 : Math.sin(now * 3) * 3); txt('♛', B.cx - 70, y, 30, C.pop, 700); txt(crown === 2 ? 'Budget wins' : 'Comfort wins', B.cx + 6, y + 2, 16, C.pop, 700); }
    if (ball && ball.hit) txt(g.down ? 'Spilled!' : 'Still standing', gx0, gy0 - 82, 14, g.down ? C.pop : C.ink, 700);
    x.restore();
    // click anywhere on a bed: the ball lands on the nearest spot
    if (q >= 1) hit(B.cx, B.cy, 250, 130, { click: p => { let best = null;
      for (let gy = 1; gy < GY - 1; gy++) for (let gx = 1; gx < GX - 1; gx++) { const [qx, qy] = bedPoint(B, gx, gy), d = Math.hypot(qx - p.x, qy - p.y); if (!best || d < best.d) best = { gx, gy, d }; }
      dropOn(i, best.gx, best.gy); } });
  });
  if (T > budget && T < feel) pop('…but fewer trial nights and a shorter warranty', BEDS[2].cx, 150, 14, said(/give/i, budget), { w: 600, col: C.ink2 });
  // same data, different decision
  const same = said(/Same/i, trial), pri = said(/priorities/i, trial), dec = said(/decision/i, trial);
  pop('Same data.', W / 2, 40, 28, same - .1); pop('Different priorities.', W / 2, 74, 28, pri - .2, { col: C.ink2 }); pop('Different decision.', W / 2, 108, 28, dec - .2, { col: C.pop });
  pop('Made-up beds, prices and physics, just for illustration', W / 2, 572, 12, s.a + 1, { w: 500, col: C.ink2 });
  // the ball you throw: it hovers in the middle once the beds are in
  const rb = back(seg(T, s.a + 1, s.a + 1.5)) * (BALL.home ? back(seg(now, BALL.t, BALL.t + .4)) : 1);
  if (rb > 0) {
    const bob = BALL.home && !reduce ? Math.sin(now * 2.4) * 5 : 0;
    if (BALL.home) { x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(BALL.x, BALL.y + 34, 18 - bob, 4, 0, 0, 7); x.fill(); }
    // while you hold it over a bed: where it lands, and from how high
    const a = aim();
    if (a) { x.save(); x.strokeStyle = C.ink2; x.lineWidth = 1.5; x.setLineDash([4, 5]); x.beginPath(); x.moveTo(BALL.x, BALL.y + 22); x.lineTo(a.sx, a.sy); x.stroke(); x.setLineDash([]);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(a.sx, a.sy, 16, 5, 0, 0, 7); x.fill();
      txt(`${Math.round(a.z / 2)} cm`, BALL.x + 34, BALL.y, 14, C.ink, 700, 'left'); x.restore(); }
    const lv = rb >= 1 ? hov('ball', BALL.x, BALL.y, 64, 64) : 0;
    x.save(); x.globalAlpha = cl(rb); ballAt(BALL.x, BALL.y + bob, 22 * cl(rb) * (1 + lv * (.1 + Math.sin(now * 10) * .04))); x.restore();
    if (rb >= 1) live = true;
    if (rb >= 1) hit(BALL.x, BALL.y, 64, 64, { drag: p => Object.assign(BALL, { x: p.x, y: p.y, home: false }), drop: letGo });
  }
}
// ---------- scene 4: flip it around ----------
let flipMine = null, pick = -1;
// any source can be opened: no right answer, just where each one comes from (all made up for the demo)
function flagChip(i) { pick = i; got.flag = true; sfx('pop'); }
const EV = [['Reviews', '1,240 written', 'What buyers said after living with it'], ['Returns', '3% of orders', 'What came back, and the reasons given'],
  ['Survey', '300 shoppers', 'What people told us before buying'], ['Synthetic panel', 'AI personas', 'Fast early reactions, modelled by AI']];
function flip(s) {
  const view = cueT('view:brand'), open = cueT('open'), lim = cueT('hi:ms-limit-t'), mark = cueT('mark');
  pop('Now flip it around.', W / 2, 64, 32, s.a + .1);
  let p = io(seg(T, view, view + .7)); if (flipMine !== null) p = flipMine; if (crossed(view)) sfx('whoosh');
  const cx = open > 0 && T > open ? lerp(450, 270, ease(seg(T, open, open + .6))) : 450, sx = Math.cos(p * Math.PI);
  const fv = hov('card', cx, 290, 400, 240);
  x.save(); x.translate(cx, 290); x.rotate(wob(beat('card'), 0, .025)); x.scale(Math.abs(sx) * (1 + Math.sin(p * Math.PI) * .08), 1);
  x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 30; x.shadowOffsetY = 14;
  rr(-200, -120, 400, 240, 20); x.fillStyle = sx >= 0 ? C.surf : C.ink; x.fill(); x.shadowColor = 'transparent';
  if (sx >= 0) { txt('CONSUMER', 0, -76, 13, C.ink2, 700); txt('Which product', 0, -14, 36, C.ink); txt('should I buy?', 0, 30, 36, C.ink); }
  else { txt('BRAND', 0, -76, 13, C.pop, 700); txt('Which product', 0, -14, 36, C.bg); txt('should we make?', 0, 30, 36, C.pop); }
  x.restore();
  hit(cx, 290, 400, 240, { click: () => { flipMine = (flipMine ?? (T > view + .35 ? 1 : 0)) > .5 ? 0 : 1; sfx('whoosh'); } });
  pop('Click the card to flip it', cx, 440, 13, view + 1.2, { w: 500, col: C.ink2, out: open });
  // the evidence: open any source to see where it comes from
  if (open > 0 && T > open) EV.forEach(([n, d, from], i) => {
    const q = back(seg(T, open + .3 + i * .25, open + .8 + i * .25)); if (q <= 0) return;
    const y = 150 + i * 82, on = pick === i;
    if (q >= 1) { live = true; hit(640, y, 260, 64, { click: () => flagChip(i) }); }
    const cv2 = q >= 1 ? hov('chip' + i, 640, y, 260, 64) : 0;
    x.save(); x.globalAlpha = cl(q); x.translate(640 + (1 - q) * 160 - cv2 * 10, y); x.rotate(wob(beat('chip' + i), i, .03));
    rr(-130, -32, 260, 64, 14); x.fillStyle = C.surf; x.fill(); x.lineWidth = on ? 3 : 1.5; x.strokeStyle = on ? C.pop : C.line; x.stroke();
    txt(n, -114, on ? -14 : -10, 16, C.ink, 700, 'left'); txt(on ? from : d, -114, on ? 10 : 12, 12, on ? C.pop : C.ink2, on ? 600 : 500, 'left');
    x.restore();
  });
  if (open > 0) pop('Made-up evidence, for illustration', 640, 512, 11, open + 1, { w: 500, col: C.ink2 });
  // what a good insight makes clear, as I say it
  if (lim > 0 && T > lim) { pop('Where it comes from.', 270, 460, 22, lim, { w: 700 }); pop('How sure we can be.', 270, 494, 22, lim + .8, { w: 700, col: C.ink2 });
    pop('What to explore next.', 270, 528, 22, mark > 0 ? mark : lim + 1.6, { col: C.pop }); }
}

// ---------- scene 5: the loop I use at work (Copperleaf): research, ideas, test, refine. No counts: just the shape of it ----------
const R5 = rnd(5), STUCK = new Set([2, 5, 9]), KEEP = [4, 9, 13];
const sketches = Array.from({ length: 16 }, (_, i) => ({ a: R5() * 6.28, d: 40 + R5() * 50, r: (R5() - .5) * .8, keep: KEEP.includes(i) }));
let confetti = [];
function loop(s) {
  const st = k => cueT('step:' + k), cl0 = said(/Copperleaf/i, s.a);
  pop('The same loop I use at work.', W / 2, 64, 32, s.a + .1);
  pop('At Copperleaf', W / 2, 104, 18, cl0, { col: C.pop, w: 700 });
  const X = [150, 370, 590, 790], Y = 320;
  // the loop path, drawn as the steps arrive, then back around
  const prog = cl((T - st(1)) / (st(4) + 1.5 - st(1)));
  if (prog > 0) { x.save(); x.strokeStyle = C.line; x.lineWidth = 4; x.setLineDash([2, 10]); x.lineCap = 'round'; x.lineDashOffset = reduce ? 0 : -now * 30;
    x.beginPath(); x.moveTo(X[0], Y); x.lineTo(lerp(X[0], X[3], cl(prog * 1.3)), Y); x.stroke();
    if (prog > .75) { const q = (prog - .75) / .25; x.beginPath(); x.moveTo(X[3], Y + 70); x.quadraticCurveTo(470, Y + 230, lerp(X[3], X[0], q), Y + 70); x.stroke(); }
    x.restore(); }
  // 1. research: people, and where they got stuck
  if (T > st(1)) {
    for (let i = 0; i < 12; i++) { const q = back(seg(T, st(1) + i * .05, st(1) + .3 + i * .05)); if (q <= 0) continue;
      const a = (i / 12) * Math.PI * 2, px = X[0] + Math.cos(a) * 58, py = Y + Math.sin(a) * 58, stuck = STUCK.has(i) && T > st(1) + .9 + i * .03;
      x.beginPath(); x.arc(px, py, 8 * cl(q), 0, 7); x.fillStyle = stuck ? C.pop : C.ink; x.fill();
      if (stuck) { x.strokeStyle = C.pop; x.lineWidth = 2; x.beginPath(); x.arc(px, py, 13 + (reduce ? 0 : Math.sin(now * 5 + i) * 2), 0, 7); x.stroke(); } }
    pop('Research', X[0], Y, 18, st(1) + .2);
    pop('where people got stuck', X[0], Y + 96, 14, st(1) + .3, { w: 600, col: C.pop });
  }
  // 2. different ideas, then 3. the promising ones move on to be tested
  if (T > st(2)) {
    const narrow = st(3) > 0 ? ease(seg(T, st(3) - .1, st(3) + .7)) : 0;
    sketches.forEach((k, i) => {
      const q = back(seg(T, st(2) + i * .03, st(2) + .4 + i * .03)); if (q <= 0) return;
      const away = k.keep ? 0 : narrow, kept = KEEP.indexOf(i);
      let px = X[1] + Math.cos(k.a) * k.d * cl(q), py = Y + Math.sin(k.a) * k.d * .7 * cl(q), r = k.r;
      if (k.keep) { px = lerp(px, X[2] - 46 + kept * 46, narrow); py = lerp(py, Y, narrow); r = lerp(r, 0, narrow);
        if (narrow >= 1) { hov('test', X[2], Y, 170, 80); py -= Math.abs(Math.sin(now * 8 + kept)) * 8 * beat('test'); } }
      x.save(); x.globalAlpha = 1 - away * .85; x.translate(px, py); x.rotate(r);
      x.fillStyle = C.surf; x.strokeStyle = k.keep && narrow > .5 ? C.pop : C.ink; x.lineWidth = 1.5; x.fillRect(-18, -24, 36, 48); x.strokeRect(-18, -24, 36, 48);
      x.beginPath(); x.moveTo(-11, -12); x.lineTo(9, -12); x.moveTo(-11, -2); x.lineTo(4, -2); x.moveTo(-11, 8); x.lineTo(10, 8); x.lineWidth = 1; x.stroke();
      if (k.keep && got.ship) txt('✓', 0, -34, 18, C.pop, 800);
      x.restore();
    });
    pop('different ideas', X[1], Y + 96, 14, st(2) + .2, { w: 600, col: C.ink2 });
    if (narrow >= 1) { live = true; hit(X[2], Y, 170, 80, { click: () => ship() }); }
    if (narrow > 0) pop(got.ship ? 'Tested ✓' : 'tested with tools we had', X[2], Y + 96, 14, st(3) + .2, { w: 700, col: got.ship ? C.pop : C.ink2 });
  }
  // 4. refined with engineering
  if (T > st(4)) {
    const q = back(seg(T, st(4), st(4) + .5));
    x.save(); x.translate(X[3], Y - (1 - cl(q)) * 60); x.scale(cl(q), cl(q)); rr(-46, -34, 92, 68, 12); x.fillStyle = C.pop; x.fill(); txt('Refine', 0, 0, 20, C.bg, 800); x.restore();
    pop('with engineering', X[3], Y + 96, 14, st(4) + .2, { w: 600, col: C.ink2 });
  }
  drawConfetti();
}
function burst(X, Y) { if (reduce) return; for (let i = 0; i < 60; i++) confetti.push({ x: X, y: Y, vx: (Math.random() - .5) * 420, vy: -200 - Math.random() * 300, r: Math.random() * 6, c: i % 3, life: 1.6 }); }
function drawConfetti() { confetti = confetti.filter(p => (p.life -= 1 / 60) > 0); confetti.forEach(p => { p.vy += 600 / 60; p.x += p.vx / 60; p.y += p.vy / 60; p.r += .2;
  x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = cl(p.life); x.fillStyle = [C.pop, C.ink, '#fde68a'][p.c]; x.fillRect(-4, -2, 8, 4); x.restore(); }); }
function ship() { if (got.ship) return; got.ship = true; burst(590, 300); sfx('pop'); }

// ---------- scene 6: how I share it ----------
const EV0 = { x: 450, y: 368 }, EVT = { x: 450, y: 282 };
let evPos = { ...EV0 };
function attach() { got.ev = true; evPos = { ...EVT }; sfx('pop'); }
function talk(s) {
  const k = n => cueT('talk:' + n);
  pop('How I share it matters just as much.', W / 2, 70, 30, s.a + .1);
  const P = [[170, 'Rough work, early'], [450, 'Evidence next to the claim'], [730, 'Say what we don’t know yet']];
  P.forEach(([cx, label], i) => {
    const t0 = k(i + 1), q = back(seg(T, t0, t0 + .5)); if (q <= 0 || !t0) return;
    if (crossed(t0)) sfx('pop');
    const lift = ptr.in && !reduce && Math.abs(ptr.x - cx) < 120 && Math.abs(ptr.y - 300) < 140 ? -8 : 0;
    x.save(); x.translate(cx, 300 + (1 - cl(q)) * 80 + lift); x.globalAlpha = cl(q);
    x.shadowColor = 'rgba(0,0,0,.14)'; x.shadowBlur = 24; x.shadowOffsetY = 10; rr(-120, -130, 240, 250, 18); x.fillStyle = C.surf; x.fill(); x.shadowColor = 'transparent';
    x.strokeStyle = C.ink; x.lineWidth = 2; x.lineCap = 'round';
    const d = ease(seg(T, t0 + .2, t0 + 1.6));
    if (i === 0) { // a wobbly sketch drawing itself
      x.beginPath(); for (let u = 0; u <= d; u += .01) { const a = u * Math.PI * 2, px = Math.cos(a) * 70 + Math.sin(u * 40) * 2, py = Math.sin(a) * 45 - 30 + Math.cos(u * 33) * 2; u ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
      if (d > .6) { x.beginPath(); x.moveTo(-40, -40); x.lineTo(lerp(-40, 30, (d - .6) / .4), -40); x.moveTo(-40, -20); x.lineTo(lerp(-40, 10, (d - .6) / .4), -20); x.stroke(); }
    } else if (i === 1) { // claim bubble, and the evidence snapping on next to it
      rr(-90, -95, 180, 50, 12); x.stroke(); txt('People get stuck here', 0, -70, 14, C.ink, 700);
      if (got.ev) { x.setLineDash([3, 4]); x.beginPath(); x.moveTo(0, -45); x.lineTo(0, -36); x.stroke(); x.setLineDash([]); }
      else { x.setLineDash([4, 4]); x.strokeStyle = C.pop; rr(-70, -36, 140, 36, 18); x.stroke(); x.setLineDash([]); } // the empty spot it belongs in
    } else { // question marks, bouncing
      for (let m = 0; m < 3; m++) txt('?', -50 + m * 50, -30 - Math.abs(Math.sin((reduce ? 0 : now) * 3 + m)) * 18 * d, 54, m === 1 ? C.pop : C.ink, 800);
    }
    txt(label, 0, 82, 15, C.ink, 700); x.restore();
  });
  // the evidence chip: drag it up under the claim
  const t2 = k(2);
  if (t2 && T > t2 + .3) {
    const q = back(seg(T, t2 + .3, t2 + .8)), ev = !got.ev && q >= 1 ? hov('ev', evPos.x, evPos.y, 150, 44) : 0;
    const wig = got.ev || held || reduce ? 0 : Math.sin(now * 6) * .04 + wob(beat('ev'), 0, .08), big = cl(q) * (1 + ev * .1);
    x.save(); x.globalAlpha = cl(q); x.translate(evPos.x, evPos.y); x.rotate(wig); x.scale(big, big);
    x.shadowColor = 'rgba(0,0,0,.2)'; x.shadowBlur = held ? 18 : 6; x.shadowOffsetY = 4; rr(-70, -18, 140, 36, 18); x.fillStyle = C.pop; x.fill(); x.shadowColor = 'transparent';
    txt(got.ev ? 'Evidence ✓' : 'Evidence', 0, 0, 14, C.bg, 700); x.restore();
    if (!got.ev && q >= 1) live = true;
    if (!got.ev && q >= 1) hit(evPos.x, evPos.y, 150, 44, { drag: p => { evPos = { x: p.x, y: p.y }; },
      drop: () => { if (Math.hypot(evPos.x - EVT.x, evPos.y - EVT.y) < 60) attach(); else evPos = { ...EV0 }; } });
  }
}

// ---------- scene 7: why MakerSights ----------
function close(s) {
  const ms = said(/MakerSights/i, s.a), ai = said(/AI/, s.a), src = said(/where/i, s.a), cards = cueT('hi:ms-cards'), thx = cueT('hi:ms-closet');
  const out = cards || 1e9;
  pop('That’s what excites me about', W / 2, 120, 24, s.a + .1, { w: 600, col: C.ink2, out });
  pop('MakerSights', W / 2, 180, 72, ms - .1, { col: C.pop, out });
  pop('better product decisions, with AI', W / 2, 240, 24, ai - .3, { out });
  // sources, each line traced back to where it came from
  if (T > src - .2 && T < out + .4) {
    const p = ease(seg(T, src - .2, src + 1)), q = 1 - seg(T, out, out + .4);
    x.save(); x.globalAlpha = q; const D = [W / 2, 420];
    [['Reviews', 230], ['Surveys', 450], ['Sales', 670]].forEach(([n, X], i) => {
      x.strokeStyle = C.pop; x.lineWidth = 2; x.setLineDash([5, 6]); x.lineDashOffset = reduce ? 0 : now * 20; x.beginPath(); x.moveTo(X, 330); x.lineTo(lerp(X, D[0], p), lerp(330, D[1], p)); x.stroke(); x.setLineDash([]);
      rr(X - 55, 312, 110, 36, 18); x.fillStyle = C.surf; x.fill(); x.strokeStyle = C.line; x.stroke(); txt(n, X, 330, 14, C.ink, 700);
    });
    rr(D[0] - 80, D[1] - 22, 160, 44, 22); x.fillStyle = C.ink; x.fill(); txt('Decision', D[0], D[1], 16, C.bg, 700);
    pop('…without losing where it came from', W / 2, 500, 16, src, { w: 600, col: C.ink2 }); x.restore();
  }
  if (thx && crossed(thx)) sfx('pop'); // the thank-you itself sits on the end screen, right above the work
  drawConfetti();
}
// leaving the film for the rest of the site: carry the dark look along, unless they already picked a mode
stage.addEventListener('click', e => { if (e.target.closest('a[href^="/"]')) try { localStorage.getItem('style-mode') || localStorage.setItem('style-mode', 'dark'); } catch {} });
$('.film-ask').addEventListener('click', () => document.dispatchEvent(new CustomEvent('guide:ask', { detail: {} })));

// ---------- the loop ----------
const DRAW = { hello, sheet, lab: labScene, flip, loop, talk, close };
let last = performance.now(), shown = -1, taskKey = '';
function frame(nowMs) {
  const dt = Math.min(.05, (nowMs - last) / 1000); last = nowMs; now = nowMs / 1000;
  if (started) { prevT = T; T = audio.currentTime; }
  if (!C.bg) colors();
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = C.bg; x.fillRect(0, 0, cv.width, cv.height);
  // faint dot grid that drifts with the pointer
  x.fillStyle = C.line; const px = ptr.in && !reduce ? (ptr.x - W / 2) * .01 : 0;
  for (let gx = 0; gx < cv.width / dpr; gx += 28) for (let gy = 0; gy < cv.height / dpr; gy += 28) x.fillRect(gx + px, gy, 1.5, 1.5);
  x.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy); HIT = []; live = false;
  if (exited) { /* the work cards are up; nothing left to draw */ }
  else if (!started) gateScene(dt);
  else {
    const i = sceneAt(T), s = S[i];
    if (i !== shown) { shown = i; srEl.textContent = `Scene ${i + 1} of ${S.length}: ${TITLES[s.id]}`; confetti = []; if (s.id !== 'flip') flipMine = null; }
    // a short cross-fade at the start of each scene
    x.globalAlpha = reduce ? 1 : cl((T - s.a) / .35 + .2);
    DRAW[s.id](s, dt); x.globalAlpha = 1;
    endEl.hidden = !(s.id === 'close' && T >= cueT('hi:ms-cards')); taskEl.hidden = !endEl.hidden;
    $('.film-thanks').hidden = !(T >= cueT('hi:ms-closet') - .1);
    rwBtn.hidden = endEl.hidden; rwBtn.textContent = 'Replay the film';
    // stop right after my last sentence in the scene: your turn
    // already played with this scene before I finished talking: no pause, straight on to the next point
    const ready = TASK[S[cur]?.id]?.done();
    if (!audio.paused && cur < S.length - 1 && ready) { audio.volume = 1; if (T >= S[cur].end) go(cur + 1); }
    else if (!audio.paused && cur < S.length - 1) {
      // my last word plays in full, then the music under it fades over the pause, so the stop never cuts anything off
      const f = cl((S[cur].end - T) / (S[cur].end - S[cur].fade), 0, 1); audio.volume = f * f;
      if (T >= S[cur].end) { audio.pause(); audio.currentTime = T = S[cur].end; waitAt = cur; }
    } else if (!audio.paused) audio.volume = 1;
    maxT = Math.max(maxT, T); turn(s, i); cc();
    seekEl.value = String(T); timeEl.textContent = `${mmss(T)} / ${mmss(audio.duration || 0)}`;
  }
  requestAnimationFrame(frame);
}
// the "your turn" bar: the task while it's open, then "Next point" once you've done it and I've finished talking
const atEnd = (s, i) => waitAt === i && audio.paused; // set when the film holds for your turn
// the scene card: what to do from the moment the scene starts; its button wakes up once the thing to touch is on screen
function turn(s, i) {
  const tk = TASK[s.id], done = !tk || tk.done(), end = atEnd(s, i);
  // a one-step task carries straight on to the next point; a playful one waits for you to say when
  if (tk && done && end && !tk.many) { if (!autoT) autoT = now + .5; else if (now > autoT) { autoT = 0; return go(i + 1); } }
  if (tk && live && !done && !reduce) pointAt(tk.at?.());
  const key = [s.id, done, end, live].join();
  if (key === taskKey) return;
  const scene = taskKey.split(',')[0] !== s.id; taskKey = key;
  if (scene) { sceneEl.textContent = `${i + 1} of ${S.length} · ${TITLES[s.id]}`; transcriptNow(i); }
  taskEl.classList.toggle('wait', !!tk && end && !done);
  taskSay.textContent = !tk ? NOTE[s.id] || '' : done ? tk.nice : tk.say;
  actBtn.hidden = skipBtn.hidden = !tk || done; actBtn.textContent = tk?.act || ''; actBtn.disabled = !live;
  goBtn.hidden = !(tk && done && end && tk.many);
  // a button you were on just went away: land on the next point, or the scene's name, never nowhere
  const f = document.activeElement; if (taskEl.contains(f) && f.hidden) (goBtn.hidden ? sceneEl : goBtn).focus();
}
// the readable story for the scene you're in (whole sentences), plus its task
function transcriptNow(i) {
  const s = S[i]; if (!s) return;
  $('.film-tx-now').textContent = nar.words.filter(w => w.s >= s.a - .05 && w.s < s.b).map(w => w.w).join(' ');
  $('.film-tx-do').textContent = TASK[s.id] ? `Your turn: ${TASK[s.id].say}` : NOTE[s.id] || '';
}
// a pulsing ring and a bouncing arrow over the thing to touch
function pointAt(p) {
  if (!p) return; const [px, py, below] = p, k = (now * .8) % 1;
  x.save(); x.strokeStyle = C.pop; x.lineWidth = 3;
  x.globalAlpha = 1 - k; x.beginPath(); x.arc(px, py, 18 + k * 30, 0, 7); x.stroke();
  // the arrow points down at the target, or up from below when the space above is taken
  x.globalAlpha = 1; const bob = Math.abs(Math.sin(now * 4)) * 10, tip = below ? py + 34 + bob : py - 30 - bob, d = below ? 1 : -1;
  x.fillStyle = C.pop; x.beginPath(); x.moveTo(px, tip); x.lineTo(px - 10, tip + d * 16); x.lineTo(px + 10, tip + d * 16); x.closePath(); x.fill();
  x.restore();
}
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function cc() {
  if (ccEl.hidden) return;
  const ws = nar.words, i = ws.findLastIndex(w => w.s <= T); if (i < 0) { ccIn.textContent = ''; return; }
  let a = i, b = i; while (a > 0 && !/[.!?]$/.test(ws[a - 1].w)) a--; while (b < ws.length - 1 && !/[.!?]$/.test(ws[b].w)) b++;
  // long sentences show in chunks of 12 words so the caption stays one or two lines
  if (b - a > 13) { a += Math.floor((i - a) / 12) * 12; b = Math.min(b, a + 11); }
  ccIn.replaceChildren(...ws.slice(a, b + 1).flatMap((w, k) => { const n = a + k === i ? Object.assign(document.createElement('b'), { textContent: w.w }) : w.w; return k ? [' ', n] : [n]; }));
}

// ---------- controls ----------
let waiting = false, startT = 0, gateGen = 0; // gateGen: bumped whenever the gate is left, so a late mic permission can't come back to life
const play = () => audio.play().catch(() => setPlaying(false));
function start() {
  startT = 0;
  if (!audio) { waiting = true; return; } // pressed before the recording loaded: start as soon as it does
  if (started || exited) return; started = true; gateGen++; gate.hidden = true; bar.hidden = taskEl.hidden = workTop.hidden = false; stopMic(); fit();
  ac ??= new AudioContext(); sfx('whoosh');
  document.dispatchEvent(new CustomEvent('guide:hush')); document.documentElement.dataset.tour = 'on';
  audio.currentTime = 0; play();
}
function go(i) {
  if (!started) return start();
  if (now - goAt < .4) return; goAt = now; // one press, one scene: a double click or an auto-advance at the same moment can't skip two
  waitAt = -1; autoT = 0; Object.assign(BALL, { x: 450, y: 170, home: true });
  i = cl(i, 0, S.length - 1); BEDS.forEach(B => resetBed(B.b)); flipMine = null; confetti = [];
  cur = i; audio.currentTime = S[i].a + .02; T = prevT = audio.currentTime; play();
}
const setPlaying = on => { pp.setAttribute('aria-label', on ? 'Pause' : 'Play'); bar.classList.toggle('paused', !on); };
// Start film: the tabs blow away, then it plays
$('.film-start').addEventListener('click', () => { if (startT || started) return; ac ??= new AudioContext(); gust = 1.4; startT = setTimeout(start, reduce ? 0 : 900); });
const unlocked = () => { const s = S[sceneAt(T)]; return !TASK[s.id] || TASK[s.id].done(); };
// play never skips your turn: at the end of a scene it moves on only once the task is done
pp.addEventListener('click', () => { if (!audio.paused) return audio.pause(); const i = sceneAt(T);
  if (atEnd(S[i], i)) { if (unlocked()) go(i + 1); else actBtn.focus(); } else { waitAt = -1; play(); } });
goBtn.addEventListener('click', () => go(sceneAt(T) + 1));
// skipping a game moves on without marking it done, so going back lets you play it
skipBtn.addEventListener('click', () => { go(sceneAt(T) + 1); sceneEl.focus(); });
$('.film-replay').addEventListener('click', () => { goAt = -1; go(sceneAt(T)); });
// Skip to my work: everything stops and the case studies come up, whether or not the recording ever loaded
function exitFilm() {
  exited = true; gateGen++; clearTimeout(startT); startT = 0; waiting = false; stopMic(); audio?.pause();
  drawer(false); transcript(false); ccIn.textContent = ''; gate.hidden = taskEl.hidden = bar.hidden = workTop.hidden = true;
  endEl.hidden = false; endEl.classList.add('exit'); rwBtn.textContent = 'Watch the film instead'; $('.film-rewatch').hidden = $('.film-why').hidden = $('.film-thanks').hidden = false;
  delete document.documentElement.dataset.tour; endH.focus();
}
stage.querySelectorAll('.film-work').forEach(b => b.addEventListener('click', exitFilm));
// start over: back to the opening screen with the tabs piled up again and every task new
function restart() {
  if (audio) { audio.pause(); audio.currentTime = 0; } clearTimeout(startT); startT = 0; gateGen++; exited = false;
  T = prevT = 0; started = false; cur = 0; waitAt = -1; autoT = 0; shown = -1; goAt = -1;
  Object.assign(got, { tabs: 0, dial: false, flag: false, ship: false, ev: false }); got.beds.clear();
  fall.forEach(t => { t.shut = t.land = t.bx = 0; t.ox = t.oy = 0; }); dial = dialV = 0; evPos = { ...EV0 }; pick = -1; maxT = 0; taskKey = '';
  heap.forEach(t => { [t.x, t.y, t.r] = t.home; t.vx = t.vy = t.vr = 0; }); wind = gust = 0; flipMine = null; confetti = [];
  BEDS.forEach(B => resetBed(B.b)); Object.assign(BALL, { x: 450, y: 170, home: true });
  taskEl.hidden = endEl.hidden = bar.hidden = workTop.hidden = true; gate.hidden = false; delete document.documentElement.dataset.tour;
  endEl.classList.remove('exit'); $('.film-rewatch').hidden = $('.film-why').hidden = $('.film-thanks').hidden = true; drawer(false); transcript(false); ccIn.textContent = '';
  $('.film-gate-t').innerHTML = GATE; $('.film-mic').hidden = false; meter.hidden = true; fit();
  $('.film-start').focus();
}
const GATE = $('.film-gate-t').innerHTML;
$('.film-again').addEventListener('click', restart);
$('.film-rewatch').addEventListener('click', restart);
actBtn.addEventListener('click', () => { ac?.resume?.(); TASK[S[sceneAt(T)].id]?.run(); });
ccBtn.addEventListener('click', () => { ccEl.hidden = !ccEl.hidden; ccBtn.setAttribute('aria-pressed', String(!ccEl.hidden)); fit(); });
// sound on or off for this visit: the narration keeps time either way, so the captions and scene card carry the story
let muted = false;
function setMuted(m) { muted = m; if (audio) audio.muted = m;
  muteBtn.setAttribute('aria-pressed', String(m)); muteBtn.setAttribute('aria-label', m ? 'Unmute' : 'Mute'); try { sessionStorage.setItem('film-muted', m ? '1' : ''); } catch {} }
try { setMuted(!!sessionStorage.getItem('film-muted')); } catch {}
muteBtn.addEventListener('click', () => setMuted(!muted));
// the transcript panel: this scene's words and task, and the whole thing underneath
const above = el => { el.style.bottom = `${stage.getBoundingClientRect().bottom - bar.getBoundingClientRect().top + 8}px`; };
function transcript(open) { txEl.hidden = !open; txBtn.setAttribute('aria-expanded', String(open)); if (open) above(txEl); }
txBtn.addEventListener('click', () => transcript(txEl.hidden));
// the seek bar goes back, never past where you've been
seekEl.addEventListener('input', () => { if (+seekEl.value > maxT) seekEl.value = String(maxT); audio.currentTime = +seekEl.value; cur = sceneAt(+seekEl.value); waitAt = -1; T = prevT = audio.currentTime; if (sceneAt(T) < 2) BEDS.forEach(B => resetBed(B.b)); });
// keys: arrows move between scenes (forward only once your turn is done), space plays and pauses
document.addEventListener('keydown', e => {
  if (!started || exited) return;
  if (e.key === 'Escape' && !rates.hidden) { drawer(false); rateBtn.focus(); return; }
  if (e.key === 'Escape' && !txEl.hidden) { transcript(false); txBtn.focus(); return; }
  // never take keys from fields, open panels or the assistant
  if (e.target.closest?.('input, textarea, select, [contenteditable], dialog, details, .film-tx, .film-end, .film-rates') || !e.target.closest?.('.film') && e.target !== document.body) return;
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); if (unlocked() && atEnd(S[sceneAt(T)], sceneAt(T))) go(sceneAt(T) + 1); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(sceneAt(T) - 1); }
  else if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); pp.click(); }
});
// speed drawer
const drawer = open => { rates.hidden = !open; rateBtn.setAttribute('aria-expanded', String(open)); if (!open) return;
  const r = rateBtn.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  rates.style.left = `${r.left - sr.left + r.width / 2}px`; above(rates);
  rates.querySelector('[aria-checked=true]').focus(); };
rateBtn.addEventListener('click', () => drawer(rates.hidden));
rates.addEventListener('click', e => { const b = e.target.closest('[data-rate]'); if (!b) return;
  audio.playbackRate = +b.dataset.rate; rateBtn.textContent = b.textContent; rateBtn.setAttribute('aria-label', `Playback speed: ${b.textContent}`);
  rates.querySelectorAll('[data-rate]').forEach(y => y.setAttribute('aria-checked', String(y === b))); drawer(false); rateBtn.focus(); });
document.addEventListener('pointerdown', e => { if (!rates.hidden && !rates.contains(e.target) && e.target !== rateBtn) drawer(false); });

// ---------- the microphone: blow or say hi. Only the loudness is used, on this device. ----------
let mic = null;
let micAsk = false;
$('.film-mic').addEventListener('click', async () => {
  if (mic || micAsk) return; // already listening, or still waiting on the permission prompt
  ac ??= new AudioContext(); const g = gateGen; micAsk = true;
  // the browser can wait forever when the system blocks it, so say how to fix that and keep waiting
  const slow = setTimeout(() => { if (g === gateGen) $('.film-gate-t').textContent = 'No mic yet. Allow it in your settings, or press Start film.'; }, 6000);
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('no mic API');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
    // they started, skipped or left while the prompt was up: let the mic go straight away
    if (g !== gateGen) { stream.getTracks().forEach(t => t.stop()); return; }
    const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser(); an.fftSize = 1024; src.connect(an);
    const buf = new Float32Array(an.fftSize); let floor = 0, n = 0, blown = 0, t0 = performance.now(), tp = t0;
    mic = { stream, raf: 0 }; meter.hidden = false; $('.film-gate-t').innerHTML = 'Now blow, or say <b>hi!</b>';
    const listen = () => {
      an.getFloatTimeDomainData(buf); let sum = 0; for (const v of buf) sum += v * v; const rms = Math.sqrt(sum / buf.length);
      const t = performance.now(), dt = (t - tp) / 1000; tp = t;
      if (t - t0 < 400) { floor = (floor * n + rms) / ++n; return (mic.raf = requestAnimationFrame(listen)); } // a moment to hear the room
      // between the first (too deaf) and second (too eager) tuning: room noise and taps don't count, a real blow does
      const lvl = cl((rms - floor * 1.4 - .006) * 32); wind = Math.max(lvl, wind * .9);
      blown = lvl > .3 ? blown + dt : Math.max(0, blown - dt * .5); if (blown > 2.2) gust = 1.4; // about two seconds of steady blowing clears the lot
      meter.firstElementChild.style.width = `${Math.max(wind * .5, cl(blown / 2.2)) * 100}%`;
      mic.raf = requestAnimationFrame(listen);
    };
    listen();
  } catch { if (g === gateGen) { $('.film-gate-t').textContent = 'No microphone? No problem. Press Start film.'; $('.film-mic').hidden = true; } }
  finally { clearTimeout(slow); micAsk = false; }
});
function stopMic() { if (!mic) return; cancelAnimationFrame(mic.raf); mic.stream.getTracks().forEach(t => t.stop()); mic = null; wind = 0; }
addEventListener('pagehide', stopMic);

// ---------- load ----------
new MutationObserver(colors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-theme', 'data-font'] });
fit(); colors(); requestAnimationFrame(frame);
fetch('/makersights/narration.json').then(r => r.json()).then(n => {
  nar = n; audio = new Audio('/makersights/narration.mp3'); audio.preload = 'auto'; audio.muted = muted;
  const sc0 = nar.cues.filter(c => c.do.startsWith('scroll:'));
  // each scene ends a breath after its last word (never into the next scene's first word); the next one starts right after
  S = sc0.map((c, i) => ({ id: SCENES[c.do.slice(7)], a: i ? c.t : 0, b: 1e9, end: 1e9 }));
  S.forEach((sc, i) => { if (!i) return; const ws = nar.words, prev = S[i - 1];
    // the last full sentence before the next scene's first word (narration.mjs puts each scroll cue 0.5 s before its word)
    let k = ws.findIndex(w => w.s >= sc.a + .45) - 1; while (k > 0 && !/[.!?]["”’)]*$/.test(ws[k].w)) k--;
    // fade from the end of the last word across the pause, stopping just before the next scene's first word
    prev.fade = ws[k].e; prev.end = Math.max(prev.fade + .1, Math.min(prev.fade + .45, ws[k + 1].s - .05)); sc.a = prev.end + .01; prev.b = sc.a; });
  audio.addEventListener('loadedmetadata', () => { seekEl.max = String(audio.duration); });
  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => { delete document.documentElement.dataset.tour; });
  audio.addEventListener('error', () => { if (!exited) $('.film-gate-t').textContent = 'The film didn’t load. Skip to my work, or try the written version.'; });
  if (waiting) start();
}).catch(() => { $('.film-gate-t').textContent = 'The film didn’t load. Skip to my work, or try the written version.'; $('.film-start').hidden = true; });
