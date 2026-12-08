/* Иллюстрации «Хрум» для ужина на двоих: плоские сцены сверху, палитра бренда, без шума и градиентов.
   Z.duoArt[имя]() → строка <svg>. Имена — в shots[].art рецепта и r.art (обложка). */
(function () {
  'use strict';
  var Z = window.Z;
  var C = { ink: '#1C120C', gold: '#F2A93B', gold2: '#D98E2B', crust: '#8A4B1C', cream: '#FFF1DF', plate: '#FFFAF3', rim: '#EFDCC3',
    basil: '#3F7A2A', leaf: '#5E9E3A', leaf2: '#86BF52', pepper: '#E8452C', pepper2: '#B8301C', shade: 'rgba(28,18,12,.16)', aub: '#4A2457', flesh: '#F3E6C4' };
  function svg(bg, body) { return '<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="400" height="260" fill="' + bg + '"/>' + body + '</svg>'; }
  function f(n) { return Math.round(n * 10) / 10; }
  function circ(x, y, r, c, ex) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + c + '"' + (ex || '') + '/>'; }
  function sh(x, y, r) { return circ(x + 5, y + 7, r, C.shade); }
  /* ровный «узор крошек» по золотому аппетитному гиду, без случайности */
  function dots(x, y, r, c, n) { var h = ''; for (var i = 0; i < n; i++) { var a = i * 2.39996, d = r * Math.sqrt((i + .5) / n); h += circ(x + Math.cos(a) * d, y + Math.sin(a) * d, r / 14 + 0.6, c); } return h; }
  function plate(x, y, r) { return sh(x, y, r) + circ(x, y, r, C.plate) + circ(x, y, r * .78, 'none', ' stroke="' + C.rim + '" stroke-width="2"'); }
  function leafP(l, w) { return 'M0 0C' + f(l * .25) + ' ' + f(-w) + ' ' + f(l * .75) + ' ' + f(-w) + ' ' + l + ' 0C' + f(l * .75) + ' ' + w + ' ' + f(l * .25) + ' ' + w + ' 0 0Z'; }
  function leaf(x, y, l, w, rot, c) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + rot + ')"><path d="' + leafP(l, w) + '" fill="' + (c || C.leaf) + '"/><path d="M3 0H' + f(l - 4) + '" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/></g>'; }
  function rocket(x, y, s, rot) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + rot + ') scale(' + s + ')"><path d="M0 0C6-5 8-11 14-8 13-14 20-16 24-11 26-17 34-17 36-10 40-14 47-11 46-4 50 0 46 4 46 4 47 11 40 14 36 10 34 17 26 17 24 11 20 16 13 14 14 8 8 11 6 5 0 0Z" fill="' + C.basil + '"/><path d="M2 0H44" stroke="#fff" stroke-opacity=".4" stroke-width="1.4"/></g>'; }
  function tomato(x, y, r, half) {
    if (half) return circ(x + 2, y + 3, r, C.shade) + circ(x, y, r, C.pepper) + circ(x, y, r * .72, '#F7735A') + circ(x - r * .3, y - r * .1, r * .16, '#FFD9A8') + circ(x + r * .25, y + r * .25, r * .16, '#FFD9A8') + circ(x + r * .2, y - r * .35, r * .14, '#FFD9A8');
    return circ(x + 2, y + 3, r, C.shade) + circ(x, y, r, C.pepper) + circ(x - r * .35, y - r * .35, r * .25, '#fff', ' opacity=".55"') +
      '<path d="M' + f(x) + ' ' + f(y - r * .55) + 'l3 3 4-1-3 3 1 4-3-3-4 1 3-3z" fill="' + C.basil + '"/>';
  }
  function aubRaw(x, y, r) { return sh(x, y, r) + circ(x, y, r, C.aub) + circ(x, y, r - 3.5, C.flesh) + dots(x, y, r * .55, '#D8C08C', 9); }
  function aubGold(x, y, r, glaze) { return sh(x, y, r) + circ(x, y, r, C.gold2) + circ(x, y, r - 3, C.gold) + dots(x, y, r - 5, '#FFD27A', 14) + dots(x + 1, y + 1, r - 6, C.gold2, 8) +
    (glaze ? circ(x, y, r - 4, '#A9561A', ' opacity=".55"') + '<path d="M' + f(x - r * .5) + ' ' + f(y - r * .2) + 'A' + f(r * .6) + ' ' + f(r * .6) + ' 0 0 1 ' + f(x + r * .1) + ' ' + f(y - r * .6) + '" stroke="#FFE3A6" stroke-width="3" stroke-linecap="round" fill="none"/>' : ''); }
  /* кубик баклажана: raw — мякоть с полоской кожи, gold — жареный, glaze — в мисо-мёде */
  function cube(x, y, z, rot, kind) {
    var h = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + rot + ')">', r = z * .22;
    h += '<rect x="' + f(-z / 2 + 3) + '" y="' + f(-z / 2 + 4) + '" width="' + z + '" height="' + z + '" rx="' + f(r) + '" fill="' + C.shade + '"/>';
    if (kind === 'raw') h += '<rect x="' + f(-z / 2) + '" y="' + f(-z / 2) + '" width="' + z + '" height="' + z + '" rx="' + f(r) + '" fill="' + C.flesh + '"/><path d="M' + f(-z / 2 + r) + ' ' + f(-z / 2) + 'H' + f(z / 2 - r) + 'Q' + f(z / 2) + ' ' + f(-z / 2) + ' ' + f(z / 2) + ' ' + f(-z / 2 + r) + 'V' + f(-z / 2 + z * .28) + 'H' + f(-z / 2) + 'V' + f(-z / 2 + r) + 'Q' + f(-z / 2) + ' ' + f(-z / 2) + ' ' + f(-z / 2 + r) + ' ' + f(-z / 2) + 'Z" fill="' + C.aub + '"/>' + circ(-z * .12, z * .12, z * .05, '#D8C08C') + circ(z * .16, z * .2, z * .05, '#D8C08C');
    else if (kind === 'dust') h += '<rect x="' + f(-z / 2) + '" y="' + f(-z / 2) + '" width="' + z + '" height="' + z + '" rx="' + f(r) + '" fill="#F4F1EA"/><rect x="' + f(-z / 2) + '" y="' + f(-z / 2) + '" width="' + z + '" height="' + f(z * .26) + '" rx="' + f(r) + '" fill="#9C86A6"/>';
    else {
      var g = kind === 'glaze';
      h += '<rect x="' + f(-z / 2) + '" y="' + f(-z / 2) + '" width="' + z + '" height="' + z + '" rx="' + f(r) + '" fill="' + (g ? '#B5651D' : C.gold2) + '"/><rect x="' + f(-z / 2 + 2) + '" y="' + f(-z / 2 + 2) + '" width="' + f(z - 4) + '" height="' + f(z - 5) + '" rx="' + f(r * .8) + '" fill="' + (g ? '#D9822B' : C.gold) + '"/>' +
        (g ? '<path d="M' + f(-z * .28) + ' ' + f(-z * .22) + 'Q' + f(-z * .05) + ' ' + f(-z * .34) + ' ' + f(z * .22) + ' ' + f(-z * .24) + '" stroke="#FFE3A6" stroke-width="' + f(z * .09) + '" stroke-linecap="round" fill="none"/>' : circ(-z * .18, -z * .1, z * .06, '#FFD27A') + circ(z * .15, z * .12, z * .06, '#FFD27A') + circ(z * .05, -z * .22, z * .05, '#C27A22'));
    }
    return h + '</g>';
  }
  var CUBES = [[-34, -26, 8], [-4, -32, -6], [28, -24, 12], [-40, 6, -10], [-10, 0, 4], [22, 6, -8], [46, -2, 16], [-28, 34, 6], [4, 32, -12], [34, 34, 2], [-56, -8, 20], [58, 26, -4]];
  function cubes(x, y, z, kind, k, n) { var h = ''; CUBES.slice(0, n || CUBES.length).forEach(function (c) { h += cube(x + c[0] * k, y + c[1] * k, z, c[2], kind); }); return h; }
  function thigh(x, y, s, rot, sliced) {
    var p = 'M-34-6C-36-24-14-34 6-30 26-28 40-16 38 2 36 20 18 30-4 28-24 26-33 12-34-6Z';
    var body = '<path d="' + p + '" fill="' + C.shade + '" transform="translate(5 7)"/><path d="' + p + '" fill="#B9661E"/><path d="M-30-8C-30-22-12-30 6-27 22-25 34-14 33 0 31 14 16 24-4 23-20 22-29 10-30-8Z" fill="#D9892C"/>' +
      '<path d="M-18-16C-8-22 6-22 16-16" stroke="#F6C46A" stroke-width="4" stroke-linecap="round" fill="none"/>' + dots(0, 2, 20, '#A8561A', 7);
    if (sliced) body += '<path d="M-10-28L-14 26M6-30L2 28M20-24L16 24" stroke="' + C.plate + '" stroke-width="3"/>';
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + rot + ') scale(' + s + ')">' + body + '</g>';
  }
  function pan(x, y, r, inner, rot) { return '<g transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')"><rect x="' + f(x + r - 6) + '" y="' + f(y - 9) + '" width="' + f(r * .95) + '" height="18" rx="9" fill="' + C.ink + '"/></g>' + sh(x, y, r) + circ(x, y, r, '#2B2019') + circ(x, y, r - 7, '#3A2C23') + (inner || ''); }
  function spoon(x, y, rot, s, c) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + rot + ') scale(' + (s || 1) + ')"><rect x="10" y="-4" width="90" height="8" rx="4" fill="' + (c || '#C9B49A') + '"/><ellipse cx="0" cy="0" rx="20" ry="14" fill="' + (c || '#C9B49A') + '"/><ellipse cx="-2" cy="-2" rx="13" ry="8" fill="#fff" opacity=".35"/></g>'; }
  function bowl(x, y, r, fill, extra) { return sh(x, y, r) + circ(x, y, r, '#fff') + circ(x, y, r - 6, fill) + (extra || ''); }
  function sesame(x, y, n, sp) { var h = ''; for (var i = 0; i < n; i++) { var a = i * 2.39996, d = sp * Math.sqrt(i + .5); h += '<ellipse cx="' + f(x + Math.cos(a) * d) + '" cy="' + f(y + Math.sin(a) * d) + '" rx="2.2" ry="1.2" transform="rotate(' + (i * 47 % 180) + ' ' + f(x + Math.cos(a) * d) + ' ' + f(y + Math.sin(a) * d) + ')" fill="' + (i % 3 ? '#FFF6E0' : C.ink) + '"/>'; } return h; }
  function salt(x, y, n, sp) { var h = ''; for (var i = 0; i < n; i++) { var a = i * 2.39996, d = sp * Math.sqrt(i + .5); h += '<rect x="' + f(x + Math.cos(a) * d - 1.6) + '" y="' + f(y + Math.sin(a) * d - 1.6) + '" width="3.2" height="3.2" rx=".6" fill="#fff" transform="rotate(' + (i * 31 % 90) + ' ' + f(x + Math.cos(a) * d) + ' ' + f(y + Math.sin(a) * d) + ')"/>'; } return h; }
  function drop(x, y, s) { return '<path transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + s + ')" d="M0-6C3-2 5 1 5 3A5 5 0 0 1-5 3C-5 1-3-2 0-6Z" fill="#CFE8F2" stroke="#fff" stroke-width=".8"/>'; }
  function thyme(x, y, rot) { var h = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + rot + ')"><path d="M0 0H52" stroke="#6B5A2E" stroke-width="2" stroke-linecap="round"/>'; for (var i = 0; i < 6; i++) h += leaf(6 + i * 8, 0, 8, 3, i % 2 ? 40 : -40, '#6E8F3A'); return h + '</g>'; }
  function garlic(x, y) { return circ(x + 2, y + 3, 9, C.shade) + '<ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="8" fill="#F6EEDC"/><path d="M' + (x - 3) + ' ' + (y - 7) + 'Q' + x + ' ' + y + ' ' + (x - 2) + ' ' + (y + 7) + '" stroke="#DCCBA8" stroke-width="1.4" fill="none"/>'; }
  function bubbles(x, y, r, n) { var h = ''; for (var i = 0; i < n; i++) { var a = i * 2.39996, d = r * Math.sqrt((i + .5) / n); h += circ(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + (i % 3), '#FFE9B8', ' opacity=".85"'); } return h; }

  function salad() {
      var h = plate(200, 130, 118);
      h += rocket(150, 120, 1, -10) + rocket(206, 92, .95, 60) + rocket(252, 138, 1, 170) + rocket(190, 182, .95, -130) + rocket(160, 160, .85, 200) + rocket(236, 104, .8, 10);
      h += cubes(202, 130, 22, 'glaze', 1.05);
      h += sh(204, 130, 26) + '<path d="M178 132C178 112 194 103 207 104 224 106 232 118 231 133 230 149 215 158 202 157 188 156 178 146 178 132Z" fill="#FFFFFF"/>' + '<path d="M192 130C195 121 207 118 215 124 220 131 215 140 205 141 196 142 190 137 192 130Z" fill="#FFF3D2"/>';
      h += tomato(132, 150, 10, 1) + tomato(270, 116, 10, 1) + tomato(248, 184, 10, 1) + tomato(158, 92, 9, 1) + tomato(276, 162, 8);
      h += leaf(222, 116, 14, 5, -30, '#7AC04A') + leaf(184, 150, 13, 5, 150, '#7AC04A') + leaf(214, 146, 11, 4, 60, '#7AC04A') + sesame(204, 130, 18, 13);
      return h;
  }
  function chicken() {
      var h = plate(200, 130, 118) + '<path d="M118 168Q160 110 262 120" stroke="' + C.basil + '" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M128 162Q166 118 254 124" stroke="' + C.leaf2 + '" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>';
      h += circ(172, 150, 32, '#FFF4D6') + '<path d="M150 150A22 22 0 1 1 172 172A14 14 0 1 1 172 144" stroke="#EEDDA9" stroke-width="3" fill="none"/>' + circ(180, 140, 5, '#FFD86A');
      h += thigh(232, 140, 1.25, -12, 1) + leaf(262, 104, 14, 5, -40, C.leaf) + circ(128, 112, 3, C.basil) + circ(276, 182, 3, C.basil) + circ(118, 170, 2.5, C.basil);
      return h;
  }

  var A = {
    /* 1. соль: кубики в миске, соль и капли */
    salt: function () {
      var h = bowl(200, 130, 104, '#F7F2E8') + cubes(200, 128, 30, 'raw', 1.25) + salt(200, 128, 26, 9) + drop(168, 100, 1.1) + drop(240, 150, 1) + drop(214, 96, .9) + drop(160, 164, 1);
      return svg(C.gold, h);
    },
    /* 2. крахмал: кубики в белой пыли */
    starch: function () {
      var h = bowl(200, 130, 104, '#F7F2E8') + cubes(200, 128, 30, 'dust', 1.25) + dots(200, 128, 70, '#FFFFFF', 24);
      h += spoon(300, 70, 30, .9);
      return svg(C.basil, h);
    },
    /* 3. жарка: кубики шипят в масле */
    fry: function () {
      var h = pan(185, 130, 104, circ(185, 130, 92, '#C98A2A', ' opacity=".35"') + cubes(185, 130, 28, 'gold', 1.2) + bubbles(185, 130, 86, 28), -15);
      return svg(C.pepper, h);
    },
    /* 5. гнёт: бёдра кожей вниз под пергаментом и кастрюлей */
    press: function () {
      var h = pan(185, 130, 105, thigh(150, 118, 1.15, 15) + thigh(222, 146, 1.15, -160) +
        '<path d="M130 92Q185 80 244 96L250 170Q190 182 124 168Z" fill="#F6EAD2" opacity=".75"/>' +
        sh(186, 132, 40) + circ(186, 132, 40, '#A8A39C') + circ(186, 132, 33, '#C4BFB8') + '<rect x="166" y="126" width="40" height="12" rx="6" fill="' + C.ink + '"/>', -20);
      h += bubbles(108, 134, 10, 5) + bubbles(270, 112, 10, 5);
      return svg(C.cream, h);
    },
    /* 6. базилик: ледяная вода и шумовка */
    basil: function () {
      var h = bowl(150, 135, 92, '#CFE8F2');
      [[120, 105, 12], [180, 92, -8], [200, 160, 20], [130, 170, 4]].forEach(function (p) { h += '<rect x="' + p[0] + '" y="' + p[1] + '" width="26" height="26" rx="5" fill="#fff" opacity=".85" transform="rotate(' + p[2] + ' ' + (p[0] + 13) + ' ' + (p[1] + 13) + ')"/>'; });
      h += leaf(140, 140, 30, 10, 20, C.leaf2) + leaf(170, 125, 28, 9, -60, C.leaf2);
      h += '<g transform="translate(258 112) scale(1.15)"><rect x="40" y="-6" width="60" height="12" rx="6" fill="#C9B49A"/>' + sh(0, 0, 46) + circ(0, 0, 46, '#D9D4CC') + circ(0, 0, 40, '#BDB7AE');
      for (var i = 0; i < 12; i++) { var a = i * 2.39996, d = 32 * Math.sqrt((i + .5) / 12); h += circ(Math.cos(a) * d, Math.sin(a) * d, 2.2, '#8B8782'); }
      h += leaf(-26, -10, 34, 12, 10, C.leaf) + leaf(-20, 12, 32, 11, -25, C.leaf2) + leaf(-4, -24, 30, 10, 40, C.leaf) + leaf(-10, 4, 30, 10, 70, C.basil) + '</g>';
      return svg(C.basil, h);
    },
    /* 7. пюре: кастрюля, гладкая воронка, ложка */
    puree: function () {
      var h = '<rect x="290" y="120" width="100" height="20" rx="10" fill="' + C.ink + '"/>' + sh(200, 130, 100) + circ(200, 130, 100, '#B8B2AA') + circ(200, 130, 92, '#FFF4D6');
      for (var i = 0; i < 5; i++) h += '<path d="M' + (200 - 78 + i * 14) + ' 130A' + (78 - i * 14) + ' ' + (78 - i * 14) + ' 0 0 1 ' + (200 + 78 - i * 14) + ' 130" stroke="#F1DFAF" stroke-width="3" fill="none" stroke-linecap="round" transform="rotate(' + (i * 37) + ' 200 130)"/>';
      h += circ(214, 118, 12, '#FFD86A') + circ(210, 114, 4, '#fff', ' opacity=".7"') + spoon(170, 156, -30, 1.1);
      return svg(C.gold, h);
    },
    /* 8. арозе: пенящееся масло, тимьян, чеснок, ложка */
    baste: function () {
      var h = pan(185, 132, 108, bubbles(185, 132, 88, 34) + thigh(158, 118, 1.15, 5) + thigh(226, 152, 1.1, 170) + thyme(130, 172, -20) + garlic(250, 92) + garlic(118, 98), 20);
      h += spoon(268, 104, 20, 1);
      return svg(C.crust, h);
    },
    /* 9. подача салата */
    plateSalad: function () { return svg(C.ink, salad()); },
    plateChicken: function () { return svg(C.pepper, chicken()); },
    /* обложка: две тарелки, бокалы, свеча — сюжет держится в центре, края можно обрезать */
    cover: function () {
      var h = '<g transform="translate(48 70.2) scale(.46)">' + salad() + '</g><g transform="translate(168 70.2) scale(.46)">' + chicken() + '</g>';
      h += circ(200, 46, 15, 'rgba(255,241,223,.14)') + circ(200, 46, 10, '#7A1F35') + circ(200, 214, 15, 'rgba(255,241,223,.14)') + circ(200, 214, 10, '#7A1F35');
      h += circ(200, 130, 16, 'rgba(242,169,59,.25)') + circ(200, 130, 8, C.cream) + circ(200, 130, 3, C.gold);
      return svg(C.ink, h);
    }
  };
  Z.duoArt = A;
})();
