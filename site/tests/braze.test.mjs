import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {caseBeat,projects,exploreCase,advance,decision,duration,frame,order,purchase,respond,seek,start,timeline} from '../src/scripts/braze.mjs';

const script=readFileSync(new URL('../narration/braze.md',import.meta.url),'utf8');
const cues=timeline(script);

test('Braze cues cover the recording exactly once in speaking order',()=>{
  assert.equal(cues.lines.length,14);
  for(const [i,line] of cues.lines.entries()){
    const seconds=(cues.lines[i+1]?.at??duration)-line.at;
    assert.ok(line.text.split(/\s+/).length/seconds<3.1);
    assert.equal(frame(cues,line.at).caption,line);
  }
  assert.throws(()=>timeline(script.replace('[[0]]','[[1]]')));
});
test('Fictional rule holds for stale, absent, premature or unrelated orders',()=>{
  for(const [through,event] of [[order.stale,purchase],['10:01',purchase],[order.synced,null],
    [order.synced,{...purchase,cart:'other'}],[order.synced,{...purchase,name:'checkout_started'}]]){
    assert.equal(decision(through,event),'waiting');
  }
  assert.equal(decision(order.synced,purchase),'skipped');
});
test('Interactive hold catches a skipped frame and resumes at the stale watermark',()=>{
  const pause=advance(cues,start(true),cues.match+1);
  assert.ok(pause.holding && !pause.playing);
  assert.equal(pause.t,cues.stop);
  const checked=respond(cues,pause);
  assert.equal(frame(cues,checked.t).status,'waiting');
  assert.equal(frame(cues,advance(cues,checked,cues.match).t).status,'skipped');
  assert.equal(frame(cues,respond(cues,pause,true).t).status,'skipped');
});
test('Passive playback reaches the same result and returns to a quiet phone',()=>{
  const passive=advance(cues,start(false),cues.match);
  assert.equal(passive.holding,false);
  assert.equal(frame(cues,passive.t).status,'skipped');
  assert.ok(frame(cues,cues.at.text).showText);
  assert.equal(frame(cues,cues.at.why).scene,'quiet');
  assert.equal(frame(cues,cues.at.why).showText,false);
  assert.equal(advance(cues,passive,duration+1).playing,false);
});
test('Seeking back re-arms the prompt, skipping to work stops and replay resets',()=>{
  const end=seek(start(true),duration);
  assert.ok(!end.playing && !end.holding);
  assert.equal(frame(cues,end.t).scene,'thanks');
  const restart=start(true);
  assert.equal(frame(cues,restart.t).status,'unchecked');
  assert.equal(frame(cues,restart.t).scene,'notes');
  const back=seek(seek(restart,cues.match),cues.stop-.1);
  assert.equal(advance(cues,back,cues.stop+.1).holding,true);
});

test('Case studies preview real work first, then show all three steps within their own cues',()=>{
  for(const p of projects){
    const begin=cues.at[p.id],end=p.id==='avenue'?cues.at.copperleaf:cues.at.why;
    assert.deepEqual([0,.3,.5,.8].map(f=>caseBeat(cues,p.id,begin+f*(end-begin))),[-1,0,1,2]);
    assert.equal(p.beats.length,3);
    assert.equal(p.image,p.screens[0][1]);
    assert.equal(new Set(p.screens.map(([,src])=>src)).size,3);
    assert.equal(advance(cues,start(false),end).holding,false);
  }
});

test('The decision stops in the recorded gap and Skip lands on the order line',()=>{
  assert.equal(duration,52);
  assert.ok(cues.stop>23.8 && cues.stop<24.5);
  assert.equal(respond(cues,start(true),true).t,cues.at.matched);
  assert.equal(frame(cues,cues.match).caption.name,'matched');
  assert.equal(frame(cues,50.5).scene,'quiet');
  assert.equal(frame(cues,51).scene,'thanks');
});

test('Checking before the prompt keeps the spoken explanation and bypasses the stop',()=>{
  const early=respond(cues,seek(start(true),cues.at.rewind+1));
  assert.equal(early.t,cues.at.rewind+1);
  assert.equal(frame(cues,early.t,early.checking).status,'waiting');
  assert.ok(advance(cues,early,cues.stop+.1).playing);
  assert.ok(advance(cues,seek(early,cues.at.check),cues.stop+.1).holding);
});

test('Start film waits between spoken lines for each demo and Just watch runs through',()=>{
  let s=respond(cues,advance(cues,start(true),25));
  for(const [id,next] of [['avenue','copperleaf'],['copperleaf','why']]){
    const held=advance(cues,s,cues.at[next]+.5);
    assert.equal(held.caseHold,id);
    assert.equal(frame(cues,held.t).scene,id);
    assert.equal(held.playing,false);
    assert.ok(held.t<cues.at[next] && held.t>(id==='avenue'?36.56:42.42));
    s={...exploreCase(held,id),playing:true};
    assert.equal(advance(cues,s,cues.at[next]).caseHold,null);
    assert.ok(advance(cues,start(false),cues.at[next]).playing);
  }
  assert.equal(advance(cues,s,duration).t,duration);
  assert.deepEqual(start(true).explored,[]);
});

test('An early interaction does not force another stop at the same demo',()=>{
  const early=exploreCase(seek(start(true),cues.at.avenue),'avenue');
  const continued={...early,playing:true};
  assert.equal(advance(cues,continued,cues.at.copperleaf).playing,true);
  assert.equal(advance(cues,continued,duration).caseHold,'copperleaf');
  assert.equal(advance(cues,seek(start(true),cues.at.avenue),duration).caseHold,'avenue');
});
