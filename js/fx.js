/* Эффекты по мотивам Magic UI (MIT, magicui.design), переписаны на чистый CSS/JS: счётчик чисел, мягкое проявление карточек, искры. */
(function () {
  'use strict';
  var Z = window.Z, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* number ticker: <b data-tick="880"> докручивается от 0 */
  function ticks(root) {
    (root || document).querySelectorAll('[data-tick]:not([data-ticked])').forEach(function (el) {
      el.setAttribute('data-ticked', '1'); var to = +el.getAttribute('data-tick'); if (reduce || !(to > 0)) { el.textContent = to; return; }
      var t0 = performance.now(), dur = 900;
      (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }
  /* blur fade: карточки проявляются лесенкой при первом показе */
  function fades(root) {
    if (reduce) return; var i = 0;
    (root || document).querySelectorAll('.card:not([data-faded]), .mag:not([data-faded])').forEach(function (el) {
      el.setAttribute('data-faded', '1'); if (el.getBoundingClientRect().top > innerHeight + 200) return;
      el.style.setProperty('--fd', Math.min(i++, 10) * 45 + 'ms'); el.classList.add('fade-in');
    });
  }
  /* sparkles: искры вокруг элемента (кнопки нейросети) */
  function sparkle(el, n) {
    if (reduce || !el) return; var r = el.getBoundingClientRect();
    for (var i = 0; i < (n || 10); i++) (function (i) {
      var s = document.createElement('i'); s.className = 'spark'; s.textContent = '✦';
      s.style.left = (r.left + Math.random() * r.width) + 'px'; s.style.top = (r.top + Math.random() * r.height) + 'px'; s.style.animationDelay = (i * 60) + 'ms';
      s.style.color = ['#F2A66B', '#FFD089', '#FFFFFF', '#E8772E'][i % 4]; document.body.appendChild(s); setTimeout(function () { s.remove(); }, 1200 + i * 60);
    })(i);
  }
  /* не чаще раза в кадр: на слабых телефонах так не лагает */
  var queued = false; var mo = new MutationObserver(function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; ticks(); fades(); }); });
  document.addEventListener('DOMContentLoaded', function () { mo.observe(document.body, { childList: true, subtree: true }); ticks(); fades(); });
  if (document.readyState !== 'loading') { mo.observe(document.body, { childList: true, subtree: true }); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-new], [data-surprise], [data-next]'); if (b && !b.closest('[data-week-sheet]')) sparkle(b, 10); }, true);
  Z.fx = { ticks: ticks, fades: fades, sparkle: sparkle };
})();
