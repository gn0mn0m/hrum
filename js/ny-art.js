/* Схемы к «Новогоднему столу»: как резать, куда ставить, где жир, а где сок.
   Дополняют Z.duoArt; имена — в slides[].schemes[].art. Подписи короткие, картинка читается на телефоне. */
(function () {
  'use strict';
  var A = window.Z.duoArt = window.Z.duoArt || {};
  var C = { bg: '#FFF1DF', ink: '#1C120C', gold: '#F2A93B', crust: '#8A4B1C', red: '#E8452C', green: '#3F7A2A', fat: '#F7D98C', meat: '#A8402E', pot: '#F3D58A', water: '#9CC4D6', iron: '#3A2A20', mush: '#C99A62' };
  function svg(b) { return '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="400" height="260" fill="' + C.bg + '"/>' + b + '</svg>'; }
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="Golos Text, sans-serif" font-size="' + (o.s || 15) + '" font-weight="' + (o.w || 600) + '" fill="' + (o.c || C.ink) + '" text-anchor="' + (o.a || 'middle') + '">' + s + '</text>'; }
  function r(x, y, w, h, c, rx, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + c + '"' + (ex || '') + '/>'; }
  function p(d, c, ex) { return '<path d="' + d + '" fill="' + (c || 'none') + '"' + (ex || '') + '/>'; }
  function el(x, y, a, b, c, ex) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + c + '"' + (ex || '') + '/>'; }
  function line(d, c, w, dash) { return p(d, 'none', ' stroke="' + c + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '')); }
  function num(x, y, n) { return el(x, y, 13, 13, C.red) + t(x, y + 5.5, n, { c: '#fff', w: 700 }); }
  function duckSide(x, y, k) { /* утка сбоку, грудкой вверх */
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' +
      p('M-88 14C-92-26-40-52 14-48 62-44 92-18 90 10 88 36 48 46-4 46-54 46-84 40-88 14Z', C.gold) + p('M-60-14C-30-38 20-42 54-24', 'none', ' stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"') +
      p('M22 6C46-4 72 4 78 20 90 24 108 14 116 20 120 28 108 36 92 36 66 48 28 42 20 28Z', '#D98E2B') + p('M-46 10C-24-2 0 6 4 18-10 30-36 28-46 10Z', '#D98E2B') + '</g>';
  }
  A.nyCube = function () {
    var h = '', i, j;
    h += el(68, 108, 46, 32, C.pot); [-14, 0, 14].forEach(function (d) { h += line('M' + (24 + Math.abs(d) * .3) + ' ' + (108 + d) + 'H' + (112 - Math.abs(d) * .3), C.crust, 2.5, '6 5'); });
    for (i = 0; i < 5; i++) h += r(158, 78 + i * 13, 84, 10, C.pot, 2);
    for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) h += r(290 + i * 17, 74 + j * 17, 13, 13, C.pot, 2);
    h += num(68, 40, 1) + num(200, 40, 2) + num(331, 40, 3) + line('M124 108H144M138 101L145 108 138 115M254 108H274M268 101L275 108 268 115', C.ink, 3);
    h += t(68, 182, 'пласты') + t(200, 182, 'бруски') + t(331, 182, 'кубики');
    return svg(h + r(100, 204, 200, 34, C.ink, 17) + t(200, 226, 'везде 0,7 см', { c: C.bg, w: 700 }));
  };
  A.nyPrick = function () {
    var h = r(20, 128, 360, 22, C.gold) + r(20, 150, 360, 34, C.fat) + r(20, 184, 360, 56, C.meat);
    h += t(34, 145, 'кожа', { a: 'start' }) + t(34, 172, 'жир', { a: 'start' }) + t(34, 217, 'мясо', { a: 'start', c: '#fff' });
    function knife(x, y) { return '<g transform="translate(' + x + ' ' + y + ') rotate(35)">' + p('M0 0L-7-20V-78H7V-20Z', '#B9C0C4') + r(-8, -112, 16, 36, C.iron, 5) + '</g>'; }
    h += knife(160, 174) + knife(300, 216);
    h += el(130, 48, 17, 17, C.green) + line('M122 48L128 55 139 41', '#fff', 4) + el(272, 48, 17, 17, C.red) + line('M265 41L279 55M279 41L265 55', '#fff', 4);
    return svg(h + t(130, 88, 'так') + t(262, 88, 'не так'));
  };
  A.nyOven = function () {
    var h = r(20, 14, 236, 232, C.iron, 14) + r(34, 28, 208, 204, '#5A3A22', 8);
    h += duckSide(136, 82, .72) + line('M38 120H238', '#C9CED1', 4) + line('M60 120V126M90 120V126M120 120V126M150 120V126M180 120V126M210 120V126', '#C9CED1', 3);
    h += p('M112 130C108 138 116 138 112 130ZM156 132C152 140 160 140 156 132Z', C.fat) + p('M50 146H226L220 168H56Z', '#8B9297') + r(56, 154, 164, 7, C.water, 2);
    h += p('M50 206H226L220 224H56Z', '#8B9297'); [82, 120, 158, 196].forEach(function (x) { h += p('M' + (x - 15) + ' 206A15 15 0 0 1 ' + (x + 15) + ' 206Z', C.red) + el(x, 206, 15, 3.5, '#FCE9B8'); });
    function lab(y, a, b) { return line('M246 ' + y + 'H264', C.ink, 2) + t(270, y, a, { a: 'start', w: 700 }) + t(270, y + 17, b, { a: 'start', s: 13, w: 400 }); }
    return svg(h + lab(82, 'Утка', 'на решётке') + lab(152, 'Вода и сок', 'первый противень') + lab(208, 'Яблоки', 'второй, внизу'));
  };
  function pan(x, y) { return r(x - 9, y + 66, 18, 44, C.iron, 7) + el(x, y, 78, 78, C.iron) + el(x, y, 68, 68, '#57412F'); }
  function mush(x, y, a, c) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + p('M-14 2C-15-14 15-14 14 2 10 6 6 4 5 4V13C4 17-4 17-5 13V4C-6 4-10 6-14 2Z', c, ' stroke="' + C.crust + '" stroke-width="2"') + '</g>'; }
  A.nyMush = function () {
    var h = pan(104, 116) + pan(296, 116), i, a, d;
    h += el(104, 116, 62, 62, C.water, ' opacity=".55"');
    for (i = 0; i < 26; i++) { a = i * 2.39996; d = 56 * Math.sqrt((i + .5) / 26); h += mush(Math.round(104 + Math.cos(a) * d), Math.round(116 + Math.sin(a) * d), i * 47 % 360, '#EBDDC6'); }
    for (i = 0; i < 7; i++) { a = i * Math.PI / 3; d = i ? 43 : 0; h += mush(Math.round(296 + Math.cos(a) * d), Math.round(116 + Math.sin(a) * d), i * 47, C.mush); }
    h += el(32, 34, 15, 15, C.red) + line('M26 28L38 40M38 28L26 40', '#fff', 4) + el(224, 34, 15, 15, C.green) + line('M217 34L222 40 232 28', '#fff', 4);
    return svg(h + t(104, 246, 'тесно: варятся') + t(296, 246, 'просторно: жарятся'));
  };
  A.nySauce = function () {
    var h = p('M70 40H210L198 232H82Z', '#fff', ' stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"');
    h += p('M75 96H205L202 140H78Z', C.fat) + p('M78 140H202L197 228H84Z', '#6B2F17') + line('M206 74C240 74 240 150 201 160', C.ink, 4);
    h += '<g transform="translate(140 112) rotate(28)">' + el(0, 0, 26, 9, '#B9C0C4') + r(-4, -96, 8, 92, '#B9C0C4', 4) + '</g>';
    h += line('M212 118H250M194 196H250', C.ink, 2) + t(258, 114, 'Жир', { a: 'start', w: 700 }) + t(258, 133, 'сними ложкой', { a: 'start', s: 14, w: 400 }) + t(258, 192, 'Тёмный сок', { a: 'start', w: 700 }) + t(258, 211, 'это будет соус', { a: 'start', s: 14, w: 400 });
    return svg(h);
  };
  A.nyToast = function () { /* слои бутербродов, снизу вверх */
    function bread(x) { return p('M' + (x - 58) + ' 202C' + (x - 62) + ' 188 ' + (x + 62) + ' 188 ' + (x + 58) + ' 202L' + (x + 52) + ' 222H' + (x - 52) + 'Z', '#E9B96E', ' stroke="' + C.crust + '" stroke-width="4" stroke-linejoin="round"'); }
    function lab(x, y, s) { return line('M' + (x + 60) + ' ' + y + 'H' + (x + 72), C.ink, 2) + t(x + 77, y + 5, s, { a: 'start', s: 13 }); }
    var a = 72, b = 270, h = bread(a) + bread(b), i;
    h += r(a - 56, 164, 112, 17, '#FFFFFF', 8, ' stroke="#D9C9B0" stroke-width="1.5"') + line('M30 172H34M52 176H56M78 170H82M100 175H104', C.green, 3);
    h += line('M18 144C30 126 42 158 54 142 66 126 78 158 90 142 102 126 114 156 126 142', '#7DB955', 8);
    h += p('M18 122C26 94 48 116 64 100 82 88 98 104 126 122Z', '#F0784E') + line('M36 114C48 104 60 114 74 104M84 114C96 106 106 110 114 116', '#FFD0B8', 3);
    h += line('M46 82C54 70 70 70 76 82M68 84C76 72 92 72 98 84', '#D8478A', 4) + line('M72 62V44M72 56L62 48M72 56L82 48M72 50L65 41M72 50L79 41', C.green, 3);
    h += lab(a, 52, 'укроп') + lab(a, 80, 'лук') + lab(a, 110, 'рыба') + lab(a, 142, 'огурец') + lab(a, 172, 'крем') + lab(a, 208, 'багет');
    h += r(b - 58, 166, 116, 15, '#FFE48F', 7);
    for (i = 0; i < 22; i++) h += el(b - 50 + i * 4.8, 146 + (i * 7) % 9, 4, 2.6, '#F2A93B');
    for (i = 0; i < 9; i++) h += el(b - 48 + i * 12, 122, 6.5, 6.5, C.red); for (i = 0; i < 6; i++) h += el(b - 30 + i * 12, 111, 6.5, 6.5, C.red);
    for (i = 0; i < 7; i++) h += el(b - 34 + i * 11, 84 + (i * 5) % 8, 4.5, 3, 'none', ' stroke="' + C.green + '" stroke-width="2.5"');
    h += lab(b, 86, 'лук') + lab(b, 117, 'икра') + lab(b, 149, 'желток') + lab(b, 173, 'масло') + lab(b, 208, 'багет');
    return svg(h + t(a, 22, '8 с рыбой', { w: 700, s: 16 }) + t(b, 22, '8 с икрой', { w: 700, s: 16 }));
  };
  /* утка сверху, ножки вниз; skin/limb — цвет кожи и конечностей */
  function duckTop(skin, limb, extra) {
    var h = extra || '';
    h += p('M150 24C196 24 214 74 212 124 210 178 186 214 150 214 114 214 90 178 88 124 86 74 104 24 150 24Z', skin);
    [-1, 1].forEach(function (k) {
      function X(n) { return 150 + k * n; }
      h += p('M' + X(28) + ' 168C' + X(62) + ' 140 ' + X(84) + ' 164 ' + X(72) + ' 196 ' + X(66) + ' 214 ' + X(52) + ' 224 ' + X(48) + ' 240 ' + X(36) + ' 246 ' + X(28) + ' 238 ' + X(32) + ' 222 ' + X(20) + ' 204 ' + X(18) + ' 182 ' + X(28) + ' 168Z', limb);
      h += p('M' + X(56) + ' 62C' + X(88) + ' 70 ' + X(86) + ' 104 ' + X(64) + ' 116Z', limb);
    });
    return h;
  }
  var RAW = '#F0C3A8', RAW2 = '#DDA088', BONE = '#FFFDF6', CUT = '8 7';
  function list(items) { return items.map(function (x, i) { var y = x[1]; return num(256, y, i + 1) + t(276, y + 5, x[0], { a: 'start' }) + (x[2] ? t(276, y + 23, x[2], { a: 'start', s: 13, w: 400 }) : ''); }).join(''); }
  function knife(x, y, a) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + p('M0 0C-12-14-12-40-10-84H8V-14Z', '#B9C0C4') + r(-10, -124, 18, 42, C.iron, 5) + '</g>'; }
  A.nyCarve = function () {
    var h = duckTop(C.gold, '#D98E2B') + r(147, 40, 6, 122, BONE, 3);
    [-1, 1].forEach(function (k) { h += line('M' + (150 + k * 16) + ' 170C' + (150 + k * 36) + ' 146 ' + (150 + k * 58) + ' 142 ' + (150 + k * 74) + ' 150', C.red, 4, CUT); });
    h += line('M141 40V160M159 40V160', C.red, 4, CUT) + line('M168 66L198 58M168 88L200 80M168 110L200 102', C.ink, 3);
    return svg(h + num(66, 206, 1) + num(120, 92, 2) + num(222, 52, 3) + list([['ножки', 60], ['грудки', 112, 'вдоль белой кости'], ['ломтики', 176, 'поперёк, 1 см']]));
  };
  A.nyOpen = function () {
    var h = duckTop(RAW, RAW2, p('M138 206H162L156 246H144Z', RAW2)) + r(147, 44, 6, 100, BONE, 3) + el(150, 200, 5, 5, '#7A2D20');
    h += line('M122 164H178', C.red, 5) + el(150, 200, 13, 13, 'none', ' stroke="' + C.red + '" stroke-width="4" stroke-dasharray="6 5"');
    h += line('M156 70H244', C.ink, 2) + t(250, 68, 'грудная кость', { a: 'start' }) + t(250, 86, 'твёрдая', { a: 'start', s: 13, w: 400 });
    h += num(108, 160, 1) + num(182, 206, 2);
    return svg(h + num(256, 132, 1) + t(276, 137, 'разрез 7 см', { a: 'start' }) + t(276, 155, 'мягкий живот', { a: 'start', s: 13, w: 400 }) + num(256, 196, 2) + t(276, 201, 'кружок', { a: 'start' }) + t(276, 219, 'после потрохов', { a: 'start', s: 13, w: 400 }));
  };
  A.nyGut = function () {
    var h = '<g transform="translate(150 134) scale(1.45 1.5)">' + p('M-88 14C-92-26-40-52 14-48 62-44 92-18 90 10 88 36 48 46-4 46-54 46-84 40-88 14Z', RAW) + el(6, 2, 72, 32, '#5A1E1A') + '</g>';
    h += line('M62 100C110 78 190 78 240 104', BONE, 7); /* грудная кость */
    h += el(88, 160, 26, 13, '#F2A7A0') + p('M84 128C96 108 134 112 140 130 132 146 98 148 84 128Z', '#7A1F1A') + el(130, 146, 9, 7, '#6FA83A') + el(168, 142, 25, 20, '#B5563F') + line('M198 150C206 134 214 164 222 146 230 132 238 162 250 148', '#E3A08C', 9);
    h += line('M356 112C300 108 250 112 200 118M212 107L198 118 213 128', C.red, 5) + t(330, 98, 'рука', { c: C.red, w: 700 });
    function lb(x, y, X, Y, s, a, b) { return line('M' + x + ' ' + y + 'L' + X + ' ' + Y, C.ink, 2) + t(X, Y + (b || 16), s, { a: a, s: 14 }); }
    h += lb(110, 122, 74, 40, 'печень', 'middle', -6) + lb(168, 152, 168, 222, 'желудок, тяни его', 'middle') + lb(84, 164, 44, 222, 'лёгкие', 'middle') + lb(236, 156, 300, 206, 'кишки', 'middle') + lb(131, 142, 196, 36, 'жёлчь, не порви!', 'start', -4);
    return svg(h + t(388, 246, 'спина снизу', { a: 'end', s: 13, w: 400 }));
  };
  A.nyTrim = function () {
    var ex = p('M128 34C126 10 174 10 172 34Z', RAW2) + p('M138 206H162L156 244H144Z', RAW2) + p('M66 98C58 108 60 122 70 130L80 112ZM234 98C242 108 240 122 230 130L220 112Z', RAW2);
    var h = duckTop(RAW, RAW2, ex) + p('M66 98C58 108 60 122 70 130L88 106ZM234 98C242 108 240 122 230 130L212 106Z', RAW2);
    h += el(140, 196, 9, 12, C.fat, ' stroke="' + C.crust + '" stroke-width="1.5"') + el(160, 196, 9, 12, C.fat, ' stroke="' + C.crust + '" stroke-width="1.5"');
    h += line('M130 219H170M124 26H176M70 94L88 112M230 94L212 112', C.red, 4, CUT);
    h += num(112, 180, 1) + num(150, 246, 2) + num(196, 18, 3) + num(46, 116, 4);
    return svg(h + list([['жир у дырки', 50], ['хвостик', 100], ['кожа шеи', 150, 'оставь 3 см'], ['крылья', 210, 'только кончики']]).replace(/x="276"/g, 'x="274"'));
  };
  A.nyLeg = function () {
    var h = p('M20 40C90 20 170 40 186 110 192 150 170 196 120 206H20Z', C.gold) + el(176, 158, 21, 21, '#C25A44') + el(181, 158, 13, 13, '#7A2D20');
    h += p('M214 128C262 96 316 120 312 166 308 196 288 206 300 236 292 250 274 246 270 232 262 208 226 206 208 184Z', '#D98E2B') + el(214, 160, 20, 24, '#C25A44') + el(206, 160, 14, 14, BONE, ' stroke="' + C.ink + '" stroke-width="2.5"');
    h += line('M193 84V214', C.red, 4, CUT) + knife(193, 126, 0);
    h += line('M322 150C346 164 350 186 340 206M352 196L338 208 330 192', C.ink, 4);
    h += t(82, 120, 'тушка', { w: 700 }) + t(264, 168, 'ножка', { w: 700 }) + t(300, 70, 'белая головка', { w: 700 }) + line('M262 78L212 144', C.ink, 2) + t(356, 228, 'гни', { s: 15 }) + t(190, 240, 'режь в щель', { c: C.red, w: 700 });
    return svg(h);
  };
  A.nyBreast = function () {
    /* поперечный разрез: кожа, мясо по бокам киля, рёбра */
    var h = p('M40 206C34 100 92 40 150 40 208 40 266 100 260 206Z', C.gold) + p('M54 206C50 112 98 56 150 56 202 56 250 112 246 206Z', '#C25A44');
    h += p('M86 206C84 150 116 132 144 126V58H156V126C184 132 216 150 214 206Z', BONE, ' stroke="' + C.ink + '" stroke-width="3" stroke-linejoin="round"') + p('M104 206C104 164 124 148 150 146 176 148 196 164 196 206Z', '#8E3B33');
    h += line('M168 30V118', C.red, 5) + line('M168 118C200 126 230 150 230 194M218 184L230 197 241 183', C.red, 5);
    h += num(186, 24, 1) + num(268, 176, 2);
    h += line('M150 70L118 26H104', C.ink, 2) + t(98, 24, 'кость', { a: 'end', w: 700 }) + t(80, 160, 'мясо', { c: '#fff', w: 700, s: 14 }) + t(150, 192, 'пусто', { c: '#fff', s: 13, w: 400 });
    h += num(290, 80, 1) + t(310, 85, 'вниз', { a: 'start', w: 700 }) + t(310, 102, 'вдоль кости', { a: 'start', s: 13, w: 400 }) + num(290, 132, 2) + t(310, 137, 'вбок', { a: 'start', w: 700 }) + t(310, 154, 'по рёбрам', { a: 'start', s: 13, w: 400 });
    return svg(h + t(150, 236, 'рёбра и киль белые, их не режем', { s: 14, w: 400 }));
  };
  A.nySlice = function () {
    function br(x, y) { return '<g transform="translate(' + x + ' ' + y + ')">' + p('M-78 6C-80-30-30-48 20-40 60-34 84-10 80 8 76 34 30 44-20 40-56 38-76 26-78 6Z', '#D98E2B') + p('M-68 2C-68-26-28-40 18-34 54-28 74-8 70 6 66 24 28 34-18 30-50 28-68 18-68 2Z', C.gold) + '</g>'; }
    var h = br(104, 120) + br(296, 120), i;
    for (i = 0; i < 6; i++) h += line('M' + (54 + i * 20) + ' 76V164', C.red, 3.5, CUT);
    h += line('M222 108H370M222 126H370M222 144H362', C.red, 3.5, CUT);
    h += el(104, 38, 16, 16, C.green) + line('M97 38L102 44 112 32', '#fff', 4) + el(296, 38, 16, 16, C.red) + line('M290 32L302 44M302 32L290 44', '#fff', 4);
    return svg(h + t(104, 204, 'поперёк, по 1 см', { w: 700 }) + t(104, 224, 'мягко жевать', { s: 14, w: 400 }) + t(296, 204, 'вдоль', { w: 700 }) + t(296, 224, 'жёсткие верёвки', { s: 14, w: 400 }));
  };
})();
