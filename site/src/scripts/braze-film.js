import {initCases} from './braze-cases.js';
import {advance, duration, exploreCase, frame, order, purchase, respond, seek, start} from './braze.mjs';

const $ = s=>document.querySelector(s);
const main = $('#braze');
const cues = JSON.parse(main.dataset.cues);
const score = $('#score');
const slider = $('#seek');
const play = $('#play');
const voice = $('#voice');
const disclaimer = $('#film-status').textContent;
let captionsOnly = false, stallTimer;
const scenes = [...document.querySelectorAll('#stage > section')];
let state = null, speed = 1, music = true, muted = false;
let last, request, previous = '', guidePaused = false;
const stamp = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function setText(selector, value){
  const element=$(selector);
  if(element.textContent!==value) element.textContent=value;
}

// Use the recording as the clock. Fall back to timed captions if it can't play.
function captionsFallback(){
  if(captionsOnly)return;
  clearTimeout(stallTimer);
  captionsOnly=true;
  voice.pause();
  last=performance.now();
  setText('#film-status','Voice unavailable · Playing with captions');
}
function loading(){
  if(captionsOnly || !state?.playing)return;
  score.pause();
  setText('#film-status','Loading narration…');
  clearTimeout(stallTimer);
  stallTimer=setTimeout(captionsFallback,8000);
}
voice.addEventListener('error',captionsFallback);
voice.addEventListener('waiting',loading);
voice.addEventListener('playing',()=>{
  clearTimeout(stallTimer);
  if(!captionsOnly)setText('#film-status',disclaimer);
});
function syncVoice(jump){
  if(captionsOnly)return;
  if(voice.error)return captionsFallback();
  if(!state.playing){
    voice.pause();
    clearTimeout(stallTimer);
    setText('#film-status',disclaimer);
  }
  // WebKit can settle on the earlier seek position after pausing in a gallery.
  const restoring=state.playing && voice.paused && Math.abs(voice.currentTime-state.t)>.04;
  if(jump || restoring)voice.currentTime=state.t;
  voice.playbackRate=speed;
  if(state.playing && voice.paused){
    if(voice.readyState<3)loading();
    voice.play().catch(error=>{
      if(error.name!=='AbortError')captionsFallback();
    });
  }
}
// The music file has its own fade so the ending also works on mobile.

function syncMusic(){
  if(!state?.playing || !music || muted || state.t >= cues.at.why || (!captionsOnly && (voice.readyState<3 || voice.seeking))){
    score.pause();
    return;
  }
  if(score.playbackRate!==speed)score.playbackRate=speed;
  if(!score.seeking && Math.abs(score.currentTime-state.t)>.15) score.currentTime=state.t;
  if(score.paused) score.play().catch(error=>{
    if(error.name==='AbortError') return;
    music=false;
    $('#music').setAttribute('aria-pressed','false');
    setText('#music','Music unavailable');
  });
}

function render(){
  const {t,holding,playing,caseHold}=state;
  const {scene,caption:line,status,showText}=frame(cues,t,state.checking);
  if(playing || holding || t>=duration) guidePaused=false;
  const current = [scene,line.name,status,showText,holding,caseHold,playing,t>=duration,guidePaused].join('/');
  if(previous!==current){
    previous=current;
    main.dataset.scene=scene;
    main.dataset.cue=line.name;
    main.dataset.order=status;
    main.classList.toggle('holding',holding);
    $('#stage').classList.toggle('paused',!playing);
    for(const section of scenes) section.hidden=section.id!==(scene==='phone'||scene==='quiet'||scene==='preview'?'story':scene);
    $('#player').hidden=false;
    $('#restart').hidden=false;
    $('[data-work]').hidden=scene==='thanks';
    $('#decision').hidden=scene!=='preview';
    $('#rest').hidden=scene!=='quiet';
    $('.notice').hidden=!showText;
    setText('.locktime',scene==='preview' && status!=='skipped'?'10:06':scene==='phone'&&!showText?'10:02':'10:07');
    const done=status==='skipped', waiting=status==='waiting';
    $('#choice').hidden=done||waiting;
    $('.receipt').setAttribute('aria-hidden', String(line.name!=='receipt'));
    for(const paper of document.querySelectorAll('.paper'))paper.setAttribute('aria-hidden',String(line.name==='receipt'));
    $('#signal').hidden=!(done||waiting);
    setText('#context',done?'10:07 · Order received':waiting?'10:06 · Checking orders':holding?'Your turn · 10:06':'Rewind · 10:06');
    setText('#found',done?'10:02 · Matched':'No match yet');
    setText('#fresh','Orders synced through '+(done?order.synced:order.stale));
    setText('#result',done?'Reminder skipped · Already purchased':waiting?'Hold reminder · Waiting for orders':'');
    setText('#instruction',done?'Bought at 10:02. Synced at 10:07.':waiting?'The last sync was before checkout.':'Check how current the order data is.');
    setText('#caption',t>=duration?'':line.text);
    play.classList.toggle('continue-cue',guidePaused);
    setText('#play',guidePaused?'Continue film':playing?'Ⅱ':t>=duration?'↺':'▶');
    play.setAttribute('aria-label',guidePaused?'Continue film':playing?'Pause':t>=duration?'Replay film':caseHold?'Skip demo and resume film':holding?'Continue and check order data':'Play');
  }
  const clock=stamp(t)+' / '+stamp(duration);
  setText('#clock',clock);
  slider.value=String(t);
  slider.setAttribute('aria-valuetext',clock);
  slider.style.setProperty('--progress',100*t/duration+'%');
  cases.render(scene,t,playing,caseHold);
}

const cases=initCases({
  cues,
  pause(id){
    guidePaused=false;
    update(exploreCase(state,id));
  },
  resume:continueFilm,
  revisit(id){
    document.dispatchEvent(new Event('guide:hush'));
    update({...seek(state || start(true),cues.at[id]),playing:false});
  },
  back(id){
    update(seek(state,duration));
    document.querySelector('[data-revisit="'+id+'"]').focus();
  }
});

function tick(now){
  if(!state.playing)return;
  const delta = Math.max(0,now-last)/1000;
  last=now;
  const next=captionsOnly ? state.t+delta*speed : voice.ended ? duration : voice.currentTime;
  state=advance(cues,state,Math.max(state.t,next));
  if(!state.playing)syncVoice(state.holding || !!state.caseHold);
  render();
  if(state.holding) $('#check').focus({preventScroll:true});
  if(!state.playing || (music && !muted))syncMusic();
  if(state.playing)request=requestAnimationFrame(tick);
}
function update(next){
  cancelAnimationFrame(request);
  const jump=state?.t!==next.t;
  state=next;
  syncVoice(jump);
  render();
  syncMusic();
  last=performance.now();
  if(state.playing) request=requestAnimationFrame(tick);
}
function returnToCover(){
  suspend();
  cases.reset();
  state=null;
  previous='';
  guidePaused=false;
  speed=1;
  voice.currentTime=score.currentTime=0;
  setText('#speed','1×');
  $('#speed').setAttribute('aria-label','Playback speed 1×');
  main.dataset.scene='cover';
  delete main.dataset.cue;
  delete main.dataset.order;
  main.classList.remove('holding');
  for(const section of scenes)section.hidden=section.id!=='cover';
  $('#player').hidden=$('#restart').hidden=true;
  $('[data-work]').hidden=false;
  if(location.hash.startsWith('#try-'))history.replaceState(null,'',location.pathname+location.search);
  $('#start').focus();
}
function continueFilm(){
  const next=state.caseHold?exploreCase(state,state.caseHold):state;
  update({...next,playing:true});
  play.focus({preventScroll:true});
}
function launch(interactive){
  document.dispatchEvent(new Event('guide:hush'));
  update(start(interactive));
  play.focus({preventScroll:true});
}
function pause(){
  if(state?.playing) update({...state,playing:false});
}
function takeTurn(skip=false){
  update(respond(cues,state,skip));
  play.focus({preventScroll:true});
}
function toggle(){
  if(state.holding) takeTurn();
  else if(state.t>=duration) returnToCover();
  else if(state.caseHold) continueFilm();
  else update({...state,playing:!state.playing});
}
$('#start').onclick=()=>launch(true);
$('#watch').onclick=()=>launch(false);
$('#again').onclick=$('#restart').onclick=returnToCover;
play.onclick=toggle;
$('#check').onclick=()=>takeTurn();
$('#skip').onclick=()=>takeTurn(true);
$('[data-work]').onclick=()=>{
  document.dispatchEvent(new Event('guide:hush'));
  update(seek(state||start(true),duration));
  $('#thanks h2').focus();
};
slider.oninput=()=>{cases.reset();update(seek(state,Number(slider.value)))};
$('#speed').onclick=e=>{
  speed=({1:1.25,1.25:1.5,1.5:2,2:1})[speed];
  e.currentTarget.textContent=speed+'×';
  e.currentTarget.setAttribute('aria-label','Playback speed '+speed+'×');
  voice.playbackRate=speed;
  syncMusic();
};
$('#music').onclick=e=>{
  music=!music;
  e.currentTarget.setAttribute('aria-pressed',String(music));
  setText('#music',music?'Music on':'Music off');
  syncMusic();
};
$('#mute').onclick=e=>{
  muted=!muted;
  voice.muted=muted;
  e.currentTarget.setAttribute('aria-pressed',String(muted));
  setText('#mute',muted?'Unmute':'Mute');
  syncMusic();
};

// Compare snapshots without changing the film clock or the visitor's choice.
const snapshots=document.querySelectorAll('#source [data-snapshot]');
for(const button of snapshots)button.onclick=()=>source(button.dataset.snapshot==='after');
function source(known=frame(cues,state.t).status==='skipped'){
  for(const button of snapshots){
    button.setAttribute('aria-pressed',String((button.dataset.snapshot==='after')===known));
  }
  setText('#asof',known?'10:07 · Reminder skipped':'10:06 · Waiting for orders');
  setText('#order-name',known?purchase.name:'Order feed');
  setText('#order-time',known?'10:02 · Cart '+order.cart+' · Received at 10:07':'Synced through 9:58 · No match yet');
  setText('#reason',known?'The customer paid at 10:02. The campaign learned about it at 10:07. The cart IDs match, so we skip the text.':'The feed stops two minutes before checkout. Hold the text until the order data catches up.');
}
let resume=false;
for(const button of document.querySelectorAll('[data-open]')){
  const dialog=document.getElementById(button.dataset.open);
  button.onclick=()=>{
    resume=state.playing;
    pause();
    if(dialog.id==='source')source();
    dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('.full')?.scrollTo(0,0);
  };
  dialog.onclose=()=>{
    if(resume&&!document.hidden)update({...state,playing:true});
    resume=false;
  };
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  };
}
function suspend(){resume=false;pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('pagehide',suspend);
function pauseForGuide(){
  if(state?.playing) guidePaused=true;
  suspend();
}
document.addEventListener('guide:ask',pauseForGuide);
document.addEventListener('click',e=>{if(e.target.closest('.guide .bbtn,.ask-mini'))pauseForGuide()});
document.addEventListener('keydown',e=>{
  if(!state || $('dialog[open],.askpanel:not([hidden])') || e.altKey||e.metaKey||e.ctrlKey) return;
  if(e.target.closest('input,textarea,select,button,a,[contenteditable]'))return;
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();
    cases.reset();
    update(seek(state,state.t+(e.key==='ArrowLeft'?-5:5)));
  }
});

function openLinkedCase(){
  if(location.hash.startsWith("#try-")) cases.open(location.hash);
}
window.addEventListener("hashchange",openLinkedCase);
openLinkedCase();
