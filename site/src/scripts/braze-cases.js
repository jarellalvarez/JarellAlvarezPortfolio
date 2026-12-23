import {caseBeat, projects, nodes} from './braze.mjs';

// The player owns time. A hover is a temporary preview; deliberate input pauses
// just this scene. Exploring from the end card never advances the film.
export function initCases({cues, pause, resume, revisit, back}) {
  const cases = new Map();
  let current;
  function setup(project) {
    const el=document.getElementById(project.id);
    const find=s=>el.querySelector(s);
    const rows=[...el.querySelectorAll('[data-beat]')];
    const shot=find('.real'), demo=find('.sample'), hint=find('.case-hint');
    const tryIt=find('.try'), proceed=find('.resume');
    const shop=project.id==='avenue';
    let goal=25, saved=false, node=0, pinned=null, peek=null;
    let awaiting=false, fromEnd=false, beat=-1, running=false, last='';
    const instructions=shop?
      ['Reports are still loading.','No sales, or no data?','Try setting a goal during import.']:
      ['Which pieces connect?','Where does the formula lead?','Select a step to follow the risk model.'];

    function draw() {
      const step=awaiting?2:(pinned ?? peek ?? beat);
      const exploring=pinned!==null;
      const key=[step,exploring,goal,saved,node,fromEnd,running,awaiting].join('/');
      if(last===key)return;
      last=key;
      el.dataset.step=String(step);
      el.classList.toggle('exploring',exploring);
      el.classList.toggle('awaiting',awaiting);
      shot.hidden=step!==-1;
      demo.hidden=step===-1;
      rows.forEach((row,i)=>row.setAttribute('aria-pressed',String(i===Math.max(step,0))));
      proceed.hidden=!exploring;
      proceed.classList.toggle('continue-cue',exploring && !fromEnd);
      proceed.textContent=fromEnd?'Back to work':'Continue film';
      tryIt.hidden=exploring && step===2;
      tryIt.textContent=awaiting?'Skip demo':step===2 ? (running?'Pause to try':'Try it') : project.action;
      tryIt.classList.toggle('rim',step===2 || exploring);
      tryIt.classList.toggle('primary',step!==2 && !exploring);
      let message=step<0?project.screens[0][0]+' · Original screen':instructions[step];
      if (shop) {
        const ready=step===2;
        find('.report-label').textContent=ready?'Importing reports':step===1?'No results yet':'Preparing reports';
        find('.blank-chart').hidden=ready;
        find('.goal-setting').hidden=!ready||saved;
        find('.goal-saved').hidden=!ready||!saved;
        find('output').textContent=goal+' orders';
        find('[data-adjust="-5"]').disabled=goal<=5;
        find('[data-adjust="5"]').disabled=goal>=100;
        if(ready&&saved){
          find('.goal-saved strong').textContent='✓ Goal set to '+goal+' orders';
          message='Goal saved while reports load.';
        }else if(ready&&exploring)message='Adjust the goal, then save it.';
      }else{
        const active=step===2?node:step===1?1:0;
        for(const button of el.querySelectorAll('[data-node]')){
          const index=Number(button.dataset.node);
          button.setAttribute('aria-pressed',String(index===active));
          button.classList.toggle('visited',step===2 && index<active);
        }
        const info=step===2?nodes[active].slice(1):
          step===1?['Formula','What uses this result?']:['Question','Which part needs this answer?'];
        find('.explanation strong').textContent=info[0];
        find('.explanation span').textContent=info[1];
      }
      if(exploring&&step!==2)message='';
      if(awaiting)message=shop?'Your turn · Set a sales goal':'Your turn · Pick a step';
      hint.textContent=message;
      hint.hidden=!message;
    }
    function explore(index, focus=false) {
      if(!fromEnd)pause(project.id);
      awaiting=false;
      peek=null;
      pinned=index;
      draw();
      // Replay the cue on deliberate input only, even on a repeated selection.
      for(const animation of proceed.getAnimations()){
        if(animation.animationName==='resumePulse') animation.currentTime=0;
      }
      if(focus){
        const target=shop?(saved?'.edit':'[data-adjust="5"]'):'[data-node="'+node+'"]';
        find(target).focus({preventScroll:true});
      }
    }
    for(const [i,row] of rows.entries()){
      row.onpointerenter=e=>{if(e.pointerType==='mouse' && pinned===null){peek=i;draw()}};
      row.onpointerleave=()=>{peek=null;draw()};
      row.onfocus=()=>{if(row.matches(':focus-visible'))explore(i)};
      row.onclick=()=>explore(i);
    }
    tryIt.onclick=()=>awaiting?resume():explore(2,true);
    proceed.onclick=()=>fromEnd?back(project.id):resume();
    if(shop){
      for(const button of el.querySelectorAll('[data-adjust]'))button.onclick=()=>{
        goal=Math.max(5,Math.min(100,goal+Number(button.dataset.adjust)));
        explore(2);
      };
      find('.save').onclick=()=>{saved=true;explore(2,true)};
      find('.edit').onclick=()=>{saved=false;explore(2,true)};
    }else{
      for(const button of el.querySelectorAll('[data-node]'))button.onclick=()=>{
        node=Number(button.dataset.node);explore(2);
      };
    }
    const gallery=document.getElementById('view-'+project.id);
    const tabs=[...gallery.querySelectorAll('.views button')];
    const images=[...gallery.querySelectorAll('.full img')];
    tabs.forEach((tab,i)=>tab.onclick=()=>{
      tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      images.forEach((img,j)=>img.hidden=i!==j);
      gallery.querySelector('.full').scrollTo(0,0);
    });
    const again=document.querySelector('[data-revisit="'+project.id+'"]');
    again.onclick=()=>{
      revisit(project.id);
      fromEnd=true;
      explore(2,true);
    };
    return {
      show(t,playing,waiting) {
        const arriving=waiting && !awaiting;
        awaiting=waiting;
        if(arriving)peek=null;
        running=playing;
        beat=caseBeat(cues,project.id,t);
        if(playing){pinned=null;fromEnd=false}
        draw();
        if(arriving)find(shop?'[data-adjust="5"]':'[data-node="0"]').focus({preventScroll:true});
      },
      reset(){
        peek=pinned=null; awaiting=fromEnd=saved=false; goal=25; node=0; last='';
        proceed.classList.remove('continue-cue');
        tabs[0].click();
      },
      open:()=>again.click()
    };
  }
  for(const p of projects)cases.set(p.id,setup(p));
  return {
    render(scene,t,playing,caseHold){
      const next=cases.get(scene);
      if(current!==next)current?.reset();
      current=next;
      current?.show(t,playing,caseHold===scene);
    },
    reset(){current?.reset()},
    open(hash){cases.get(hash.replace(/^#try-/,''))?.open()}
  };
}
