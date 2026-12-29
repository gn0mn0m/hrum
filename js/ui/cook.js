/* Готовка по шагам: продукты → посуда → шаги (один или двое поваров) → подача → «Приятного аппетита».
   Прогресс сверху как в сторис, свайпы, таймеры живут между шагами, экран не гаснет. */
(function () {
  'use strict';
  var Z = window.Z, D = Z.data, E = Z.esc;
  var C = null;            // текущая готовка
  var TM = Z.ls.get('kuking:timers5', {}) || {}; // таймеры: id → {label, total, left, endAt, run}
  function saveTM() { Z.ls.set('kuking:timers5', TM); }

  /* ---------- слайды ---------- */
  function slidesOf(r) {
    /* ужины-сценарии на двоих: «Меню вечера» и «Кто что делает» — до продуктов */
    var out = (r.slides || []).filter(function (s) { return (s.type === 'menu' || s.type === 'roles') && Z.duo; }).concat([{ type: 'shop', short: 'Продукты' }, { type: 'tools', short: 'Посуда' }]);
    (r.slides || []).forEach(function (s) { if (s.type === 'step' || s.type === 'serve' || (s.type === 'part' && r.parts)) out.push(s); });
    if (!out.some(function (s) { return s.type === 'serve'; })) out.push({ type: 'serve', title: 'Подача', points: [] });
    out.push({ type: 'final' });
    return out;
  }
  /* маленькие иконки посуды: по ключевому слову в названии */
  var TI = {
    pot: '<path d="M4 9h16v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M2 9h20M9 6h6"/>',
    pan: '<circle cx="10" cy="13" r="7"/><path d="M16.5 10.5L22 6"/>',
    blender: '<path d="M7 3h10l-2 11H9z"/><path d="M8 14h8v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"/>',
    oven: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="10" width="10" height="7" rx="1"/><path d="M7 6.5h.01M11 6.5h.01"/>',
    knife: '<path d="M3 21L15 9l3 3-3 3"/><path d="M15 9l5-5"/>',
    plate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c0-1 1-2 2-2M13 6c0-1 1-2 2-2"/>',
    rack: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 6v12M12 6v12M16 6v12M3 12h18"/>',
    masher: '<path d="M12 3v10"/><path d="M6 13h12v3H6zM7 16v4M12 16v4M17 16v4"/>',
    spoon: '<ellipse cx="7" cy="7" rx="4" ry="3" transform="rotate(45 7 7)"/><path d="M9.5 9.5L21 21"/>'
  };
  function toolIco(n) {
    n = String(n || '').toLowerCase();
    var k = /блендер/.test(n) ? 'blender' : /духовк/.test(n) ? 'oven' : /сковород/.test(n) ? 'pan' : /кастрюл|сотейник|ковш/.test(n) ? 'pot' : /доск|нож/.test(n) ? 'knife' :
      /тарелк/.test(n) ? 'plate' : /миск/.test(n) ? 'bowl' : /решётк|решетк|полотен/.test(n) ? 'rack' : /толкушк|сито/.test(n) ? 'masher' : /ложк|кисточк|лопатк/.test(n) ? 'spoon' : 'pot';
    return '<svg class="tool-ico" viewBox="0 0 24 24" aria-hidden="true">' + TI[k] + '</svg>';
  }
  function shopLines() {
    var r = C.r, out = [];
    (r.groups || ['Продукты']).forEach(function (gn, gi) {
      var items = (r.ingredients || []).filter(function (x) { return (x.g || 0) === gi; }); if (!items.length) return;
      out.push(''); out.push(gn + ':');
      items = items.filter(function (x) { return !C.st.have[x.id]; }); if (!items.length) { out.pop(); out.pop(); return; }
      items.forEach(function (x) { var qq = x.amount == null ? (x.unitText || '') : Z.fmtNum(D.scale(x, x.amount, C.g, r.baseGuests)) + ' ' + x.unit; out.push('— ' + x.name + (qq ? ' — ' + qq : '')); });
    });
    return out;
  }
  /* кто готовит: по умолчанию шеф и су-шеф, у рецепта с r.crew — столько колонок, сколько поваров */
  function crew(r) { return r.crew || [{ id: 'chef', name: 'Шеф' }, { id: 'sous', name: 'Су‑шеф' }]; }
  function duo(r) { return D.steps(r).some(function (s) { return s.lanes; }); }

  /* рецепт из частей (r.parts): заготовки заранее и готовка в день — переключатель, метка на шаге, счёт шагов внутри части */
  function partOf(s) { return (C.r.parts || []).filter(function (p) { return p.id === s.part; })[0] || null; }
  function partSw(s) {
    if (!C.r.parts) return '';
    return '<div class="part-sw" role="group" aria-label="Перейти к части">' + C.r.parts.map(function (p) { return '<button type="button" data-part="' + E(p.id) + '" aria-pressed="' + (s.part === p.id) + '"><b>' + E(p.name) + '</b><small>' + E(p.when) + '</small></button>'; }).join('') + '</div>';
  }
  function q(t) { return D.rich(C.r, t, C.g); }
  function acts(list, lane) {
    return '<ol class="acts">' + (list || []).map(function (a, i) {
      var key = C.idx + ':' + lane + ':' + i, on = !!C.st.done[key];
      return '<li><button type="button" class="act" role="checkbox" aria-checked="' + on + '" data-act="' + key + '"><span>' + q(a.t) + (a.tool ? '<span class="tool-n">' + E(a.tool) + '</span>' : '') + '</span></button>' + (a.art && Z.duo ? Z.duo.schemes([a]) : '') + '</li>'; /* art — схема прямо под пунктом */
    }).join('') + '</ol>';
  }
  function timersOf(s) {
    var out = [];
    (function walk(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (o.timer && o.timer.min) out.push(o.timer); Object.keys(o).forEach(function (k) { if (k !== 'timer') walk(o[k]); }); })(s.both || s.lanes || s.items || []);
    return out;
  }
  function timerHTML(t) {
    var id = C.r.id + ':' + t.id, x = TM[id], total = t.min * 60, left = x ? leftOf(x) : total;
    return '<div class="timer" data-timer="' + E(id) + '" data-min="' + t.min + '" data-label="' + E(t.label || 'Таймер') + '">' +
      '<div class="ring' + (left <= 10 && x ? ' end' : '') + '"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="52" fill="none" stroke-width="8"/><circle class="fg" cx="60" cy="60" r="52" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="' + (326.7 * (1 - left / total)) + '"/></svg><span class="t' + (total >= 3600 ? ' t-long' : '') + '" role="timer" aria-live="off">' + mmss(left) + '</span></div>' +
      '<div class="timer-b"><b>' + E(t.label || 'Таймер') + ', ' + t.min + ' мин</b>' +
      '<button type="button" class="btn btn-act" data-t="toggle">' + (x && x.run ? 'Пауза' : x && left === 0 ? 'Заново' : x && left < total ? 'Продолжить' : 'Старт') + '</button>' +
      '<div class="row"><button type="button" class="btn btn-soft btn-s" data-t="reset">Сброс</button><button type="button" class="btn btn-soft btn-s" data-t="stop">Стоп</button></div></div></div>';
  }
  function slideHTML(s, i) {
    var r = C.r, h = '';
    if (s.type === 'menu') {
      h += '<h2 class="d2">Меню вечера</h2>' + partSw(s) + Z.duo.menu(r);
    } else if (s.type === 'part') {
      var pt = partOf(s) || {};
      h += partSw(s) + '<p class="part-when">' + E(pt.when || '') + '</p><h2 class="d2">' + E(pt.name || '') + '</h2>' + (s.head ? '<p class="part-head">' + E(s.head) + '</p>' : '') + '<ol class="serve-pts">' + (s.points || []).map(function (p) { return '<li>' + q(p) + '</li>'; }).join('') + '</ol>';
    } else if (s.type === 'roles') {
      h += '<h2 class="d2">Кто что делает</h2><p class="small" style="color:var(--cook-muted);margin-top:6px">' + (r.crew ? '' : 'Решите, кто шеф, а кто су-шеф. ') + 'Дальше каждый смотрит свою колонку.</p>' + Z.duo.roles(r);
    } else if (s.type === 'shop') {
      h += '<h2 class="d2">Продукты</h2><p class="small" style="color:var(--cook-muted);margin-top:6px">Отметь, что уже на столе. ' + C.g + ' ' + Z.plural(C.g, 'порция', 'порции', 'порций') + '.</p>' + Z.shareBtns('cook');
      (r.groups || ['Продукты']).forEach(function (gn, gi) {
        var items = (r.ingredients || []).filter(function (x) { return (x.g || 0) === gi; }); if (!items.length) return;
        h += '<p class="grp" style="color:var(--cook-muted)">' + E(gn) + '</p><ul class="list">' + items.map(function (x) {
          var on = !!C.st.have[x.id], qq = x.amount == null ? (x.unitText || '') : Z.fmtNum(D.scale(x, x.amount, C.g, r.baseGuests)) + ' ' + x.unit;
          return '<li><button type="button" class="chk" role="checkbox" aria-checked="' + on + '" data-have="' + E(x.id) + '" style="color:inherit"><span class="chk-box" style="background:' + (on ? 'var(--act)' : 'transparent') + ';border-color:' + (on ? 'var(--act)' : 'var(--cook-line)') + '"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="chk-name" style="' + (on ? 'color:var(--cook-muted)' : '') + '">' + E(x.name) + (D.pFind(x.name) ? ' <small style="color:var(--act)">из кладовки</small>' : '') + '</span><span class="chk-q" style="color:var(--cook-muted)">' + E(qq) + '</span></button></li>';
        }).join('') + '</ul>';
      });
    } else if (s.type === 'tools') {
      h += '<h2 class="d2">Посуда</h2><p class="small" style="color:var(--cook-muted);margin-top:6px">Тапни, что уже достал.</p>';
      (r.tools || []).forEach(function (z) {
        h += '<p class="grp" style="color:var(--cook-muted)">' + E(z.zone) + '</p><div class="tools" style="margin-top:8px">' + (z.items || []).map(function (t) {
          var on = !!C.st.tools[t.id];
          return '<button type="button" class="tool" data-tool="' + E(t.id) + '" aria-pressed="' + on + '" style="background:' + (on ? 'var(--act)' : 'var(--cook-soft)') + ';border-color:' + (on ? 'var(--act)' : 'var(--cook-line)') + ';color:' + (on ? 'var(--act-ink)' : 'var(--cook-ink)') + '">' + toolIco(t.name) + '<b style="color:inherit">' + E(t.name) + '</b><small style="color:inherit;opacity:.8">' + E(t.use || '') + '</small></button>';
        }).join('') + '</div>';
      });
    } else if (s.type === 'step') {
      var sp = partOf(s); if (sp) h += '<p class="part-tag part-' + E(sp.id) + '">' + E(sp.name) + '</p>';
      h += '<p class="small" style="color:var(--cook-muted)">' + E([s.time, s.dur].filter(Boolean).join(', ')) + '</p><h2 class="d2" style="margin-top:4px">' + E(s.title) + '</h2>';
      if (s.sync) h += '<div class="sync"><b>' + (r.crew ? (s.lanes ? 'Важно всем' : 'Важно') : 'Порядок для двоих') + '</b><p>' + q(s.sync) + '</p></div>';
      if (s.lanes) {
        h += '<div class="seg" role="tablist" aria-label="Чей план">' + [['both', r.crew ? 'Все' : 'Оба']].concat(crew(r).map(function (w) { return [w.id, w.name]; })).map(function (x) { return '<button type="button" role="tab" data-who="' + x[0] + '" aria-selected="' + (C.who === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
        if (s.both && s.both.length) h += acts(s.both, 'b');
        /* широкий экран: обе колонки рядом всегда; телефон: вкладки «Оба / Шеф / Су‑шеф» */
        h += '<div class="lanes w-' + C.who + ' lanes-' + crew(r).length + '">' + crew(r).map(function (w, wi) { return '<section class="lane l-' + w.id + (wi ? ' sous' : '') + (C.who !== 'both' && C.who !== w.id ? ' lane-off' : '') + '"><h3>' + E(w.name) + (w.role ? ' <small>' + E(w.role) + '</small>' : '') + '</h3>' + acts(s.lanes[w.id], { chef: 'c', sous: 's' }[w.id] || w.id) + '</section>'; }).join('') + '</div>';
        if (C.who !== 'both') h += '<p class="small mate" style="color:var(--cook-muted);margin-top:10px">' + crew(r).filter(function (w) { return w.id !== C.who; }).map(function (w) { return (r.crew ? E(w.name) + ' сейчас: ' : 'У напарника сейчас: ') + E((s.lanes[w.id] || []).map(function (a) { return Z.plain(a.t).split(/[.:]/)[0]; }).join('; ')) + '.'; }).join('<br>') + '</p>';
      } else h += acts(s.both || s.items || [], 'b');
      if (s.look && s.look.length) h += '<div class="look"><b>' + E(s.lookTitle || 'Как понять, что готово') + '</b><ul>' + s.look.map(function (x) { return '<li>' + q(x) + '</li>'; }).join('') + '</ul></div>';
      if (s.schemes && Z.duo) h += Z.duo.schemes(s.schemes);
      if (s.shots && Z.duo) h += Z.duo.shots(s.shots);
      if (Z.guides) { var gl = Z.guides.find([].concat(s.both || [], s.lanes ? crew(r).reduce(function (a, w) { return a.concat(s.lanes[w.id] || []); }, []) : []).map(function (a) { return a.t; }).join(' ') + ' ' + s.title); if (gl.length) h += '<div class="guide-links">' + gl.slice(0, 3).map(function (g) { return '<button type="button" class="guide-link" data-guide="' + g.id + '">' + E(g.t) + '</button>'; }).join('') + '</div>'; }
      h += timersOf(s).map(timerHTML).join('');
      if (s.joke) h += '<p class="joke">' + E(s.joke) + '</p>';
    } else if (s.type === 'serve') {
      if (s.plates && Z.duo) { h += '<p class="small" style="color:var(--cook-muted)">' + E(s.time || '') + '</p><h2 class="d2" style="margin-top:4px">' + E(s.title || 'Подача') + '</h2>' + Z.duo.plates(r, C.g); return '<div class="slide" data-i="' + i + '">' + h + '</div>'; }
      h += '<h2 class="d2">Подача</h2>' + Z.img.html(r, 'serve-ph');
      if ((s.dishes || []).length) h += '<p class="small" style="color:var(--cook-muted);margin-top:12px">' + E(s.dishes.join(', ')) + '</p>';
      h += '<ol class="serve-pts">' + (s.points || []).map(function (p) { return '<li>' + q(p) + '</li>'; }).join('') + '</ol>';
    } else if (s.type === 'final') {
      h += '<div class="final"><p class="big">Приятного<br>аппетита</p><p style="margin-top:18px;color:var(--cook-muted)">Как вышло? Оценка поможет подобрать следующее блюдо.</p>' +
        '<div class="scale" style="margin-top:16px">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { var v = D.review(r.id); return '<button type="button" data-rate="' + n + '" aria-pressed="' + (!!v && v.score === n) + '" style="background:var(--cook-soft);border-color:var(--cook-line);color:var(--cook-ink)">' + n + '</button>'; }).join('') + '</div>' +
        '<textarea class="inp rv-c" id="ckrv" rows="2" placeholder="Пару слов: что зашло, что нет" style="margin-top:12px;background:var(--cook-soft);color:var(--cook-ink);border-color:var(--cook-line)">' + E((D.review(r.id) || {}).comment || '') + '</textarea>' +
        '<button type="button" class="btn btn-act btn-wide" data-finish style="margin-top:18px">Готово</button></div>';
    }
    var full = s.type === 'shop' ? (r.ingredients || []).every(function (x) { return C.st.have[x.id]; }) : s.type === 'tools' ? allTools().every(function (id) { return C.st.tools[id]; }) : false;
    return '<div class="slide' + (full ? ' all-set' : '') + '" data-i="' + i + '">' + h + '</div>';
  }
  function allTools() { var a = []; (C.r.tools || []).forEach(function (z) { (z.items || []).forEach(function (x) { a.push(x.id); }); }); return a; }

  /* ---------- каркас ---------- */
  /* на весь экран: Chrome, Safari на маке, Android; на iPhone API нет — кнопку не показываем */
  function FS() { var d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen); }
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function fsToggle() {
    var d = document.documentElement;
    if (fsOn()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    var p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (p && p.catch) p.catch(function () {});
  }
  function shell() {
    var el = document.createElement('div'); el.className = 'cook'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Готовка: ' + C.r.title);
    el.innerHTML = '<div class="cook-in"><div class="prog" role="tablist" aria-label="Шаги"></div>' +
      '<div class="cook-top">' + (FS() ? '<button type="button" class="icon-btn ck-fs" data-fs aria-label="На весь экран"><svg class="ico" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>' : '') + '<span id="ckPos"></span><button type="button" class="icon-btn" data-close aria-label="Закрыть готовку">' + Z.icon('x') + '</button></div>' +
      '<div class="tdock" id="tdock"></div><div class="slides" id="slides"></div>' +
      '<div class="cook-nav"><button type="button" class="prev" data-prev aria-label="Назад">' + Z.icon('back') + '</button><button type="button" class="next" data-next></button></div></div>';
    return el;
  }
  function prog() {
    var p = C.el.querySelector('.prog');
    p.innerHTML = C.sl.map(function (s, i) {
      return '<button type="button" role="tab" aria-label="' + E(s.short || s.title || (s.type === 'final' ? 'Финал' : 'Шаг ' + (i + 1))) + '" aria-selected="' + (i === C.idx) + '" data-go="' + i + '" class="' + (i < C.idx ? 'done' : i === C.idx ? 'cur' : '') + (s.type === 'part' ? ' part-start' : '') + '"><span><i></i></span></button>';
    }).join('');
  }
  function navTxt() {
    var n = C.sl[C.idx + 1];
    C.el.querySelector('[data-next]').textContent = !n ? 'Закрыть' : n.type === 'final' ? 'Готово' : 'Дальше: ' + (n.short || n.title || 'подача').toLowerCase();
    C.el.querySelector('[data-prev]').disabled = C.idx === 0;
    C.el.querySelector('[data-prev]').style.opacity = C.idx === 0 ? .35 : 1;
    var cur = C.sl[C.idx], cp = partOf(cur), st = C.sl.filter(function (s) { return s.type === 'step' && (!cp || s.part === cur.part); }), si = st.indexOf(cur);
    C.el.querySelector('#ckPos').textContent = si >= 0 ? (cp ? cp.name + ': шаг ' : 'Шаг ') + (si + 1) + ' из ' + st.length : C.r.title;
  }
  function show(i, dir) {
    i = Math.max(0, Math.min(C.sl.length - 1, i));
    var box = C.el.querySelector('#slides');
    /* быстрые нажатия: уходящие слайды убираем сразу, текущим считаем последний — ничего не накладывается */
    box.querySelectorAll('.slide.leave-l, .slide.leave-r').forEach(function (x) { x.remove(); });
    var all = box.querySelectorAll('.slide'); for (var q = 0; q < all.length - 1; q++) all[q].remove();
    var old = box.querySelector('.slide'); if (old) old.classList.remove('enter-r', 'enter-l');
    var fromFinal = !!old && C.idx === C.sl.length - 1; // при открытии готовки сразу на финале — тоже салют
    C.idx = i; C.st.idx = i; save();
    var w = document.createElement('div'); w.innerHTML = slideHTML(C.sl[i], i); var nw = w.firstChild;
    if (old && dir) {
      old.classList.add(dir > 0 ? 'leave-l' : 'leave-r'); nw.classList.add(dir > 0 ? 'enter-r' : 'enter-l');
      setTimeout(function () { if (old.parentNode) old.remove(); nw.classList.remove('enter-r', 'enter-l'); }, 360);
    } else if (old) old.remove();
    box.appendChild(nw); prog(); navTxt(); Z.img.paint(); dock();
    if (C.sl[i].type === 'final' && !fromFinal) Z.fireworks();
  }
  function save() { Z.ls.set('kuking:cook5:' + C.r.id, C.st); }

  /* ---------- таймеры: по времени окончания, переживают сворачивание ---------- */
  function leftOf(x) { return Math.max(0, Math.round(x.run ? (x.endAt - Date.now()) / 1000 : x.left)); }
  function mmss(s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(ss).padStart(2, '0'); }
  function tAct(node, a) {
    var id = node.getAttribute('data-timer'), total = +node.getAttribute('data-min') * 60, x = TM[id];
    if (a === 'toggle') {
      if (!x) x = TM[id] = { label: node.getAttribute('data-label'), total: total, left: total, run: false, rid: C.r.id };
      if (x.run) { x.left = leftOf(x); x.run = false; } else { if (x.left <= 0) x.left = total; x.endAt = Date.now() + x.left * 1000; x.run = true; x.rang = false; unlockAudio(); }
    } else if (a === 'reset') { if (x) { x.left = total; x.run = false; x.rang = false; } }
    else if (a === 'stop') { delete TM[id]; stopAlarm(); }
    saveTM(); repaintTimer(node); dock(); Z.haptic(8);
  }
  function repaintTimer(node) {
    var id = node.getAttribute('data-timer'), total = +node.getAttribute('data-min') * 60, x = TM[id], left = x ? leftOf(x) : total;
    node.querySelector('.t').textContent = mmss(left);
    node.querySelector('.fg').setAttribute('stroke-dashoffset', 326.7 * (1 - left / total));
    node.querySelector('.ring').classList.toggle('end', !!x && left <= 10);
    node.querySelector('[data-t="toggle"]').textContent = x && x.run ? 'Пауза' : x && left === 0 ? 'Заново' : x && left < total ? 'Продолжить' : 'Старт';
  }
  function dock() {
    if (!C) return; var d = C.el.querySelector('#tdock');
    var shown = {}; C.el.querySelectorAll('.slide [data-timer]').forEach(function (n) { shown[n.getAttribute('data-timer')] = 1; });
    d.innerHTML = Object.keys(TM).filter(function (id) { return !shown[id] && (TM[id].run || leftOf(TM[id]) === 0); }).map(function (id) { var x = TM[id], l = leftOf(x); return '<button type="button" class="tpill' + (l <= 10 ? ' end' : '') + '" data-tpill="' + E(id) + '" aria-label="' + E(x.label) + ', осталось ' + mmss(l) + '">' + E(x.label) + ' ' + mmss(l) + '</button>'; }).join('');
  }
  setInterval(function () {
    var ring = false;
    Object.keys(TM).forEach(function (id) { var x = TM[id]; if (x.run && leftOf(x) <= 0 && !x.rang) { x.rang = true; x.run = false; x.left = 0; saveTM(); ring = x; } });
    if (ring) alarm(ring);
    if (!C) return;
    C.el.querySelectorAll('.slide [data-timer]').forEach(repaintTimer);
    dock();
  }, 250);
  var actx = null, beepT = null;
  function unlockAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {} }
  function beep() { if (!actx) return; try { [0, .25, .5].forEach(function (d) { var o = actx.createOscillator(), g = actx.createGain(); o.type = 'square'; o.frequency.value = 880; g.gain.setValueAtTime(.0001, actx.currentTime + d); g.gain.exponentialRampToValueAtTime(.25, actx.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d + .18); o.connect(g); g.connect(actx.destination); o.start(actx.currentTime + d); o.stop(actx.currentTime + d + .2); }); } catch (e) {} }
  function alarm(x) {
    try { if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 600]); } catch (e) {}
    beep(); var n = 0; clearInterval(beepT); beepT = setInterval(function () { if (++n > 5) return clearInterval(beepT); beep(); }, 1500);
    Z.toast(x.label + ': время вышло', 'Стоп', stopAlarm);
    if (Z.notify) Z.notify(x.label + ': время вышло', 'Возвращайся к плите.', 'timer');
  }
  function stopAlarm() { clearInterval(beepT); try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {} }

  /* всё отмечено: карточки подпрыгивают, по центру плашка с полоской, через 2,2 с — следующий шаг */
  function allSet(title, sub, scope) {
    if (!C) return; var at = C.idx;
    scope.classList.add('all-set'); Z.haptic([10, 40, 10]);
    var ov = document.createElement('div'); ov.className = 'go-ov';
    ov.innerHTML = '<b>' + E(title) + '</b><span>' + E(sub) + '</span><i><u></u></i>';
    document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('on'); });
    setTimeout(function () { ov.classList.remove('on'); setTimeout(function () { ov.remove(); }, 400); if (C && C.idx === at && at < C.sl.length - 1) show(at + 1, 1); }, 2200);
  }

  /* ---------- открыть / закрыть ---------- */
  var wake = null;
  function open(id, day) {
    var r = D.byId(id); if (!r) return;
    if (r.lite) { Z.toast('Загружаю рецепт…'); D.loadFull(id).then(function () { open(id, day); }, function () { Z.toast('Не загрузилось, проверь интернет'); }); return; }
    var st = Z.ls.get('kuking:cook5:' + id, null) || {};
    st.have = st.have || {}; st.tools = st.tools || {}; st.done = st.done || {};
    if (!st.at || Date.now() - st.at > 12 * 3600e3) st = { have: {}, tools: {}, done: {}, idx: 0 };
    (r.ingredients || []).forEach(function (x) { if (D.pFind(x.name) && st.have[x.id] == null) st.have[x.id] = 1; }); // что есть в кладовке — сразу отмечено
    st.at = Date.now();
    var g = day ? D.guestsFor(day, id) : Z.portions(r);
    C = { r: r, day: day || Z.today(), g: g, sl: slidesOf(r), st: st, idx: Math.min(st.idx || 0, 999), who: Z.ls.get('kuking:who5', 'both') };
    C.idx = Math.min(C.idx, C.sl.length - 1);
    if (!crew(r).some(function (w) { return w.id === C.who; })) C.who = 'both';
    C.el = shell(); document.body.appendChild(C.el); document.body.style.overflow = 'hidden';
    history.pushState({ cook: 1 }, '', location.hash);
    show(C.idx, 0); bind();
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () {}); } catch (e) {}
  }
  function close(fromPop) {
    if (!C) return; var el = C.el; C = null; if (fsOn()) fsToggle();
    el.style.transition = 'opacity .2s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 200);
    document.body.style.overflow = '';
    try { if (wake) wake.release(); } catch (e) {} wake = null;
    if (!fromPop) history.back();
    Z.emit('change');
  }
  window.addEventListener('popstate', function () { if (C) close(true); });
  document.addEventListener('visibilitychange', function () { if (C && !document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () {}); });

  function bind() {
    var el = C.el;
    el.onclick = function (e) {
      var b;
      if (e.target.closest('[data-close]')) return close();
      if (e.target.closest('[data-fs]')) { fsToggle(); return; }
      if ((b = e.target.closest('[data-cg]'))) { C.g = Math.max(1, Math.min(16, C.g + +b.getAttribute('data-cg'))); if (!C.day || C.day === Z.today()) Z.ls.set('kuking:g5:' + C.r.id, C.g); Z.haptic(6); show(C.idx, 0); return; }
      if ((b = e.target.closest('[data-share]'))) { Z.shareList(b.getAttribute('data-share'), C.r.title + ' · ' + C.g + ' ' + Z.plural(C.g, 'порция', 'порции', 'порций'), shopLines(), '#/r/' + encodeURIComponent(C.r.id)); return; }
      if (e.target.closest('[data-next]')) { Z.haptic(6); if (C.idx >= C.sl.length - 1) return finish(); return show(C.idx + 1, 1); }
      if (e.target.closest('[data-prev]')) { Z.haptic(6); return show(C.idx - 1, -1); }
      if ((b = e.target.closest('[data-part]'))) { var pid = b.getAttribute('data-part'), pi = C.sl.map(function (s) { return s.type === 'part' ? s.part : ''; }).indexOf(pid); Z.haptic(6); if (pi >= 0 && pi !== C.idx) show(pi, pi > C.idx ? 1 : -1); return; }
      if ((b = e.target.closest('[data-go]'))) { var i = +b.getAttribute('data-go'); if (i !== C.idx) show(i, i > C.idx ? 1 : -1); return; }
      if ((b = e.target.closest('[data-have]'))) { var k = b.getAttribute('data-have'); C.st.have[k] = !C.st.have[k]; save(); if (!C.st.have[k]) { var sl0 = b.closest('.slide'); if (sl0) sl0.classList.remove('all-set'); } b.setAttribute('aria-checked', !!C.st.have[k]); b.querySelector('.chk-name').style.color = C.st.have[k] ? 'var(--cook-muted)' : ''; b.querySelector('.chk-box').style.background = C.st.have[k] ? 'var(--act)' : 'transparent'; b.querySelector('.chk-box').style.borderColor = C.st.have[k] ? 'var(--act)' : 'var(--cook-line)'; Z.haptic(5);
        if (C.st.have[k] && (C.r.ingredients || []).every(function (x) { return C.st.have[x.id]; })) allSet('Всё на столе', 'Продукты собраны, едем дальше', b.closest('.slide') || C.el); return; }
      if ((b = e.target.closest('[data-tool]'))) { var t = b.getAttribute('data-tool'), on = !C.st.tools[t]; C.st.tools[t] = on; save(); if (!on) { var sl1 = b.closest('.slide'); if (sl1) sl1.classList.remove('all-set'); } b.setAttribute('aria-pressed', on); b.style.background = on ? 'var(--act)' : 'var(--cook-soft)'; b.style.borderColor = on ? 'var(--act)' : 'var(--cook-line)'; b.style.color = on ? 'var(--act-ink)' : 'var(--cook-ink)'; Z.haptic(5);
        var all = []; (C.r.tools || []).forEach(function (z) { (z.items || []).forEach(function (x) { all.push(x.id); }); });
        if (on && all.every(function (id) { return C.st.tools[id]; })) allSet('Посуда на месте', 'Погнали готовить', b.closest('.slide') || C.el); return; }
      if ((b = e.target.closest('[data-act]'))) { var a = b.getAttribute('data-act'); C.st.done[a] = !C.st.done[a]; save(); b.setAttribute('aria-checked', !!C.st.done[a]); Z.haptic(5); return; }
      if ((b = e.target.closest('[data-who]'))) { C.who = b.getAttribute('data-who'); Z.ls.set('kuking:who5', C.who); show(C.idx, 0); return; }
      if ((b = e.target.closest('[data-t]'))) { tAct(b.closest('[data-timer]'), b.getAttribute('data-t')); return; }
      if ((b = e.target.closest('[data-tpill]'))) { var id = b.getAttribute('data-tpill'); for (var j = 0; j < C.sl.length; j++) if (timersOf(C.sl[j]).some(function (x) { return C.r.id + ':' + x.id === id; })) { show(j, j > C.idx ? 1 : -1); break; } if (leftOf(TM[id]) === 0) { delete TM[id]; saveTM(); stopAlarm(); } return; }
      if ((b = e.target.closest('[data-rate]'))) { D.rate(C.r.id, +b.getAttribute('data-rate'), (C.el.querySelector('#ckrv') || {}).value || ''); C.el.querySelectorAll('[data-rate]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); x.style.background = x === b ? 'var(--act)' : 'var(--cook-soft)'; x.style.color = x === b ? 'var(--act-ink)' : 'var(--cook-ink)'; }); Z.haptic(8); return; }
      if (e.target.closest('[data-finish]')) finish();
    };
    /* свайп по слайду */
    var x0 = null, y0 = null, box = el.querySelector('#slides');
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 == null || !C) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0 && C.idx < C.sl.length - 1) show(C.idx + 1, 1); else if (dx > 0 && C.idx > 0) show(C.idx - 1, -1); }
    }, { passive: true });
    el.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(C.idx + 1, 1); else if (e.key === 'ArrowLeft') show(C.idx - 1, -1); else if (e.key === 'Escape') close(); });
    el.tabIndex = -1; el.focus();
  }
  function finish() {
    var rv = C.el.querySelector('#ckrv'), vv = D.review(C.r.id); if (rv && vv && rv.value.trim() !== (vv.comment || '')) D.rate(C.r.id, vv.score, rv.value.trim());
    var r = C.r, day = C.day;
    if (D.dayIds(day).indexOf(r.id) >= 0 && !D.isCooked(day, r.id)) D.setCooked(day, r.id, true);
    else if (!D.dayIds(day).length || D.dayIds(day).indexOf(r.id) < 0) { D.planAdd(day, r.id, C.g); D.setCooked(day, r.id, true); }
    Z.ls.del('kuking:cook5:' + r.id);
    Object.keys(TM).forEach(function (id) { if (TM[id].rid === r.id && !TM[id].run) delete TM[id]; }); saveTM();
    close();
    Z.toast('Приготовлено. Красавцы.');
  }

  /* ---------- фейерверк: каждый раз на финале, 4,5 секунды, крупные залпы ---------- */
  Z.fireworks = function () {
    var cv = document.getElementById('confetti'); if (!cv) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = ['#E8772E', '#FFD089', '#F2A66B', '#8FC27F', '#FFFFFF', '#FF6B4A'], P = [], t0 = performance.now(), dur = reduce ? 1500 : 4500, shots = reduce ? 1 : 9;
    function burst(x, y, n, sp) { for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, v = sp * (0.4 + Math.random() * 0.8); P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 1, c: cols[i % cols.length], s: 2 + Math.random() * 3.5, conf: Math.random() < .35, rot: Math.random() * 6 }); } }
    var fired = 0;
    (function frame(now) {
      var t = now - t0;
      while (fired < shots && t > fired * (dur * 0.62 / shots)) { burst(W * (0.15 + Math.random() * 0.7), H * (0.15 + Math.random() * 0.35), 90 + Math.random() * 60, 6 + Math.random() * 4); fired++; }
      g.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.vx *= 0.985; p.vy = p.vy * 0.985 + (p.conf ? 0.06 : 0.1); p.x += p.vx; p.y += p.vy; p.life -= p.conf ? 0.004 : 0.009; p.rot += 0.2;
        if (p.life <= 0) return; g.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4)); g.fillStyle = p.c;
        if (p.conf) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.s, -p.s / 2, p.s * 2.2, p.s); g.restore(); }
        else { g.beginPath(); g.arc(p.x, p.y, p.s * 0.8, 0, 7); g.fill(); }
      });
      P = P.filter(function (p) { return p.life > 0 && p.y < H + 20; });
      if (t < dur + 2500 && (P.length || fired < shots)) requestAnimationFrame(frame); else g.clearRect(0, 0, W, H);
    })(t0);
    try { if (navigator.vibrate) navigator.vibrate([20, 40, 20]); } catch (e) {}
  };

  Z.cook = { open: open, close: close, active: function () { return !!C; } };
})();
