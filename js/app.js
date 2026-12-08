/* Хрум 5 — навигация, вход, импорт плана по ссылке, обновления. */
(function () {
  'use strict';
  var Z = window.Z, D = Z.data;
  var view = document.getElementById('view'), tabs = document.getElementById('tabs');
  var TABS = ['today', 'book', 'plan', 'pantry']; /* «Друзья» убраны из меню (решение по совету директоров: фокус на КБЖУ под цель) */
  var cur = null;

  /* маршрут: #/today, #/book, #/plan, #/friends, #/r/<id> */
  function parse() {
    var h = location.hash.replace(/^#\/?/, '');
    if (/^import=/.test(h)) return { name: 'import', arg: h.slice(7) };
    var p = h.split('/'); var name = p[0] || Z.ls.get('kuking:tab5', 'today');
    if (name === 'r' && p[1]) return { name: 'recipe', arg: decodeURIComponent(p[1]) };
    return { name: TABS.indexOf(name) >= 0 ? name : 'today', arg: p[1] ? decodeURIComponent(p[1]) : null };
  }
  Z.go = function (path, replace) { var h = '#/' + path; if (location.hash === h) return render(); if (replace) history.replaceState(null, '', h); else history.pushState(null, '', h); render(); };
  Z.back = function (fallback) { if (history.length > 1 && Z._navd) history.back(); else Z.go(fallback || 'book', true); };
  window.addEventListener('popstate', function () { render(); });

  /* экраны вкладок не пересоздаются при каждом переходе: у каждого своя «панель», переключение — показать/скрыть.
     Перерисовка — только если данные поменялись (dirty) или открыли другой адрес. Так переходы мгновенные. */
  var panes = {}, paneArg = {}, dirty = {}, saved = {};
  function pane(key) {
    var p = panes[key];
    if (!p || !p.isConnected) { p = document.createElement('div'); p.className = 'pane'; p.setAttribute('data-pane', key); view.appendChild(p); panes[key] = p; dirty[key] = true; }
    return p;
  }
  function render(keep) {
    if (needLogin()) { if (!view.querySelector('#lf')) start(); return; } // экран входа не перерисовываем фоном (загрузка книги и т.п.)
    var r = parse();
    if (r.name === 'import') { history.replaceState(null, '', '#/today'); importPlan(r.arg); r = parse(); }
    var same = cur && cur.name === r.name && cur.arg === r.arg, y = window.scrollY;
    if (cur && !same) saved[cur.name] = window.scrollY;
    cur = r; Z._navd = true;
    var scr = Z.screens[r.name]; if (!scr) return;
    if (TABS.indexOf(r.name) >= 0) Z.ls.set('kuking:tab5', r.name);
    tabs.hidden = !!scr.noTabs;
    tabs.querySelectorAll('[data-tab]').forEach(function (b) { if (b.getAttribute('data-tab') === r.name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var key = r.name, p = pane(key), fresh = dirty[key] || paneArg[key] !== r.arg || key === 'r' && !same || same;
    Object.keys(panes).forEach(function (k) { if (panes[k] !== p) panes[k].hidden = true; });
    p.hidden = false;
    if (fresh) {
      p.innerHTML = scr.render(r.arg) || ''; paneArg[key] = r.arg; dirty[key] = false;
      p.onclick = p.oninput = p.onchange = p.onsubmit = p.onkeydown = null;
      scr.mount && scr.mount(p, r.arg);
      Z.img.paint();
    }
    if (!same) { p.classList.remove('view-in'); void p.offsetWidth; p.classList.add('view-in'); window.scrollTo(0, fresh || key === 'r' ? 0 : (saved[key] || 0)); }
    else if (keep !== false) window.scrollTo(0, y);
    badges();
  }
  Z.render = render;
  /* перерисовка по изменению данных — без прыжка прокрутки и без мигания, не трогаем экран, если человек печатает */
  var rt = null;
  Z.on('change', function () {
    clearTimeout(rt); rt = setTimeout(function () {
      var a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && view.contains(a) && a.value) return;
      if (Z.cook && Z.cook.active()) return;
      Object.keys(dirty).forEach(function (k) { dirty[k] = true; });
      render(true);
    }, 60);
  });

  /* вкладки: повторный тап по текущей — наверх; частые тапы не перерисовывают экран по десять раз */
  var lastTab = 0, tabT = null;
  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return; var name = b.getAttribute('data-tab'), now = Date.now();
    if (cur && cur.name === name && !cur.arg) { if (now - lastTab > 300) window.scrollTo({ top: 0, behavior: 'smooth' }); lastTab = now; return; }
    lastTab = now; Z.haptic(6);
    /* сначала мгновенно подсвечиваем вкладку, экран рисуем в следующем кадре — тап отвечает сразу */
    tabs.querySelectorAll('[data-tab]').forEach(function (x) { if (x === b) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    clearTimeout(tabT); tabT = setTimeout(function () { Z.go(name); }, 0);
  });
  /* свайп влево-вправо по экрану — соседняя вкладка (если жест не внутри ленты, листалки или открытого окна) */
  var sx = null, sy = 0, st0 = 0;
  view.addEventListener('touchstart', function (e) { var t = e.target; if (e.touches.length > 1 || t.closest('.rail, .chips, .week, .seg, .utabs, input, textarea, .sheet, .cook, .stepper')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; st0 = Date.now(); }, { passive: true });
  view.addEventListener('touchend', function (e) {
    if (sx == null || !cur) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - st0 > 600) return;
    var i = TABS.indexOf(cur.name); if (i < 0 || cur.arg) return; var j = i + (dx < 0 ? 1 : -1); if (j < 0 || j >= TABS.length) return;
    Z.haptic(6); view.classList.remove('swipe-l', 'swipe-r'); void view.offsetWidth; view.classList.add(dx < 0 ? 'swipe-l' : 'swipe-r'); Z.go(TABS[j]);
  }, { passive: true });

  function badges() {
    var n = D.shopList().filter(function (x) { return !x.got && !x.home; }).length, b = document.getElementById('shopBadge');
    b.hidden = !n; b.textContent = n > 99 ? '99+' : n;
  }
  Z.badges = badges;

  /* ---------- план по ссылке: «Claude прислал план» ---------- */
  function importPlan(code) {
    var j = D.decodeImport(code);
    if (!j) { Z.toast('Ссылка с планом повреждена'); return; }
    var days = Object.keys(j.days || {}).sort();
    var rows = days.map(function (k) { return '<li class="li"><span>' + Z.esc(Z.dayRel(k)) + '</span><b style="text-align:right">' + (j.days[k] || []).map(function (id) { var r = D.byId(id); return Z.esc(r ? r.title : 'Нет в книге: ' + id); }).join('<br>') + '</b></li>'; }).join('');
    var sh = Z.sheet('Новый план', (j.note ? '<p class="lead" style="margin-top:0">' + Z.esc(j.note) + '</p>' : '') + '<ul class="list" style="margin-top:12px">' + rows + '</ul>' +
      ((j.pantry || []).length ? '<p class="small muted" style="margin-top:12px">В кладовку: ' + j.pantry.map(function (p) { return Z.esc(p.name); }).join(', ') + '</p>' : '') +
      '<div class="stack" style="margin-top:20px"><button type="button" class="btn btn-act btn-wide" data-ok>Добавить в план</button><button type="button" class="btn btn-soft btn-wide" data-close2>Не надо</button></div>');
    sh.el.querySelector('[data-ok]').onclick = function () {
      var res = D.applyImport(j); sh.close(); Z.go('plan', true);
      Z.toast('В плане: ' + res.added + ' ' + Z.plural(res.added, 'блюдо', 'блюда', 'блюд') + (res.missing.length ? '. Не нашёл ' + res.missing.length + ' — обнови приложение' : ''));
    };
    sh.el.querySelector('[data-close2]').onclick = sh.close;
  }

  /* ---------- вход ---------- */
  /* регистрация необязательна: без аккаунта всё хранится в телефоне. Экран входа — только если человек сам захотел войти */
  function needLogin() { var s = window.KukingStore; return s && s.enabled && !s.user() && Z.ls.get('kuking:wantLogin', false); }
  Z.askLogin = function (mode) { Z.ls.set('kuking:wantLogin', true); loginMode = mode || 'up'; start(); window.scrollTo(0, 0); };
  var loginMode = 'in';
  Z.screens.login = { noTabs: true, render: function () {
    var up = loginMode === 'up';
    return '<div class="auth">' +
      '<h1 class="d1">' + (up ? 'Регистрация' : 'Хрум') + '</h1><p class="lead">' + (up ? 'Пара секунд — и план, оценки, кладовка и нейросеть будут с тобой на всех устройствах.' : 'Книга рецептов, план недели и покупки. Войди — и всё будет на всех твоих устройствах и у друзей.') + '</p>' +
      '<form id="lf" class="stack" style="margin-top:20px" novalidate>' +
      '<div class="fld" style="margin:0"><label for="le">Почта</label><input id="le" class="inp" type="email" autocomplete="email" required value="' + Z.esc(Z.ls.get('kuking:email', '')) + '"></div>' +
      '<div class="fld" style="margin:0"><label for="lp">' + (up ? 'Придумай пароль, от 6 знаков' : 'Пароль') + '</label><input id="lp" class="inp" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" minlength="6" required></div>' +
      (up ? '<div class="fld" style="margin:0"><label for="lp2">Повтори пароль</label><input id="lp2" class="inp" type="password" autocomplete="new-password" minlength="6" required></div>' +
        '<label class="agree" for="lt"><input id="lt" type="checkbox"><span>Принимаю <a href="legal/terms.html" target="_blank" rel="noopener">условия</a> и <a href="legal/privacy.html" target="_blank" rel="noopener">политику конфиденциальности</a></span></label>' +
        '<label class="agree" for="lc"><input id="lc" type="checkbox"><span>Даю <a href="legal/consent.html" target="_blank" rel="noopener">согласие на обработку персональных данных</a></span></label>' : '') +
      '<p class="err" id="lerr" role="alert" hidden></p>' +
      '<button class="btn btn-act btn-wide" data-m="' + (up ? 'up' : 'in') + '">' + (up ? 'Создать аккаунт' : 'Войти') + '</button>' +
      '<p class="auth-switch">' + (up ? 'Уже есть аккаунт? <button type="button" class="btn btn-ghost btn-s" data-sw="in">Войти</button>' : 'Нет аккаунта? <button type="button" class="btn btn-ghost btn-s" data-sw="up">Зарегистрироваться</button>') + '</p>' +
      '<button type="button" class="btn btn-ghost" data-m="local">' + (up ? 'Пока без аккаунта' : 'Пока без входа') + '</button><p class="small muted" style="text-align:center">Без аккаунта всё работает и хранится только в этом телефоне. Аккаунт нужен для нейросети, напоминаний, друзей и синхронизации.</p></form></div>';
  }, mount: function (el) {
    var f = el.querySelector('#lf'), er = el.querySelector('#lerr');
    function go(mode) {
      var e = el.querySelector('#le').value.trim(), p = el.querySelector('#lp').value;
      if (mode === 'local') { Z.ls.set('kuking:wantLogin', false); return start(); }
      if (!/.+@.+\..+/.test(e) || p.length < 6) { er.hidden = false; er.textContent = 'Проверь почту и пароль: пароль от 6 знаков.'; return; }
      if (mode === 'up' && el.querySelector('#lp2').value !== p) { er.hidden = false; er.textContent = 'Пароли не совпадают.'; el.querySelector('#lp2').focus(); return; }
      if (mode === 'up' && !el.querySelector('#lt').checked) { er.hidden = false; er.textContent = 'Отметь галочку: принимаю условия и политику конфиденциальности.'; el.querySelector('#lt').focus(); return; }
      if (mode === 'up' && !el.querySelector('#lc').checked) { er.hidden = false; er.textContent = 'Нужно согласие на обработку персональных данных — отметь вторую галочку.'; return; }
      er.hidden = true; Z.ls.set('kuking:email', e);
      var b = el.querySelector('[data-m="' + mode + '"]'), lbl = b.textContent; b.disabled = true; b.innerHTML = '<span class="spin"></span>';
      var S = window.KukingStore;
      (mode === 'in' ? S.signIn(e, p) : S.signUp(e, p)).then(function (res) {
        if (res === 'confirm') { er.hidden = false; er.textContent = 'Письмо отправлено. Подтверди почту и войди.'; b.disabled = false; b.textContent = lbl; return; }
        Z.ls.set('kuking:wantLogin', false); if (mode === 'up' && Z.ls.get('kuking:owner', null) === 'guest') Z.ls.set('kuking:migrate', true); start(); if (mode === 'up' && Z.onboard) setTimeout(function () { Z.onboard(true); }, 600);
      }).catch(function (x) { er.hidden = false; er.textContent = /invalid|credentials/i.test(x.message) ? 'Неверная почта или пароль.' : /registered|exists/i.test(x.message) ? 'Такая почта уже есть — войди.' : 'Не получилось: ' + x.message; b.disabled = false; b.textContent = lbl; });
    }
    f.onsubmit = function (e) { e.preventDefault(); go(loginMode); };
    el.querySelectorAll('[data-m]').forEach(function (b) { if (b.getAttribute('data-m') === 'local') b.onclick = function () { go('local'); }; });
    el.querySelectorAll('[data-sw]').forEach(function (b) { b.onclick = function () { var em = el.querySelector('#le').value; if (em) Z.ls.set('kuking:email', em.trim()); loginMode = b.getAttribute('data-sw'); view.innerHTML = Z.screens.login.render(); Z.screens.login.mount(view); window.scrollTo(0, 0); var fi = view.querySelector('#lp'); if (fi && em) fi.focus(); }; });
  } };

  /* чей это телефон сейчас: у каждого аккаунта свои посуда, план, оценки и т.д. Гость → новый аккаунт: данные переезжают с ним */
  function owner() {
    var S = window.KukingStore, u = S && S.user && S.user(), cur = u ? u.id : 'guest', was = Z.ls.get('kuking:owner', null);
    if (was === cur) return true;
    if (cur !== 'guest' && was === 'guest' && Z.ls.get('kuking:migrate', false)) { Z.ls.del('kuking:migrate'); Z.ls.set('kuking:owner', cur); setTimeout(function () { D.pushAll(); }, 1500); return true; }
    if (was === null && cur === 'guest') { Z.ls.set('kuking:owner', 'guest'); return true; }
    Z.ls.del('kuking:migrate'); Z.wipeUser(); Z.ls.set('kuking:owner', cur); location.reload(); return false;
  }
  function start() {
    if (!owner()) return;
    if (needLogin()) { tabs.hidden = true; panes = {}; view.innerHTML = Z.screens.login.render(); Z.screens.login.mount(view); hideBoot(); return; }
    if (view.querySelector('#lf') || !view.querySelector('.pane')) { view.innerHTML = ''; panes = {}; }
    render();
    hideBoot();
    D.pull().then(function () { if (Z.social) Z.social.load(); });
  }
  /* заставка «хрум»: при первом открытии за сессию доигрывает анимацию (≈3 с, тап — пропустить), дальше прячется сразу */
  function hideBoot() {
    var b = document.getElementById('boot'); if (!b || b.classList.contains('out')) return;
    var left = b.classList.contains('quick') ? 0 : Math.max(0, 3000 - (Date.now() - (window.__boot0 || 0)));
    function out() { if (b.classList.contains('out')) return; b.classList.add('out'); setTimeout(function () { b.remove(); }, 420); }
    if (!left) return out();
    b.addEventListener('click', out); setTimeout(out, left);
  }

  /* ---------- обновления: новая версия ставится сама, когда человек не готовит ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
    }).catch(function () {});
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return; reloading = true;
      if (document.querySelector('.cook')) { Z.toast('Вышла новая версия', 'Обновить', function () { location.reload(); }); return; }
      location.reload();
    });
  }

  /* шрифты успели — показываем; не успели за 1,2 с — показываем с системными */
  var ready = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(function (ok) { setTimeout(ok, 1200); })]) : Promise.resolve();
  ready.then(start);
})();
