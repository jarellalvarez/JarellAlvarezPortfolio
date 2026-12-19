import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const data=JSON.parse(read('public/tailscale/narration.json'));
test('Tailscale voice, script, scene cues and captions stay in sync',()=>{
  const md=read('narration/tailscale.md');
  assert.deepEqual([...md.matchAll(/\[\[(.*?)\]\]/g)].map(m=>m[1]),data.cues.map(c=>c.do));
  assert.equal(md.replace(/\[\[.*?\]\]/g,'').trim().replace(/\s+/g,' '),data.words.map(w=>w.w).join(' '));
  const vtt=read('public/tailscale/captions.vtt').trim().split(/\n\n/).slice(1);
  assert.equal(vtt.length,data.phrases.length);
  for (const [i,p] of data.phrases.entries()){
    assert.ok(vtt[i].startsWith(new Date(p.s*1000).toISOString().slice(11,23)));
    assert.equal(vtt[i].split('\n').slice(1).join(' '),p.text);
    if(p.id!=='-') assert.equal(data.cues.find(c=>c.do===p.id)?.t,p.s);
  }
  for(const [i,w] of data.words.entries())assert.ok(w.s>=(data.words[i-1]?.e??0)&&w.e>w.s&&w.e<=data.duration);
});
test('The public practice demo is local-only and isolated',()=>{
  const html=read('public/tailscale/interview-prep.html');
  assert.match(html,/ja-aperture-demo-v1/);
  assert.match(html,/connect-src 'none'/);
  assert.doesNotMatch(html,/live interview|sb_publishable_[a-z0-9]|https:\/\/[a-z0-9]+\.supabase\.co/i);
});
test('Campaign pages are unlisted',()=>{
  for(const page of ['film','index'])assert.match(read('src/pages/tailscale/'+page+'.astro'),/<Page [^>]*noindex/);
  assert.doesNotMatch(read('src/pages/sitemap.xml.js'),/tailscale/);
});
