// Tailscale film. Same canvas, tab physics and player conventions as the MakerSights introduction.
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
  const p = reduce ? Number(T>=at) : seg(T, at, at + .45); if (p <= 0) return 0;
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
  const top = on ? topEl.getBoundingClientRect().bottom - r.top + 12 : 64, bottom = on ? r.bottom - low + 8 : Math.max(70,r.bottom-gate.getBoundingClientRect().top-130);
  sc = Math.max(.2, Math.min(r.width / W, (r.height - top - bottom) / H));
  ox = (r.width - W * sc) / 2; oy = top + Math.max(0, (r.height - top - bottom - H * sc) / 2);
}
addEventListener('resize', fit);
{ const ro = new ResizeObserver(() => fit()); [topEl, ccEl, bar].forEach(el => ro.observe(el)); }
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
cv.addEventListener('pointercancel', () => { held=null });
// ---------- timeline from the narration ----------
let nar, audio, S = [], T = 0, prevT = 0, started = false, now = 0, cur = 0, waitAt = -1, autoT = 0; // cur: the scene you're in; the audio never runs past its end
let exited = false, live = false, goAt = -1; // exited: "Skip to my work" was pressed; live: this scene's task target is on screen and can be used
const cueT = k => nar.cues.find(c => c.do === k)?.t ?? 0;

const crossed = t => started && !audio.paused && prevT < t && T >= t;
// Each boundary sits in a breath before the next line. The playhead stays on
// the same continuous recording even when a visitor spends time on a task.
const chapters = [
  ['hello', 0, 'An idea turns into a tool'],
  ['prep', 12.48, 'Interview Prep'],
  ['question', 19.83, 'How much access?'],
  ['portfolio', 27.94, 'One portfolio update'],
  ['multiple', 38.23, 'More than one agent'],
  ['work', 49.19, 'Design decisions'],
  ['trust', 62.96, 'Staying in control'],
  ['close', 70.38, 'Your turn'],
];
const TITLES = Object.fromEntries(chapters.map(([id,,title]) => [id,title]));
const sceneAt = t => Math.max(0, chapters.findLastIndex(([,a]) => t >= a));
const got = {tabs:0};
const gateTabs = ['Interview Prep','Flashcards','Claude Code','Agent access','Portfolio','Quick Refresh','GitHub','Codex','Classroom tools','Project files','Chrome extension','Case studies','Design systems','BCIT','My prototypes','Practice deck'];
const R0=rnd(11), TABS=gateTabs;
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
  pop('Welcome,', W / 2, 44, 30, -1, { w: 600, col: C.ink2 }); pop('Tailscale team', W / 2, 100, 68, -1, { col: C.pop });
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
  if (gone >= heap.length * .75 && !started && !waiting) start();
}

// The score is separate so the recording stays intact and visitors can turn it off.
const music = new Audio('/tailscale/music.mp3');
const score = $('.soundtrack input');
music.preload = 'metadata';
function syncScore(){
  if(!audio || audio.paused || muted || !score.checked || document.hidden){
    music.pause(); return;
  }
  music.playbackRate = audio.playbackRate;
  if(Math.abs(music.currentTime-audio.currentTime)>.10) music.currentTime=audio.currentTime;
  if(music.paused) music.play().catch(()=>{});
}
score.addEventListener('change', syncScore);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) audio?.pause(); });
addEventListener('pagehide',()=>{audio?.pause();music.pause()});
const demo = $('.practice'), launch = $('.demo-launch');
let resume = false, opener, level = 1, split = false, revised = false, revoked = false;
const files = [false,false,false];
function openPrep(){
  if(demo.open) return;
  opener = document.activeElement;
  resume = !!audio && !audio.paused;
  audio?.pause();
  got.prep = true;
  demo.dispatchEvent(new Event('prep:open'));
}
stage.querySelectorAll('.try-prep').forEach(b=>b.addEventListener('click',openPrep));

demo.onclose=()=>{
  (opener?.offsetWidth ? opener : sceneEl).focus();
  if(resume && !exited) play();
};
function update(key, fn){
  fn(); got[key]=true; taskKey=''; sfx('pop');
}
function choose(v){update('question',()=>level=v)}
function toggle(i){ update('portfolio',()=>files[i]=!files[i]); }
function separate(){update('multiple',()=>split=!split)}
function revise(){update('work',()=>revised=!revised)}
function revoke(){update('trust',()=>revoked=!revoked)}
const TASK = {
 hello:{say:'Close one of my project tabs.',act:'Close a tab',nice:'One less tab. I’ll take it.',done:()=>got.tabs>0,run:()=>closeTab(),at:()=>{const b=fall.findLast(t=>!t.shut&&t.bx);return b&&[b.bx,b.by]}},
 prep:{say:'Try a practice card in the app I built.',act:'Open the app',nice:'You can come back to the app at the end.',done:()=>got.prep,run:openPrep,many:true},
 question:{say:'Pick what an agent should be able to do.',act:'Choose edit access',nice:'Now let’s give the agent a specific task.',done:()=>got.question,run:()=>choose(1),many:true,at:()=>[450,370]},
 portfolio:{say:'Give the agent only what it needs to edit one page.',act:'Allow the page only',nice:'The agent can edit the page. Everything else stays private.',done:()=>files[0]&&!files[1]&&!files[2],run:()=>update('portfolio',()=>files.splice(0,3,true,false,false)),many:true,at:()=>[732,209]},
 multiple:{say:'Give each agent its own workspace.',act:'Separate access',nice:'Each agent can reach only its own project.',done:()=>split,run:separate,many:true,at:()=>[450,320]},
 work:{say:'A summary got the date wrong. Check it against the source.',act:'Correct the date',nice:'The summary now matches the original note.',done:()=>revised,run:revise,many:true,at:()=>[660,368]},
 trust:{say:'The edit is done. Take back access to the page.',act:'Revoke access',nice:'The edit stays. The agent can’t make more changes.',done:()=>revoked,run:revoke,at:()=>[450,330]}
};
const NOTE={close:'Try the app, see my work or ask a question.'};
function panel(cx,cy,w,h,fill=C.surf,border=C.line,r=22){
  rr(cx-w/2,cy-h/2,w,h,r);x.fillStyle=fill;x.fill();x.strokeStyle=border;x.lineWidth=3;x.stroke();
}
function dot(X,Y,r,color){x.beginPath();x.arc(X,Y,r,0,Math.PI*2);x.fillStyle=color;x.fill()}
function wire(ax,ay,bx,by,on=true){
  x.save();x.beginPath();x.moveTo(ax,ay);const mid=(ax+bx)/2;
  x.bezierCurveTo(mid,ay,mid,by,bx,by);x.strokeStyle=on?C.pop:C.line;x.lineWidth=on?5:3;
  if(!on)x.setLineDash([9,9]);x.stroke();x.restore();
  if(on&&!reduce){
    const t=(now*.55+ay*.002)%1,u=1-t;
    dot(ax*u**3+3*mid*t*u+bx*t**3,ay*u*u*(1+2*t)+by*t*t*(3-2*t),8,C.ink);
  }
}
function bot(X,Y,k=1,idx=0){
  x.save();x.translate(X,Y+(reduce?0:Math.sin(now*2+idx)*5));x.scale(k,k);
  x.lineWidth=5;x.strokeStyle=C.pop;x.beginPath();x.moveTo(0,-40);x.lineTo(0,-64);x.stroke();dot(0,-65,8,C.pop);
  panel(0,0,136,92,C.pop,C.pop,32);panel(0,0,110,65,C.bg,C.bg,22);
  const dx=ptr.in&&!reduce?cl((ptr.x-X)/50,-6,6):0;
  for(let i of [-1,1]){x.fillStyle=C.pop;rr(i*23+dx-6,-12,12,!reduce&&now%4<.12?4:25,6);x.fill()}
  x.restore()
}
function button(id,label,X,Y,w,action,on=false){
  const hover=hov(id,X,Y,w,78);panel(X,Y-4*hover,w,74,on?C.pop:C.surf,on||hover?C.pop:C.line,38);
  txt(label,X,Y-4*hover,29,on?C.bg:C.ink);hit(X,Y,w,84,{click:action});live=true;
}
function prep(){
  const ext=T>=cueT('extensions'),teach=T>=cueT('teaching');
  for(let i of [-1,1]){
    if(i<0?!ext:!teach)continue;
    const slide=reduce?1:back((T-cueT(i<0?'extensions':'teaching'))/.55);
    x.save();x.translate(450+i*272*slide,278);x.rotate(i*.15*slide);
    drawTab(i<0?'Chrome extension':'BCIT classroom',i+1,0,0,0,1.58);x.restore()
  }
  panel(450,248,326,432,C.surf,C.ink,43);
  panel(450,63,82,9,C.ink,C.ink,5);
  txt('Interview Prep',450,123,33);txt('Remember',450,176,24,C.pop);
  panel(450,290,274,173,C.bg,C.line,19);
  txt('What does a',450,252,27);txt('portfolio agent',450,289,27);txt('need?',450,326,27);
  for(let i=-1;i<=1;i++)dot(450+i*23,420,6,i===-1?C.pop:C.line);
  launch.style.top=(oy+sc*529)+'px';live=true;hit(450,248,326,432,{click:openPrep})
}
function question(){
  pop('How much access?',450,97,64,19.87);
  bot(450,231,1.08);
  ['Read','Edit','Publish'].forEach((v,i)=>button('level'+i,v,190+i*260,370,228,()=>choose(i),got.question&&level===i));
  txt(got.question?['Inspect the page only.','Change a draft for review.','Make the changes public.'][level]:'Choose a permission.',450,488,33,C.pop);
}
function portfolio(){
  txt('Update my portfolio',450,73,55);
  bot(134,320,1.18);
  for(const [i,name] of ['Project page','Whole repository','Entire computer'].entries()){
    const y=209+i*112,v=files[i];
    const focus=T<cueT('repo')?0:T<cueT('scope')?1:2;
    wire(216,320,328,y,v);panel(562,y,474,91,C.surf,v?C.pop:!got.portfolio&&i===focus?C.ink2:C.line);
    txt(name,350,y,29,C.ink,650,'left');
    panel(733,y,88,48,v?C.pop:C.line,v?C.pop:C.line,24);
    dot(733+(v?19:-19),y,17,v?C.bg:C.ink);
    hit(562,y,475,101,{click:()=>toggle(i)})
  }
  txt(files[2]||files[1]?'That includes unrelated files.':files[0]?'One editable page. No publishing.':'No access yet.',450,537,32,C.pop);live=true
}
function multiple(){
  const org=T>=cueT('org');
  txt(T>=cueT('aperture')?'Why Aperture?':org?'Across an organization':'Two agents, two jobs',450,68,51);
  const rows=org?[175,270,365,460]:[215,425], names=['Portfolio','Study deck','Workshop','Design kit'];
  rows.forEach((y,i)=>{
    rows.forEach((b,j)=>{if(!split||i===j)wire(220,y,636,b,i===j||!split)});
    bot(164,y,org?.59:.83,i);panel(733,y,223,73,C.surf,C.line);txt(names[i],733,y,28);
  });
  button('split',split?'Reconnect':'Separate',450,320,218,separate,true);
  txt(split?'One project per agent':'Every agent can reach every project',450,550,29,C.ink2)
}
// Public case study images, fitted to a laptop without cropping the original UI.
const screens = ['copperleaf/navigation-guide-800', 'mavi/hifi-candidates-800'].map(name=>{
  const image=new Image();
  image.src='/work/'+name+'.webp';
  return image;
});
function laptop(image, title, at){
  const rise=reduce?1:ease((T-at)/.46);
  x.save();
  x.translate(0,(1-rise)*32);
  txt(title,450,51,46,C.pop);
  panel(450,315,682,430,'#171719','#939497',20);
  x.fillStyle='#fff';x.fillRect(124,115,652,400);
  if(image.naturalWidth){
    const scale=Math.min(652/image.naturalWidth,400/image.naturalHeight);
    const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
    x.drawImage(image,450-w/2,315-h/2,w,h);
  }else txt(title,450,315,38,'#262628');
  panel(450,533,776,17,'#c7c7c9','#929294',8);
  panel(450,530,110,6,'#84848a','#84848a',3);
  x.restore();
}
function work(){
  if(T<cueT('mavi')){
    laptop(screens[0],'Copperleaf',49.19);
    txt('A guide for building decision models',450,576,27,C.ink2);
    return;
  }
  if(T<59.35){
    laptop(screens[1],'MAVI',cueT('mavi'));
    txt('Reviewing candidates in one place',450,576,27,C.ink2);
    return;
  }
  txt('MAVI',450,66,54,C.pop);txt('A sample candidate note',450,131,30,C.ink2);
  panel(450,231,744,109);txt('Original',115,231,29,C.ink2,600,'left');txt('Available Friday',544,231,36);
  panel(450,370,744,116,C.surf,revised?C.pop:C.line);
  txt('AI summary',115,370,29,C.ink2,600,'left');txt('Available',465,370,35);
  button('revise',revised?'Friday':'Monday',666,370,201,revise,true);
  txt(revised?'Corrected by a person':'Check the day before sharing.',450,507,33,C.ink)
}
function trust(){
  txt('The update is ready.',450,99,56);wire(212,330,680,330,!revoked);
  bot(146,330,.98);drawTab('Project page',0,745,330,0,1.65);
  button('revoke',revoked?'Restore':'Revoke',450,330,214,revoke,true);
  txt(revoked?'Access removed. Draft saved.':'The agent can still edit this page.',450,506,34,C.pop);
}
function close(){
  if(T>=cueT('close'))return;
  bot(450,192,1.45);pop('Your turn to explore.',450,379,61,70.4,{col:C.pop});
}
const R1 = rnd(7), fall = TABS.slice(0, 10).map((n, i) => ({ n, x: 120 + R1() * 660, r: (R1() - .5) * 1, d: i * .06 + R1() * .05, py: 400 + R1() * 70 - (i % 4) * 12, ox: 0, oy: 0, shut: 0 }));
// closing a tab flicks it up and away
function closeTab(b = fall.findLast(t => !t.shut)) { if (!b || b.shut) return; b.shut = now; got.tabs++; sfx('pop'); }
function hello(s) {

  const come = 3.5;
  pop('Hey, I’m Jarell.',450,174,72,.1,{out:3.3,col:C.pop});
  pop('I love building things.',450,242,49,1.4,{out:3.3});
  pop('It starts with an idea.',450,139,57,3.45);
  pop('A tool for myself',450,222,37,4.5,{out:8.55,col:C.ink2});
  pop('Claude Code + Codex',450,223,40,cueT('tools'),{col:C.pop});
  if (T > come - .2) {

    if (crossed(come)) sfx('whoosh', .8);
    fall.forEach((b, i) => {
      const f = reduce ? 1 : seg(T, come + b.d, come + b.d + .5); if (f <= 0) return;
      const y = reduce ? b.py : lerp(-60, b.py, f * f) - Math.sin(seg(T, come + b.d + .5, come + b.d + .8) * Math.PI) * 16;
      // the pointer chases the pile around as it lands, for about a second, then the tabs settle so the X is easy to hit
      if (f >= 1 && !b.land) b.land = now;
      if (ptr.in && !reduce && (f < 1 || now - b.land < 1)) { const dx = b.x + b.ox - ptr.x, dy = y + b.oy - ptr.y, d = Math.hypot(dx, dy); if (d < 110) { b.ox += dx / d * 4; b.oy += dy / d * 4; } }
      b.ox *= .96; b.oy *= .96;
      const k = b.shut ? (reduce ? 1 : ease((now - b.shut) / .45)) : 0; if (k >= 1) return;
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

$('.film-ask').addEventListener('click', () => document.dispatchEvent(new CustomEvent('guide:ask', { detail: {} })));

// ---------- the loop ----------
const DRAW={hello,prep,question,portfolio,multiple,work,trust,close};
let last = performance.now(), shown = -1, taskKey = '';
function frame(nowMs) {
  const dt = Math.min(.05, (nowMs - last) / 1000); last = nowMs; now = nowMs / 1000;
  if(demo.open || document.hidden){requestAnimationFrame(frame);return}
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
    if(!audio.paused && T>=S[cur].end && TASK[S[cur].id] && !TASK[S[cur].id].done()){audio.pause();audio.currentTime=T=S[cur].end;waitAt=cur}
    const i = sceneAt(T), s = S[i];
    if (i !== shown) { held=null; autoT=0; shown = i; srEl.textContent = `Scene ${i + 1} of ${S.length}: ${TITLES[s.id]}`; launch.hidden=s.id!=='prep'; }
    // a short cross-fade at the start of each scene
    x.globalAlpha = reduce ? 1 : cl((T - s.a) / .35 + .2);
    DRAW[s.id](s, dt); x.globalAlpha = 1;
    endEl.hidden = !(s.id === 'close' && T >= cueT('close')); taskEl.hidden = !endEl.hidden;
    $('.film-thanks').hidden = !(T >= cueT('close') - .1);
    rwBtn.hidden = endEl.hidden; rwBtn.textContent = 'Replay the film';

    // Keep the original recording continuous unless a visitor still has a turn.

    cur=i;
    turn(s, i); cc();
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
  if (!demo.open && tk && done && end && !tk.many) { if (!autoT) autoT = now + .5; else if (now > autoT) { autoT = 0; return go(i + 1); } }
  if (tk && live && !done && !reduce && end) pointAt(tk.at?.());
  const key = [s.id, done, end, live,s.id==='work'&&T>=cueT('mavi')].join();
  if (key === taskKey) return;
  const scene = taskKey.split(',')[0] !== s.id; taskKey = key;
  if (scene) { sceneEl.textContent = `${i + 1} of ${S.length} · ${TITLES[s.id]}`; transcriptNow(i); }
  taskEl.classList.toggle('wait', !!tk && end && !done);
  taskSay.textContent = s.id==='work'&&!live ? (T<cueT('mavi')?'Explore the navigation guide in Framework Designer.':'See how a hiring team reviews candidates.') : !tk ? NOTE[s.id] || '' : done ? tk.nice : tk.say;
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

  const phrase=nar.phrases.findLast(p=>p.s<=T);
  const current=nar.words.findLast(w=>w.s<=T);
  if(!phrase||!current){ccIn.textContent='';return}
  if(current===cc.last && ccIn.textContent)return;
  cc.last=current;
  const next=nar.phrases[nar.phrases.indexOf(phrase)+1]?.s??Infinity;
  const list=nar.words.filter(w=>w.s>=phrase.s && w.s<next);
  ccIn.replaceChildren(...list.flatMap((w,i)=>[i?' ':'', w===current?Object.assign(document.createElement('b'),{textContent:w.w}):w.w]));
}
// ---------- controls ----------
let waiting = false, startT = 0, gateGen = 0; // gateGen: bumped whenever the gate is left, so a late mic permission can't come back to life
const play = () => {
  audio.play().catch(() => setPlaying(false));
  syncScore();
};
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
  waitAt = -1; autoT = 0;
  i = cl(i, 0, S.length - 1);
  cur = i; audio.currentTime = S[i].a; T = prevT = audio.currentTime; play();
}
const setPlaying = on => { pp.setAttribute('aria-label', on ? 'Pause' : 'Play'); bar.classList.toggle('paused', !on); };
// Start film: the tabs blow away, then it plays
$('.film-start').addEventListener('click', () => { if (startT || started) return; ac ??= new AudioContext(); gust = 1.4; startT = setTimeout(start, reduce ? 0 : 900); });
const unlocked = () => { const s = S[sceneAt(T)]; return !TASK[s.id] || TASK[s.id].done(); };
// play never skips your turn: at the end of a scene it moves on only once the task is done
pp.addEventListener('click', () => { if(audio.ended)return restart(); if (!audio.paused) return audio.pause(); const i = sceneAt(T);
  if (atEnd(S[i], i)) { if (unlocked()) go(i + 1); else actBtn.focus(); } else { waitAt = -1; play(); } });
goBtn.addEventListener('click', () => go(sceneAt(T) + 1));
// skipping a game moves on without marking it done, so going back lets you play it
skipBtn.addEventListener('click', () => { go(sceneAt(T) + 1); sceneEl.focus(); });
$('.film-replay').addEventListener('click', () => { goAt = -1; go(sceneAt(T)); });
// Skip to my work: everything stops and the case studies come up, whether or not the recording ever loaded
function exitFilm() {
  launch.hidden=true; exited = true; gateGen++; clearTimeout(startT); startT = 0; waiting = false; stopMic(); audio?.pause();
  drawer(false); transcript(false); ccIn.textContent = ''; gate.hidden = taskEl.hidden = bar.hidden = workTop.hidden = true;
  endEl.hidden = false; endEl.classList.add('exit'); rwBtn.textContent = 'Watch the film instead'; $('.film-rewatch').hidden = $('.film-why').hidden = $('.film-thanks').hidden = false;
  delete document.documentElement.dataset.tour; endH.focus();
}
stage.querySelectorAll('.film-work').forEach(b => b.addEventListener('click', exitFilm));
// start over: back to the opening screen with the tabs piled up again and every task new
function restart() {
  if (audio) { audio.pause(); audio.currentTime = 0; } clearTimeout(startT); startT = 0; gateGen++; exited = false;
  T = prevT = 0; started = false; cur = 0; waitAt = -1; autoT = 0; shown = -1; goAt = -1;
  for(const key in got) delete got[key]; got.tabs=0; level=1; files.fill(false); split=revised=revoked=false; launch.hidden=true;
  fall.forEach(t => { t.shut = t.land = t.bx = 0; t.ox = t.oy = 0; });   taskKey = '';
  heap.forEach(t => { [t.x, t.y, t.r] = t.home; t.vx = t.vy = t.vr = 0; }); wind = gust = 0;

  taskEl.hidden = endEl.hidden = bar.hidden = workTop.hidden = true; gate.hidden = false; delete document.documentElement.dataset.tour;
  endEl.classList.remove('exit'); $('.film-rewatch').hidden = $('.film-why').hidden = $('.film-thanks').hidden = true; drawer(false); transcript(false); ccIn.textContent = '';
  $('.film-gate-t').innerHTML = GATE; $('.film-mic').hidden = !micAvailable; meter.hidden = true; fit();
  $('.film-start').focus();
}
// Don't invite visitors to use a blocked control.
const micAvailable = Boolean(navigator.mediaDevices?.getUserMedia)
  && document.featurePolicy?.allowsFeature('microphone') !== false;
if (!micAvailable) {
  $('.film-mic').hidden = true;
  $('.film-gate-t').textContent = 'Press Start film to clear my tabs.';
  $('.film-gate small').textContent = 'The film is narrated. You can mute it or follow the captions anytime.';
}
const GATE = $('.film-gate-t').innerHTML;
$('.film-again').addEventListener('click', restart);
$('.film-rewatch').addEventListener('click', restart);
actBtn.addEventListener('click', () => { ac?.resume?.(); TASK[S[sceneAt(T)].id]?.run(); });
ccBtn.addEventListener('click', () => { ccEl.hidden = !ccEl.hidden; ccBtn.setAttribute('aria-pressed', String(!ccEl.hidden)); fit(); });
// sound on or off for this visit: the narration keeps time either way, so the captions and scene card carry the story
let muted = false;
function setMuted(m) { muted = m; if (audio) audio.muted = m; syncScore();
  muteBtn.setAttribute('aria-pressed', String(m)); muteBtn.setAttribute('aria-label', m ? 'Unmute' : 'Mute'); try { sessionStorage.setItem('film-muted', m ? '1' : ''); } catch {} }
try { setMuted(!!sessionStorage.getItem('film-muted')); } catch {}
muteBtn.addEventListener('click', () => setMuted(!muted));
// the transcript panel: this scene's words and task, and the whole thing underneath
const above = el => { el.style.bottom = `${stage.getBoundingClientRect().bottom - bar.getBoundingClientRect().top + 8}px`; };
function transcript(open) { txEl.hidden = !open; txBtn.setAttribute('aria-expanded', String(open)); if (open) above(txEl); }
txBtn.addEventListener('click', () => transcript(txEl.hidden));
// explicit seeking can skip tasks
seekEl.addEventListener('input', () => {  audio.currentTime = +seekEl.value; cur = sceneAt(+seekEl.value); waitAt = -1; T = prevT = audio.currentTime; autoT=0; });
// keys: arrows move between scenes (forward only once your turn is done), space plays and pauses
document.addEventListener('keydown', e => {
  if (!started || exited || demo.open) return;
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
fetch('/tailscale/narration.json').then(r => r.json()).then(n => {
  nar = n; audio = new Audio('/tailscale/narration.mp3'); audio.preload = 'auto'; audio.muted = muted;

  S=chapters.map(([id,a],i)=>{
    const b=chapters[i+1]?.[1]??nar.duration;
    return {id,a,b,end:b-.075};
  });
  for (const event of ['playing','pause','seeked','ratechange','ended']) audio.addEventListener(event,syncScore);
  audio.addEventListener('waiting',()=>music.pause());
  audio.addEventListener('timeupdate',()=>{if(!music.paused && Math.abs(audio.currentTime-music.currentTime)>.20)syncScore()});
  audio.addEventListener('loadedmetadata', () => { seekEl.max = String(audio.duration); });
  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => { delete document.documentElement.dataset.tour; });
  audio.addEventListener('error', () => { if (!exited) $('.film-gate-t').textContent = 'The film didn’t load. Skip to my work, or try the written version.'; });
  if (waiting) start();
}).catch(() => { $('.film-gate-t').textContent = 'The film didn’t load. Skip to my work, or try the written version.'; $('.film-start').hidden = true; });
