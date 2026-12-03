(function () {
  // Hamza AI launcher intro: expanded pill on first open, then collapses to the round bubble.
  // Decorates the existing .ai-fab button with a data attribute and CSS only (React never touches it).
  var KEY = 'hz-ai-intro-v1', HOLD = 4500, CLOSE = 600;
  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } }
  function mark() { try { localStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ } }
  if (seen()) return;
  var st = document.createElement('style');
  st.textContent =
    '.ai-fab[data-hz-pill]{width:150px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;overflow:hidden;transition:width .55s cubic-bezier(.2,.8,.2,1),box-shadow .3s;box-shadow:0 0 0 2px #e0a82e,0 4px 14px rgba(0,0,0,.35)}' +
    '.ai-fab[data-hz-pill]::after{content:"Hamza AI";font:700 14px/1 inherit;font-family:inherit;direction:ltr;max-width:90px;opacity:1;transition:max-width .45s ease,opacity .25s ease}' +
    '.ai-fab[data-hz-pill="closing"]{width:54px;gap:0;box-shadow:0 4px 14px rgba(0,0,0,.35)}' +
    '.ai-fab[data-hz-pill="closing"]::after{max-width:0;opacity:0}' +
    '@media (max-width:600px){.ai-fab[data-hz-pill]{width:138px}.ai-fab[data-hz-pill="closing"]{width:46px}}' +
    '@media (prefers-reduced-motion:reduce){.ai-fab[data-hz-pill],.ai-fab[data-hz-pill]::after{transition:none}}';
  document.head.appendChild(st);
  var btn = null, timer = 0, mo = null, raf = 0;
  function collapse() {
    if (!btn) return;
    var b = btn; btn = null; clearTimeout(timer);
    b.removeEventListener('click', onTap, true);
    if (b.getAttribute('data-hz-pill') === 'open') {
      b.setAttribute('data-hz-pill', 'closing');
      setTimeout(function () { b.removeAttribute('data-hz-pill'); }, CLOSE);
    }
  }
  function onTap() { mark(); collapse(); }
  function start(b) {
    if (mo) { mo.disconnect(); mo = null; }
    btn = b; mark();
    b.setAttribute('data-hz-pill', 'open');
    b.addEventListener('click', onTap, true);
    timer = setTimeout(collapse, HOLD);
  }
  function look() {
    raf = 0;
    var b = document.querySelector('.ai-fab');
    if (b && !b.classList.contains('is-open')) start(b);
  }
  function sched() { if (!raf) raf = requestAnimationFrame(look); }
  mo = new MutationObserver(sched);
  mo.observe(document.documentElement, { childList: true, subtree: true });
  sched();
})();
