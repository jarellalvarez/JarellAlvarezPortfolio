/* The quiet guide on every page except the homepage: the sticky-note helper, bottom right. It opens the Ask Jarell chat.
   On a case study it can also make one small offer as you read (a thing you might have missed, or a good question to ask), and then goes quiet.
   Manners: nothing for the first 12 seconds, only when scrolling has paused, never while the chat, the image viewer or a video is up, never in a
   background tab, at most 2 offers per visit and 25 seconds apart, each gone after 10 seconds. Dismiss one twice (or open the chat) and it stays quiet for the session.
   The offers for a study come from its front matter (nudges) through data-nudges on .story: { at: heading id, say: text, ask: question }. */
(() => {
  if (document.getElementById('journey') || document.querySelector('.buddy:not(.guide)')) return;   // the homepage has its own helper
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wrap = document.createElement('div'); wrap.className = 'buddy guide';
  wrap.innerHTML = `
  <p class="gsay" aria-hidden="true"></p>
  <div class="gnudge" hidden role="note"><p></p><button type="button" class="gask">Ask</button><button type="button" class="gx" aria-label="Dismiss">×</button></div>
  <button type="button" class="bbtn" data-chat aria-label="Ask Jarell a question" aria-haspopup="dialog">
    <svg viewBox="0 0 90 100" aria-hidden="true">
      <path class="note" d="M13 16h64v66H13z"/><rect x="10" y="12" width="70" height="72" rx="4" class="note"/>
      <g class="brows"><path class="bl" d="M24 30c5-4 11-4 15-1"/><path class="br" d="M50 29c5-3 11-2 15 2"/></g>
      <g class="eyes"><ellipse cx="32" cy="44" rx="8" ry="9"/><ellipse cx="58" cy="44" rx="8" ry="9"/>
        <circle class="pupil" cx="32" cy="45" r="3.6"/><circle class="pupil" cx="58" cy="45" r="3.6"/></g>
      <path class="mouth" d="M38 58c4 3 10 3 14 0"/>
    </svg>
  </button>`;
  document.body.append(wrap);
  const btn = wrap.querySelector('.bbtn'), hi = wrap.querySelector('.gsay'), card =wrap.querySelector('.gnudge'), txt = card.querySelector('p'), askBtn = card.querySelector('.gask');
  const pupils = [...wrap.querySelectorAll('.pupil')], base = pupils.map(p => [+p.getAttribute('cx'), +p.getAttribute('cy')]);
  if (!calm) {
    addEventListener('pointermove', e => { const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
      pupils.forEach((p, i) => { p.setAttribute('cx', base[i][0] + dx / d * 3.2); p.setAttribute('cy', base[i][1] + dy / d * 3.2); }); });
    (function blink() { setTimeout(() => { btn.classList.add('blink'); setTimeout(() => btn.classList.remove('blink'), 140); blink(); }, 2500 + Math.random() * 3500); })();
  }

  // ---- welcome: on arrival it says hello and wonders if you have questions, one line every 5 seconds (two lines, then it is done) ----
  const S0 = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
  const place = (document.querySelector('.facts dd')?.textContent || '').trim();
  // a page can bring its own welcome lines: data-guide-hello='["line one","line two"]'
  let own = null; try { own = JSON.parse(document.querySelector('[data-guide-hello]')?.dataset.guideHello || 'null'); } catch {}
  const HELLO = own || [place && document.querySelector('.lede') ? `Welcome in! This is the ${place} case study.` : 'Welcome in! Glad you stopped by.', "Got any questions? I'm happy to help."];
  let hi1 = 0, hiT = 0, typeT = 0;
  const hiBusy = () => document.hidden || document.documentElement.classList.contains('lb-open') || !!document.querySelector('.askpanel:not([hidden])');
  const speak = m => {
    clearInterval(typeT); hi.classList.add('on');
    if (calm) { hi.textContent = m; return; }
    hi.textContent = ''; if (window.Talk) { window.Talk.say(m, n => { hi.textContent = m.slice(0, n); }, null, { mood: 'happy' }); return; }
    let n = 0; typeT = setInterval(() => { hi.textContent = m.slice(0, n += 2); if (n >= m.length) { hi.textContent = m; clearInterval(typeT); } }, 14);
  };
  const stopHello = () => { clearTimeout(hiT); clearInterval(typeT); window.Talk?.stop(); hi.classList.remove('on'); hi1 = HELLO.length; };
  const hello = () => {
    if (hi1 >= HELLO.length) return;
    if (hiBusy()) { hiT = setTimeout(hello, 2000); return; }
    const m = HELLO[hi1++]; speak(m); window.Face?.hello?.();
    setTimeout(() => hi.classList.remove('on'), Math.max(4200, m.length * 60));   // longer lines stay up long enough to read
    if (hi1 < HELLO.length) hiT = setTimeout(hello, 5000);
  };
  if (S0('guide-quiet') !== '1') setTimeout(hello, own ? 300 : calm ? 600 : 1500);
  btn.addEventListener('click', stopHello); document.addEventListener('guide:ask', stopHello); document.addEventListener('guide:hush', stopHello);
  // a page can have the helper say one short line on demand (the MakerSights tour uses this for tidbits)
  let sayT = 0;
  document.addEventListener('guide:say', e => { if (hiBusy()) return; stopHello(); speak(e.detail.say); clearTimeout(sayT); sayT = setTimeout(() => hi.classList.remove('on'), 4500); });

  // ---- offers (case studies, or any page with data-nudges; data-nudge-max and data-nudge-gap (seconds) override 2 and 25) ----
  const story = document.querySelector('.lede ~ .story, [data-nudges]'); if (!story) return;
  const MAX = +(story.dataset.nudgeMax || 2), GAP = +(story.dataset.nudgeGap || 25) * 1000;
  let list = []; try { list = JSON.parse(story.dataset.nudges || '[]'); } catch {}
  if (!list.length) list = [{ at: 0.6, say: 'Anything I should explain better? Ask me.' }];
  const S = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };
  const born = performance.now(); let shown = +(S('guide-n') || 0), last = -1e9, hideT = 0, lastScroll = performance.now(), cur = null;
  const done = new Set(JSON.parse(S('guide-done') || '[]'));
  addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  const quiet = () => S('guide-quiet') === '1';
  const chatOpen = () => { const p = document.querySelector('.askpanel'); return !!p && !p.hidden; };
  const busy = () => document.hidden || chatOpen() || document.documentElement.classList.contains('lb-open') || [...document.querySelectorAll('video')].some(v => !v.paused)
    || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') || document.querySelector('dialog[open]') || !!document.documentElement.dataset.tour || hi.classList.contains('on');
  const hide = () => { clearTimeout(hideT); card.classList.remove('on'); setTimeout(() => { if (!card.classList.contains('on')) card.hidden = true; }, calm ? 0 : 220); cur = null; };
  const depth = () => scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const reached = n => typeof n.at === 'number' ? depth() >= n.at : (() => { const h = document.getElementById(n.at); return !!h && h.getBoundingClientRect().top < innerHeight * .6; })();
  const say = n => {
    cur = n; txt.textContent = n.say; askBtn.hidden = !n.ask; card.hidden = false; void card.offsetWidth; card.classList.add('on');
    done.add(n.at); shown++; last = performance.now(); S('guide-n', shown); S('guide-done', JSON.stringify([...done]));
    window.Face?.flash?.('happy', 1200); hideT = setTimeout(hide, 10000);
  };
  setInterval(() => {
    if (quiet() || cur || shown >= MAX || busy()) return; const now = performance.now();
    if (now - born < 12000 || now - last < GAP || now - lastScroll < 1200) return;
    // the latest spot reached, so the offer is about what is on screen, not something scrolled past
    const n = list.findLast(x => !done.has(x.at) && reached(x)); if (n) say(n);
  }, 1500);
  card.querySelector('.gx').onclick = () => { const n = +(S('guide-x') || 0) + 1; S('guide-x', n); if (n >= 2) S('guide-quiet', '1'); hide(); };
  askBtn.onclick = () => { const q = cur?.ask; hide(); S('guide-quiet', '1'); document.dispatchEvent(new CustomEvent('guide:ask', { detail: { q } })); };
  btn.addEventListener('click', () => { S('guide-quiet', '1'); hide(); });
})();
