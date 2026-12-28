/* Хрум 5 — общие помощники: экранирование, даты, хранилище, шторки, тосты, тема. */
(function () {
  'use strict';
  /* без зума: iOS игнорирует user-scalable=no, поэтому щипок гасим здесь, двойной тап — через touch-action в CSS */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  var Z = window.Z = window.Z || {};
  Z.screens = Z.screens || {};

  /* ---------- строки ---------- */
  Z.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  Z.plain = function (t) { return String(t || '').replace(/\{[^}]+\}/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(); };
  Z.fmtNum = function (n) {
    if (n == null || isNaN(n)) return '';
    var w = Math.floor(n + 1e-9), f = n - w;
    if (Math.abs(f - 0.5) < 1e-6) return (w ? w : '') + '½';
    if (Math.abs(f - 0.25) < 1e-6) return (w ? w : '') + '¼';
    return String(Math.round(n * 10) / 10).replace('.', ',');
  };
  Z.plural = function (n, a, b, c) { n = Math.abs(n) % 100; var m = n % 10; return n > 10 && n < 20 ? c : m > 1 && m < 5 ? b : m === 1 ? a : c; };

  /* ---------- даты: ключ дня YYYY-MM-DD в местном времени ---------- */
  Z.dKey = function (d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  Z.dParse = function (k) { var x = String(k).split('-'); return new Date(+x[0], +x[1] - 1, +x[2], 12); };
  Z.today = function () { return Z.dKey(new Date()); };
  Z.addDays = function (k, n) { var d = Z.dParse(k); d.setDate(d.getDate() + n); return Z.dKey(d); };
  Z.DOW = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  Z.DOW_FULL = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  Z.MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  Z.dayLong = function (k) { var d = Z.dParse(k); return Z.DOW_FULL[d.getDay()] + ', ' + d.getDate() + ' ' + Z.MON[d.getMonth()]; };
  Z.dayRel = function (k) { var t = Z.today(); if (k === t) return 'Сегодня'; if (k === Z.addDays(t, 1)) return 'Завтра'; if (k === Z.addDays(t, -1)) return 'Вчера'; var d = Z.dParse(k); return Z.DOW_FULL[d.getDay()] + ', ' + d.getDate() + ' ' + Z.MON[d.getMonth()]; };
  /* «на что»: на сегодня, на завтра, на субботу, 28 ноября */
  Z.DOW_ACC = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'];
  Z.dayOn = function (k) { var r = Z.dayRel(k); if (/^(Сегодня|Завтра|Вчера)$/.test(r)) return r.toLowerCase(); var d = Z.dParse(k); return Z.DOW_ACC[d.getDay()] + ', ' + d.getDate() + ' ' + Z.MON[d.getMonth()]; };
  Z.ago = function (iso) {
    var s = (Date.now() - new Date(iso)) / 1000; if (!(s >= 0)) return '';
    if (s < 60) return 'только что'; if (s < 3600) return Math.floor(s / 60) + ' мин назад';
    var d = new Date(iso), k = Z.dKey(d), hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    if (k === Z.today()) return 'сегодня в ' + hm; if (k === Z.addDays(Z.today(), -1)) return 'вчера в ' + hm;
    return d.getDate() + ' ' + Z.MON[d.getMonth()];
  };
  Z.mins = function (s) { /* «≈ 1 ч 20 мин» → 80 */ s = String(s || ''); var h = /(\d+)\s*ч/.exec(s), m = /(\d+)\s*мин/.exec(s); return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0) || (/^\d+$/.test(s) ? +s : 0); };
  Z.dur = function (m) { m = Math.round(m); if (m < 60) return m + ' мин'; var h = Math.floor(m / 60), r = m % 60; return h + ' ч' + (r ? ' ' + r + ' мин' : ''); };

  /* ---------- localStorage: имена ключей прежние, чтобы данные переехали сами ---------- */
  /* данные человека живут в его аккаунте: при смене аккаунта (или выходе) всё личное из телефона стираем, общие настройки устройства оставляем */
  var KEEP = ['theme', 'accent', 'email', 'wantLogin', 'bookTab', 'bookMode', 'session', 'ai', 'who5', 'tab5', 'owner'];
  Z.wipeUser = function () {
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('kuking:') === 0 && KEEP.indexOf(k.slice(7)) < 0) localStorage.removeItem(k); }); } catch (e) {}
  };
  Z.ls = {
    get: function (k, def) { try { var v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { try { var r = localStorage.getItem(k); return r == null ? def : r; } catch (x) { return def; } } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    raw: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- шина событий ---------- */
  var subs = {};
  Z.on = function (ev, f) { (subs[ev] = subs[ev] || []).push(f); return function () { subs[ev] = subs[ev].filter(function (x) { return x !== f; }); }; };
  Z.emit = function (ev, a) { (subs[ev] || []).slice().forEach(function (f) { try { f(a); } catch (e) { console.error(e); } }); };

  Z.haptic = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (e) {} };

  /* ---------- иконки (контурные, 24×24) ---------- */
  var I = {
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    dumbbell: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
    leaf: '<path d="M11 20a7 7 0 0 1-7-7c0-6 6-9 16-9 0 10-3 16-9 16z"/><path d="M4 20c4-4 7-6 11-8"/>',
    pan: '<circle cx="10" cy="13" r="6"/><path d="M16 13h6"/>',
    soup: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c0-1 1-1 1-2s-1-1-1-2M12 7c0-1 1-1 1-2s-1-1-1-2M16 7c0-1 1-1 1-2s-1-1-1-2"/>',
    egg: '<path d="M12 3c-4 0-7 6-7 10a7 7 0 0 0 14 0c0-4-3-10-7-10z"/>',
    salad: '<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M8 12c0-3 2-5 4-5s4 2 4 5"/>',
    cake: '<path d="M4 21h16v-8H4z"/><path d="M4 16c2 1 4 1 6 0s4-1 6 0 3 1 4 0M12 13V9"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    glass: '<path d="M5 4h14l-7 8z"/><path d="M12 12v8M8 20h8"/>',
    grain: '<path d="M12 21V9"/><path d="M12 9c-3 0-4-3-4-5 2 0 4 1 4 5zM12 9c3 0 4-3 4-5-2 0-4 1-4 5zM12 15c-3 0-4-2-4-4 2 0 4 1 4 4zM12 15c3 0 4-2 4-4-2 0-4 1-4 4z"/>',
    scale: '<path d="M4 20h16l-2-11H6z"/><path d="M12 9V5M9 5h6"/>',
    knife: '<path d="M4 20 16 8l3 3L7 20z"/><path d="M16 8l3-4 1 1-1 6"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    alert: '<path d="M12 4 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    guide: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M9 7h6M9 11h6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2 0-1.5-1-2 0-3s4 0 5-1 2-3 2-4c0-4-4-8-9-8z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    flame: '<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.5 1.8 4.5 4.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
    cart: '<path d="M3 4h2l2.4 11h11L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    snow: '<path d="M12 2v20M4.9 6l14.2 12M4.9 18L19.1 6"/>', box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/>', send: '<path d="M4 12l16-8-6 16-2-7z"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    play: '<path d="M7 5v14l12-7z"/>', pause: '<path d="M8 5v14M16 5v14"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>'
  };
  Z.icon = function (n, cls) { return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (I[n] || '') + '</svg>'; };

  /* ---------- тост с действием «Отменить» ---------- */
  var toastEl, toastT;
  Z.toast = function (text, action, fn) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.innerHTML = '<span>' + Z.esc(text) + '</span>' + (action ? '<button type="button">' + Z.esc(action) + '</button>' : '');
    var b = toastEl.querySelector('button'); if (b) b.onclick = function () { toastEl.classList.remove('on'); fn && fn(); };
    toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, action ? 5000 : 2600);
  };

  /* ---------- шторка снизу ---------- */
  var stack = [];
  Z.sheet = function (title, html, opts) {
    opts = opts || {};
    var shade = document.createElement('div'); shade.className = 'shade';
    var el = document.createElement('section'); el.className = 'sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title);
    el.innerHTML = '<div class="sheet-h"><h2>' + Z.esc(title) + '</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">' + Z.icon('x') + '</button></div><div class="sheet-b">' + html + '</div>';
    document.body.appendChild(shade); document.body.appendChild(el);
    var prevFocus = document.activeElement;
    requestAnimationFrame(function () { shade.classList.add('on'); el.classList.add('on'); });
    var api = {
      el: el, body: el.querySelector('.sheet-b'),
      set: function (h) { api.body.innerHTML = h; },
      close: function () {
        if (api.closed) return; api.closed = true; stack = stack.filter(function (x) { return x !== api; });
        shade.classList.remove('on'); el.classList.remove('on');
        shade.style.pointerEvents = 'none'; el.style.pointerEvents = 'none'; setTimeout(function () { shade.remove(); el.remove(); }, 330);
        if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) {}
        opts.onClose && opts.onClose();
      }
    };
    shade.onclick = api.close;
    el.querySelector('[data-close]').onclick = api.close;
    /* смахнуть вниз: за шапку всегда, за содержимое — когда оно прокручено до верха */
    var y0 = null, dy = 0, bodyEl = el.querySelector('.sheet-b');
    el.addEventListener('touchstart', function (e) {
      if (e.touches.length > 1 || e.target.closest('textarea, input, select')) { y0 = null; return; }
      if (!e.target.closest('.sheet-h') && bodyEl.scrollTop > 0) { y0 = null; return; }
      y0 = e.touches[0].clientY; dy = 0;
    }, { passive: true });
    el.addEventListener('touchmove', function (e) {
      if (y0 == null) return; dy = e.touches[0].clientY - y0;
      if (dy <= 0) { el.style.transform = ''; if (!e.target.closest('.sheet-h')) y0 = null; return; }
      e.preventDefault(); el.style.transition = 'none'; el.style.transform = 'translateY(' + dy + 'px)'; shade.style.opacity = String(Math.max(0.2, 1 - dy / 400));
    }, { passive: false });
    el.addEventListener('touchend', function () {
      if (y0 == null) return; y0 = null; el.style.transition = ''; el.style.transform = ''; shade.style.opacity = '';
      if (dy > 90) api.close(); dy = 0;
    });
    stack.push(api);
    setTimeout(function () { var f = el.querySelector('[autofocus]'); if (f) f.focus(); }, 340);
    return api;
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && stack.length) stack[stack.length - 1].close(); });

  /* ---------- тема и акцент: плавно ---------- */
  Z.theme = {
    get: function () { return { theme: Z.ls.get('kuking:theme', 'auto'), accent: Z.ls.get('kuking:accent', 'saffron') }; },
    apply: function (animate) {
      var t = Z.theme.get(), root = document.documentElement;
      var dark = t.theme === 'dark' || (t.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
      var go = function () {
        root.setAttribute('data-theme', dark ? 'dark' : 'light');
        if (t.accent && t.accent !== 'saffron') root.setAttribute('data-accent', t.accent); else root.removeAttribute('data-accent');
        var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(root).getPropertyValue('--bg').trim() || (dark ? '#1C120C' : '#FFF1DF');
      };
      if (!animate) return go();
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { document.startViewTransition(go); return; }
      root.classList.add('theming'); go(); setTimeout(function () { root.classList.remove('theming'); }, 420);
    },
    set: function (k, v) { Z.ls.set(k === 'theme' ? 'kuking:theme' : 'kuking:accent', v); Z.theme.apply(true); }
  };
  if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (Z.theme.get().theme === 'auto') Z.theme.apply(true); }); } catch (e) {}
  Z.theme.apply(false);
})();

/* «Скопировать» и «В Telegram» для списков продуктов */
(function () {
  'use strict';
  var Z = window.Z;
  var TG = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l8-6"/></svg>';
  var CP = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';
  Z.shareBtns = function (where) {
    return '<div class="share-row ' + (where === 'cook' ? 'share-cook' : '') + '"><button type="button" class="btn btn-soft btn-s" data-share="copy">' + CP + 'Скопировать</button><button type="button" class="btn btn-soft btn-s" data-share="tg">' + TG + 'В Telegram</button></div>';
  };
  function copy(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function (ok, no) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); } a.remove(); });
  }
  Z.copyText = function (t, ok) { copy(t).then(function () { Z.toast(ok || 'Скопировал'); }, function () { Z.toast('Не вышло скопировать'); }); };
  Z.shareList = function (how, title, lines, hash) {
    var text = title + '\n' + lines.join('\n').replace(/^\n+/, '\n');
    if (how === 'tg') {
      /* сначала приложение Telegram (tg://), если его нет — веб-версия через 1,5 с. Текст ещё и в буфер, чтобы вставить руками */
      copy(text).catch(function () {});
      var left = false, onHide = function () { left = true; };
      document.addEventListener('visibilitychange', onHide, { once: true }); window.addEventListener('blur', onHide, { once: true });
      /* в Telegram уходит только текст списка, без ссылки на сайт */
      location.href = 'tg://msg_url?url=' + encodeURIComponent(text);
      setTimeout(function () { if (!left && !document.hidden) { var w = window.open('https://t.me/share/url?url=' + encodeURIComponent(text), '_blank'); if (!w) Z.toast('Список скопирован — вставь в Telegram'); } }, 1500);
      return;
    }
    copy(text).then(function () { Z.toast('Скопировал список'); }, function () { Z.toast('Не вышло скопировать'); });
  };
})();

/* Уведомления без сервера: показывает само приложение через service worker.
   Работают, пока вкладка или приложение открыты (можно свёрнутыми). Закрыл полностью — молчат: без сервера иначе нельзя. */
(function () {
  'use strict';
  var Z = window.Z;
  Z.notify = function (title, body, tag) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted' || !Z.ls.get('kuking:push', null)) return;
      var o = { body: body || '', tag: tag || 'hrum', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', vibrate: [200, 100, 200] };
      if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(function (reg) { reg.showNotification(title, o); });
      else new Notification(title, o);
    } catch (e) {}
  };
  /* раз в минуту: пора начинать готовить (за время рецепта до «сажусь есть»), закупка в выбранный день в 10:00 */
  function hm(d) { return d.getHours() * 60 + d.getMinutes(); }
  function tick() {
    var D = Z.data; if (!D || !D.cfg) return;
    var now = new Date(), day = Z.today(), c = D.cfg() || {}, sent = Z.ls.get('kuking:nsent', {}) || {}, ids = D.dayIds ? D.dayIds(day) : [];
    if (c.cook && ids.length) {
      var p = String(c.cook).split(':'), eat = (+p[0]) * 60 + (+p[1] || 0);
      ids.forEach(function (id) {
        var r = D.byId(id); if (!r || (D.isCooked && D.isCooked(day, id))) return;
        var start = eat - (D.total(r) || 60), key = day + ':' + id;
        if (!sent[key] && hm(now) >= start - 10 && hm(now) < eat) { sent[key] = 1; Z.notify('Через 10 минут начинаем', r.title + ' — к ' + c.cook + '. Достань продукты.', 'cook-' + id); }
      });
    }
    if (c.shopDay != null && now.getDay() === +c.shopDay && hm(now) >= 600 && !sent['shop:' + day] && D.shopList) {
      var left = D.shopList().filter(function (x) { return !x.got && !x.home; }).length;
      sent['shop:' + day] = 1; if (left) Z.notify('Сегодня закупка', left + ' ' + Z.plural(left, 'позиция', 'позиции', 'позиций') + ' в списке.', 'shop');
    }
    Object.keys(sent).forEach(function (k) { if (k.slice(-10) < Z.addDays(day, -3) && k.indexOf(day) < 0 && /\d{4}-\d\d-\d\d/.test(k) && k.match(/\d{4}-\d\d-\d\d/)[0] < Z.addDays(day, -3)) delete sent[k]; });
    Z.ls.set('kuking:nsent', sent);
  }
  setInterval(tick, 60000); setTimeout(tick, 5000);
})();

/* отзыв одним текстом — чтобы вставить шефу в чат */
/* Промпт для картинки: вставить в ChatGPT / Gemini руками. Свой r.prompt в рецепте важнее, иначе собираем из названия и состава. */
Z.ART_STYLE = 'стиль «Хрум»: детализированная аппетитная рисованная иллюстрация, как обложка дорогой кулинарной книги. Крупный план, ракурс сверху или под 45°. ' +
  'Видны текстуры: хрустящая золотая корочка, блеск соуса и масла, капли, пар над горячим, сочный срез, крошки, мелкая зелень. Тёплый мягкий свет сбоку, глубокие тени, лёгкое размытие фона. ' +
  'Палитра бренда в фоне и посуде: тёмный чугун #1C120C, корка #F2A93B, перчик #E8452C, базилик #3F7A2A, корочка #8A4B1C, сливки #FFF1DF. Красивая подача: светлая тарелка, чугун, деревянная доска, льняная салфетка. ' +
  'Без людей, лиц, текста, букв, логотипов и водяных знаков (руки можно только в кадрах процесса). Формат 3:2, горизонтально.';
/* Все картинки рецепта по порядку: 1 — обложка, дальше кадры шагов (shots), в конце подача (serve.plates).
   Шаг без кадров — одна картинка по названию шага. Номер = номер картинки в промпте, по нему кладём файлы в src. */
Z.artList = function (r) {
  var L = [], hasShots = (r.slides || []).some(function (s) { return s.shots && s.shots.length; });
  var ing = (r.ingredients || []).filter(function (i) { return (r.groups || [])[i.g || 0] !== 'Расходники'; }).slice(0, 8).map(function (i) { return i.name.replace(/\s*\(.*?\)/g, ''); });
  L.push({ src: r.photo, k: 'cover', d: r.prompt || ('Готовое блюдо «' + r.title + '»' + (r.tagline ? ': ' + r.tagline.replace(/\s·\s/g, '; ') : '') + '.' + (ing.length ? ' На тарелке: ' + ing.join(', ').toLowerCase() + '.' : '')) });
  (r.slides || []).forEach(function (s) {
    if (s.type === 'step') { if (s.shots && s.shots.length) s.shots.forEach(function (x) { L.push({ src: x.src, k: 'шаг «' + s.title + '»', d: x.cap.replace(/[.!]?$/, '.') }); }); else if (!hasShots) L.push({ k: 'шаг «' + s.title + '»', d: 'процесс на этом шаге: ' + s.title.toLowerCase() + '.' }); }
    if (s.type === 'serve') (s.plates || []).forEach(function (p) { L.push({ src: p.src, k: 'подача: ' + p.name, d: (p.shot || p.name).replace(/[.!]?$/, '.') }); });
  });
  if (!(r.slides || []).some(function (s) { return s.type === 'serve'; })) L.push({ k: 'подача', d: 'то же блюдо красиво подано на тарелке, готово к столу.' });
  return L;
};
Z.artPrompt = function (r) {
  if (!r) return '';
  /* часть картинок уже стоит — просим только недостающие; стоят все (или ни одной) — весь список */
  var all = Z.artList(r), need = all.filter(function (x) { return !x.src; }), L = need.length ? need : all;
  return 'Нарисуй ' + L.length + ' ' + Z.plural(L.length, 'кадр', 'кадра', 'кадров') + ' к рецепту «' + r.title + '», строго по порядку, в одном стиле. Делай все фотографии в одной генерации: одна картинка-сетка, в углу каждого кадра его номер.\n\n' +
    L.map(function (x, i) { return (i + 1) + '. ' + (x.k === 'cover' ? 'Обложка' : x.k.charAt(0).toUpperCase() + x.k.slice(1)) + '. ' + x.d; }).join('\n') +
    '\n\nОбщий ' + (r.artOnly ? Z.ART_STYLE.replace(', мелкая зелень', '').replace('базилик #3F7A2A', 'тёмно-зелёный #3F7A2A (только фон и посуда)') : Z.ART_STYLE).replace(/^./, function (c) { return c.toLowerCase(); }) + ' Продукты, посуда и цвета блюда одинаковые на всех картинках.' + (r.artOnly ? '\n\nВАЖНО: ' + r.artOnly : '');
};
Z.copyReview = function (id) {
  var D = Z.data, r = D.byId(id), v = D.review(id); if (!r || !v) return;
  Z.shareList('copy', 'Отзыв: ' + r.title + ' — ' + v.score + '/10', v.comment ? ['', v.comment] : []);
};
