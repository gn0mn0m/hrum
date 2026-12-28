/* Рецепт: фото, факты, порции с пересчётом, продукты (с учётом кладовки), посуда, оценки друзей, «Поделиться». */
(function () {
  'use strict';
  var Z = window.Z, D = Z.data, E = Z.esc;
  function gKey(id) { return 'kuking:g5:' + id; }
  Z.portions = function (r) { return Z.ls.get(gKey(r.id), 0) || r.defaultGuests || r.baseGuests || 2; };

  function render(id) {
    var r = D.byId(id);
    if (!r) return '<header class="top"><button type="button" class="icon-btn" data-back aria-label="Назад">' + Z.icon('back') + '</button></header><div class="empty"><p class="d3">Рецепта нет</p><p>Его удалили или он ещё не пришёл с другого устройства.</p></div>';
    var g = Z.portions(r), k = D.kcal(r), v = D.review(id), h = '';
    h += '<div class="hero hero-xl">' + Z.img.html(r, '', 'height:100%') + '<button type="button" class="icon-btn back" data-back aria-label="Назад">' + Z.icon('back') + '</button><button type="button" class="icon-btn hero-heart" data-fav="' + E(r.id) + '" aria-pressed="' + D.isFav(r.id) + '" aria-label="В избранное">' + Z.icon('heart') + '</button></div>';
    h += '<div class="rcard"><p class="r-kicker">' + E(r.drink ? 'Коктейль' : D.MODE[D.mode(r)]) + (r.meta && r.meta.cuisine && !r.drink ? ' · ' + E(r.meta.cuisine) : '') + '</p>';
    h += '<h1 class="d2" style="margin-top:6px">' + E(r.title) + '</h1>';
    h += '<div class="bar portions-top" style="margin-top:14px"><div><p style="font-weight:600">' + g + ' ' + Z.plural(g, 'порция', 'порции', 'порций') + '</p><p class="small muted">' + (k && k.kcal && !r.drink ? 'на одного ' + k.kcal + ' ккал · всего ' + Math.round(k.kcal * g) : 'в рецепте ' + r.baseGuests) + '</p></div><div class="stepper">' +
      '<button type="button" class="icon-btn" data-g="-1" aria-label="Меньше порций">' + Z.icon('minus') + '</button><span class="num" aria-live="polite">' + g + '</span>' +
      '<button type="button" class="icon-btn" data-g="1" aria-label="Больше порций">' + Z.icon('plus') + '</button></div></div>';
    if (r.tagline) h += '<p class="lead" style="font-size:16px;color:var(--muted)">' + E(r.tagline.replace(/\s·\s/g, ', ')) + '</p>';
    var miss = D.kitMiss ? D.kitMiss(r) : [], avd = D.avoidHit ? D.avoidHit(r) : null;
    if (miss.length || avd) h += '<p class="small" style="margin-top:8px;color:var(--muted)">' + (avd ? Z.icon('alert', 'ico-s') + 'Тут есть то, что ты не любишь: ' + E(avd) + '. ' : '') + (miss.length ? Z.icon('pan', 'ico-s') + 'Понадобится: ' + E(miss.join(', ').toLowerCase()) + ' — у тебя не отмечено.' : '') + '</p>';
    h += '<div class="r-chips"><span>' + Z.icon('clock', 'ico-s') + Z.dur(D.total(r)) + '</span>' + (D.active(r) ? '<span>' + Z.icon('knife', 'ico-s') + 'руками ' + D.active(r) + ' мин</span>' : '') + (v ? '<span>' + Z.icon('star', 'ico-s') + v.score + '/10</span>' : '') + D.DIET.filter(function (d) { return D.dietShown(d[0]) && D.diet(r)[d[0]] && !(d[0] === 'veg' && D.diet(r).vegan && D.dietShown('vegan')); }).map(function (d) { return '<span class="diet">' + d[1] + '</span>'; }).join('') + '</div>';
    if (r.drink) {
      var abv = r.abv || 0, lvl = abv === 0 ? 'без алкоголя' : abv < 12 ? 'лёгкий' : abv < 25 ? 'средней крепости' : 'крепкий';
      h += '<section class="kbju"><div class="kb-top"><div><p class="kb-k">' + (abv ? '≈ <span data-tick="' + abv + '">' + abv + '</span><small> % об.</small>' : '0<small> % об.</small>') + '</p><p class="small muted">' + lvl + ' · бокал около 0,3 л со льдом</p></div><div class="kb-glass" aria-hidden="true">' + Z.icon('glass') + '</div></div>' +
        '<div class="kb-str"><i><u style="width:' + Math.min(100, Math.round(abv / 40 * 100)) + '%"></u></i><div class="small muted"><span>0%</span><span>20%</span><span>40%</span></div></div>' +
        '<p class="small muted" style="margin-top:10px">Крепость примерная, с учётом таяния льда. Пей с удовольствием и в меру.</p></section>';
    } else if (k && k.kcal) {
      var pe = (k.p || 0) * 4, fe = (k.f || 0) * 9, ce = (k.c || 0) * 4, tot = pe + fe + ce || 1, pr = D.profile(), norm = pr.kcal || 0;
      var T = function (x) { return Math.round((x || 0) * g); };
      var col = function (lbl, gr, e, cls) { return '<div class="kb-col ' + cls + '"><b><span data-tick="' + gr + '">' + gr + '</span><small> г</small></b><span>' + lbl + '</span><i><u style="width:' + Math.round(e / tot * 100) + '%"></u></i><small class="muted">' + Math.round(e / tot * 100) + '% энергии</small></div>'; };
      h += '<section class="kbju"><div class="kb-top"><div><p class="kb-k"><span data-tick="' + T(k.kcal) + '">' + T(k.kcal) + '</span><small> ккал</small></p><p class="small muted">всего на ' + g + ' ' + Z.plural(g, 'порцию', 'порции', 'порций') + '</p></div>' +
        '<div class="kb-ring" style="--p:' + Math.round(pe / tot * 100) + ';--f:' + Math.round(fe / tot * 100) + '" aria-hidden="true"></div></div>' +
        '<div class="kb-cols">' + col('белки', T(k.p), pe, 'kb-p') + col('жиры', T(k.f), fe, 'kb-f') + col('углеводы', T(k.c), ce, 'kb-c') + '</div>' +
        '<p class="small muted" style="margin-top:10px">На одного: <b style="color:var(--ink)">' + k.kcal + ' ккал</b>, Б ' + (k.p || 0) + ' / Ж ' + (k.f || 0) + ' / У ' + (k.c || 0) + ' г' + (norm ? ' · ' + Math.round(k.kcal / norm * 100) + '% твоей нормы на приём' : '') + '. Значения примерные.</p></section>';
    }
    var me = r.drink ? null : D.forMe(r);
    if (me && Math.abs(me.f - 1) >= 0.1) h += '<div class="forme"><span aria-hidden="true">' + Z.icon('scale') + '</span><div><p style="font-weight:600">Под тебя: порция ×' + String(me.f).replace('.', ',') + '</p><p class="small muted">' + E(me.why) + ' — это ≈ ' + me.kcal + ' ккал и ' + me.p + ' г белка. Кладёшь на тарелку в ' + String(me.f).replace('.', ',') + ' раза ' + (me.f > 1 ? 'больше' : 'меньше') + ' обычной порции.</p></div></div>';
    if (Z.duo && r.menu) h += Z.duo.page(r, g);
    /* продукты по группам */
    h += '<section class="sec"><h2 class="h-sec">Что нужно</h2><p class="small muted">Отметь, что уже есть дома: это не попадёт в покупки. Снял отметку — убрал из кладовки.</p>';
    var groups = r.groups || ['Продукты'];
    groups.forEach(function (gn, gi) {
      var items = (r.ingredients || []).filter(function (i) { return (i.g || 0) === gi; }); if (!items.length) return;
      h += '<p class="grp">' + E(gn) + '</p><ul class="list">' + items.map(function (i) {
        var q = i.amount == null ? (i.unitText || '') : Z.fmtNum(D.scale(i, i.amount, g, r.baseGuests)) + ' ' + i.unit, p = D.pFind(i.name);
        return '<li class="li ing-li' + (p ? ' is-home' : '') + '"><button type="button" class="ing-home" data-ihome="' + E(i.name) + '" aria-pressed="' + !!p + '"><span class="ing-box" aria-hidden="true">' + (p ? Z.icon('check') : '') + '</span><span class="grow">' + E(i.name) + (p ? ' <span class="small" style="color:var(--ok)">есть дома</span>' : '') + '</span><span class="muted" style="white-space:nowrap">' + E(q) + '</span></button></li>';
      }).join('') + '</ul>';
    });
    h += '</section>';

    /* посуда */
    var tools = []; (r.tools || []).forEach(function (z) { (z.items || []).forEach(function (t) { tools.push(t); }); });
    if (tools.length) h += '<section class="sec"><h2 class="h-sec">Посуда</h2><ul class="list">' + tools.map(function (t) { return '<li class="li"><span>' + E(t.name) + '</span><span class="small muted" style="text-align:right">' + E(t.use || '') + '</span></li>'; }).join('') + '</ul></section>';

    /* шаги кратко */
    if (r.lite) { D.loadFull(r.id).then(function () { Z.emit('change'); }, function () {}); h += '<section class="sec"><h2 class="h-sec">Как готовим</h2><p class="muted"><span class="spin"></span> Загружаю шаги…</p></section>'; }
    var steps = r.lite ? [] : D.steps(r);
    var stepOl = function (list, withTime) { return '<ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px">' + list.map(function (s) { return '<li><b>' + E(s.title) + '</b>' + (s.dur ? ' <span class="small muted">' + E(withTime && s.time ? s.time : s.dur) + '</span>' : '') + '</li>'; }).join('') + '</ol>'; };
    if (steps.length && r.parts) r.parts.forEach(function (p) { h += '<section class="sec"><h2 class="h-sec">' + E(p.name) + '</h2><p class="part-when">' + E(p.when) + '</p>' + stepOl(steps.filter(function (s) { return s.part === p.id; }), true) + '</section>'; });
    else if (steps.length) h += '<section class="sec"><h2 class="h-sec">Как готовим</h2>' + stepOl(steps) + '</section>';

    /* оценка */
    h += '<section class="sec card pad"><p class="h-sec">' + (v ? 'Твоя оценка: ' + v.score : 'Твоя оценка') + '</p><div class="scale" role="group" aria-label="Оценка от 1 до 10">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<button type="button" data-rate="' + n + '" aria-pressed="' + (!!v && v.score === n) + '">' + n + '</button>'; }).join('') + '</div>' +
      '<textarea class="inp rv-c" id="rvc" rows="2" placeholder="Что зашло, что нет: «пересолил», «соус огонь», «долго»…" style="margin-top:10px">' + E((v && v.comment) || '') + '</textarea>' +
      '<div class="share-row"><button type="button" class="btn btn-soft btn-s" data-rvsave>Сохранить отзыв</button>' + (v ? '<button type="button" class="btn btn-soft btn-s" data-rvcopy>Скопировать для шефа</button>' : '') + '</div>' +
      '<p class="small muted" style="margin-top:6px">Отзыв вставь мне в чат — следующие рецепты подстрою под него.</p></section>';

    /* друзья: оценки и фото — свой узел, обновляется отдельно */
    h += '<section class="sec" id="hub" data-rid="' + E(r.id) + '">' + (Z.social ? Z.social.recipeHTML(r) : '') + '</section>';

    h += '<section class="sec row" style="justify-content:center;gap:4px;flex-wrap:wrap">' +
      (Z.img && window.KukingAI && KukingAI.canImage && KukingAI.canImage() ? '<button type="button" class="btn btn-ghost btn-s" data-photo>Переснять фото</button>' : '') +
      '<button type="button" class="btn btn-ghost btn-s" data-share>' + Z.icon('share') + 'Поделиться</button><button type="button" class="btn btn-ghost btn-s" data-prompt>Скопировать промпт</button><button type="button" class="btn btn-ghost btn-s" data-hide style="color:var(--warn)">В корзину</button></section>';
    h += '<div style="height:84px"></div>';
    h += '<div class="dock"><div class="dock-in"><button type="button" class="btn btn-soft" data-plan>В план</button><button type="button" class="btn btn-line" data-shop>В покупки</button><button type="button" class="btn btn-act" data-cook>Готовить</button></div></div>';
    return h;
  }

  function mount(el, id) {
    var r = D.byId(id);
    el.onclick = function (e) {
      var b;
      if (e.target.closest('[data-back]')) { Z.back('book'); return; }
      var hf = e.target.closest('[data-fav]'); if (hf) { var on = D.toggleFav(hf.getAttribute('data-fav')); hf.setAttribute('aria-pressed', on);  Z.haptic(8); Z.toast(on ? 'Сохранил в «Сохранённое»' : 'Убрал из сохранённого'); return; }
      if (!r) return;
      if ((b = e.target.closest('[data-g]'))) { var g = Math.max(1, Math.min(16, Z.portions(r) + +b.getAttribute('data-g'))); Z.ls.set(gKey(r.id), g); Z.haptic(6); Z.render(true); return; }
      if ((b = e.target.closest('[data-rate]'))) { var n = +b.getAttribute('data-rate'), v = D.review(r.id), cm = (el.querySelector('#rvc') || {}).value || (v && v.comment) || ''; D.rate(r.id, v && v.score === n ? 0 : n, cm); Z.haptic(8); return; }
      if ((b = e.target.closest('[data-ihome]'))) { var nm = b.getAttribute('data-ihome'), hp = D.pFind(nm); if (hp) { D.pDel(D.pantry().indexOf(hp)); } else { D.pPut({ name: Z.data.clean ? Z.data.clean(nm) : nm, amount: null, unit: '', exp: null, noexp: true }); D.shopDropExtra(nm); } Z.haptic(6); return; }
      if (e.target.closest('[data-rvsave]')) { var v2 = D.review(r.id), c2 = el.querySelector('#rvc').value.trim(); if (!v2) { Z.toast('Сначала поставь оценку'); return; } D.rate(r.id, v2.score, c2); Z.toast('Отзыв сохранён'); return; }
      if (e.target.closest('[data-rvcopy]')) { Z.copyReview(r.id); return; }
      if (e.target.closest('[data-cook]')) { Z.cook.open(r.id, null); return; }
      if (e.target.closest('[data-shop]')) { D.shopAddRecipe(r.id, Z.portions(r)); Z.haptic(10); Z.toast('В покупках: ' + r.title, 'Открыть', function () { Z.go('plan/shop'); }); return; }
      if (e.target.closest('[data-plan]')) { planSheet(r); return; }
      if (e.target.closest('[data-photo]')) { Z.img.redo(r); Z.toast('Снимаю новое фото, это 20–60 секунд'); return; }
      if (e.target.closest('[data-share]')) { share(r); return; }
      if (e.target.closest('[data-prompt]')) { Z.copyText(Z.artPrompt(r), 'Промпт скопирован — вставь в ChatGPT или Gemini'); return; }
      if (e.target.closest('[data-hide]')) { D.hide(r.id); Z.back('book'); Z.toast('«' + r.title + '» в корзине', 'Вернуть', function () { D.restore(r.id); }); return; }
      if (Z.social) Z.social.recipeClick(e, r);
    };
    if (Z.social && r) Z.social.loadRecipe(r);
  }

  /* ---------- «Поделиться»: рецепт простым текстом, без ссылок на внутренние id ---------- */
  function cut(t, n) { t = String(t || '').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.—–-]+$/, '') + '…' : t; }
  function shareText(r) {
    var g = Z.portions(r), lines = [r.title, 'Время: ' + Z.dur(D.total(r)) + ', порций: ' + g, '', 'Продукты:'];
    (r.ingredients || []).forEach(function (i) {
      var q = i.amount == null ? (i.unitText || '') : Z.fmtNum(D.scale(i, i.amount, g, r.baseGuests)) + ' ' + i.unit;
      lines.push('- ' + i.name + (q ? ' — ' + q : ''));
    });
    lines.push('', 'Как готовить:');
    var lastPart = null;
    D.steps(r).forEach(function (st, n) {
      var acts = [];
      if (r.parts && st.part !== lastPart) { lastPart = st.part; var pp = r.parts.filter(function (p) { return p.id === st.part; })[0]; if (pp) lines.push('', pp.name + ', ' + pp.when + ':'); }
      (function walk(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (typeof o.t === 'string') acts.push(o.t); Object.keys(o).forEach(function (k) { if (k !== 't' && k !== 'timer') walk(o[k]); }); })(st.both || st.lanes || st.items || []);
      /* количества подставляем текстом: {id} → «450 г» */
      var txt = acts.map(function (t) { return Z.plain(String(t).replace(/\{(\w+)(?::([\d.]+))?\}/g, function (m, id, p) { return D.qty(r, id, p != null ? parseFloat(p) : null, g); })).replace(/\.\.(?!\.)/g, '.'); }).join(' ');
      lines.push((n + 1) + '. ' + st.title + (txt ? ': ' + cut(txt, 140) : ''));
    });
    return lines.join('\n');
  }
  function share(r) {
    var text = shareText(r), app = location.origin + location.pathname;
    function fallback() {
      var tg = 'https://t.me/share/url?url=' + encodeURIComponent(app) + '&text=' + encodeURIComponent(text.slice(0, 3000));
      var cb = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject();
      cb.then(function () { Z.toast('Скопировал рецепт', 'В Telegram', function () { window.open(tg, '_blank', 'noopener'); }); }, function () { window.open(tg, '_blank', 'noopener'); });
    }
    if (navigator.share) navigator.share({ title: r.title, text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') fallback(); });
    else fallback();
  }
  Z.shareText = shareText;

  /* в план: выбрать день и порции */
  function planSheet(r) {
    var t = Z.today(), sel = D.nextCook(r.id) || t, g = Z.portions(r);
    function body() {
      var days = ''; for (var i = 0; i < 14; i++) { var k = Z.addDays(t, i), d = Z.dParse(k), busy = D.dayIds(k).length;
        days += '<button type="button" class="day' + (busy ? ' is-cook' : '') + '" data-day="' + k + '" aria-pressed="' + (k === sel) + '"><small>' + Z.DOW[d.getDay()] + '</small><b>' + d.getDate() + '</b><i></i></button>'; }
      var ag = D.agenda(sel, 1)[0];
      return '<p class="small muted">Оранжевая точка — в этот день уже что-то готовишь.</p><div class="week" style="margin-top:10px;grid-template-columns:repeat(7,minmax(0,1fr))">' + days + '</div>' +
        '<p style="margin-top:14px;font-weight:600">' + E(Z.dayRel(sel)) + '</p>' + (ag.cook.length ? '<p class="small muted">Уже в плане: ' + ag.cook.map(function (id) { return E(D.byId(id).title); }).join(', ') + '</p>' : '') +
        '<div class="bar" style="margin-top:12px"><p style="font-weight:600">Порции</p><div class="stepper"><button type="button" class="icon-btn" data-pg="-1" aria-label="Меньше">' + Z.icon('minus') + '</button><span class="num">' + g + '</span><button type="button" class="icon-btn" data-pg="1" aria-label="Больше">' + Z.icon('plus') + '</button></div></div>' +
        (D.mode(r) === 'self' && g > 1 ? '<p class="small muted" style="margin-top:8px">' + g + ' ' + Z.plural(g, 'порция', 'порции', 'порций') + ': остальные дни будешь доедать, план это учтёт.</p>' : '') +
        '<button type="button" class="btn btn-act btn-wide" data-ok style="margin-top:18px">Добавить в план</button>';
    }
    var sh = Z.sheet('В план', body());
    sh.body.onclick = function (e) {
      var b = e.target.closest('[data-day]'); if (b) { sel = b.getAttribute('data-day'); sh.set(body()); return; }
      b = e.target.closest('[data-pg]'); if (b) { g = Math.max(1, Math.min(16, g + +b.getAttribute('data-pg'))); sh.set(body()); return; }
      if (e.target.closest('[data-ok]')) { D.planAdd(sel, r.id, g); sh.close(); Z.haptic(12); Z.toast('В плане на ' + Z.dayOn(sel), 'Открыть', function () { Z.go('plan/' + sel); }); }
    };
  }
  Z.planSheet = planSheet;
  Z.screens.recipe = { noTabs: true, render: render, mount: mount };
})();
