/* Нейросеть: новый рецепт и меню недели.
   GigaChat отвечает только через вызов функции со строгой схемой (аргументы приходят готовым объектом),
   дальше — проверка кодом (каждый продукт в шагах, единицы, белок, порядок для двоих) и шеф-ревизор.
   Ошибки — обратно нейросети с конкретным списком, до трёх попыток. */
(function () {
  'use strict';
  var Z = window.Z, D = Z.data, E = Z.esc;
  var UNITS = ['г', 'мл', 'шт', 'ст.л.', 'ч.л.', 'зубч.', 'пучок', 'щепотка', 'лист', 'капля', 'по вкусу'];
  var ACT = { type: 'object', properties: {
    tekst: { type: 'string', description: 'Одно действие простыми словами. Количество продукта — только ссылкой {id_продукта}, часть — {id:0.5}. Важное — **жирным**. Огонь, время, признак готовности.' },
    posuda: { type: 'string', description: 'Посуда из списка posuda (её nazvanie)' },
    taimer_min: { type: 'integer', description: 'Таймер в минутах, только если действие — ожидание (варить, запекать, томить)' } }, required: ['tekst'] };
  var RECIPE = { name: 'recept_zharko', description: 'Полный рецепт для приложения «Хрум»: продукты, посуда, шаги по порядку, подача.',
    parameters: { type: 'object', properties: {
      nazvanie: { type: 'string', description: 'Конкретное название: белок + способ + гарнир/соус, 3–8 слов. Без слов «вечер», «ужин», «ночь».' },
      podzagolovok: { type: 'string', description: 'Чем блюдо хорошо, до 120 знаков, без перечня через точки' },
      kukhnya: { type: 'string' }, glavnoe: { type: 'string', description: 'Главный продукт: Говядина, Курица, Свинина, Рыба…' },
      porcii: { type: 'integer', description: 'На сколько порций все количества' },
      vsego_min: { type: 'integer' }, rukami_min: { type: 'integer' },
      kbzhu: { type: 'object', description: 'На одну порцию', properties: { kkal: { type: 'integer' }, belok: { type: 'integer' }, zhiry: { type: 'integer' }, uglevody: { type: 'integer' } }, required: ['kkal', 'belok', 'zhiry', 'uglevody'] },
      gruppy: { type: 'array', items: { type: 'string' }, description: 'Группы продуктов по отделам магазина, например: Мясо, Овощи и зелень, Бакалея, Специи' },
      produkty: { type: 'array', items: { type: 'object', properties: {
        id: { type: 'string', description: 'Латиница, коротко: beef, onion, rice' },
        gruppa: { type: 'integer', description: 'Номер группы из gruppy, с 0' },
        nazvanie: { type: 'string', description: 'Как в магазине: «Свиная шея», «Рис круглозёрный»' },
        kolichestvo: { type: 'number', description: 'Число на все порции; для «по вкусу» — 0' },
        edinica: { type: 'string', enum: UNITS } }, required: ['id', 'gruppa', 'nazvanie', 'kolichestvo', 'edinica'] } },
      posuda: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, nazvanie: { type: 'string' }, zachem: { type: 'string' } }, required: ['id', 'nazvanie', 'zachem'] } },
      shagi: { type: 'array', description: 'Шаги по порядку. Первый шаг — вся нарезка и подготовка. Каждый шаг 5–30 минут.', items: { type: 'object', properties: {
        nazvanie: { type: 'string' }, minut: { type: 'integer' },
        sinhron: { type: 'string', description: 'Только для двоих поваров: кто кого ждёт и что не начинать раньше времени' },
        oba: { type: 'array', items: ACT, description: 'Действия, если готовит один, или общие для двоих' },
        shef: { type: 'array', items: ACT, description: 'Только для двоих: шеф — соусы, блендер, жарка, вкус' },
        sushef: { type: 'array', items: ACT, description: 'Только для двоих: су-шеф — нарезка, мытьё, гарнир' },
        shutka: { type: 'string', description: 'Короткая шутка по делу, необязательно' } }, required: ['nazvanie', 'minut'] } },
      podacha: { type: 'array', items: { type: 'string' }, description: '3–4 пункта: как разложить красиво' },
      posuda_podachi: { type: 'array', items: { type: 'string' } } },
    required: ['nazvanie', 'podzagolovok', 'porcii', 'vsego_min', 'rukami_min', 'kbzhu', 'gruppy', 'produkty', 'posuda', 'shagi', 'podacha'] },
    few_shot_examples: [{ request: 'Для себя, 2 порции, курица и рис, до 30 минут',
      params: { nazvanie: 'Курица терияки с рисом и брокколи', podzagolovok: 'Бедро с корочкой в глазури из соевого соуса и мёда', kukhnya: 'Японская', glavnoe: 'Курица', porcii: 2, vsego_min: 30, rukami_min: 25,
        kbzhu: { kkal: 900, belok: 58, zhiry: 22, uglevody: 112 }, gruppy: ['Мясо', 'Овощи', 'Бакалея'],
        produkty: [{ id: 'chicken', gruppa: 0, nazvanie: 'Куриное бедро без кожи и кости', kolichestvo: 600, edinica: 'г' }, { id: 'broc', gruppa: 1, nazvanie: 'Брокколи замороженная', kolichestvo: 400, edinica: 'г' }, { id: 'rice', gruppa: 2, nazvanie: 'Рис круглозёрный', kolichestvo: 200, edinica: 'г' }, { id: 'soy', gruppa: 2, nazvanie: 'Соевый соус', kolichestvo: 4, edinica: 'ст.л.' }, { id: 'honey', gruppa: 2, nazvanie: 'Мёд', kolichestvo: 2, edinica: 'ст.л.' }],
        posuda: [{ id: 'pan', nazvanie: 'Большая сковорода', zachem: 'курица и глазурь' }, { id: 'pot', nazvanie: 'Средняя кастрюля с крышкой', zachem: 'рис' }],
        shagi: [{ nazvanie: 'Рис на плиту, соус', minut: 5, oba: [{ tekst: 'Рис {rice} промой, залей водой 1 к 1,5, до кипения, потом **крышка и минимальный огонь**.', posuda: 'Средняя кастрюля с крышкой', taimer_min: 12 }, { tekst: 'Смешай соевый соус {soy} и мёд {honey}.' }] },
          { nazvanie: 'Курица и глазурь', minut: 15, oba: [{ tekst: 'Курицу {chicken} жарь гладкой стороной вниз **6 минут не трогая**, переверни на 4.', posuda: 'Большая сковорода' }, { tekst: 'Влей соус, 2–3 минуты, пока не загустеет. Брокколи {broc} — 4 минуты в кипятке.', posuda: 'Большая сковорода' }] }],
        podacha: ['Рис куполом, курицу полосками рядом.', 'Глазурь со сковороды сверху.'] } }] };

  var REVIEW = { name: 'otchet_revizora', description: 'Проверка рецепта шефом перед выдачей человеку.',
    parameters: { type: 'object', properties: { ok: { type: 'boolean' }, oshibki: { type: 'array', items: { type: 'object', properties: { shag: { type: 'integer' }, chto: { type: 'string' }, kak: { type: 'string', description: 'Как исправить' } }, required: ['chto', 'kak'] } } }, required: ['ok', 'oshibki'] },
    few_shot_examples: [{ request: 'Шаг 2: «Мясо в духовку на 3 часа». Обжарка мяса — в шаге 3.', params: { ok: false, oshibki: [{ shag: 2, chto: 'Мясо идёт в духовку сырым, обжарка позже', kak: 'Перенести обжарку в шаг 2 до духовки' }] } }] };

  function prefsLine() {
    var inf = Object.assign({}, (Z.social && Z.social.info()) || {}), pp = D.profile(), rv = D.reviews(), good = [], bad = [];
    if (!inf.likes && pp.likes) inf.likes = pp.likes; if (!inf.avoid && pp.avoid) inf.avoid = pp.avoid;
    Object.keys(rv).forEach(function (id) { var r = D.byId(id); if (!r) return; if (rv[id].score >= 9) good.push(r.title); else if (rv[id].score <= 6) bad.push(r.title + ' (' + rv[id].score + (rv[id].comment ? ': ' + rv[id].comment : '') + ')'); });
    return [inf.likes ? 'Любит: ' + inf.likes + '.' : '', inf.avoid ? 'ИСКЛЮЧИТЬ ПОЛНОСТЬЮ (ни в каком виде): ' + inf.avoid + '.' : '',
      good.length ? 'Высоко оценил: ' + good.slice(0, 6).join(', ') + '.' : '', bad.length ? 'Не понравилось: ' + bad.slice(0, 4).join('; ') + '.' : ''].filter(Boolean).join(' ');
  }
  function pantryLine() {
    return D.pantry().map(function (p) { var dl = D.daysLeft(p); return p.name + (p.amount != null && p.amount !== '' ? ' ' + Z.fmtNum(+p.amount) + ' ' + (p.unit || '') : '') + (dl != null && dl <= 2 ? ' (съесть за ' + Math.max(0, dl) + ' дн.)' : ''); }).join('; ');
  }
  /* опора на школы признанных шефов — как на технику, без копирования их рецептов и без упоминания имён в тексте рецепта */
  var CRAFT = 'Опирайся на технику и логику вкуса признанных школ: научный подход к жарке, маринадам и температуре (как у Кенджи Лопес-Альта), чёткая классика соусов и обжарки (школа Гордона Рамзи), русская и советская традиция (Похлёбкин, Вильям Ламберти), современное русское бистро и сезонный продукт (в духе Ромы Киселёва и Викентьева). Не копируй их рецепты и не упоминай имена в тексте — только применяй приёмы.';
  var AUDIENCE = 'Готовят новички, люди без привычки планировать, спортсмены и те, кто считает КБЖУ. Поэтому: каждый шаг понятен без опыта, указан огонь (слабый, средний, сильный) и признак готовности (цвет, звук, текстура); время в шаге с запасом примерно в 1,5 раза; таймеры только там, где ждать дольше 5 минут; КБЖУ на порцию считай честно. Никаких медицинских и диетических советов, не обещай похудение или лечение. Порции щедрые, как в хорошем бистро: на взрослого 450–600 г готового блюда, мяса или рыбы не меньше 180–220 г на порцию. Безупречная русская грамматика: правильные падежи, склонения и согласование с числами (1 зубчик, 2 зубчика, 5 зубчиков; 3 минуты, 5 минут).';
  var KIT = 'Посуда дома: сковороды большая, средняя и маленькая; кастрюли две средние и маленькая; блендер; духовка; барный инвентарь. Другой посуды нет.';
  var MODE_RULE = {
    self: 'Готовит один человек для себя. Максимально просто: до 30–40 минут активно, минимум посуды и нарезки. Порции большие и сытные: белок ~60 г, углеводы ~100 г на порцию. Лишние порции — обед на завтра.',
    two: 'Ужин на двоих, романтика. Классика с максимальным вкусом и красивой подачей, без излишеств. Подбери блюдо под вино. Готовит один.',
    crew: 'Готовят двое: шеф (соусы, блендер, жарка, вкус — меньше нарезки) и су-шеф (нарезка, мытьё, гарнир). Нагрузка поровну, никто не стоит без дела. Порции большие: белок ~60 г, углеводы ~100 г на человека. Всё время готовки до 3 часов (заготовки и бульоны можно дольше).'
  };
  var DUO_RULE = 'ДЛЯ ДВОИХ порядок железный: 1) в каждом шаге заполни shef и sushef (oba — только общие действия); 2) в sinhron — кто кого ждёт и что НЕЛЬЗЯ начинать раньше (например, мясо в духовку только после обжарки); 3) если один освобождается раньше — дай ему конкретное дело на этом же шаге; 4) нельзя, чтобы действие одного зависело от того, что второй сделает только в следующем шаге.';

  /* ---------- проверка кодом ---------- */
  function check(a, mode) {
    var err = [];
    if (!a || !Array.isArray(a.produkty) || !a.produkty.length) return ['нет продуктов'];
    if (!Array.isArray(a.shagi) || a.shagi.length < 2) err.push('шагов меньше двух');
    var ids = {}; a.produkty.forEach(function (p) { if (!/^[a-z][a-z0-9_]*$/i.test(p.id || '')) err.push('id продукта «' + p.nazvanie + '» должен быть латиницей'); if (ids[p.id]) err.push('id «' + p.id + '» повторяется'); ids[p.id] = p; if (UNITS.indexOf(p.edinica) < 0) err.push('единица «' + p.edinica + '» у «' + p.nazvanie + '» не из списка'); if (!(p.kolichestvo > 0) && p.edinica !== 'по вкусу') err.push('нет количества у «' + p.nazvanie + '»'); if (!p.nazvanie) err.push('у продукта {' + p.id + '} нет названия (nazvanie)'); });
    var used = {}, txt = '';
    (a.shagi || []).forEach(function (s, i) {
      var all = [].concat(s.oba || [], s.shef || [], s.sushef || []);
      if (!all.length) err.push('шаг ' + (i + 1) + ' «' + s.nazvanie + '» без действий');
      if (mode === 'crew' && i > 0 && (!(s.shef || []).length || !(s.sushef || []).length)) err.push('шаг ' + (i + 1) + ': для двоих заполни shef и sushef');
      if (mode === 'crew' && i > 0 && !s.sinhron) err.push('шаг ' + (i + 1) + ': нет sinhron');
      all.forEach(function (x) { txt += ' ' + x.tekst; String(x.tekst || '').replace(/\{(\w+)(?::[\d.]+)?\}/g, function (m, id) { if (!ids[id]) err.push('в шаге ' + (i + 1) + ' ссылка {' + id + '} на продукт, которого нет в списке'); used[id] = 1; return m; }); });
    });
    return err;
  }
  /* мелочи чиним кодом, а не новым кругом нейросети (каждый круг — минута): лишние продукты убираем, «ужин» из названия вычищаем */
  /* «большая сковорода» → «большую сковороду»: в шагах посуда почти всегда стоит после «в», «на», «возьми» */
  function accName(n) { return n.split(' ').map(function (w) { return w.length > 3 && /ая$/.test(w) ? w.slice(0, -2) + 'ую' : w.length > 3 && /яя$/.test(w) ? w.slice(0, -2) + 'юю' : w.length > 2 && /а$/.test(w) ? w.slice(0, -1) + 'у' : w.length > 2 && /[^и]я$/.test(w) ? w.slice(0, -1) + 'ю' : w; }).join(' '); }
  function autofix(a) {
    if (!a || !Array.isArray(a.produkty) || !Array.isArray(a.shagi)) return a;
    /* ссылки {id} не на продукт: на посуду — подставляем её название, на что-то неизвестное — убираем скобки */
    var pid = {}, tid = {}; a.produkty.forEach(function (p) { pid[p.id] = 1; }); (a.posuda || []).forEach(function (t) { if (t.id) tid[t.id] = t.nazvanie || ''; });
    a.shagi.forEach(function (s) { [].concat(s.oba || [], s.shef || [], s.sushef || []).forEach(function (x) {
      x.tekst = String(x.tekst || '').replace(/\{(\w+)(?::[\d.]+)?\}/g, function (m, id) { return pid[id] ? m : tid[id] != null ? accName(tid[id].toLowerCase()) : ''; }).replace(/\s{2,}/g, ' ');
    }); });
    var used = {};
    a.shagi.forEach(function (s) { [].concat(s.oba || [], s.shef || [], s.sushef || []).forEach(function (x) { String(x.tekst || '').replace(/\{(\w+)(?::[\d.]+)?\}/g, function (m, id) { used[id] = 1; return m; }); }); });
    /* продукт есть в списке, но шаги про него забыли: не выкидываем (так терялось мясо), а добавляем в первый шаг подготовки */
    var lost = a.produkty.filter(function (p) { return !used[p.id]; });
    if (lost.length && a.shagi[0]) { var s0 = a.shagi[0], L0 = s0.oba || s0.shef || (s0.oba = []); L0.push({ tekst: 'Подготовь и держи под рукой: ' + lost.map(function (p) { return String(p.nazvanie || '').toLowerCase() + ' {' + p.id + '}'; }).join(', ') + '.' }); }
    /* единицы «по-человечески» → из списка: капли, дэши, веточки и т.п. */
    a.produkty.forEach(function (p) { var u = String(p.edinica || '').toLowerCase();
      if (UNITS.indexOf(p.edinica) >= 0) return;
      p.edinica = /кап|dash|дэш/.test(u) ? 'капля' : /веточ|стеб/.test(u) ? 'шт' : /стол/.test(u) ? 'ст.л.' : /чайн/.test(u) ? 'ч.л.' : /гр/.test(u) ? 'г' : /мл|милл/.test(u) ? 'мл' : /зуб/.test(u) ? 'зубч.' : /пуч/.test(u) ? 'пучок' : /щеп/.test(u) ? 'щепотка' : /лист/.test(u) ? 'лист' : p.kolichestvo > 0 ? 'шт' : 'по вкусу'; });
    a.produkty.forEach(function (p) { if (p.id && !/^[a-z][a-z0-9_]*$/i.test(p.id)) p.id = p.id.replace(/[^a-z0-9_]/gi, '') || p.id; });
    if (a.nazvanie) a.nazvanie = a.nazvanie.replace(/\s*(на\s+)?(ужин|вечер|ночь)\S*/gi, '').trim();
    return a;
  }
  /* ---------- в формат книги ---------- */
  function round(u, a) { return u === 'г' ? (a >= 200 ? 'g50' : 'g10') : u === 'мл' ? 'ml5' : u === 'шт' ? 'ceil' : /л\.$|щепотка/.test(u) ? 'spoon' : u === 'зубч.' ? 'int' : 'dec1'; }
  var ICO = function (n) { n = String(n || '').toLowerCase(); return /сковор/.test(n) ? 'pan' : /кастр/.test(n) ? 'pot' : /духов|против/.test(n) ? 'oven' : /блендер/.test(n) ? 'blender' : /доск|нож/.test(n) ? 'board' : /миск/.test(n) ? 'glassbowl' : /тарел/.test(n) ? 'plateC' : 'cup'; };
  function build(a, mode, guests) {
    var id = 'ai-' + Date.now().toString(36);
    var ing = a.produkty.map(function (p) { var none = p.edinica === 'по вкусу' || !(p.kolichestvo > 0); return { id: p.id, g: Math.max(0, Math.min((a.gruppy || []).length - 1, p.gruppa | 0)), name: p.nazvanie, amount: none ? null : p.kolichestvo, unit: none ? '' : p.edinica, unitText: none ? 'по вкусу' : undefined, round: round(p.edinica, p.kolichestvo) }; });
    var t = 0, steps = a.shagi.map(function (s) {
      var from = t; t += Math.max(1, s.minut | 0);
      var fmt = function (m) { return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
      var conv = function (L) { return (L || []).map(function (x, j) { var o = { t: x.tekst }; if (x.posuda) o.tool = x.posuda; if (x.taimer_min > 0) o.timer = { id: 't' + from + '_' + j, min: x.taimer_min, label: Z.plain(s.nazvanie).split(/[,.]/)[0].slice(0, 24) }; return o; }); };
      var st = { type: 'step', short: Z.plain(s.nazvanie).split(/[,.]/)[0].slice(0, 22), title: s.nazvanie, time: fmt(from) + ' – ' + fmt(t), dur: s.minut + ' мин' };
      if ((s.shef || []).length || (s.sushef || []).length) { st.lanes = { chef: conv(s.shef), sous: conv(s.sushef) }; if ((s.oba || []).length) st.both = conv(s.oba); if (s.sinhron) st.sync = s.sinhron; }
      else st.both = conv(s.oba);
      if (s.shutka) st.joke = s.shutka;
      return st;
    });
    var k = a.kbzhu || {};
    return { id: id, mode: mode === 'two' ? 'romance' : mode === 'crew' ? 'friends' : 'self', added: Z.today(), addedAt: Date.now(), ai: true,
      meta: { category: 'main', cuisine: a.kukhnya || '', main: a.glavnoe || '', difficulty: 2, activeMin: a.rukami_min || 0 },
      title: a.nazvanie, tagline: a.podzagolovok || '', baseGuests: a.porcii || guests, totalTime: '≈ ' + Z.dur(a.vsego_min || t),
      groups: (a.gruppy && a.gruppy.length ? a.gruppy : ['Продукты']), ingredients: ing,
      dishes: [{ name: a.nazvanie, desc: 'на порцию', kcal: k.kkal || 0, p: k.belok || 0, f: k.zhiry || 0, c: k.uglevody || 0 }],
      tools: [{ zone: 'Посуда', items: (a.posuda || []).map(function (p) { return { id: p.id || ('t' + Math.random().toString(36).slice(2, 6)), icon: ICO(p.nazvanie), name: p.nazvanie, use: p.zachem || '' }; }) }],
      slides: [{ type: 'cover', short: 'Меню', lede: a.podzagolovok || '' }, { type: 'shop', short: 'Продукты' }, { type: 'tools', short: 'Посуда' }].concat(steps)
        .concat([{ type: 'serve', short: 'Подача', title: 'Подача', dishes: a.posuda_podachi || [], points: a.podacha || [] }, { type: 'final', short: 'Финал' }]) };
  }
  function review(r, mode) {
    var text = D.steps(r).map(function (s, i) { var L = function (n, a) { return (a || []).map(function (x) { return n + Z.plain(x.t); }).join(' '); }; return 'Шаг ' + (i + 1) + ' «' + s.title + '» (' + s.dur + '): ' + (s.sync ? '[связка: ' + s.sync + '] ' : '') + L('', s.both) + (s.lanes ? ' ШЕФ: ' + L('', s.lanes.chef) + ' СУ-ШЕФ: ' + L('', s.lanes.sous) : ''); }).join('\n');
    return KukingAI.fn({ fn: REVIEW, temperature: 0.1,
      system: 'Ты строгий шеф-ревизор ресторана. Ищешь только реальные ошибки: опасный или неверный порядок (сырое мясо в духовку, соус до обжарки), пропущенный продукт, нереальное время, повар без дела, недожаренное/пережаренное, техника не по традиции. Мелочи стиля — не ошибки.',
      user: 'Рецепт «' + r.title + '», ' + D.MODE[mode] + ', ' + r.baseGuests + ' порц.\nПродукты: ' + r.ingredients.map(function (i) { return i.name; }).join(', ') + '\n' + text })
      .then(function (v) { return v && v.ok === false && v.oshibki && v.oshibki.length ? v.oshibki.map(function (o) { return (o.shag ? 'шаг ' + o.shag + ': ' : '') + o.chto + ' → ' + o.kak; }) : []; }, function () { return []; });
  }
  /* одна генерация: до трёх попыток с конкретными ошибками */
  function make(o, stage) {
    var mode = o.mode || 'self', guests = o.guests || (mode === 'self' ? 2 : mode === 'two' ? 2 : 6);
    var sys = 'Ты шеф-повар уровня Мишлен и хорошего бистро. Пишешь безупречные рецепты для домашней кухни: традиция, умами, проверенная техника. ' + CRAFT + ' ' + AUDIENCE + ' Пишешь по-русски, простыми словами, только граммы, мл и ложки. ' + (D.profileLine && D.profileLine() ? D.profileLine() : KIT);
    var recent = D.all().slice().sort(function (a, b) { return D.when(b) - D.when(a); }).slice(0, 15).map(function (r) { return r.title; });
    var base = 'Режим: ' + D.MODE[mode] + '. ' + MODE_RULE[mode] + (mode === 'crew' ? ' ' + DUO_RULE : ' Поля shef, sushef, sinhron не заполняй.') + '\nПорций: ' + guests + '.\n' +
      (o.want ? 'Чего хочется: ' + o.want + '\n' : '') + (o.base ? 'Доработай до 10/10 рецепт «' + o.base.title + '»: сохрани идею, исправь слабые места.' + ((D.review(o.base.id) || {}).comment ? ' Замечание: ' + D.review(o.base.id).comment : '') + '\n' : '') +
      (prefsLine() ? prefsLine() + '\n' : '') + (pantryLine() ? 'Есть дома (используй в первую очередь то, что скоро испортится): ' + pantryLine() + '\n' : '') +
      (recent.length ? 'Уже есть в книге, НЕ повторяй эти блюда и их близкие вариации: ' + recent.join('; ') + '.\n' : '') +
      'Каждый продукт из produkty обязан встретиться в шагах как {id}. Все количества — только через {id}. Первый шаг — нарезка и подготовка, потом готовка.';
    /* максимум два круга: написать → (ревизор) → один раз исправить. Если исправление хуже — отдаём первую рабочую версию */
    var tries = 0, last = [], best = null;
    function attempt() {
      tries++; stage(tries === 1 ? 'Шеф пишет рецепт' : 'Исправляю: ' + last[0]);
      return KukingAI.fn({ fn: RECIPE, temperature: tries === 1 ? 0.6 : 0.3, system: sys, user: base + (last.length ? '\nВ прошлой версии ошибки, исправь все:\n- ' + last.join('\n- ') : '') }).then(function (a) {
        var err = check(autofix(a), mode);
        if (err.length) { if (best) return best; last = err.slice(0, 8); if (tries < 2) return attempt(); throw new Error('Рецепт не сошёлся: ' + err[0] + '. Попробуй ещё раз.'); }
        var r = build(a, mode, guests);
        if (tries > 1) return r;
        best = r; stage('Шеф-ревизор проверяет порядок');
        return review(r, mode).then(function (iss) { if (iss.length) { last = iss; return attempt().catch(function () { return best; }); } return r; });
      });
    }
    return attempt();
  }

  /* ---------- уточняющие вопросы: нейросеть спрашивает только то, чего не хватает ---------- */
  var ASK = { name: 'utochnenie', description: 'Уточняющие вопросы перед рецептом, чтобы ничего не додумывать.',
    parameters: { type: 'object', properties: {
      voprosy: { type: 'array', description: 'От 0 до 5 вопросов, только о том, чего нет в запросе. Если всё ясно — пустой список.', items: { type: 'object', properties: {
        vopros: { type: 'string', description: 'Короткий вопрос, до 60 знаков' },
        varianty: { type: 'array', items: { type: 'string' }, description: '2–5 коротких готовых ответа, до 30 знаков каждый' },
        neskolko: { type: 'boolean', description: 'Можно выбрать несколько ответов' } }, required: ['vopros', 'varianty'] } } }, required: ['voprosy'] },
    few_shot_examples: [{ request: 'Запрос: «мясо». Для себя, 2 порции.', params: { voprosy: [
      { vopros: 'Какое мясо?', varianty: ['Говядина', 'Свинина', 'Курица', 'Индейка', 'Фарш'] },
      { vopros: 'С чем подать?', varianty: ['Рис', 'Картошка', 'Паста', 'Гречка', 'Овощи'] },
      { vopros: 'Сколько есть времени?', varianty: ['До 30 минут', 'До часа', 'Не спешу'] },
      { vopros: 'Какой вкус?', varianty: ['Острое', 'Сливочное', 'Томатное', 'Азиатское', 'Классика'], neskolko: true }] } }] };
  var ASK_SYS = 'Ты шеф, который перед готовкой уточняет заказ, чтобы ничего не додумывать. Смотришь, чего не хватает: основной продукт, гарнир или основа, время, вкус и острота, кухня. НЕ спрашивай, как готовить (сковорода, духовка и т.п.) — способ выбирает шеф ради максимального вкуса. НЕ спрашивай про цель питания, КБЖУ и тело — это уже известно из профиля. Спрашиваешь только о недостающем, максимум 5 вопросов, у каждого готовые варианты ответа. ' +
    'Нельзя: вопросы о здоровье, болезнях, лекарствах, беременности, весе тела; медицинские и диетические советы. Аллергии и то, что человек не ест, уже известны — не переспрашивай.';
  function ask(o) {
    return KukingAI.fn({ fn: ASK, temperature: 0.2, system: ASK_SYS,
      user: 'Запрос: «' + (o.want || 'без пожеланий') + '». ' + D.MODE[o.mode] + ', ' + o.guests + ' порц.' + (prefsLine() ? '\nО человеке: ' + prefsLine() : '') })
      .then(function (a) { return ((a && a.voprosy) || []).filter(function (q) { return q && q.vopros && q.varianty && q.varianty.length; }).slice(0, 5); });
  }

  function notifyDone(r) {
    try { if (!('Notification' in window) || Notification.permission !== 'granted' || !navigator.serviceWorker) return;
      navigator.serviceWorker.ready.then(function (reg) { reg.showNotification('Рецепт готов', { body: r.title + ' — уже в книге', tag: 'gen-' + r.id, data: { url: '#/r/' + encodeURIComponent(r.id) } }); }); } catch (e) {}
  }
  function needAccount() {
    var sh = Z.sheet('Нужен аккаунт', '<div class="onb"><div class="onb-e">' + Z.icon('chip') + '</div><p class="onb-t">Нейросеть — для своих</p><p class="onb-s">Шеф-нейросеть работает на нашем сервере, поэтому ей нужен аккаунт. Это бесплатно и занимает 10 секунд. Книга, план и кладовка работают и без него.</p>' +
      '<button type="button" class="btn btn-act btn-wide" data-up style="margin-top:16px">Создать аккаунт</button><button type="button" class="btn btn-ghost btn-wide" data-in>У меня есть аккаунт</button></div>');
    sh.body.onclick = function (e) { if (e.target.closest('[data-up]')) { sh.close(); Z.askLogin('up'); } else if (e.target.closest('[data-in]')) { sh.close(); Z.askLogin('in'); } };
  }
  /* ---------- фоновая генерация: задание хранится в памяти телефона и продолжается после выхода из приложения ---------- */
  var DRAFT = 'kuking:genDraft', JOB = 'kuking:genJob', running = false, ui = null;
  function isNet(e) { return !!e && (e.code === 'network' || /Связь|fetch|Load failed|NetworkError|сеть/i.test(e.message || '')); }
  function startJob(job) {
    running = true; Z.ls.set(JOB, job);
    return make(job, function (t) { if (ui) ui.stage(t); }).then(function (r) {
      running = false; Z.ls.del(JOB); D.addRecipe(r); if (job.day) D.planAdd(job.day, r.id, job.guests);
      if (ui) ui.done(r); else { notifyDone(r); Z.toast('Готов рецепт «' + r.title + '»', 'Открыть', function () { Z.go('r/' + encodeURIComponent(r.id)); }); }
      return r;
    }, function (e) {
      running = false;
      if (isNet(e) && (job.net = (job.net || 0) + 1) <= 5) { Z.ls.set(JOB, job); if (ui) ui.stage('Связь прервалась, продолжаю…'); if (!document.hidden) setTimeout(resume, 4000); return; }
      Z.ls.del(JOB);
      if (ui) ui.fail(e); else Z.toast('Рецепт не получился: ' + ((e && e.message) || 'нейросеть не ответила'));
    });
  }
  function resume() {
    if (running || document.hidden) return; var job = Z.ls.get(JOB, null);
    if (!job || !(window.KukingAI && KukingAI.ready())) return;
    if (Date.now() - (job.at || 0) > 6 * 3600e3) return Z.ls.del(JOB); // старше 6 часов — уже неактуально
    if (!ui) Z.toast('Продолжаю готовить рецепт…');
    startJob(job);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { setTimeout(resume, 1500); setTimeout(resumeWeek, 2000); } });
  setTimeout(function () { resume(); resumeWeek(); }, 5000);

  /* ---------- экран ожидания: этапы и полоска ---------- */
  var JOKES = ['Шеф точит нож и смотрит на тебя с уважением.', 'Ревизор уже нюхает соус. Строгий тип.', 'Считаю граммы. Ложка соли ≠ ложка сахара, проверено.', 'Подбираю огонь: не «как-нибудь», а средний.', 'Если сейчас выйти, я не обижусь и доготовлю сам.', 'Белок пересчитан, совесть чиста.', 'Классика плюс немного хулиганства — фирменный стиль.', 'Ещё чуть-чуть. Хорошее блюдо, как и хороший шеф, не торопится.'];
  setInterval(function () { var n = document.querySelector('[data-joke]'); if (n) { n.style.opacity = 0; setTimeout(function () { n.textContent = JOKES[Math.floor(Math.random() * JOKES.length)]; n.style.opacity = 1; }, 300); } }, 6000);
  var STAGES = ['Шеф пишет рецепт', 'Шеф-ревизор проверяет', 'Доводим до ума', 'Готово'];
  function waitHTML(i, note) {
    return '<div class="gen-wait"><div class="gen-bar"><i style="width:' + Math.round((i + 1) / STAGES.length * 100) + '%"></i></div>' +
      '<ol class="gen-steps">' + STAGES.slice(0, 3).map(function (t, j) { return '<li class="' + (j < i ? 'is-done' : j === i ? 'is-now' : '') + '">' + (j < i ? Z.icon('check') : j === i ? '<span class="spin"></span>' : '<span class="dot"></span>') + '<span>' + t + (j === i && note ? '<small>' + E(note) + '</small>' : '') + '</span></li>'; }).join('') + '</ol>' +
      '<p class="gen-joke" data-joke>' + JOKES[Math.floor(Math.random() * JOKES.length)] + '</p>' +
      '<p class="small muted" style="margin-top:14px">Обычно около минуты. Можно закрыть окно: рецепт сам появится в книге, а если включены уведомления, пришлю пуш.</p></div>';
  }

  /* ---------- окно «Новый рецепт»: пожелание → вопросы → «понял так» → готовка ---------- */
  function recipeSheet(opt) {
    opt = opt || {};
    if (!(window.KukingAI && KukingAI.ready())) return needAccount();
    var dr = Z.ls.get(DRAFT, null) || {};
    var mode = opt.mode || dr.mode || 'self', guests = dr.guests || { self: 2, two: 2, crew: 6 }[mode], want = dr.want || '', busy = false, qs = [], ans = {};
    function saveDraft() { var ta = s && s.body.querySelector('#gw'); if (ta) want = ta.value; if (want.trim()) Z.ls.set(DRAFT, { want: want, mode: mode, guests: guests }); else Z.ls.del(DRAFT); }
    var soon = D.pantry().filter(function (p) { var dl = D.daysLeft(p); return dl != null && dl <= 2; }).map(function (p) { return p.name; });
    function first() {
      return '<div class="seg" role="tablist">' + [['self', 'Для себя'], ['two', 'Вдвоём'], ['crew', 'Компания']].map(function (m) { return '<button type="button" role="tab" data-m="' + m[0] + '" aria-selected="' + (mode === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div>' +
        '<div class="bar" style="margin-top:12px"><p style="font-weight:600">Порции</p><div class="stepper"><button type="button" class="icon-btn" data-gg="-1" aria-label="Меньше">' + Z.icon('minus') + '</button><span class="num">' + guests + '</span><button type="button" class="icon-btn" data-gg="1" aria-label="Больше">' + Z.icon('plus') + '</button></div></div>' +
        '<div class="fld"><label for="gw">Чего хочется</label><textarea id="gw" class="inp" placeholder="Хоть одно слово: «курица», «что-то острое». Дальше уточню." maxlength="300">' + E(want) + '</textarea></div>' +
        (soon.length ? '<button type="button" class="chip" data-soon style="margin-top:8px">Из того, что скоро испортится: ' + E(soon.slice(0, 3).join(', ')) + '</button>' : '') +
        '<button type="button" class="btn btn-act btn-wide" data-next style="margin-top:18px">Дальше</button>' +
        '<button type="button" class="btn btn-ghost btn-wide" data-surprise style="margin-top:6px">' + Z.icon('spark') + 'Без вопросов, удиви меня</button>';
    }
    function questions() {
      return '<p class="small muted">Отвечай кнопками или своими словами. Что пропустишь, решит шеф.</p>' + qs.map(function (q, i) {
        var a = ans[i] || { pick: [], own: '' };
        return '<div class="fld"><label>' + E(q.vopros) + (q.neskolko ? ' <span class="muted">(можно несколько)</span>' : '') + '</label><div class="chips" style="margin:0;padding:0;flex-wrap:wrap">' +
          q.varianty.map(function (v, j) { return '<button type="button" class="chip" data-q="' + i + '" data-v="' + j + '" aria-pressed="' + (a.pick.indexOf(j) >= 0) + '">' + E(v) + '</button>'; }).join('') + '<button type="button" class="chip" data-other="' + i + '" aria-pressed="' + !!a.own + '">Своё…</button></div>' +
          '<input class="inp" data-own="' + i + '" placeholder="Напиши своими словами" value="' + E(a.own) + '" style="margin-top:8px' + (a.own ? '' : ';display:none') + '" maxlength="120"></div>';
      }).join('') + '<button type="button" class="btn btn-act btn-wide" data-sum style="margin-top:18px">Дальше</button>';
    }
    function readOwn() { s.body.querySelectorAll('[data-own]').forEach(function (inp) { var i = +inp.getAttribute('data-own'); ans[i] = ans[i] || { pick: [], own: '' }; ans[i].own = inp.value.trim(); }); }
    function answersText() {
      return qs.map(function (q, i) { var a = ans[i] || { pick: [], own: '' }, v = a.pick.map(function (j) { return q.varianty[j]; }); if (a.own) v.push(a.own); return v.length ? q.vopros + ' — ' + v.join(', ') : ''; }).filter(Boolean);
    }
    function summary() {
      var L = answersText();
      return '<p class="d3">Понял так</p><ul class="sum-list">' +
        '<li>' + E(D.MODE[mode]) + ', ' + guests + ' ' + Z.plural(guests, 'порция', 'порции', 'порций') + '</li>' +
        (want ? '<li>' + E(want) + '</li>' : '') + L.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') +
        (L.length < qs.length ? '<li class="muted">Остальное на усмотрение шефа</li>' : '') + '</ul>' +
        '<button type="button" class="btn btn-act btn-wide" data-go style="margin-top:18px">' + Z.icon('spark') + 'Да, готовь</button>' +
        '<button type="button" class="btn btn-ghost btn-wide" data-back style="margin-top:6px">Поправить ответы</button>';
    }
    function cook(surprise) {
      busy = true; var L = answersText();
      var full = surprise ? (want ? want + '. ' : '') + 'Удиви: выбери сам, но в рамках правил.' : want + (L.length ? '\nУточнения (следуй строго, ничего не добавляй против них): ' + L.join('; ') : '');
      Z.ls.del(DRAFT);
      s.set(waitHTML(0)); bindUI();
      startJob({ mode: mode, guests: guests, want: full, day: opt.day || null, at: Date.now() });
    }
    function bindUI() {
      ui = {
        stage: function (t) { if (s.closed) return; var i = /ревизор/i.test(t) ? 1 : /Исправляю/.test(t) ? 2 : /Связь/.test(t) ? -1 : 0; s.set(i < 0 ? waitHTML(0, t) : waitHTML(i, i === 2 ? t.replace(/^Исправляю:\s*/, '') : '')); },
        done: function (r) { ui = null; busy = false; s.close(); Z.go('r/' + encodeURIComponent(r.id)); Z.haptic(15); },
        fail: function (er) { ui = null; busy = false; s.set('<p class="err" style="font-size:16px">' + E(er && er.message || 'Нейросеть не ответила') + '</p><button type="button" class="btn btn-act btn-wide" data-retry style="margin-top:16px">Попробовать ещё</button>'); s.body.querySelector('[data-retry]').onclick = function () { s.close(); recipeSheet({ mode: mode, day: opt.day }); }; }
      };
    }
    var s = Z.sheet('Новый рецепт', first(), { onClose: function () { ui = null; if (!busy) saveDraft(); } });
    s.body.addEventListener('input', function (e) { if (e.target.id === 'gw') { want = e.target.value; saveDraft(); } });
    if (running || Z.ls.get(JOB, null)) { busy = true; s.set(waitHTML(0)); bindUI(); if (!running) resume(); }
    s.body.onclick = function (e) {
      if (busy) return; var b;
      if ((b = e.target.closest('[data-m]'))) { want = s.body.querySelector('#gw').value; mode = b.getAttribute('data-m'); guests = { self: 2, two: 2, crew: 6 }[mode]; s.set(first()); return; }
      if ((b = e.target.closest('[data-gg]'))) { want = s.body.querySelector('#gw').value; guests = Math.max(1, Math.min(14, guests + +b.getAttribute('data-gg'))); if (guests >= 5 && mode !== 'crew') mode = 'crew'; s.set(first()); return; }
      if (e.target.closest('[data-soon]')) { var ta = s.body.querySelector('#gw'); ta.value = (ta.value ? ta.value + ', ' : '') + 'использовать: ' + soon.slice(0, 3).join(', '); return; }
      if (e.target.closest('[data-surprise]')) { want = s.body.querySelector('#gw').value.trim(); qs = []; cook(true); return; }
      if (e.target.closest('[data-next]')) {
        want = s.body.querySelector('#gw').value.trim(); busy = true;
        s.set('<div class="gen-wait"><p class="d3"><span class="spin"></span> Думаю, что уточнить</p></div>');
        ask({ want: want, mode: mode, guests: guests }).then(function (q) { busy = false; if (s.closed) return; qs = q; ans = {}; s.set(qs.length ? questions() : summary()); },
          function () { busy = false; if (s.closed) return; qs = []; s.set(summary()); });
        return;
      }
      if ((b = e.target.closest('[data-q]'))) {
        readOwn(); var i = +b.getAttribute('data-q'), j = +b.getAttribute('data-v'), a = ans[i] = ans[i] || { pick: [], own: '' };
        if (qs[i].neskolko) { var k = a.pick.indexOf(j); if (k >= 0) a.pick.splice(k, 1); else a.pick.push(j); } else a.pick = a.pick[0] === j ? [] : [j];
        s.body.querySelectorAll('[data-q="' + i + '"]').forEach(function (x) { x.setAttribute('aria-pressed', a.pick.indexOf(+x.getAttribute('data-v')) >= 0); });
        return;
      }
      if ((b = e.target.closest('[data-other]'))) { var inp = s.body.querySelector('[data-own="' + b.getAttribute('data-other') + '"]'); var show = inp.style.display === 'none'; inp.style.display = show ? '' : 'none'; b.setAttribute('aria-pressed', show); if (show) inp.focus(); else inp.value = ''; return; }
      if (e.target.closest('[data-sum]')) { readOwn(); s.set(summary()); return; }
      if (e.target.closest('[data-back]')) { s.set(qs.length ? questions() : first()); return; }
      if (e.target.closest('[data-go]')) cook(false);
    };
  }

  /* ---------- меню недели ---------- */
  var WEEK = { name: 'menyu_nedeli', description: 'Реалистичная неделя готовки для одного человека.',
    parameters: { type: 'object', properties: { dni: { type: 'array', items: { type: 'object', properties: {
      den: { type: 'string', description: 'Дата YYYY-MM-DD строго из списка' },
      istochnik: { type: 'string', enum: ['kniga', 'novoe'] },
      id: { type: 'string', description: 'id рецепта из книги, если kniga' },
      nazvanie: { type: 'string', description: 'Для нового: конкретное блюдо 3–7 слов' },
      pochemu: { type: 'string', description: 'До 50 знаков' } }, required: ['den', 'istochnik', 'pochemu'] } } }, required: ['dni'] } };
  var RXF = /рыб|лосос|треск|сибас|тунец|сельд|кревет|миди|кальмар|форел|скумбр|судак|дорад|палтус/;
  function weekSheet() {
    if (!(window.KukingAI && KukingAI.ready())) return needAccount();
    var times = 3, por = 2, t = Z.today(), kinds = Z.ls.get('kuking:weekKinds', ['main']), meats = Z.ls.get('kuking:weekMeats', []), perDay = +(D.cfg().perDay || 1);
    var MEATS = [['курица', 'Курица', /кур|бедр|грудк|окороч|цыпл/], ['говядина', 'Говядина', /говя|телят/], ['свинина', 'Свинина', /свин|бекон|корейк/], ['рыба', 'Рыба и морепродукты', RXF], ['баранина', 'Баранина', /баран|ягн/], ['индейка', 'Индейка', /индей/], ['фарш', 'Фарш', /фарш/]];
    var KINDS = [['main', 'Вторые'], ['soup', 'Супы'], ['salad', 'Салаты'], ['breakfast', 'Завтраки'], ['dessert', 'Десерты']];
    var free = []; for (var i = 0; i < 7; i++) { var k = Z.addDays(t, i); if (!D.dayIds(k).length) free.push(k); }
    var ag = D.agenda(t, 7); free = free.filter(function (k) { return !ag.filter(function (d) { return d.key === k; })[0].eat.length; });
    function body() {
      return '<p class="lead" style="margin-top:0">Выбери, сколько раз готовить. Остальное подберу сам: новое, любимое и то, что дома скоро испортится. Лишнее потом уберёшь крестиком.</p>' +
        '<div class="fld"><label>Сколько раз готовить</label><div class="chips" style="margin:0;padding:0">' + (perDay > 1 ? [3, 5, 7, 10, 14] : [2, 3, 4, 5, 6, 7]).map(function (n) { return '<button type="button" class="chip" data-t="' + n + '" aria-pressed="' + (times === n) + '">' + n + '</button>'; }).join('') + '</div></div>' +
        '<div class="fld"><label>Что готовить</label><div class="chips" style="margin:0;padding:0;flex-wrap:wrap">' + KINDS.map(function (k) { return '<button type="button" class="chip" data-wk="' + k[0] + '" aria-pressed="' + (kinds.indexOf(k[0]) >= 0) + '">' + k[1] + '</button>'; }).join('') + '</div><p class="small muted">Можно несколько. Неделя будет только из выбранного.</p></div>' +
        '<div class="fld"><label>Мясо и рыба</label><div class="chips" style="margin:0;padding:0;flex-wrap:wrap">' + MEATS.map(function (m) { return '<button type="button" class="chip" data-wm="' + m[0] + '" aria-pressed="' + (meats.indexOf(m[0]) >= 0) + '">' + m[1] + '</button>'; }).join('') + '</div><p class="small muted">Ничего не выбрал — будет разнообразно, белок каждый раз другой.</p></div>' +
        '<div class="fld"><label>Порций за раз</label><div class="chips" style="margin:0;padding:0">' + [1, 2, 3].map(function (n) { return '<button type="button" class="chip" data-p="' + n + '" aria-pressed="' + (por === n) + '">' + n + '</button>'; }).join('') + '</div><p class="small muted">' + (por > 1 ? 'Остальные дни доедаешь.' : 'Каждый раз свежее.') + '</p></div>' +
        '<p class="small muted" style="margin-top:12px">Свободных дней: ' + free.length + '. Кладовка учтена.</p>' +
        '<button type="button" class="btn btn-act btn-wide" data-go style="margin-top:16px"' + (free.length ? '' : ' disabled') + '>Предложить меню</button>' +
        '<p class="small muted" style="margin-top:14px">План можно попросить и у Claude в чате — он пришлёт ссылку, по ней план встанет сюда.</p>';
    }
    var s = Z.sheet('Неделя', body()), plan = null; s.el.setAttribute('data-week-sheet', '1'); s.body.style.minHeight = '60vh';
    s.body.onclick = function (e) {
      var b;
      if ((b = e.target.closest('[data-t]'))) { times = +b.getAttribute('data-t'); s.set(body()); return; }
      if ((b = e.target.closest('[data-p]'))) { por = +b.getAttribute('data-p'); s.set(body()); return; }
      if ((b = e.target.closest('[data-wk]'))) { var wk = b.getAttribute('data-wk'), i = kinds.indexOf(wk); if (i >= 0) { if (kinds.length > 1) kinds.splice(i, 1); } else kinds.push(wk); Z.ls.set('kuking:weekKinds', kinds); s.set(body()); return; }
      if ((b = e.target.closest('[data-wm]'))) { var wm = b.getAttribute('data-wm'), mi = meats.indexOf(wm); if (mi >= 0) meats.splice(mi, 1); else meats.push(wm); Z.ls.set('kuking:weekMeats', meats); b.setAttribute('aria-pressed', mi < 0); return; }
      if (e.target.closest('[data-go]')) return propose();
      if ((b = e.target.closest('[data-rm]'))) { var dd = b.getAttribute('data-rm'); plan = plan.filter(function (x) { return x.key !== dd; }); var li = s.body.querySelector('[data-wd="' + dd + '"]'); if (li) li.remove(); if (!plan.length) s.set(body()); return; }
      if (e.target.closest('[data-ok]')) return accept();
    };
    function propose() {
      s.set('<div class="empty" style="padding:24px 0"><span class="spin" style="width:32px;height:32px"></span><p class="d3" style="margin-top:16px">Собираю неделю</p></div>');
      var rv = D.reviews(), last = {};
      Object.keys(D.plan().days).forEach(function (k) { if (k < t) D.plan().days[k].forEach(function (id) { if (!last[id] || last[id] < k) last[id] = k; }); });
      var ago = function (id) { var x = last[id] || (rv[id] && rv[id].at); return x ? (Z.dParse(t) - Z.dParse(String(x).slice(0, 10))) / 864e5 : 999; };
      var cand = D.all().filter(function (r) { var v = rv[r.id]; return v && (v.score >= 10 || (v.score === 9 && ago(r.id) >= 14)) && D.mode(r) === 'self'; }).map(function (r) { return { id: r.id, t: r.title, ocenka: rv[r.id].score }; });
      /* классика из «Кулинарной книги» готова сразу — неделя собирается за секунды; новых нейросеть пишет не больше двух */
      var kindOf = function (r) { return r.kind || 'main'; };
      cand = cand.filter(function (c) { return kinds.indexOf(kindOf(D.byId(c.id) || {})) >= 0; });
      var meatOk = function (r) { if (!meats.length || kindOf(r) !== 'main') return true; var hay = D.nk(r.title + ' ' + (r.ingredients || []).map(function (i) { return i.name; }).join(' ')); return MEATS.some(function (m) { return meats.indexOf(m[0]) >= 0 && m[2].test(hay); }); };
      var libc = D.all().filter(function (r) { return r.lib && !r.drink && kinds.indexOf(kindOf(r)) >= 0 && meatOk(r) && !rv[r.id] && ago(r.id) >= 21 && D.mode(r) !== 'crew'; }).sort(function () { return Math.random() - 0.5; }).slice(0, 30).map(function (r) { return { id: r.id, t: r.title, vremya: D.total(r) }; });
      cand = cand.concat(libc);
      var n = Math.min(times, free.length * perDay), gap = Math.max(1, Math.floor(free.length * perDay / n));
      KukingAI.fn({ fn: WEEK, temperature: 0.5,
        system: 'Ты шеф и нутрициолог. Планируешь простую сытную неделю готовки для одного человека без запары.',
        user: 'Свободные дни: ' + free.map(function (k) { return k + ' (' + Z.DOW[Z.dParse(k).getDay()] + ')'; }).join(', ') + '.\nГотовок: ровно ' + n + (perDay > 1 ? ', можно до ' + perDay + ' разных блюд в один день (например, обед и ужин)' : ', дни не подряд, примерно через ' + gap) + '. Каждое блюдо на ' + por + ' порц.\n' + (meats.length ? 'Белок во вторых блюдах — ТОЛЬКО: ' + meats.join(', ') + ', чередуй их.\n' : 'Белок каждый раз разный: курица, говядина, свинина, рыба — не повторяй два раза подряд.\n') +
          (prefsLine() ? prefsLine() + '\n' : '') + (D.profileLine && D.profileLine() ? D.profileLine() + '\n' : '') + (pantryLine() ? 'Есть дома: ' + pantryLine() + '. Сначала то, что скоро испортится.\n' : '') +
          (cand.length ? 'Из книги (istochnik=kniga, id строго из списка) бери большую часть недели: ' + JSON.stringify(cand) + '.\n' : 'Из книги брать нечего.\n') +
          'Типы блюд — ТОЛЬКО: ' + kinds.map(function (k) { return { main: 'вторые блюда (горячее)', soup: 'супы', salad: 'салаты', breakfast: 'завтраки', dessert: 'десерты' }[k]; }).join(', ') + '. Других типов не предлагай.\n' + 'НОВЫХ блюд (istochnik=novoe) не больше двух: простые, активно до 30–40 минут. Белок каждый раз другой, блюда хорошо стоят в холодильнике. Названия — конкретная еда.' })
        .then(function (v) {
          var used = {}, nNew = 0;
          plan = (v && v.dni || []).filter(function (x) { if (!x || free.indexOf(x.den) < 0 || (used[x.den] || 0) >= perDay) return false; if (x.istochnik === 'kniga') { if (!cand.some(function (c) { return c.id === x.id; })) return false; } else if (!x.nazvanie || ++nNew > 2) return false; used[x.den] = (used[x.den] || 0) + 1; return true; }).slice(0, n).map(function (x, i) { x.key = x.den + '_' + i; return x; });
          if (!plan.length) throw new Error('Нейросеть не собрала меню');
          s.set('<ul class="list">' + plan.map(function (x) { var r = x.istochnik === 'kniga' ? D.byId(x.id) : null; return '<li class="li" data-wd="' + x.key + '" style="align-items:center"><span style="width:52px;flex:none"><span class="small muted">' + Z.DOW[Z.dParse(x.den).getDay()] + '</span><b class="num" style="display:block;font-size:22px">' + Z.dParse(x.den).getDate() + '</b></span><span class="grow"><b>' + E(r ? r.title : x.nazvanie) + '</b><span class="chk-sub">' + E(r ? (r.lib ? 'из кулинарной книги, готово сразу' : (rv[r.id] || {}).score === 9 ? 'из книги, доработаю до 10' : 'из книги, 10 из 10') : 'новое, напишу') + (x.pochemu ? ', ' + E(x.pochemu) : '') + '</span></span><span class="wm" aria-live="polite"><button type="button" class="icon-btn" data-rm="' + x.key + '" aria-label="Убрать этот день">' + Z.icon('x') + '</button></span></li>'; }).join('') + '</ul>' +
            '<p class="small muted" style="margin-top:10px">Новые рецепты напишу одновременно, обычно 2–3 минуты на всю неделю. Окно можно закрыть, даже выйти из приложения.</p><div class="row" style="margin-top:14px"><button type="button" class="btn btn-soft" data-go>Другое меню</button><button type="button" class="btn btn-act grow" data-ok>В план</button></div>');
        }).catch(function (er) { s.set('<p class="err" style="font-size:16px">' + E(er.message || 'Нейросеть не ответила') + '</p><button type="button" class="btn btn-act btn-wide" data-go style="margin-top:16px">Ещё раз</button>'); });
    }
    function accept() {
      var b = s.body.querySelector('[data-ok]'); b.disabled = true; b.innerHTML = '<span class="spin"></span>'; s.body.querySelector('[data-go]').disabled = true; s.body.querySelectorAll('[data-rm]').forEach(function (x) { x.remove(); });
      weekUI = { sheet: s, mark: function (den, h) { var n = s.body.querySelector('[data-wd="' + den + '"] .wm'); if (n) n.innerHTML = h; } };
      runWeek({ items: plan.slice(), por: por, at: Date.now(), fails: 0 });
    }
  }

  /* ---------- неделя в фоне: все новые рецепты пишутся параллельно (по 3), прогресс хранится в памяти телефона ---------- */
  var WJOB = 'kuking:weekJob', weekRunning = false, weekUI = null;
  function runWeek(job) {
    weekRunning = true; Z.ls.set(WJOB, job);
    var por = job.por, live = 0, idx = 0, items = job.items.slice();
    function mark(den, h) { if (weekUI && !weekUI.sheet.closed) weekUI.mark(den, h); }
    function save() { Z.ls.set(WJOB, job); }
    function finish() {
      weekRunning = false; Z.ls.del(WJOB);
      Z.toast(job.fails ? 'Неделя в плане, но ' + job.fails + ' ' + Z.plural(job.fails, 'рецепт не получился', 'рецепта не получились', 'рецептов не получились') : 'Неделя в плане', 'Открыть', function () { Z.go('plan'); });
      if (weekUI && !weekUI.sheet.closed) { weekUI.sheet.close(); Z.go('plan'); } weekUI = null;
      try { if (!document.hidden || !('Notification' in window) || Notification.permission !== 'granted') return; navigator.serviceWorker.ready.then(function (reg) { reg.showNotification('Неделя готова', { body: 'Все блюда в плане', tag: 'week' }); }); } catch (e) {}
    }
    function done(x, ok) { job.items = job.items.filter(function (y) { return (y.key || y.den) !== (x.key || x.den); }); if (!ok) job.fails++; save(); mark(x.key || x.den, Z.icon(ok ? 'check' : 'x')); live--; pump(); }
    function pump() {
      if (!job.items.length && !live) return finish();
      while (live < 3 && idx < items.length) (function (x) {
        idx++; live++;
        var r = x.istochnik === 'kniga' ? D.byId(x.id) : null;
        if (r && (r.lib || (D.reviews()[r.id] || {}).score >= 10)) { D.planAdd(x.den, r.id, por); return done(x, true); }
        mark(x.key || x.den, '<span class="spin"></span>');
        make(r ? { mode: 'self', guests: por, base: r } : { mode: 'self', guests: por, want: x.nazvanie + (x.pochemu ? ' (' + x.pochemu + ')' : '') }, function () {})
          .then(function (nr) { if (r) nr.title = r.title; D.addRecipe(nr); D.planAdd(x.den, nr.id, por); done(x, true); },
            function (e) { if (isNet(e) && document.hidden) { live--; weekRunning = live > 0; return; } done(x, false); });
      })(items[idx]);
    }
    pump();
  }
  function resumeWeek() {
    if (weekRunning || document.hidden) return; var job = Z.ls.get(WJOB, null);
    if (!job || !job.items || !job.items.length || !(window.KukingAI && KukingAI.ready())) return;
    if (Date.now() - (job.at || 0) > 12 * 3600e3) return Z.ls.del(WJOB);
    Z.toast('Продолжаю собирать неделю…'); runWeek(job);
  }

  Z.gen = { recipe: recipeSheet, week: weekSheet, make: make, check: check, build: build };
})();
