(function () {
  var f = document.querySelector('.site-footer');
  if (!f) return;
  var css = document.createElement('style');
  css.textContent =
    '.site-footer{position:fixed;left:0;right:0;bottom:0;z-index:20;background:var(--bg);border-top:1px solid var(--line);transform:translateY(100%);visibility:hidden;transition:transform .3s ease,visibility 0s .3s}' +
    '.site-footer.open{transform:none;visibility:visible;transition:transform .3s ease}' +
    '.foot-caret{position:fixed;left:50%;bottom:.3rem;z-index:21;translate:-50% 0;width:2.4rem;height:2rem;padding:0;border:0;background:transparent;color:var(--faint);opacity:.55;cursor:pointer;transition:opacity .2s,bottom .3s ease}' +
    '.foot-caret:hover,.foot-caret:focus-visible{opacity:1;color:var(--ink)}' +
    '.foot-caret svg{width:1.4rem;height:1.4rem;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;transition:transform .3s}' +
    '.foot-caret.open svg{transform:rotate(180deg)}' +
    '@media (prefers-reduced-motion:reduce){.site-footer,.foot-caret,.foot-caret svg{transition:none}}';
  document.head.appendChild(css);

  var b = document.createElement('button');
  b.className = 'foot-caret'; b.type = 'button'; b.setAttribute('aria-label', 'Show page links'); b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';
  document.body.appendChild(b);

  var isOpen = false, pinned = false;
  function set(v, pin) {
    isOpen = v; pinned = v && !!pin;
    f.classList.toggle('open', v); b.classList.toggle('open', v);
    b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Hide page links' : 'Show page links');
    b.style.bottom = v ? f.offsetHeight + 4 + 'px' : '';
  }
  b.addEventListener('click', function (e) { e.stopPropagation(); set(!isOpen, true); });
  document.addEventListener('click', function (e) { if (isOpen && !f.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) set(false); });
  document.addEventListener('mousemove', function (e) {
    var h = f.offsetHeight, y = window.innerHeight - e.clientY;
    if (!isOpen && y <= 40) set(true);
    else if (isOpen && !pinned && y > h + 24) set(false);
  });
  function atBottom() { var s = document.scrollingElement || document.documentElement; return s.scrollTop + window.innerHeight >= s.scrollHeight - 2; }
  window.addEventListener('wheel', function (e) {
    if (e.deltaY > 0 && !isOpen && atBottom()) set(true);
    else if (e.deltaY < 0 && isOpen) set(false);
  }, { passive: true });
  var ty = null;
  window.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (ty === null) return;
    var d = ty - e.touches[0].clientY;
    if (d > 30 && !isOpen && atBottom()) { set(true); ty = null; }
    else if (d < -30 && isOpen) { set(false); ty = null; }
  }, { passive: true });
})();
