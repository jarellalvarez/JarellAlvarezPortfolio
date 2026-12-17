// Builds the narrated tour for an unlisted page: cleaned voice + quiet music in one mp3, and word timings + page cues in JSON.
//
//   node scripts/narration.mjs makersights ~/Desktop/voice.m4a   real recording (needs whisper-cli and a ggml model)
//   node scripts/narration.mjs makersights --draft               macOS `say` voice, to check timing before recording
//   node scripts/narration.mjs makersights --remix               new music under the voice already built; timings unchanged
//
// Reads narration/<page>.md (the script, with [[cue]] tags before the word they fire on).
// Writes public/<page>/narration.mp3 and public/<page>/narration.json. Work files go to narration/build/.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const ff = args => run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
const dur = f => +run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);
const LEAD = 0.8; // music plays alone for this long before the voice starts

// ---- script: words (as written, for captions), sentence numbers, cues pinned to word indexes
export function parseScript(md) {
  const words = [], cues = []; let n = 0;
  for (const para of md.split(/\n\s*\n/)) {
    for (const tok of para.split(/\s+/).filter(Boolean)) {
      const tag = tok.match(/^\[\[(.+)\]\]$/);
      if (tag) { cues.push({ at: words.length, do: tag[1] }); continue; }
      words.push({ w: tok, n });
      if (/[.?!]["”’)]*$/.test(tok)) n++;
    }
    if (words.length && words.at(-1).n === n) n++;
  }
  return { words, cues };
}
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');

// ---- align heard words (whisper) to script words with an LCS; unmatched script words are interpolated
// shortcut: numbers only match when spoken and written the same way ("twenty-three" vs "23" interpolate instead), fine for a short script
export function align(script, heard) {
  const a = script.map(w => norm(w.w)), b = heard.map(h => norm(h.w));
  const L = Array.from({ length: a.length + 1 }, () => new Int32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    L[i][j] = a[i] && a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const t = new Array(a.length).fill(null);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] && a[i] === b[j]) { t[i] = [heard[j].s, heard[j].e]; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const end = heard.at(-1)?.e ?? 0;
  for (let i = 0; i < t.length; i++) if (!t[i]) {
    let k = i; while (k < t.length && !t[k]) k++;
    const from = i ? t[i - 1][1] : 0, to = k < t.length ? t[k][0] : end, step = (to - from) / (k - i);
    for (let m = i; m < k; m++) t[m] = [from + step * (m - i), from + step * (m - i + 1)];
  }
  return script.map((w, i) => ({ ...w, s: t[i][0], e: t[i][1] }));
}

if (process.argv[1] === import.meta.filename) {
  const [page, input] = process.argv.slice(2);
  if (!page || !input) { console.error('usage: node scripts/narration.mjs <page> <voice-file | --draft>'); process.exit(1); }
  const work = join(root, 'narration/build', page); mkdirSync(work, { recursive: true });
  const out = join(root, 'public', page); mkdirSync(out, { recursive: true });
  const { words, cues } = parseScript(readFileSync(join(root, 'narration', `${page}.md`), 'utf8'));
  const voice = join(work, 'voice.wav');
  let timed;

  if (input === '--remix') {
    if (!existsSync(voice)) { console.error(`No ${voice} yet: build from a recording first.`); process.exit(1); }
  } else if (input === '--draft') {
    // one `say` clip per sentence, so sentence timing is exact; words share the sentence by length
    const parts = [], list = []; let t = 0;
    const sentences = [...new Set(words.map(w => w.n))];
    for (const n of sentences) {
      const ws = words.filter(w => w.n === n), f = join(work, `s${n}.wav`);
      run('say', ['-v', 'Eddy (English (US))', '-r', '185', '-o', join(work, `s${n}.aiff`), ws.map(w => w.w).join(' ')]);
      ff(['-i', join(work, `s${n}.aiff`), '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.22', '-ar', '44100', '-ac', '1', f]);
      const d = dur(f) - 0.22, total = ws.reduce((s, w) => s + w.w.length + 1, 0); let x = t;
      for (const w of ws) { const len = d * (w.w.length + 1) / total; parts.push({ ...w, s: x, e: x + len }); x += len; }
      t += dur(f); list.push(`file '${f}'`);
    }
    writeFileSync(join(work, 'list.txt'), list.join('\n'));
    ff(['-f', 'concat', '-safe', '0', '-i', join(work, 'list.txt'), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '44100', voice]);
    timed = parts;
  } else {
    // light touch, so a good mic still sounds like itself: rumble cut, long pauses shortened (over 0.7s down to 0.5s), gentle evening-out, level.
    // shortcut: no noise reduction or de-essing; a noisy room recording would need afftdn=nf=-25 and deesser back
    ff(['-i', input, '-af', [
      'highpass=f=70',
      'silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.7:stop_threshold=-45dB:stop_silence=0.5',
      'acompressor=threshold=-18dB:ratio=1.8:attack=15:release=150', 'loudnorm=I=-16:TP=-1.5:LRA=9',
    ].join(','), '-ar', '44100', '-ac', '1', voice]);
    const model = process.env.WHISPER_MODEL || join(homedir(), '.cache/whisper/ggml-base.en.bin');
    if (!existsSync(model)) { console.error(`No whisper model at ${model}. Set WHISPER_MODEL.`); process.exit(1); }
    // whisper keeps its place better on a denoised copy; the denoising is only for timing and never reaches the mp3
    const w16 = join(work, 'voice16k.wav'); ff(['-i', voice, '-af', 'afftdn=nf=-25', '-ar', '16000', '-ac', '1', w16]);
    run('whisper-cli', ['-m', model, '-f', w16, '-ml', '1', '-sow', '-oj', '-of', join(work, 'heard'), '-np']);
    const heard = JSON.parse(readFileSync(join(work, 'heard.json'), 'utf8')).transcription
      .map(x => ({ w: x.text.trim(), s: x.offsets.from / 1000, e: x.offsets.to / 1000 })).filter(x => norm(x.w));
    timed = align(words, heard);
    // whisper's word times drift (up to ~0.5s) around pauses, so a scene stopped in the gap or clipped the next word.
    // At each sentence end, snap to the real pause in the voice: the sentence ends where the silence starts, the next one begins where it ends.
    const log = spawnSync('ffmpeg', ['-hide_banner', '-i', voice, '-af', 'silencedetect=n=-38dB:d=0.12', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    const gaps = [...log.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(m => [+m[1], +m[2]]);
    timed.forEach((w, i) => {
      const nx = timed[i + 1]; if (!nx || !/[.?!]["”’)]*$/.test(w.w)) return;
      const g = gaps.filter(([a]) => a > w.s - .6 && a < nx.s + .2).sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
      if (g) { w.e = g[0]; nx.s = Math.max(nx.s, g[1]); }
    });
    const hit = timed.filter((w, i) => heard.some(h => norm(h.w) === norm(w.w))).length;
    console.log(`aligned: ${hit} of ${words.length} script words heard`);
  }

  // generated upbeat bed at 112 BPM (C G Am F): kick, offbeat hats, bass, chords and a 16th arpeggio. No licensing to worry about
  const D = dur(voice) + LEAD + 2.5, b = 60 / 112, bar = 4 * b;
  const ch = `mod(floor(t/${bar}),4)`, pick = vals => vals.map((v, i) => `eq(${ch},${i})*${v}`).join('+');
  const CH = [[261.63, 329.63, 392], [246.94, 293.66, 392], [220, 261.63, 329.63], [174.61, 220, 261.63]];
  const chord = CH.map((fs, i) => `eq(${ch},${i})*(${fs.map(f => `sin(2*PI*${f}*t)`).join('+')})`).join('+');
  const bassF = pick([65.41, 49, 55, 43.65]), ph = `mod(t,${b})`, e8 = `mod(t,${b / 2})`, e16 = `mod(t,${b / 4})`;
  const note = `mod(floor(t/${b / 4}),4)`;
  const arp = CH.map((fs, i) => `eq(${ch},${i})*(${[fs[0] * 2, fs[1] * 2, fs[2] * 2, fs[1] * 2].map((f, k) => `eq(${note},${k})*sin(2*PI*${f}*t)`).join('+')})`).join('+');
  const expr = [
    `0.32*sin(2*PI*(52*${ph}+3*(1-exp(-28*${ph}))))*exp(-8*${ph})`,            // kick on every beat
    `0.07*(2*random(0)-1)*exp(-55*mod(t+${b / 2},${b}))`,                       // hat on the offbeat
    `0.13*sin(2*PI*${bassF}*2*t)*exp(-6*${e8})`,                                  // bass on eighths
    `0.025*(${chord})`,                                                          // chords underneath
    `0.04*(${arp})*exp(-14*${e16})`,                                             // bright arpeggio
  ].join('+');
  const music = join(work, 'music.wav');
  ff(['-f', 'lavfi', '-i', `aevalsrc='${expr}':s=44100:d=${D.toFixed(2)}`, '-af', `lowpass=f=9000,aecho=0.8:0.5:140:0.18,afade=t=in:d=1.5,afade=t=out:st=${(D - 3).toFixed(2)}:d=3,volume=2dB`, music]);

  // mix: music ducks under the voice
  const mp3 = join(out, 'narration.mp3');
  ff(['-i', voice, '-i', music, '-filter_complex',
    `[0:a]adelay=${LEAD * 1000}:all=1,apad,asplit=2[v][key];[1:a][key]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=700[m];[v][m]amix=inputs=2:normalize=0:duration=shortest,aformat=channel_layouts=stereo`,
    '-c:a', 'libmp3lame', '-b:a', '192k', mp3]);

  if (input === '--remix') { console.log(`remixed ${mp3} (${dur(mp3).toFixed(1)}s)`); process.exit(0); }
  const r = x => Math.round(x * 1000) / 1000;
  const json = {
    draft: input === '--draft',
    words: timed.map(w => ({ w: w.w, s: r(w.s + LEAD), e: r(w.e + LEAD), n: w.n })),
    cues: cues.map((c, i) => {
      const cue = { t: r(Math.max(0, (timed[c.at]?.s ?? 0) + LEAD - (c.do.startsWith('scroll') ? 0.5 : 0.1))), do: c.do };
      // a highlight runs until the last word before the next highlight
      if (c.do.startsWith('hi:')) { const next = cues.slice(i + 1).find(n => n.do.startsWith('hi:')); cue.e = r(timed[(next ? next.at : timed.length) - 1].e + LEAD); }
      return cue;
    }),
  };
  writeFileSync(join(out, 'narration.json'), JSON.stringify(json));
  console.log(`wrote ${mp3} (${dur(mp3).toFixed(1)}s), ${json.words.length} words, ${json.cues.length} cues`);
}
