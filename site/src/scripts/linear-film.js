import { blowDetector } from './linear-blow.mjs';
// All beats use seconds in the edited voice track, including the quiet gaps for decisions.
const $ = (s, el = document) => el.querySelector(s), all = (s, el = document) => [...el.querySelectorAll(s)];
const main = $('main'), cues = JSON.parse(main.dataset.cues), END = Number($('#seek').max);
// Derive scene boundaries from the spoken lines so a new opening can shift the entire story.
const [,whyAt,searchAt,delegated,question,threadAt,ruleAt,replyAt,gameAt,studentsAt,huntAt,liveAt,modelAt,guideAt,portalAt,tasksAt,costAt,focusAt,closingAt] = cues.map(([t])=>t);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cover = $('.cover'), issue = $('.issue'), stories = all('.tale'), finale = $('.finale'), shots = [issue, ...stories, finale];
const opening=$('.opening'), cost=$('.focus-cost'), ticks=all('.ticks i');
const starts = [delegated,gameAt,modelAt,portalAt,closingAt];
const beats = [[gameAt,huntAt-.25,liveAt-.23], [modelAt,modelAt+1.48,guideAt-.18], [portalAt,portalAt+1.45,tasksAt-.22]]; // problem, impact, outcome
const voice = $('#voice'), music = $('#music'), seek = $('#seek'), task = $('.task'), say = $('.task p'), act = $('#act'), dialog = $('#transcript');
const comments = all('.thread button'), tabs = all('.tab'), lanes = all('.lanes button'), nodes = all('.node');
let time = 0, speed = 1, playing = false, tasksOn = true, muted = false, frame, timer, hold = null, resume = false;
let opened = new Set(), answer = '', lane = 0, peek = null, foundMap = false, booked = false, userMuted = false;

const TASKS = [
  { at: ruleAt-.24, say: 'Find the rule before you answer. Open the comments.', act: 'Find it for me', done: () => opened.has(2), run: () => open(2),
    nice: () => opened.size === 1 ? 'There’s Maya’s rule.' : `Found it after ${opened.size} comments.` },
  { at: gameAt-.25, say: 'Sam wants to change the rule. Keep it, or check with Maya?', done: () => !!answer, nice: () => answer === 'ask' ? 'You caught that it wasn’t settled.' : 'The rule holds for now. Sam still needs a reply.' },
];
const stamp = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;

function render() {
  const intro = time < delegated, comparing = time>=costAt && time<closingAt;
  const s = comparing ? -1 : starts.findLastIndex(t => time >= t);
  opening.hidden=!intro;
  cost.hidden=!comparing;
  if(intro){
    const step=time<whyAt?'hello':time<searchAt?'coding':'search';
    if(opening.dataset.step!==step)opening.dataset.step=step;
  }
  if(comparing){
    const elapsed=time-focusAt;
    const count=elapsed<0?1:reduce?60:Math.min(60,1+Math.floor(elapsed*42));
    cost.classList.toggle('reveal',elapsed>=0);
    if(+cost.dataset.count!==count){
      cost.dataset.count=String(count);
      ticks.forEach((el,i)=>el.classList.toggle('lit',i<count));
    }
  }
  cover.hidden = true;
  shots.forEach((el, i) => { if (el.hidden !== (i !== s)) { el.hidden = i !== s; peek = null; } });
  if (s === 0) {
    const p = time < threadAt-.22 ? 'ask' : time < ruleAt-.08 ? 'dig' : time < replyAt-.2 ? 'beside' : 'newer';
    if(issue.dataset.phase!==p)issue.dataset.phase=p;
    const action = time<question?'assigned':'interrupt';
    if(issue.dataset.action!==action)issue.dataset.action=action;
    $('.thread').inert = p==='ask';
    if(!tasksOn && time>=threadAt+1.05 && !opened.has(2))comments[2].setAttribute('aria-expanded','true');
    $('h2', issue).textContent = { ask: 'A quick question.', dig: 'Where’s the rule?', beside: 'What if it came with the question?', newer: 'Same answer?' }[p];
    $('.sub', issue).textContent = { ask: 'You’ve already moved on to something else.', dig: 'Four comments. One has the rule.',
      beside: opened.size ? `You opened ${opened.size} comment${opened.size > 1 ? 's' : ''} to find this.` : 'No digging through the thread.', newer: 'The rule was right yesterday. Then Sam asked for something new.' }[p];
    $('.said', issue).textContent = p === 'newer' && answer ? answer === 'ask' ? 'Paused until Maya replies.' : 'The agent will email confirmed interviews only.' : '';
    all('.choices button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === answer)));
  }
  stories.forEach((el, i) => {
    if(el.hidden){
      const video=$('video',el);
      if(video && !video.paused)video.pause();
      return;
    }
    const cleared = i === 0 && tabs.every(t => t.disabled), base = cleared ? 2 : Math.max(0, beats[i].findLastIndex(t => time >= t));
    const st = String(hold ? base : (peek ?? base));
    const sample = $('.project-demo',el), concept = $('.concept',el);
    const initial = time < [studentsAt+.92,modelAt+1.32,portalAt+1.32][i] && peek===null;
    const success = (i===1 && foundMap || i===2 && booked) && peek===null;
    const show = initial || success;
    el.classList.toggle('showcase',show);
    $('.glimpse',el).inert=!show;
    concept.inert=show;
    const firstScreen = [time >= studentsAt - .45 ? 1 : 0, 0, 1][i];
    const index = success ? (i===1?1:2) : initial ? firstScreen : +st;
    // MAVI screens fill the mockup edge to edge. Only zoom the Copperleaf guide.
    if(show && !reduce && i===1){
      const progress = Math.min(1, Math.max(0, (time - beats[i][0]) / 1.95));
      const zoom = success ? 1.2 : 1 + .45 * progress * progress * (3 - 2 * progress);
      sample.style.setProperty('--mag', String(zoom));
    }
    const signal = index+'-'+playing+'-'+show;
    if(sample.dataset.signal!==signal){
      sample.dataset.signal=signal;
      sample.dispatchEvent(new CustomEvent('preview-frame',{detail:{index,running:playing&&show}}));
    }
    const hint = initial ? ['Inside the game','Framework Designer','Hiring overview'][i] :
      success ? (i===1?'Navigation guide':'My tasks') :
      i===0 ? (cleared || st==='2'?'Live class':(tabs.filter(t=>!t.disabled).length+' tabs open')) :
      i===1 ? (st==='2'?'Explore the guide':'How do these fit together?') :
      st==='2'?'Pick the next task':'Requests in the inbox';
    if(!el.dataset.tip || playing) $('.stateHint',el).textContent=hint;
    if(playing) delete el.dataset.tip;
    if(i===0)tabs.forEach(tab=>tab.inert=st==='2');
    if (el.dataset.state !== st) el.dataset.state = st;
    all('.pio button', el).forEach((b, n) => { b.classList.toggle('on', n <= base); b.setAttribute('aria-pressed', String(String(n) === st)); });
    $('.tie', el).classList.toggle('on', base === 2);
  });
  const line = time>=END-.95 ? '' : cues.findLast(([t]) => time >= t)[1];
  if ($('.cc').textContent !== line) $('.cc').textContent = line;
  seek.value = String(time); seek.style.setProperty('--p', time / END * 100 + '%');
  const clock = `${stamp(time)} / ${stamp(END)}`;
  if($('#time').textContent!==clock)$('#time').textContent=clock;
}
function play(on) {
  cancelAnimationFrame(frame); playing = on; if(on)peek=null;
  $('#play').textContent = on ? 'Ⅱ' : time >= END ? '↺' : '▶';
  $('#play').setAttribute('aria-label', on ? 'Pause' : time >= END ? 'Replay film' : 'Play');
  render();
  voice.playbackRate = speed;
  music.playbackRate = speed;
  if(!on){if(!voice.ended)voice.pause();music.pause();return;}
  voice.play().catch(err=>{
    if(err.name!=='AbortError' && playing){
      play(false);
      $('.cc').textContent='Press play to resume audio, or open the transcript.';
    }
  });
  if(!muted && !userMuted){
    music.volume = Math.max(0, Math.min(1,(END-time)/2));
    music.currentTime = time;
    music.play().catch(()=>{});
  }
  frame=requestAnimationFrame(tick);
}
function tick() {
  if(!playing)return;
  const next = voice.ended ? END : Math.min(END,voice.currentTime);
  music.volume = Math.max(0,Math.min(1,(END-next)/2));
  if(!music.paused && Math.abs(music.currentTime-next)>.25)music.currentTime=next;
  const t = tasksOn && TASKS.find(k => time < k.at && k.at <= next && !k.done());
  time = t ? t.at : next; render();
  if (t) { peek=null;hold = t;voice.currentTime=t.at; say.textContent = t.say; act.hidden = !t.act; act.textContent = t.act ?? ''; $('#skip').hidden = false; task.hidden = false; main.classList.add('wait'); play(false); }
  else if (voice.ended) play(false); else frame = requestAnimationFrame(tick);
}
function release() { clearTimeout(timer); timer = 0; hold = null; task.hidden = true; main.classList.remove('wait'); }
// a finished task shows its line, then the film carries on by itself
function check() {
  render();
  if (!hold || timer || !hold.done()) return;
  say.textContent = hold.nice(); act.hidden = $('#skip').hidden = true; main.classList.remove('wait');
  timer = setTimeout(() => { release(); if(!document.hidden && !$('dialog[open]'))play(true); }, 480);
}
function go(t, on = true) {
  release(); stopMic(); peek = null;
  if (t < threadAt) { opened.clear(); comments.forEach(b => b.setAttribute('aria-expanded', 'false')); }
  if (t < replyAt) answer = '';
  if (t < liveAt) tabs.forEach(b => { b.disabled = false; });
  if (t < tasksAt) { booked=false;setLane(0); }
  if (t < guideAt) {foundMap=false;here(0);}
  if (main.dataset.mode === 'cover') document.dispatchEvent(new Event('guide:hush'));
  main.dataset.mode = 'film'; $('footer').hidden = false; time = t; voice.currentTime=t; render(); play(on && t<END);
}
function start(on) {
  tasksOn = on; if (timer) return;
  stopMic();
  const run = () => { timer = 0; go(0); $('#play').focus({ preventScroll: true }); };
  if (main.dataset.mode !== 'cover' || reduce) return run();
  cover.classList.add('blow'); timer = setTimeout(run, 275);
}
function toggle() {
  if (timer) return;
  if (hold) { release(); play(true); } else if (time >= END) start(tasksOn); else play(!playing);
}
function open(i) { opened.add(i); comments[i].setAttribute('aria-expanded', 'true'); check(); }
function shut(b) { b.disabled = true; check(); }
function setLane(n) { lane = n; lanes.forEach((b, i) => { b.classList.toggle('done', i < n); b.classList.toggle('next', i === n); $('small', b).textContent = i < n ? 'Done' : i === n ? 'Needs you' : 'Up next'; }); }
function here(n) { $('.map .concept').dataset.at = String(n); nodes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); }

comments.forEach((b, i) => { b.onclick = () => open(i); });
all('.choices button').forEach(b => { b.onclick = () => { answer = b.dataset.a; check(); }; });
tabs.forEach(b => { b.onclick = () => shut(b); });
function selectNode(i) {
  here(i);
  if(i===1 && time>=beats[1][2]) foundMap=true;
  check();
  if(!foundMap && !playing) $('.map').dataset.tip='yes';
  if(!foundMap) $('.map .stateHint').textContent=['Model structure','Questions and prompts','Calculation rules','Model inputs'][i];
}
function selectLane(i) {
  setLane(i);
  if(i===1 && time>=beats[2][2])booked=true;
  check();
  if(!booked && !playing) $('.portal').dataset.tip='yes';
  if(!booked) $('.portal .stateHint').textContent=i===0?'Review can wait':'The agreement comes later';
}
nodes.forEach((b,i)=>b.onclick=()=>selectNode(i));
lanes.forEach((b,i)=>b.onclick=()=>selectLane(i));
// point at (or press) Problem, Impact or Outcome to see the drawing in that state
all('.pio button').forEach(b => {
  const set = v => { peek = v; render(); };
  b.onpointerenter = e => { if(e.pointerType==='mouse')set(+b.dataset.s); };
  b.onfocus = () => set(+b.dataset.s);
  b.onclick = () => { if(!hold){play(false);set(+b.dataset.s);} };
  b.onpointerleave = () => { if(playing)set(null); };
  b.onblur = () => set(null);
});
act.onclick = () => hold?.run?.();
$('#skip').onclick = () => { release(); play(true); };
$('#start').onclick = () => start(true); $('#passive').onclick = () => start(false); $('#again').onclick = () => start(tasksOn);
all('[data-work]').forEach(b => { b.onclick = () => { clearTimeout(timer); timer = 0; go(END, false); $('h2', finale).focus({ preventScroll: true }); }; });
$('#play').onclick = toggle;
seek.oninput = () => go(+seek.value, playing);
$('#speed').onclick = e => { speed = { 1: 1.25, 1.25: 1.5, 1.5: 2, 2: 1 }[speed]; voice.playbackRate=music.playbackRate=speed; e.currentTarget.textContent = speed + '×'; e.currentTarget.setAttribute('aria-label', `Playback speed ${speed}×`); };
function syncAudio(){
  voice.muted=userMuted;
  if(userMuted||muted||!playing)music.pause();
  else {music.currentTime=time;music.play().catch(()=>{});}
}
$('#sound').onclick=e=>{muted=!muted;e.currentTarget.setAttribute('aria-pressed',String(!muted));syncAudio();};
$('#mute').onclick=e=>{userMuted=!userMuted;e.currentTarget.setAttribute('aria-pressed',String(userMuted));e.currentTarget.textContent=userMuted?'Unmute':'Mute';syncAudio();};
function suspend(){
  resume=playing || !!(timer && hold);
  if(timer && hold)release();
  play(false);
}
function restore(){
  if(resume && !document.hidden)play(true);
  resume=false;
}
document.addEventListener('preview-open',suspend);
document.addEventListener('preview-close',restore);
const discussion=$('#discussion');
$('#text').onclick=()=>{suspend();dialog.showModal();};
$('.source').onclick=()=>{suspend();$('#today').hidden=time<replyAt-.2;discussion.showModal();};
for(const box of [dialog,discussion]){
  box.onclose=restore;
  box.onclick=e=>{if(e.target===box)box.close();};
}
document.addEventListener('keydown', e => {
  if (main.dataset.mode === 'cover' || $('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,textarea,.askpanel,.buddy')) return;
  if (e.code === 'Space' && !e.target.closest('a,button')) { e.preventDefault(); toggle(); }
  if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') { e.preventDefault(); go(Math.max(0, Math.min(END, time + (e.code === 'ArrowRight' ? 5 : -5))), playing); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { all('video').forEach(v=>v.pause()); stopMic(); if (playing) play(false); } });
function pauseForGuide(){
  stopMic();
  if (timer && hold)release();
  if(playing)play(false);
}
document.addEventListener('guide:ask', pauseForGuide);
document.addEventListener('click', e=>{if(e.target.closest('.guide .bbtn'))pauseForGuide();});
addEventListener('pagehide', () => stopMic());

// Keep a single owner for permission, the input stream and the browser audio graph.
let mic = null;
const micBtn = $('#mic'), meter = $('#meter'), info = $('#info');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
micBtn.hidden = !navigator.mediaDevices?.getUserMedia || !AudioEngine;
function stopMic(message='Microphone stopped. Tap Use microphone to try again.'){
  const session=mic;
  if(!session)return;
  mic=null;
  clearTimeout(session.timeout);
  cancelAnimationFrame(session.frame);
  session.source?.disconnect();
  session.stream?.getTracks().forEach(track=>track.stop());
  session.ac?.close().catch(()=>{});
  micBtn.textContent='Use microphone';
  micBtn.setAttribute('aria-pressed','false');
  meter.hidden=true;
  info.textContent=message;
}
micBtn.onclick=async()=>{
  if(mic){stopMic();return;}
  if(timer || main.dataset.mode!=='cover')return;
  const session={};
  mic=session;
  micBtn.textContent='Cancel';
  micBtn.setAttribute('aria-pressed','true');
  info.textContent='Waiting for microphone access. Only loudness is measured on this device.';
  meter.style.setProperty('--level','0%');
  meter.style.setProperty('--held','0%');
  try{
    // iOS requires resume() within the tap, before the permission promise resolves.
    const ac=session.ac=new AudioEngine();
    const ready=ac.resume().catch(()=>{});
    // The browser can wait forever when the system blocks it. Say how to fix that, and keep waiting.
    session.timeout=setTimeout(()=>{
      if(mic===session)info.textContent='Still waiting. Choose Allow in your browser, check its microphone access in your system settings, or press Start film.';
    },6000);
    const stream=await navigator.mediaDevices.getUserMedia({audio:{
      echoCancellation:false,noiseSuppression:false,autoGainControl:false
    }});
    if(mic!==session){stream.getTracks().forEach(track=>track.stop());return;}
    clearTimeout(session.timeout);
    session.stream=stream;
    const track=stream.getAudioTracks()[0];
    if(!track || track.readyState==='ended'){stopMic('Microphone disconnected. Try another input.');return;}
    track.onended=()=>{if(mic===session)stopMic('Microphone disconnected. Tap to retry.');};
    session.timeout=setTimeout(()=>{
      if(mic===session)stopMic('Listening timed out. Try again or press Start film.');
    },30000);
    micBtn.textContent='Stop listening';
    info.textContent='Microphone connected. Starting audio…';
    meter.hidden=false;
    await ready;
    if(mic!==session)return;
    if(ac.state!=='running'){stopMic('Audio didn’t start. Tap Use microphone to retry.');return;}
    const analyser=ac.createAnalyser();
    analyser.fftSize=1024;
    const source=session.source=ac.createMediaStreamSource(stream);
    source.connect(analyser);
    const silence=ac.createGain();
    silence.gain.value=0;
    analyser.connect(silence).connect(ac.destination);
    const data=new Float32Array(analyser.fftSize);
    let detect=blowDetector(), last=performance.now(), missingSince=last;
    const listen=now=>{
      if(mic!==session)return;
      const dt=(now-last)/1000;
      last=now;
      if(track.readyState==='ended'){stopMic('Microphone disconnected. Tap to retry.');return;}
      analyser.getFloatTimeDomainData(data);
      let energy=0;
      for(const v of data)energy+=v*v;
      const rms=Math.sqrt(energy/data.length);
      const interrupted=track.muted || !track.enabled || ac.state!=='running';
      if(!interrupted && rms>.00001)missingSince=now;
      if(interrupted)detect=blowDetector();
      const {calibrating,progress}=detect(interrupted?0:rms,dt);
      const status=interrupted?'Microphone connected, but the input is muted or suspended.':
        now-missingSince>1600?'Microphone connected. No sound detected. Check your input.':
        calibrating?'Listening for room sound…':
        progress>.05?'Keep blowing…':'Mic on. Blow gently for a second. Nothing is recorded.';
      if(info.textContent!==status)info.textContent=status;
      meter.style.setProperty('--level',Math.min(100,Math.sqrt(rms)*610)+'%');
      meter.style.setProperty('--held',progress*100+'%');
      if(progress>=1){
        stopMic('Got it! Starting the film…');
        start(true);
        return;
      }
      session.frame=requestAnimationFrame(listen);
    };
    session.frame=requestAnimationFrame(listen);
  } catch(err) {
    if(mic!==session)return;
    stopMic(err.name==='NotAllowedError'?'Microphone access denied. Allow it in your browser or press Start film.':
      'Couldn’t open the microphone. Try again or press Start film.');
  }
};
