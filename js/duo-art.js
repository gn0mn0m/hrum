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
      [[-150, 1], [-115, 0], [-80, 1], [-45, 0], [-10, 1]].forEach(function (a, i) { var t = (a[0] - 20) * Math.PI / 180; h += aubGold(200 + Math.cos(t) * 64, 136 + Math.sin(t) * 64, 22, a[1]); });
      h += rocket(150, 168, .9, -20) + rocket(222, 182, .8, -160) + rocket(250, 150, .8, 20);
      h += sh(202, 142, 34) + '<path d="M168 142C168 118 190 106 206 108 226 110 238 126 236 144 234 164 214 176 198 175 180 174 168 160 168 142Z" fill="#FFFFFF"/>' + '<path d="M186 140C190 128 206 124 216 132 222 140 216 152 204 154 192 155 184 148 186 140Z" fill="#FFF3D2"/>' + '<path d="M196 138C200 134 208 134 210 140" stroke="#F4E2B4" stroke-width="3" fill="none" stroke-linecap="round"/>';
      h += tomato(160, 196, 10, 1) + tomato(245, 120, 9, 1) + tomato(262, 188, 10) + tomato(186, 102, 8);
      h += leaf(232, 158, 16, 6, -30, '#7AC04A') + leaf(214, 116, 14, 5, 160, '#7AC04A') + sesame(200, 140, 14, 18);
      return h;
  }
  function chicken() {
      var h = plate(200, 130, 118) + '<path d="M118 168Q160 110 262 120" stroke="' + C.basil + '" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M128 162Q166 118 254 124" stroke="' + C.leaf2 + '" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>';
      h += circ(172, 150, 32, '#FFF4D6') + '<path d="M150 150A22 22 0 1 1 172 172A14 14 0 1 1 172 144" stroke="#EEDDA9" stroke-width="3" fill="none"/>' + circ(180, 140, 5, '#FFD86A');
      h += thigh(232, 140, 1.25, -12, 1) + leaf(262, 104, 14, 5, -40, C.leaf) + circ(128, 112, 3, C.basil) + circ(276, 182, 3, C.basil) + circ(118, 170, 2.5, C.basil);
      return h;
  }

  var A = {
    /* 1. соль: полотенце в полоску, кружки баклажана, соль и капли */
    salt: function () {
      var h = '<g transform="rotate(-4 200 130)"><rect x="70" y="40" width="260" height="180" rx="10" fill="' + C.shade + '" transform="translate(5 7)"/><rect x="70" y="40" width="260" height="180" rx="10" fill="' + C.cream + '"/>';
      for (var i = 0; i < 4; i++) h += '<rect x="70" y="' + (52 + i * 44) + '" width="260" height="6" fill="' + C.pepper + '" opacity=".55"/>';
      h += '</g>';
      [[130, 95], [200, 88], [270, 98], [125, 165], [198, 172], [272, 162]].forEach(function (p, i) { h += aubRaw(p[0], p[1], 30) + salt(p[0], p[1], 10, 6.5) + drop(p[0] + 14, p[1] - 12, .9) + (i % 2 ? drop(p[0] - 12, p[1] + 10, .7) : ''); });
      return svg(C.gold, h);
    },
    /* 2. панировка: мука → яйцо → панко, кружок в процессе */
    breading: function () {
      var h = bowl(90, 120, 52, '#F7F2E8', dots(90, 120, 38, '#E8DFCC', 14)) +
        bowl(200, 120, 52, '#F6C64A', '<ellipse cx="190" cy="110" rx="18" ry="10" fill="#FFE08A"/>' + circ(212, 128, 9, '#F29E1E')) +
        bowl(310, 120, 52, '#EBC27A', dots(310, 120, 42, '#C98E3A', 26) + dots(310, 120, 40, '#FFE3A6', 18));
      h += aubRaw(150, 205, 22) + '<path d="M180 205H252" stroke="' + C.ink + '" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/><path d="M248 198l9 7-9 7" stroke="' + C.ink + '" stroke-width="3" fill="none" stroke-linecap="round"/>' + aubGold(285, 205, 22);
      return svg(C.cream, h);
    },
    /* 3. решётка: противень, сетка, золотые кружки */
    rack: function () {
      var h = '<rect x="55" y="38" width="290" height="190" rx="14" fill="' + C.shade + '" transform="translate(5 7)"/><rect x="55" y="38" width="290" height="190" rx="14" fill="#6E6A66"/><rect x="65" y="48" width="270" height="170" rx="8" fill="#8B8782"/>';
      for (var i = 0; i < 10; i++) h += '<path d="M' + (80 + i * 27) + ' 52V214" stroke="#D9D4CC" stroke-width="2"/>';
      h += '<path d="M68 90H332M68 133H332M68 176H332" stroke="#D9D4CC" stroke-width="2.5"/>';
      [[115, 92], [200, 88], [285, 94], [118, 172], [203, 176], [288, 170]].forEach(function (p) { h += aubGold(p[0], p[1], 32); });
      return svg(C.basil, h);
    },
    /* 4. глазурь: кисточка мажет мисо-мёд */
    glaze: function () {
      var h = plate(200, 130, 112) + aubGold(150, 110, 34, 1) + aubGold(232, 98, 34, 1) + aubGold(190, 175, 34) + aubGold(268, 170, 30, 1);
      h += '<g transform="translate(214 168) rotate(-38)"><rect x="0" y="-6" width="120" height="12" rx="6" fill="' + C.crust + '"/><rect x="-6" y="-9" width="14" height="18" rx="3" fill="#C9B49A"/><path d="M-6-9H-30Q-38 0-30 9H-6Z" fill="#A9561A"/></g>';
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
