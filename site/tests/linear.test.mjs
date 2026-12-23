import { blowDetector } from '../src/scripts/linear-blow.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('The Linear script fits its clock', () => {
  const cues = [...read('narration/linear.md').matchAll(/\[\[([\d.]+)\]\]\s*(.+)/g)].map(m => [+m[1], m[2]]);
  cues.forEach(([t, line], i) => { const room = (cues[i + 1]?.[0] ?? Number(read('src/pages/linear/film.astro').match(/id="seek"[^>]*max="(\d+)"/)[1])) - t, rate = line.split(/\s+/).length / room; assert.ok(room > 0 && rate < 3.1, `${line} needs ${rate.toFixed(1)} words a second`); });
  const js = read('src/scripts/linear-film.js');
  const pauses = [...js.matchAll(/\{ at: (\w+)-([.\d]+)/g)];
  assert.deepEqual(pauses.map(m=>m[1]),['ruleAt','gameAt']);
  for(const [,,lead] of pauses)assert.ok(+lead>0 && +lead<=.35);
});
test('The Linear film is unlisted', () => assert.match(read('src/pages/linear/film.astro'), /<Base [^>]*noindex/));
test('Both Linear routes use the same three public previews',()=>{
  for (const name of ['index','film']){
    const page=read('src/pages/linear/'+name+'.astro');
    assert.match(page, /noindex/);
    assert.match(page, /<LinearPreview/);
    assert.match(page, /linear-stories.mjs/);
    assert.doesNotMatch(page, /tailscale\/music|film-1min/);
  }
});
test('The player follows its own recording',()=>{
  assert.match(read('src/pages/linear/film.astro'), /\/linear\/narration.mp3/);
  assert.match(read('src/scripts/linear-film.js'), /voice.currentTime/);
});
test('A quiet blow works above room tone and a short spike does not start the film',()=>{
  const detect=blowDetector();
  for(let i=0;i<60;i++)assert.equal(detect(.0006,1/60).progress,0);
  for(let i=0;i<12;i++)assert.ok(detect(.08,1/60).progress<1);
  for(let i=0;i<30;i++)detect(.0006,1/60);
  assert.equal(detect(0,1/60).progress,0);
  for(let i=0;i<48;i++)detect(.003,1/60);
  assert.equal(detect(.003,1/60).progress,1);
});
test('An immediate blow cannot be mistaken for a loud room indefinitely',()=>{
  const detect=blowDetector();
  for(let i=0;i<65;i++)detect(.04,1/60);
  assert.equal(detect(.04,1/60).progress,1);
});

test('Every film that offers the microphone is allowed to use it on Netlify',()=>{
  const toml=read('../netlify.toml');
  for(const name of ['linear','makersights','tailscale'])
    assert.match(toml,new RegExp(`for = "/${name}/film/\\*"\\s+\\[headers\\.values\\]\\s+Permissions-Policy = "[^"]*microphone=\\(self\\)`));
});
