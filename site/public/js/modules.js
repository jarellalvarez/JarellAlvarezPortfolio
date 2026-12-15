/* Case-study carousels and version timeline (markup comes from src/lib/blocks.mjs, styles from src/styles/modules.css).
   Works on a case-study page and inside the homepage windows, because it watches the page for carousels that appear later.
   Carousel: previous / next buttons, thumbnails, Left / Right / Home / End while focus is inside, swipe on touch.
   No autoplay, no animation, so reduced motion needs no special case. Clicking the big picture opens the existing image viewer.
   Timeline: each version scrolls to its section inside the same reading column. */
(() => {
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

  function carousel(el) {
    if (el.dataset.on) return; el.dataset.on = '1';
    const slides = [...el.querySelectorAll('.car-slide')], thumbs = [...el.querySelectorAll('.car-thumbs button')];
    const cap = el.querySelector('.car-cap'), count = el.querySelector('.car-n'), stage = el.querySelector('.car-stage');
    let i = 0;
    const show = (n, focusThumb) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('cur', k === i));
      thumbs.forEach((t, k) => { k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); });
      const alt = slides[i].querySelector('figcaption')?.textContent || slides[i].querySelector('img')?.alt || ''; cap.textContent = alt; count.textContent = `${i + 1} / ${slides.length}`;
      const t = thumbs[i]; if (t && t.scrollIntoView) { const box = t.parentElement; box.scrollTo({ left: t.offsetLeft - box.clientWidth / 2 + t.clientWidth / 2, behavior: calm() ? 'auto' : 'smooth' }); }
      if (focusThumb) t.focus({ preventScroll: true });
    };
    el.classList.add('on'); show(0);
    el.querySelector('.car-prev').onclick = () => show(i - 1);
    el.querySelector('.car-next').onclick = () => show(i + 1);
    thumbs.forEach((t, k) => { t.onclick = () => show(k); });
    el.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('video,input,textarea')) return;
      const k = e.key, inThumbs = !!e.target.closest('.car-thumbs');
      if (k === 'ArrowLeft') { e.preventDefault(); show(i - 1, inThumbs); }
      else if (k === 'ArrowRight') { e.preventDefault(); show(i + 1, inThumbs); }
      else if (k === 'Home') { e.preventDefault(); show(0, inThumbs); }
      else if (k === 'End') { e.preventDefault(); show(slides.length - 1, inThumbs); }
    });
    // swipe: touch and pen only, so mouse clicks still open the picture
    let x0 = null, y0 = 0;
    stage.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
    stage.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(i + (dx < 0 ? 1 : -1)); });
    stage.addEventListener('pointercancel', () => { x0 = null; });
  }

  const scan = (root = document) => root.querySelectorAll?.('.car:not([data-on])').forEach(carousel);
  scan();
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });

  // timeline: scroll to the section the version describes
  document.addEventListener('click', e => {
    const a = e.target.closest?.('.tl a[data-go]'); if (!a) return;
    const h = a.closest('.story')?.querySelector(`[data-slug="${a.dataset.go}"]`); if (!h) return;
    e.preventDefault(); h.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
    h.tabIndex = -1; h.focus({ preventScroll: true });
  });
})();

// one recording plays at a time
document.addEventListener('play', e => { if (e.target.matches?.('.rev-v')) document.querySelectorAll('.rev-v').forEach(v => { if (v !== e.target) v.pause(); }); }, true);

// the small phone loop plays on its own while visible, unless reduced motion is on; the narrated video stays manual
(() => { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? (e.target.dataset.held || e.target.play().catch(() => {})) : e.target.pause(); }), { threshold: .4 });
  document.querySelectorAll('.av-loop').forEach(v => { io.observe(v); v.title = 'Click to pause or play'; v.addEventListener('click', () => { v.dataset.held = v.paused ? '' : '1'; v.paused ? v.play().catch(() => {}) : v.pause(); }); }); })();
