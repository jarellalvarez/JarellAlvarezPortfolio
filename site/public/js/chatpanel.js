/* Helper on inner pages (the quiet guide, bottom right): opens the Ask Jarell chat as a small panel above it.
   Draggable by its title bar; Escape or the × closes it. Cmd/Ctrl+K still opens the quick search. */
(() => {
  const trig = () => document.querySelector('.guide .bbtn, .ask-mini');
  let btn = null, panel = null;
  const place = () => { if (!panel) return; const r = btn.getBoundingClientRect(), w = panel.offsetWidth, h = panel.offsetHeight;
    // a face in the lower half of the screen: the panel opens above it; in the top bar: below it
    panel.style.top = Math.max(8, r.top > innerHeight / 2 ? r.top - h - 8 : r.bottom + 8) + 'px'; panel.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px'; };
  async function open(q) {
    btn = trig(); if (!btn) return;
    if (!panel) {
      panel = document.createElement('section'); panel.className = 'askpanel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask Jarell');
      panel.innerHTML = '<header><strong>Ask Jarell</strong><button type="button" class="apx" aria-label="Close chat">×</button></header><div class="apbody"></div>';
      document.body.append(panel); place();
      panel.querySelector('.apx').onclick = close;
      panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
      // drag by the title bar
      const bar = panel.querySelector('header');
      bar.addEventListener('pointerdown', e => { if (e.target.closest('button') || matchMedia('(max-width:640px)').matches) return;
        const sx = e.clientX - panel.offsetLeft, sy = e.clientY - panel.offsetTop; bar.setPointerCapture(e.pointerId);
        const mv = ev => { panel.style.left = Math.max(0, Math.min(innerWidth - 80, ev.clientX - sx)) + 'px'; panel.style.top = Math.max(0, Math.min(innerHeight - 60, ev.clientY - sy)) + 'px'; };
        const up = () => { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); };
        bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); });
      addEventListener('resize', place);
      await window.buddyChat(panel.querySelector('.apbody'));
    }
    panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); place();
    const inp = panel.querySelector('input'); if (q && inp) inp.value = q; inp?.focus();
  }
  function close() { if (!panel || !btn) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel && !panel.hidden && !document.querySelector('dialog[open],.style-panel.on')) close(); });
  // one click handler for whichever face is on the page; a guide offer can open the chat with a question ready
  document.addEventListener('click', e => { if (!e.target.closest('.guide .bbtn, .ask-mini')) return; (!panel || panel.hidden) ? open() : close(); });
  document.addEventListener('guide:ask', e => open(e.detail?.q));
  document.addEventListener('pointerdown', e => { if (panel && !panel.hidden && !e.target.closest('.askpanel,.ask-mini,.guide') && matchMedia('(max-width:640px)').matches) close(); });
})();
