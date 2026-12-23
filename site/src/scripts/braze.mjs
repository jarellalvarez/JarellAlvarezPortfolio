// Times come from narration/braze.md. Keep names out of the reader's copy.
export const duration = 52;
import {postings} from '../lib/film-postings.mjs';
export const email = 'mailto:jarellalvarez@gmail.com?subject='+encodeURIComponent('Braze · '+postings.braze.role+' (8211012)');
export const disclaimer = 'Independent design concept · Fictional data · Nothing is sent';
const labels = ['hello','mattress','receipt','text','joke','rewind','check','lag','result','matched','avenue','copperleaf','why','quiet'];
export function timeline(script) {
  const lines = [...script.matchAll(/^\[\[([\d.]+)\]\] (.+)$/gm)].map((m,i) =>
    ({ name: labels[i], at: Number(m[1]), text: m[2] }));
  if (lines.length !== labels.length || lines[0].at !== 0 ||
      lines.some((l,i) => !(l.at < (lines[i+1]?.at ?? duration)))) throw Error('Check Braze narration cues');
  const at = Object.fromEntries(lines.map(l=>[l.name,l.at]));
  // Quiet intervals after "sales goals" and "fit together", before the next line.
  const turns={avenue:at.copperleaf-.42,copperleaf:at.why-.28};
  return {lines, at, turns, stop:at.lag-.25, match:at.matched, endCard:at.quiet+1.85};
}

export const order = {cart:'Q-104', checkout:'10:00', purchase:'10:02', stale:'9:58', synced:'10:07'};
const minutes = s => Number(s.split(':')[0])*60 + Number(s.split(':')[1]);
// A watermark on its own never proves that a reminder should go out.
export function decision(through, event) {
  if (minutes(through) < minutes(order.checkout)) return 'waiting';
  if (event?.cart === order.cart && event.name === 'order_completed' &&
      minutes(event.occurred) <= minutes(through)) return 'skipped';
  return 'waiting';
}
export const purchase = {cart:order.cart, name:'order_completed', occurred:order.purchase};
export function advance(cues, state, next) {
  if (state.playing && state.interactive && !state.checking && state.t < cues.stop && next >= cues.stop) {
    return {...state,t:cues.stop,holding:true,playing:false};
  }
  if(state.playing && state.interactive){
    for(const id of Object.keys(cues.turns)){
      const t=cues.turns[id];
      if(state.t<t && next>=t && !state.explored.includes(id)){
        return {...state,t,caseHold:id,playing:false};
      }
    }
  }
  return {...state,t:Math.min(next,duration),playing:state.playing && next < duration};
}
export function seek(state, seconds) {
  const t = Math.max(0,Math.min(seconds,duration));
  return {...state,t,caseHold:null,checking:false,holding:false,playing:state.playing && t < duration};
}
export function start(interactive) {
  return {interactive,caseHold:null,explored:[],playing:true,holding:false,t:0};
}
export function exploreCase(state,id){
  const explored=state.explored.includes(id)?state.explored:[...state.explored,id];
  return {...state,explored,caseHold:null,playing:false};
}
export function respond(cues, state, skip=false) {
  // A viewer who checks early gets immediate feedback without losing a word.
  if(!skip && state.t<cues.stop)return {...state,playing:true,checking:true};
  return {...state,holding:false,playing:true,t:skip ? cues.match : cues.at.lag};
}
export function frame(cues, t, checking=false) {
  const {at,lines,match,endCard}=cues;
  const scene = t<at.text-1.5?'notes':t<at.rewind?'phone':t<at.avenue?'preview':
    t<at.copperleaf?'avenue':t<at.why?'copperleaf':t<endCard?'quiet':'thanks';
  const status = t<at.lag && !checking?'unchecked':t<match?decision(order.stale):decision(order.synced,purchase);
  const caption=lines.findLast(l=>l.at<=t);
  return {scene,status,caption,showText:t>=at.text-.2 && t<at.rewind};
}

export const projects = [
  {id:'avenue', title:'UI Avenue', slug:'ui-avenue', image:'/work/uiavenue/screen-08.webp',
   alt:'My onboarding storyboard, including sales goals and the report import.',
   headline:'What can I do while I wait?',
   summary:'I showed store owners what was loading so they could set sales goals during the import.',
   beats:['Reports took time to import.', 'A blank chart could look like zero sales.', 'I showed progress and let owners set goals.'],
   tie:'Show when orders last synced before a send.',
   action:'Set a goal',
   screens:[
     ['Onboarding','/work/uiavenue/screen-08.webp','Sales goal setup and report import in my onboarding storyboard.'],
     ['Dashboard','/work/uiavenue/screen-12.webp','Desktop sales dashboard, reports and KPI screens.'],
     ['Mobile','/work/uiavenue/screen-13.webp','Mobile sales chart, alerts and product screens.']
   ]},
  {id:'copperleaf',title:'Copperleaf',slug:'copperleaf',image:'/work/copperleaf/resource-guide.webp',
   alt:'Framework Designer guide showing how questions, formulas and measures connect.',
   headline:'How do these pieces fit?',
   summary:'Research led me from a walkthrough to a guide that showed how the parts of an investment model connect.',
   beats:['Model builders lost track of dependencies.', 'Teams struggled to explain their demos.', 'We shipped a guide that mapped the links.'],
   tie:'Trace a skipped send back to the purchase event.',
   action:'Trace a link',
   screens:[
     ['Guide','/work/copperleaf/resource-guide.webp','The resource guide shipped in Framework Designer.'],
     ['Model','/work/copperleaf/value-model.webp','An investment model and its branching measures.'],
     ['Navigation','/work/copperleaf/navigation-guide-1400.webp','The navigation guide inside Framework Designer.']
   ]}
];

export const steps = ['Problem','Impact','Outcome'];

// Fractional offsets keep the animation inside the corresponding spoken line.
export function caseBeat(cues, id, t) {
  const begin = cues.at[id];
  const end = id === 'avenue' ? cues.at.copperleaf : cues.at.why;
  const fraction = (t - begin) / (end - begin);
  if (fraction < .23) return -1; // full public screen
  if (fraction < .42) return 0;
  if (fraction < .61) return 1;
  return 2;
}

export const nodes = [
  ['Question','What’s the likelihood of failure?', 'The answer gives the formula an input.'],
  ['Formula','How likely, and how costly?', 'Combine likelihood and cost to estimate risk.'],
  ['Measure','What’s the expected loss?', 'The model can compare this risk across options.'],
  ['Model','Which investment would reduce risk?', 'Compare options using the same measure.']
];
