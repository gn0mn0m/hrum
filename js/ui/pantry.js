/* «Дома» — самая простая кладовка: просто список того, что есть. Без количеств и сроков.
   Вписал — есть. Тапнул — кончилось. Список покупок сам не просит купить то, что дома. */
(function () {
  'use strict';
  var Z = window.Z, D = Z.data, E = Z.esc;
  var QUICK = ['Соль', 'Сахар', 'Перец чёрный', 'Масло растительное', 'Масло сливочное', 'Оливковое масло', 'Мука', 'Рис', 'Макароны', 'Яйца', 'Молоко', 'Лук', 'Чеснок', 'Соевый соус', 'Мёд', 'Уксус'];

  function render() {
    var P = D.pantry(), have = function (n) { return P.some(function (p) { return D.low(p.name) === D.low(n); }); };
    var h = '<header class="top"><h1 class="d1">Дома</h1>' + Z.settings.btn() + '</header>' +
      '<p class="muted" style="margin-top:6px">Что есть на кухне. Тапнул «кончилось» — продукт сам уходит в покупки.</p>' +
      '<form id="pf" class="row" style="margin-top:14px"><label class="sr" for="pin">Что есть дома</label><input id="pin" class="inp" placeholder="Молоко, яйца, сыр…" autocomplete="off" enterkeyhint="done"><button class="btn btn-act" aria-label="Добавить">' + Z.icon('plus') + '</button></form>';
    if (P.length) {
      var L = P.map(function (p, i) { return [p.name, i]; }).sort(function (a, b) { return a[0].localeCompare(b[0], 'ru'); });
      h += '<p class="grp">Есть · ' + P.length + ' <span class="muted" style="font-weight:400">— тапни, если кончилось</span></p><div class="pan-chips">' +
        L.map(function (x) { return '<button type="button" class="pan-chip" data-pout="' + x[1] + '">' + E(x[0]) + Z.icon('x', 'ico-s') + '</button>'; }).join('') + '</div>';
    } else h += '<div class="empty" style="padding:28px 0 8px"><p class="d3">Пока пусто</p><p>Впиши через запятую или тапни ниже.</p></div>';
    var Q = QUICK.filter(function (n) { return !have(n); });
    if (Q.length) h += '<p class="grp">Частое — тапни, если есть</p><div class="pan-chips">' + Q.map(function (n) { return '<button type="button" class="pan-chip pan-q" data-pq="' + E(n) + '">' + Z.icon('plus', 'ico-s') + E(n) + '</button>'; }).join('') + '</div>';
    return h;
  }
  function add(name) { name = String(name || '').trim(); if (!name) return; name = name.charAt(0).toUpperCase() + name.slice(1); D.shopDropExtra(name); D.pPut({ name: name, amount: null, unit: '', exp: null, noexp: true }); }
  function mount(el) {
    el.onclick = function (e) {
      var b;
      if ((b = e.target.closest('[data-pq]'))) { add(b.getAttribute('data-pq')); Z.haptic(6); return; }
      if ((b = e.target.closest('[data-pout]'))) { var i = +b.getAttribute('data-pout'), x = D.pDel(i); D.shopAddExtra(x.name); Z.haptic(8); Z.toast('«' + x.name + '» — в покупки', 'Вернуть', function () { D.pUndo(i, x); D.shopDropExtra(x.name); }); }
    };
    el.onsubmit = function (e) {
      if (e.target.id !== 'pf') return; e.preventDefault();
      var inp = el.querySelector('#pin'), v = inp.value; inp.value = '';
      v.split(/[,;\n]+/).forEach(add); Z.haptic(6);
      setTimeout(function () { var n = document.getElementById('pin'); if (n) n.focus(); }, 80);
    };
  }
  Z.screens.pantry = { render: render, mount: mount };
})();
