/* Ужины-сценарии на двоих (романтика): «Меню вечера», «Кто что делает» с таймлайном, «Подача» по тарелкам и фото шагов.
   Данные в рецепте: r.menu, r.roles, serve.plates, step.shots. Рисуется и на странице рецепта, и в готовке. */
(function () {
  'use strict';
  var Z = window.Z, D = Z.data, E = Z.esc;
  function q(r, t, g) { return D.rich(r, t, g || r.baseGuests); }
  function hm(m) { return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
  /* кадр: фото, если уже снято (src), иначе карточка с подписью — что именно должно быть в кадре */
  var TONE = { 1: ['#E9B44C', '#7A3E12'], 2: ['#5E9C3A', '#1F3A1A'] };
  function shot(s, n, big) {
    var say = s.say || s.cap, c = TONE[s.dish] || ['#C98A3A', '#4A2A12'];
    if (!s.src && s.art && Z.duoArt && Z.duoArt[s.art]) return '<figure class="shot shot-art' + (big ? ' shot-big' : '') + '">' + Z.duoArt[s.art]() + '<figcaption>' + E(say) + '</figcaption></figure>';
    if (s.src) return '<figure class="shot' + (big ? ' shot-big' : '') + '"><img src="' + E(s.src) + '" alt="' + E(say) + '" loading="lazy" decoding="async"><figcaption>' + E(say) + '</figcaption></figure>';
    return '<figure class="shot shot-ph' + (big ? ' shot-big' : '') + '" style="--s1:' + c[0] + ';--s2:' + c[1] + '"><span class="shot-n">' + Z.icon('camera', 'ico-s') + (n ? 'Кадр ' + n : 'Финальный кадр') + '</span><figcaption>' + E(say) + '</figcaption></figure>';
  }
  function shots(list) {
    list = (list || []).filter(function (s) { return s.src || s.art; }); /* кадр ещё не нарисован — не показываем, он ждёт в промпте */
    if (!list.length) return '';
    return '<div class="shots">' + list.map(function (s, i) { return shot(s, i + 1); }).join('') + '</div>';
  }
  /* схемы «как резать / куда ставить»: рисунки из Z.duoArt, в промпт картинок не попадают */
  function schemes(list) {
    list = (list || []).filter(function (s) { return Z.duoArt && Z.duoArt[s.art]; });
    if (!list.length) return '';
    return '<div class="schemes">' + list.map(function (s) { return '<figure class="scheme">' + Z.duoArt[s.art]() + '<figcaption>' + E(s.cap) + '</figcaption></figure>'; }).join('') + '</div>';
  }
  function dishK(r, i) { var d = (r.dishes || [])[i]; return d && d.kcal ? '<span class="duo-k">' + d.kcal + ' ккал · Б ' + d.p + ' · Ж ' + d.f + ' · У ' + d.c + '</span>' : ''; }
  function menu(r) {
    var m = r.menu; if (!m) return '';
    return '<div class="duo-menu">' + (m.img ? '<img class="duo-wide" src="' + E(m.img) + '" alt="' + E(r.title) + '" loading="lazy" decoding="async">' : '') + '<p class="duo-kick">' + E(m.kicker || 'Меню вечера') + '</p><p class="duo-lede">' + E(m.lede || '') + '</p>' +
      (m.courses || []).map(function (c) {
        return '<div class="duo-course"><span class="duo-n">' + E(c.n) + '</span><div><b>' + E(c.name) + '</b><p>' + E(c.desc) + '</p>' + (c.abv ? '<span class="duo-k">' + E(c.abv) + '</span>' : dishK(r, c.dish)) + '</div></div>';
      }).join('') +
      (r.dishes && r.dishes[0] ? '<p class="duo-tot">' + E(m.total || 'Весь ужин на одного') + ': <b>' + r.dishes[0].kcal + ' ккал</b> · Б ' + r.dishes[0].p + ' · Ж ' + r.dishes[0].f + ' · У ' + r.dishes[0].c + ' г</p>' : '') +
      (m.norm ? '<p class="duo-note">' + E(m.norm) + '</p>' : '') + (m.pair ? '<p class="duo-note">' + Z.icon('glass', 'ico-s') + E(m.pair) + '</p>' : '') + '</div>';
  }
  function roles(r) {
    var R = r.roles; if (!R) return '';
    var h = '<div class="duo-roles' + (R.who.length > 2 ? ' duo-roles-3' : '') + '">' + R.who.map(function (w, i) { return '<div class="duo-role duo-r' + i + '"><b>' + E(w.name) + '</b><p>' + E(w.job) + '</p></div>'; }).join('') + '</div>';
    /* таймлайн: строки по отрезкам, у всех поваров они совпадают. R.parts — несколько дней: start — минуты от полуночи, строка bars: [с, до, текст каждому повару…] */
    var n3 = R.who.length > 2 ? ' duo-tl-3' : '';
    var parts = R.parts || [{ start: 0, bars: R.who[0].bars.map(function (b, j) { return [b[0], b[1]].concat(R.who.map(function (w) { return (w.bars[j] || [])[2] || ''; })); }) }];
    h += parts.map(function (P) {
      var who = P.solo ? R.who.slice(0, 1) : R.who; /* solo — в этот день работает только первый */
      return (P.title ? '<p class="duo-part">' + E(P.title) + '</p>' : '') +
        '<div class="duo-tl' + (P.solo ? ' duo-tl-1' : n3) + '" role="table" aria-label="' + E(P.title || 'Таймлайн') + '"><div class="duo-tl-h" role="row"><span role="columnheader">Время</span>' + who.map(function (w, i) { return '<span role="columnheader" class="duo-r' + i + '">' + E(w.name) + '</span>'; }).join('') + '</div>' +
        P.bars.map(function (b) {
          return '<div class="duo-tl-r" role="row"><span role="cell" class="duo-t">' + hm(P.start + b[0]) + '<small>–' + hm(P.start + b[1]) + '</small></span>' + who.map(function (w, i) { return '<span role="cell" class="duo-c duo-r' + i + '">' + E(b[i + 2] || '') + '</span>'; }).join('') + '</div>';
        }).join('') + '</div>';
    }).join('');
    if (R.note) h += '<p class="duo-note">' + E(R.note) + '</p>';
    return h;
  }
  function serveOf(r) { return (r.slides || []).filter(function (s) { return s.type === 'serve'; })[0] || {}; }
  function plates(r, g) {
    var s = serveOf(r); if (!s.plates) return '';
    var h = (s.points || []).length ? '<ol class="duo-order">' + s.points.map(function (p) { return '<li>' + q(r, p, g) + '</li>'; }).join('') + '</ol>' : '';
    return h + schemes(s.schemes) + s.plates.map(function (p) {
      return '<div class="duo-plate"><p class="duo-kick">' + E(p.who || '') + '</p><h3>' + E(p.name) + '</h3>' + (p.src || p.art ? shot({ dish: p.dish, cap: p.shot, src: p.src, art: p.art }, 0, true) : '') +
        '<ol class="duo-pts">' + p.steps.map(function (t) { return '<li>' + q(r, t, g) + '</li>'; }).join('') + '</ol></div>';
    }).join('');
  }
  /* для страницы рецепта: три секции подряд */
  function page(r, g) {
    if (!r.menu && !r.roles) return '';
    return (r.menu ? '<section class="sec duo"><h2 class="h-sec">Меню вечера</h2>' + menu(r) + '</section>' : '') +
      (r.roles ? '<section class="sec duo"><h2 class="h-sec">Кто что делает</h2>' + roles(r) + '</section>' : '') +
      (serveOf(r).plates ? '<section class="sec duo"><h2 class="h-sec">Подача</h2>' + plates(r, g) + '</section>' : '');
  }
  Z.duo = { menu: menu, roles: roles, plates: plates, shots: shots, schemes: schemes, page: page };
})();
