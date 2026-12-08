/* «Книга»: поиск, режим (для себя, вдвоём, компания), карточки с фото. Сверху то, что в плане, потом новые (свежие первыми), потом проверенные по оценке. */
(function () {
  'use strict';
  var Z = window.Z, D = Z.data, E = Z.esc;
  var st = { q: '', mode: 'all', cat: 'all', tab: Z.ls.get('kuking:bookTab', 'book') };
  if (st.tab === 'mine') st.tab = 'book';

  function tag(r) {
    var nx = D.nextCook(r.id); if (!nx) return '';
    var t = Z.today(); return nx === t ? 'Сегодня' : nx === Z.addDays(t, 1) ? 'Завтра' : Z.DOW_FULL[Z.dParse(nx).getDay()];
  }
  function list() {
    if (st.tab === 'bar' && !hasBar()) st.tab = 'book';
    var q = String(st.q || '').trim(); hidden = 0;
    return D.all().filter(function (r) {
      if (st.tab === 'bar' ? !r.drink : r.drink) return false; // «Для тебя» и «Книга» — блюда, «Коктейли» — бар
      var cf = st.tab === 'me' ? null : catFn(st.cat); if (cf && !cf(r)) return false;
      /* ответы из онбординга и настроек: «не люблю» (и всё похожее), питание, посуда. Своё и сохранённое не прячем */
      if (!st.every && r.lib && !D.isFav(r.id) && !D.fits(r).ok) { hidden++; return false; }
      return !q || D.searchHit(r, q);
    });
  }
  var hidden = 0;
  /* что вообще доступно человеку на этой вкладке (без подборки и поиска) — чипы с пустым результатом не показываем */
  function pool() { var bar = st.tab === 'bar'; return D.all().filter(function (r) { return (bar ? r.drink : !r.drink) && (st.every || !r.lib || D.isFav(r.id) || D.fits(r).ok); }); }
  function render() {
    var items = list(), h = '';
    h += '<header class="top"><h1 class="d1">Книга</h1>' + Z.settings.btn() + '</header>';
    h += '<label class="sr" for="bq">Поиск по рецептам</label><input id="bq" class="inp search" type="search" placeholder="Блюдо, мясо, кухня" value="' + E(st.q) + '" style="margin-top:14px" autocomplete="off">';
    h += '<div class="utabs" role="tablist" style="margin-top:14px">' + [['me', 'Для тебя', 'target'], ['book', 'Книга', 'book']].concat(hasBar() ? [['bar', 'Коктейли', 'glass']] : []).map(function (t) { return '<button type="button" role="tab" data-btab="' + t[0] + '" aria-selected="' + (st.tab === t[0]) + '">' + Z.icon(t[2], 'ico-s') + t[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="chips" id="bchips" role="group" aria-label="Подборки" style="margin-top:12px">' + chipsHTML() + '</div>';
    h += '<div id="bookList">' + listHTML(items) + '</div>';
    var bin = D.binned().length;
    if (bin) h += '<p style="text-align:center;margin-top:24px"><button type="button" class="btn btn-ghost" data-bin>Корзина: ' + bin + ' ' + Z.plural(bin, 'рецепт', 'рецепта', 'рецептов') + '</button></p>';
    if (window.KukingStore && KukingStore.enabled) h += '<button type="button" class="btn btn-brand" data-new style="position:fixed;right:max(20px, calc(50% - 300px));bottom:calc(var(--tab-h) + var(--safe-b) + 16px);z-index:20;box-shadow:0 6px 18px rgba(0,0,0,.18)">' + Z.icon('plus') + 'Новый рецепт</button>';
    return h;
  }
  /* подборки, как в кулинарных приложениях: по времени, белку, лёгкости, типу блюда и поводу (рецепт может быть в нескольких) */
  var kc = function (r) { return D.kcal(r) || {}; };
  /* лёгкое — без красного мяса, свинины и колбас: курица, рыба, овощи, бобовые */
  var RED = /говя|свин|баран|ягн|телят|бекон|колбас|сосис|сардел|ветчин|грудинк|сало|чоризо|хамон|прошутт|панчетт|гуанчал|ребр|рульк|утк|утин|гуся|гусь|гусин|фритюр|майонез|сливки 3[03]/;
  var CATS = [['all', 'Все', null], ['allfood', 'Все блюда', function (r) { return !r.drink; }],
    ['fav', 'Сохранённое', function (r) { return D.isFav(r.id); }], ['mine', 'Твои', function (r) { return !r.lib; }],
    ['quick', 'До 30 минут', function (r) { return D.total(r) <= 35; }],
    /* белок — не просто граммы (порции большие, 50 г есть почти везде), а доля белка в калориях */
    ['protein', 'Много белка', function (r) { var k = kc(r); return k.p >= 40 && k.kcal && k.p * 4 / k.kcal >= 0.27; }],
    /* лёгкое — до 650 ккал на порцию (выше 560 — жира не больше трети калорий), без красного мяса, колбас и фритюра, не десерт */
    ['light', 'Мало калорий', function (r) { var k = kc(r); return k.kcal && k.kcal <= 650 && (k.f == null || k.kcal <= 560 || k.f * 9 / k.kcal <= 0.36) && r.kind !== 'dessert' && !RED.test(D.low((r.ingredients || []).map(function (i) { return i.name; }).join(' ') + ' ' + r.title)); }],
    ['main', 'Горячее', function (r) { return (r.kind || 'main') === 'main' && !r.drink; }],
    ['soup', 'Супы', function (r) { return r.kind === 'soup'; }],
    ['breakfast', 'Завтраки', function (r) { return r.kind === 'breakfast'; }],
    ['salad', 'Салаты', function (r) { return r.kind === 'salad'; }],
    ['dessert', 'Сладкое', function (r) { return r.kind === 'dessert'; }],
    /* сложность — последним: с пошаговыми инструкциями любой рецепт по силам */
    ['d-veg', 'Без мяса', function (r) { return D.diet(r).veg; }], ['d-vegan', 'Веганское', function (r) { return D.diet(r).vegan; }],
    ['d-gf', 'Без глютена', function (r) { return D.diet(r).gf; }], ['d-lf', 'Без лактозы', function (r) { return D.diet(r).lf; }],
    ['self', 'Для себя', function (r) { return D.mode(r) === 'self' && !r.drink; }],
    ['two', 'Романтика', function (r) { return D.mode(r) === 'two' && !r.drink; }],
    ['crew', 'Друзья', function (r) { return D.mode(r) === 'crew' && !r.drink; }],
    ['long', 'Проект на выходные', function (r) { return D.total(r) >= 120; }]];
  var byTag = function (k, v) { return function (r) { return r[k] === v; }; };
  /* классика: официальный список IBA и золотой канон барменов */
  var CLASSIC = ('negroni old-fashioned margarita mojito daiquiri whiskey-sour aperol-spritz espresso-martini dry-martini manhattan cosmopolitan moscow-mule pina-colada mai-tai caipirinha bloody-mary tom-collins french-75 boulevardier ' +
    'penicillin last-word clover-club cuba-libre long-island white-russian gimlet aviation bees-knees corpse-reviver martinez white-lady gin-fizz ramos-fizz hemingway-daiquiri zombie dark-n-stormy el-presidente sazerac mint-julep ' +
    'rob-roy vieux-carre paper-plane sea-breeze screwdriver black-russian kamikaze vesper french-martini tommys-margarita tequila-sunrise paloma americano sbagliato kir-royale bellini mimosa-drink sidecar brandy-alexander pisco-sour grasshopper irish-coffee hugo').split(' ');
  var isClassic = function (r) { return CLASSIC.indexOf(String(r.id).replace(/^bar-/, '')) >= 0; };
  var BCATS = [['all', 'Все', null], ['classic', 'Классика', isClassic], ['b-gin', 'Джин', byTag('base', 'gin')], ['b-rum', 'Ром', byTag('base', 'rum')], ['b-whisky', 'Виски', byTag('base', 'whisky')], ['b-vodka', 'Водка', byTag('base', 'vodka')], ['b-tequila', 'Текила и мескаль', byTag('base', 'tequila')],
    ['b-wine', 'Игристое и вино', function (r) { return r.base === 'wine' || r.base === 'vermouth'; }], ['b-brandy', 'Бренди и писко', byTag('base', 'brandy')], ['b-liq', 'На ликёрах', byTag('base', 'liqueur')],
    ['s-zero', 'Без алкоголя', byTag('strength', 'zero')], ['s-light', 'Лёгкие', byTag('strength', 'light')], ['s-strong', 'Крепкие', byTag('strength', 'strong')],
    ['g-rocks', 'Рокс', byTag('glass', 'rocks')], ['g-highball', 'Хайбол', byTag('glass', 'highball')], ['g-coupe', 'Купе', byTag('glass', 'coupe')], ['g-martini', 'Мартини', byTag('glass', 'martini')],
    ['g-wine', 'Винный бокал', byTag('glass', 'wine')], ['g-mug', 'Кружка', byTag('glass', 'mug')], ['g-tiki', 'Тики', byTag('glass', 'tiki')], ['g-shot', 'Шот', byTag('glass', 'shot')],
    ['t-sour', 'Кислые', byTag('taste', 'sour')], ['t-sweet', 'Сладкие', byTag('taste', 'sweet')], ['t-bitter', 'Горькие', byTag('taste', 'bitter')], ['t-fresh', 'Освежающие', byTag('taste', 'fresh')]];
  /* журнальные подборки с обложками: тема + отбор лучших под тебя */
  var CU = function (L) { return function (r) { return L.indexOf(r.cu) >= 0 && !r.drink; }; };
  var MAGS = [
    ['m-asia', 'Азия: вок, рамен и карри', 'Пряно, ярко, быстро', CU(['th', 'vn', 'jp', 'cn', 'kr'])],
    ['m-breakfast', '10 лучших завтраков', 'Чтобы утро удалось', function (r) { return r.kind === 'breakfast'; }, 10],
    ['m-ru', 'Русская классика', 'Как у бабушки, только по граммам', CU(['ru'])],
    ['m-italy', 'Итальянский вечер', 'Паста, ризотто и тирамису', CU(['it'])],
    ['m-fast', 'Ужин за 30 минут', 'Пришёл, приготовил, съел', function (r) { return !r.drink && D.total(r) <= 35 && (r.kind || 'main') === 'main'; }, 12],
    ['m-protein', 'Белковая неделя', 'Для тех, кто тягает железо', function (r) { return !r.drink && (D.kcal(r) || {}).p >= 55; }, 12],
    ['m-soup', 'Супы, которые греют', 'От борща до том яма', function (r) { return r.kind === 'soup'; }],
    ['m-caucasus', 'Кавказ и Средняя Азия', 'Хинкали, плов, шашлык', CU(['ge', 'uz'])],
    ['m-mexico', 'Мексиканская фиеста', 'Тако, чили и энчиладас', CU(['mx'])],
    ['m-france', 'Французская кухня дома', 'Бистро без пафоса', CU(['fr'])],
    ['m-party', 'Стол на компанию', 'Чтобы все ушли сытыми', function (r) { return !r.drink && D.mode(r) === 'crew' && (r.kind || 'main') === 'main'; }, 12],
    ['m-sweet', 'Сладкое на выходные', 'Без чувства вины не обещаем', function (r) { return r.kind === 'dessert'; }]];
  function magOf(id) { for (var m = 0; m < MAGS.length; m++) if (MAGS[m][0] === id) return MAGS[m]; return null; }
  function catFn(id) { var mg = magOf(id); if (mg) return mg[3]; for (var j = 0; j < BCATS.length; j++) if (BCATS[j][0] === id) return BCATS[j][2]; for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === id) return CATS[i][2]; return null; }
  var REG = [['ru', '🇷🇺 Русская классика'], ['cis', 'Кавказ и Средняя Азия'], ['eu', 'Европа'], ['asia', 'Азия'], ['me', 'Индия и Ближний Восток'], ['am', 'Америка']];
  var REGOF = { ru: 'ru', ge: 'cis', uz: 'cis', fr: 'eu', it: 'eu', es: 'eu', gr: 'eu', de: 'eu', hu: 'eu', se: 'eu', no: 'eu', pt: 'eu', uk: 'eu', th: 'asia', vn: 'asia', jp: 'asia', cn: 'asia', kr: 'asia', me: 'me', ma: 'me', in: 'me', mx: 'am', us: 'am', ar: 'am' };
  function hasBar() { return false; } /* коктейли убраны из меню: бар не про КБЖУ */
  /* у каждого рецепта своя «вёрстка» фото: фокус, масштаб, высота и иногда цветная подложка — лента не сливается */
  function hsh(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973; return h; }
  var POS = ['50% 50%', '35% 45%', '65% 45%', '50% 30%', '50% 68%', '40% 60%'], SC = [1, 1.08, 1.15, 1.22, 1.05, 1.3], HT = [150, 190, 230, 170, 210];
  /* профиль виден на карточке: твоя порция в ккал и белке */
  function meMeta(r) { var me = D.forMe(r); return me && Math.abs(me.f - 1) >= 0.1 ? '<span class="scale" title="Твоя порция ×' + me.f + '">' + me.kcal + ' ккал · Б ' + me.p + ' г</span>' : ''; }
  function card(r, opt) {
    opt = opt || {}; var t = tag(r), v = D.review(r.id), hs = hsh(r.id), ht = opt.fixed ? 150 : HT[hs % HT.length], tint = !opt.fixed && hs % 4 === 0;
    var badge = t ? '' : v ? '<span class="ph-score' + (v.score >= 9 ? ' is-fav' : '') + '" aria-label="Оценка ' + v.score + '">' + v.score + '</span>' : D.isNew(r) ? '<span class="ph-new">Новое</span>' : '';
    var img = Z.img.html(r, 'vary', 'height:' + ht + 'px;--pos:' + POS[hs % POS.length] + ';--sc:' + SC[(hs >> 3) % SC.length]);
    var info = '<span class="ph-info">' + E(Z.dur(D.total(r))) + '</span>';
    var heart = '<button type="button" class="ph-heart" data-fav="' + E(r.id) + '" aria-pressed="' + D.isFav(r.id) + '" aria-label="В избранное">' + Z.icon('heart') + '</button>';
    var d = D.diet(r);
    return '<a class="card' + (v ? '' : ' card-new') + (tint ? ' card-tint' : '') + '" style="' + (tint ? '--tint:' + D.color(r) : '') + '" href="#/r/' + encodeURIComponent(r.id) + '"><div class="card-ph">' + img + badge + heart + info + (t ? '<span class="ph-day">' + t + '</span>' : '') + '</div>' +
      '<div style="padding:10px 12px 12px"><p class="card-t">' + E(r.title) + '</p>' + (d.vegan && D.dietShown('vegan') ? '<span class="card-diet">веган</span>' : d.veg && D.dietShown('veg') ? '<span class="card-diet">вегетарианское</span>' : d.gf && D.dietShown('gf') ? '<span class="card-diet">без глютена</span>' : d.lf && D.dietShown('lf') ? '<span class="card-diet">без лактозы</span>' : '') +
      '<p class="card-meta">' + (r.drink ? (r.abv ? '≈ ' + r.abv + '% об.' : 'без алкоголя') : meMeta(r) || ((D.kcal(r) || {}).kcal ? D.kcal(r).kcal + ' ккал' : '') + ((D.kcal(r) || {}).p ? ' · Б ' + D.kcal(r).p + ' г' : '')) + '</p>' + '</div></a>';
  }
  /* на экране — только самое нужное: остальное есть в журнале и поиске */
  var CHIPI = { self: 'bolt', crew: 'people', two: 'heart', fav: 'heart', mine: 'spark', quick: 'bolt', protein: 'dumbbell', light: 'leaf', main: 'pan', soup: 'soup', breakfast: 'egg', salad: 'salad', dessert: 'cake', easy: 'smile', 'd-veg': 'leaf' };
  var MODES = ['self', 'two', 'crew'], CHIPS = ['all', 'self', 'two', 'crew', 'fav', 'mine', 'quick', 'protein', 'light', 'main', 'soup', 'breakfast', 'salad', 'dessert', 'd-veg'];
  function chipsHTML() {
    if (st.tab === 'me') return '';
    var P = pool(), g = D.profile().goal;
    var L = st.tab === 'bar' ? BCATS : CATS.filter(function (m) { return CHIPS.indexOf(m[0]) >= 0 && !(m[0] === 'light' && g === 'bulk') && !(m[0] === 'd-veg' && (D.profile().diet || []).length); });
    return L.filter(function (m) { return !m[2] || m[0] === st.cat || MODES.indexOf(m[0]) >= 0 || P.some(m[2]); }).map(function (m) { return '<button type="button" class="chip" data-cat="' + m[0] + '" aria-pressed="' + (st.cat === m[0]) + '">' + (CHIPI[m[0]] ? Z.icon(CHIPI[m[0]], 'ico-s') : '') + m[1] + '</button>'; }).join(''); }
  function magazine(all) {
    var used = {}, cards = MAGS.map(function (m) { var L = all.filter(m[3]); if (L.length < 3) return ''; var cov = L.map(function (r) { return [D.pref(r), r]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; }).filter(function (r) { return !used[r.id]; })[0] || L[0]; used[cov.id] = 1;
      return '<button type="button" class="mag" data-cat="' + m[0] + '">' + Z.img.html(cov, '', 'position:absolute;inset:0;height:100%') + '<span class="mag-t"><small>' + Math.min(L.length, m[4] || 999) + ' ' + Z.plural(Math.min(L.length, m[4] || 999), 'рецепт', 'рецепта', 'рецептов') + '</small><b>' + E(m[1]) + '</b><i>' + E(m[2]) + '</i></span></button>'; }).join('');
    return '<div class="rail-h"><h2 class="sec-h" style="margin:0">Журнал</h2><div class="rail-ctl"><button type="button" class="rail-arr" data-rs="-1" aria-label="Листать назад">‹</button><button type="button" class="rail-arr" data-rs="1" aria-label="Листать вперёд">›</button></div></div><div class="rail mag-rail">' + cards + '</div>';
  }
  function rail(id, title, list, min) {
    if (list.length < (min || 3)) return '';
    return '<div class="rail-h"><h2 class="sec-h" style="margin:0">' + title + ' <span class="muted">' + list.length + '</span></h2><div class="rail-ctl"><button type="button" class="rail-arr" data-rs="-1" aria-label="Листать назад">‹</button><button type="button" class="rail-arr" data-rs="1" aria-label="Листать вперёд">›</button><button type="button" class="btn btn-ghost btn-s" data-cat="' + id + '">Все</button></div></div><div class="rail">' + list.slice(0, 8).map(function (r) { return card(r, { fixed: true }); }).join('') + '</div>';
  }
  var pageN = 24;
  function section(title, list) {
    if (list.length > pageN) { var more = list.length - pageN; list = list.slice(0, pageN); return sectionRaw(title, list) + '<button type="button" class="btn btn-soft btn-wide" data-more style="margin:4px 0 12px">Показать ещё · ' + more + '</button>'; }
    return sectionRaw(title, list);
  }
  function sectionRaw(title, list) {
    if (!list.length) return '';
    return '<h2 class="sec-h">' + title + ' <span class="muted">' + list.length + '</span></h2><div class="grid2">' + list.map(function (r) { return card(r, { fixed: true }); }).join('') + '</div>';
  }
  function listHTML(items) { return hiddenNote() + listHTML0(items); }
  function hiddenNote() { if (st.tab === 'bar') return ''; if (st.every) return '<p class="small muted hid-note">Показываю всё, без учёта твоих ответов · <button type="button" class="lnk" data-every="0">вернуть фильтр</button></p>'; return hidden ? '<p class="small muted hid-note">Скрыл ' + hidden + ' ' + Z.plural(hidden, 'рецепт', 'рецепта', 'рецептов') + ' по твоим ответам (цель, не любишь, питание, посуда) · <button type="button" class="lnk" data-every="1">показать</button></p>' : ''; }
  function listHTML0(items) {
    if (st.tab === 'me' && !st.q) return forYou(items);
    if (!items.length) return st.tab === 'mine' && !st.q ? '<div class="empty"><p class="empty-ico">' + Z.icon('pan') + '</p><p class="d3">Тут будут рецепты под тебя</p><p>Жми «Новый рецепт» — шеф уточнит пару моментов и напишет блюдо специально для тебя.</p></div>' : ({ self: '<div class="empty"><p class="d3">Для себя — скоро</p><p>1–2 порции, быстро, минимум посуды, без заморочек. Рецепты сюда ещё не написаны.</p></div>', two: '<div class="empty"><p class="d3">Романтика — скоро</p><p>3–4 человека, мягкий процесс, эффектно и вкусно.</p></div>', crew: '<div class="empty"><p class="d3">Друзья — скоро</p><p>5+ человек, сложные блюда, можно с заготовками накануне. Рецепты сюда ещё не написаны.</p></div>' }[st.cat] || '<div class="empty"><p class="d3">Ничего не нашёл</p><p>Попробуй другое слово.</p></div>');
    var planned = items.filter(function (r) { return D.nextCook(r.id); }).sort(function (a, b) { return D.nextCook(a.id) < D.nextCook(b.id) ? -1 : 1; });
    var rest = D.rank(items.filter(function (r) { return !D.nextCook(r.id); }));
    if (st.tab === 'bar') {
      if (st.cat !== 'all') return '<div style="margin-top:8px">' + section('Подборка', rest) + '</div>';
      var bp = rest.map(function (r) { return [D.pref(r), r]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; }), seenB = {}, hb = '';
      var cl = bp.filter(isClassic), cov = cl[0];
      if (cov) hb += '<button type="button" class="mag mag-wide" data-cat="classic">' + Z.img.html(cov, '', 'position:absolute;inset:0;height:100%') + '<span class="mag-t"><small>' + cl.length + ' ' + Z.plural(cl.length, 'коктейль', 'коктейля', 'коктейлей') + '</small><b>Классические коктейли</b><i>Канон, который знает любой бармен: от Негрони до Маргариты</i></span></button>';
      BCATS.slice(1).forEach(function (c) { var L = bp.filter(c[2]), head = L.filter(function (r) { return !seenB[r.id]; }).slice(0, 2); head.forEach(function (r) { seenB[r.id] = 1; }); hb += rail(c[0], c[1], head.concat(L.filter(function (r) { return head.indexOf(r) < 0; }))); });
      return '<div style="margin-top:8px">' + hb + section('Все коктейли', bp) + '</div>';
    }
    if (st.tab === 'book' && !st.q) {
      var rated = rest.filter(function (r) { return D.review(r.id); }), other = rest.filter(function (r) { return !D.review(r.id); }), h = section('В плане', planned) + section('Твои оценки', rated);
      if (st.cat !== 'all') { var mg = magOf(st.cat), L0 = rest; if (mg) L0 = rest.map(function (r) { return [D.pref(r), r]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; }).slice(0, mg[4] || 999);
        if (st.cat === 'light') L0 = L0.slice().sort(function (a, b) { return (kc(a).kcal || 0) - (kc(b).kcal || 0); });
        var duo = st.cat === 'two' ? L0.filter(function (r) { return r.menu; }) : [];
        if (duo.length) { L0 = L0.filter(function (r) { return !r.menu; }); return '<div style="margin-top:8px">' + duo.map(function (r) { return '<a class="mag mag-wide" href="#/r/' + encodeURIComponent(r.id) + '">' + Z.img.html(r, '', 'position:absolute;inset:0;height:100%') + '<span class="mag-t"><small>Готовите вдвоём · ' + E(Z.dur(D.total(r))) + '</small><b>' + E(r.title) + '</b><i>' + E(r.tagline.split(' · ').join(', ')) + '</i></span></a>'; }).join('') + section('Ещё для двоих', L0) + '</div>'; }
        return '<div style="margin-top:8px">' + (mg ? '<div class="mag-head"><p class="r-kicker">Подборка</p><h2 class="d2">' + E(mg[1]) + '</h2><p class="muted">' + E(mg[2]) + '</p><button type="button" class="btn btn-ghost btn-s" data-cat="all">← Все подборки</button></div>' : '') + section(mg ? 'Рецепты' : 'Подборка', L0) + '</div>'; }
      /* персонально: сначала то, что тебе больше подходит, и первые карточки лент не повторяются */
      var byPref = other.map(function (r) { return [D.pref(r), r]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; }).filter(function (r) { return D.pref(r) > -50; });
      var seen = {};
      var mine = D.rank(other.filter(function (r) { return !r.lib; })), favs = other.filter(function (r) { return D.isFav(r.id); });
      h += rail('fav', 'Сохранённое', favs, 1) + rail('mine', 'Твои рецепты', mine, 1) ; /* журнал подборок убран: на главной только ленты под цель */
      var g = D.profile().goal, RAILS = ['quick', g === 'cut' ? 'light' : 'protein'];
      CATS.filter(function (c) { return RAILS.indexOf(c[0]) >= 0; }).forEach(function (c) {
        var L = byPref.filter(c[2]), head = L.filter(function (r) { return !seen[r.id]; }).slice(0, 3);
        head.forEach(function (r) { seen[r.id] = 1; });
        h += rail(c[0], c[1], head.concat(L.filter(function (r) { return head.indexOf(r) < 0; })));
      });
      /* все 200 блюд разом не рисуем — это и тормозило; полный список по кнопке */
      return '<div style="margin-top:8px">' + h + '<button type="button" class="btn btn-soft btn-wide" data-cat="allfood" style="margin:22px 0 8px">Все блюда книги · ' + other.length + '</button></div>';
    }
    return '<div style="margin-top:8px">' + section('В плане', planned) + (st.cat === 'all' && !st.q ? rail('fav', 'Сохранённое', D.rank(D.all().filter(function (r) { return D.isFav(r.id) && !r.drink; }))) : '') + section('Новые', rest.filter(D.isNew)) + section('Проверенные', rest.filter(function (r) { return !D.isNew(r); })) + '</div>';
  }
  /* «Для тебя»: сколько уже в плане на сегодня против нормы и чем добрать белок и углеводы */
  function plainRail(title, list) { if (!list.length) return ''; return '<div class="rail-h"><h2 class="sec-h" style="margin:0">' + title + '</h2><div class="rail-ctl"><button type="button" class="rail-arr" data-rs="-1" aria-label="Листать назад">‹</button><button type="button" class="rail-arr" data-rs="1" aria-label="Листать вперёд">›</button></div></div><div class="rail">' + list.slice(0, 8).map(function (r) { return card(r); }).join('') + '</div>'; }
  function forYou(items) {
    var p = D.profile(), m = +p.meals || 3, me = function (r) { var k = D.kcal(r) || {}, f = (D.forMe(r) || { f: 1 }).f; return { kcal: (k.kcal || 0) * f, p: (k.p || 0) * f, c: (k.c || 0) * f }; };
    var byPref = items.map(function (r) { return [D.pref(r), r]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
    var GOAL = { bulk: 'набор массы', cut: 'сбросить вес', keep: 'держать форму', tasty: 'просто вкусно' }, h = '';
    if (!items.length) return '<div class="empty"><p class="d3">Под твои ответы в книге ничего не нашлось</p><p>Ослабь «не люблю» в настройках или попроси нейросеть написать рецепт.</p><button type="button" class="btn btn-soft" data-gear>Настройки</button></div>';
    if (!p.kcal) {
      h += '<div class="fy-card"><p style="font-weight:600">Посчитаю, сколько тебе есть</p><p class="small muted">Укажи рост, вес и цель — буду подсказывать, чем добрать белок и углеводы, и подбирать порции.</p><button type="button" class="btn btn-brand btn-s" data-gear style="margin-top:10px">Заполнить</button></div>';
      return '<div style="margin-top:8px">' + h + plainRail('Тебе понравится', byPref) + '</div>';
    }
    var day = Z.today(), ids = D.dayIds(day), eat = { kcal: 0, p: 0, c: 0 };
    ids.forEach(function (id) { var r = D.byId(id); if (!r || r.drink) return; var x = me(r); eat.kcal += x.kcal; eat.p += x.p; eat.c += x.c; });
    var mn = D.mealNorm(), N = { kcal: mn.kcal * m, p: (mn.prot || 0) * m, c: (mn.carb || 0) * m }, gap = { kcal: N.kcal - eat.kcal, p: N.p - eat.p, c: N.c - eat.c };
    var bar = function (lbl, a, n, u) { var pc = n ? Math.min(100, Math.round(a / n * 100)) : 0; return '<div class="fy-bar"><div class="row" style="justify-content:space-between"><span>' + lbl + '</span><span class="muted">' + Math.round(a) + ' из ' + Math.round(n) + ' ' + u + '</span></div><div class="fy-track"><i style="width:' + pc + '%"></i></div></div>'; };
    h += '<div class="fy-card"><p class="r-kicker">Сегодня в плане · цель: ' + E(GOAL[p.goal] || 'своя') + '</p>' + bar('Калории', eat.kcal, N.kcal, 'ккал') + (N.p ? bar('Белок', eat.p, N.p, 'г') : '') + (N.c ? bar('Углеводы', eat.c, N.c, 'г') : '') +
      '<p class="small muted" style="margin-top:8px">' + (ids.length ? (gap.p > 10 || gap.c > 20 ? 'Не хватает: ' + [gap.p > 10 ? Math.round(gap.p) + ' г белка' : '', gap.c > 20 ? Math.round(gap.c) + ' г углеводов' : ''].filter(Boolean).join(' и ') + '. Ниже — чем добрать.' : 'На сегодня всё добрано. Ниже идеи на завтра.') : 'На сегодня в плане пусто — ниже идеи, с чего начать.') + ' Порции посчитаны под тебя.</p></div>';
    h += '<button type="button" class="btn btn-brand btn-wide" data-week style="margin:0 0 18px">' + Z.icon('cal', 'ico-s') + 'Собрать неделю под цель</button>';
    var cand = items.filter(function (r) { return ids.indexOf(r.id) < 0; }), room = Math.max(gap.kcal + 150, mn.kcal);
    var fitK = cand.filter(function (r) { return me(r).kcal <= room; });
    var protL = fitK.slice().sort(function (a, b) { return me(b).p / Math.max(1, me(b).kcal) - me(a).p / Math.max(1, me(a).kcal); });
    var carbL = fitK.slice().sort(function (a, b) { return me(b).c - me(a).c; });
    var first = gap.c > gap.p * 2 ? [['Добрать углеводы', carbL], ['Добрать белок', protL]] : [['Добрать белок', protL], ['Добрать углеводы', carbL]];
    h += first.map(function (x) { return plainRail(x[0], x[1]); }).join('') + plainRail('Под твою цель', byPref.filter(function (r) { return ids.indexOf(r.id) < 0; }));
    return '<div style="margin-top:8px">' + h + '</div>';
  }
  function mount(el) {
    var inp = el.querySelector('#bq');
    inp.oninput = function () { st.q = inp.value; el.querySelector('#bookList').innerHTML = listHTML(list()); Z.img.paint(); };
    el.onclick = function (e) {
      var hf = e.target.closest('[data-fav]');
      if (hf) { e.preventDefault(); var on = D.toggleFav(hf.getAttribute('data-fav')); hf.setAttribute('aria-pressed', on);  Z.haptic(on ? [8, 30, 8] : 6); Z.toast(on ? 'Сохранил в «Сохранённое»' : 'Убрал из сохранённого'); return; }
      var ev = e.target.closest('[data-every]'); if (ev) { st.every = ev.getAttribute('data-every') === '1'; el.querySelector('#bookList').innerHTML = listHTML(list()); Z.img.paint(); return; }
      if (e.target.closest('[data-more]')) { pageN += 24; var y = window.scrollY; el.querySelector('#bookList').innerHTML = listHTML(list()); window.scrollTo(0, y); return; }
      var ra = e.target.closest('[data-rs]');
      if (ra) { var rl = ra.closest('.rail-h').nextElementSibling; if (rl) rl.scrollBy({ left: +ra.getAttribute('data-rs') * (rl.clientWidth - 40), behavior: 'smooth' }); return; }
      var tb = e.target.closest('[data-btab]');
      if (tb) { st.cat = 'all'; el.querySelectorAll('[data-cat]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-cat') === 'all'); }); st.tab = tb.getAttribute('data-btab'); var bc = el.querySelector('#bchips'); if (bc) { bc.innerHTML = chipsHTML(); bc.scrollLeft = 0; } Z.ls.set('kuking:bookTab', st.tab); el.querySelectorAll('[data-btab]').forEach(function (x) { x.setAttribute('aria-selected', x === tb); }); el.querySelector('#bookList').innerHTML = listHTML(list()); Z.img.paint(); return; }
      var b = e.target.closest('[data-cat]');
      if (b) { pageN = 24; st.cat = b.getAttribute('data-cat'); el.querySelectorAll('.chip[data-cat]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-cat') === st.cat); }); if (!b.classList.contains('chip')) { var ch = el.querySelector('.chip[data-cat="' + st.cat + '"]'); if (ch) ch.scrollIntoView({ inline: 'center', block: 'nearest' }); window.scrollTo({ top: 0, behavior: 'smooth' }); } el.querySelector('#bookList').innerHTML = listHTML(list()); Z.img.paint(); return; }
      if (e.target.closest('[data-week]')) { weekSheet(); return; }
      if (e.target.closest('[data-new]')) { Z.gen.recipe(); return; }
      if (e.target.closest('[data-bin]')) binSheet();
    };
  }
  /* неделя под цель из книги: превью и «взять в план» */
  function weekSheet() {
    var W = D.quickWeek(), busy = W.filter(function (d) { return D.dayIds(d.day).length; }).length;
    var h = '<p class="small muted">Обед и ужин на 7 дней из книги, порции под тебя. Блюда добавятся к плану, покупки посчитаются сами.' + (busy ? ' В ' + busy + ' ' + Z.plural(busy, 'дне', 'днях', 'днях') + ' уже что-то есть — новое встанет рядом.' : '') + '</p><div class="onb-week">' +
      W.map(function (d) { return '<div class="ow-day"><p class="ow-d">' + E(Z.dayRel(d.day)) + '</p>' + d.dishes.map(function (r) { var me = D.forMe(r), k = D.kcal(r) || {}; return '<p class="ow-r"><span>' + E(r.title) + '</span><span class="scale">' + ((me || k).kcal || '?') + ' ккал · Б ' + ((me || k).p || '?') + '</span></p>'; }).join('') + '</div>'; }).join('') +
      '</div><button type="button" class="btn btn-brand btn-wide" data-take style="margin-top:14px">Взять в план и покупки</button><button type="button" class="btn btn-ghost btn-wide" data-ai style="margin-top:6px">' + Z.icon('chip', 'ico-s') + 'Пусть нейросеть соберёт по-своему</button>';
    var sh = Z.sheet('Неделя под цель', h); 
    sh.body.onclick = function (e) { if (e.target.closest('[data-ai]')) { sh.close(); Z.gen.week(); return; } if (e.target.closest('[data-take]')) { D.takeWeek(W); sh.close(); Z.haptic([10, 40, 10]); Z.toast('Неделя в плане, покупки посчитаны'); Z.go('plan'); } };
  }
  function binSheet() {
    function body() {
      var b = D.binned(); if (!b.length) return '<p class="muted">Корзина пуста.</p>';
      return '<p class="small muted">Через 30 дней рецепт удалится сам.</p><ul class="list" style="margin-top:8px">' + b.map(function (r) {
        return '<li class="li" style="align-items:center"><span class="grow">' + E(r.title) + '</span><button type="button" class="btn btn-soft btn-s" data-rs="' + E(r.id) + '">Вернуть</button><button type="button" class="icon-btn" data-kill="' + E(r.id) + '" aria-label="Удалить навсегда">' + Z.icon('trash') + '</button></li>'; }).join('') + '</ul>';
    }
    var sh = Z.sheet('Корзина', body());
    sh.body.onclick = function (e) {
      var b = e.target.closest('[data-rs]'); if (b) { D.restore(b.getAttribute('data-rs')); sh.set(body()); return; }
      b = e.target.closest('[data-kill]'); if (b) { D.purge(b.getAttribute('data-kill')); Z.haptic(10); sh.set(body()); }
    };
  }
  Z.screens.book = { render: render, mount: mount };
  Z.quickWeekSheet = weekSheet;
  /* для автотеста: собрать экран книги без DOM */
  Z.bookTest = function (o) { st.tab = o.tab || 'book'; st.cat = o.cat || 'all'; st.q = o.q || ''; st.every = false; pageN = 999; var it = list(); return { html: listHTML(it), chips: chipsHTML(), n: it.length }; };
})();
