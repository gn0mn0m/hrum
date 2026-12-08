/* Настройки: оформление, профиль и вкусы (их учитывает нейросеть), уведомления, аккаунт, данные и удаление аккаунта. */
(function () {
  'use strict';
  var Z = window.Z, D = Z.data, E = Z.esc;
  var ACC = [['saffron', 'Шафран', '#E8772E'], ['beet', 'Свёкла', '#B0304F'], ['sorrel', 'Щавель', '#4E8A3E']];

  function chipRow(attr, list, cur) { return '<div class="chips" style="margin:0;padding:0;flex-wrap:wrap">' + list.map(function (x) { return '<button type="button" class="chip" ' + attr + '="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function num(id, v, ph) { return '<input id="' + id + '" class="inp" inputmode="numeric" pattern="[0-9]*" maxlength="4" value="' + (v || '') + '" placeholder="' + ph + '">'; }
  function profHTML() {
    var p = D.profile(), kit = p.kit || [], known = [];
    D.KITG.forEach(function (g) { known = known.concat(g[1]); });
    var mine = kit.filter(function (k) { return known.indexOf(k) < 0; });
    var chip = function (k) { return '<button type="button" class="chip" data-kit="' + E(k) + '" aria-pressed="' + (kit.indexOf(k) >= 0) + '">' + E(k) + '</button>'; };
    return '<details class="grp-d"><summary>' + Z.icon('pan', 'ico-s') + 'Посуда и техника · ' + kit.length + '</summary><p class="small muted">Отметь, что есть дома. Шеф берёт только отмеченное: есть аэрогриль — может предложить его вместо духовки.</p>' +
      D.KITG.concat(mine.length ? [['Своё', mine]] : []).map(function (g) { return '<p class="grp">' + g[0] + '</p><div class="chips" style="margin:6px 0 0;padding:0;flex-wrap:wrap">' + g[1].map(chip).join('') + '</div>'; }).join('') +
      '<div class="row" style="margin-top:8px;gap:8px"><input id="kitn" class="inp grow" maxlength="40" placeholder="Добавить: вок, мультиварка, гриль…"><button type="button" class="btn btn-soft" data-kitadd>Добавить</button></div>' +
      '</details><details class="grp-d"' + (p.goal || p.sport || p.skill ? ' open' : '') + '><summary>' + Z.icon('target', 'ico-s') + 'Тело, цель и спорт' + (p.goal ? ' · ' + ({ cut: 'снизить вес', keep: 'держать форму', bulk: 'набор массы', tasty: 'просто вкусно' })[p.goal] : '') + '</summary><p class="small muted">Всё необязательно. Пол, возраст, рост, вес, норма и питание хранятся только в этом телефоне.</p>' +
      '<div class="fld"><label>Пол</label>' + chipRow('data-sex', [['m', 'Мужчина'], ['f', 'Женщина']], p.sex) + '</div>' +
      '<div class="grid4"><div class="fld"><label for="pa">Возраст</label>' + num('pa', p.age, 'лет') + '</div><div class="fld"><label for="ph">Рост</label>' + num('ph', p.height, 'см') + '</div><div class="fld"><label for="pw">Вес</label>' + num('pw', p.weight, 'кг') + '</div></div>' +
      '<div class="fld"><label>Питание</label><div class="chips" style="margin:0;padding:0;flex-wrap:wrap">' + D.DIET.map(function (d) { return '<button type="button" class="chip" data-diet="' + d[0] + '" aria-pressed="' + ((p.diet || []).indexOf(d[0]) >= 0) + '">' + d[1] + '</button>'; }).join('') + '</div><p class="small muted" style="margin-top:6px">Отмеченное нейросеть строго соблюдает, а на подходящих рецептах появляется метка.</p></div>' +
      '<div class="fld"><label>Цель</label>' + chipRow('data-goal', [['cut', 'Снизить вес'], ['keep', 'Держать форму'], ['bulk', 'Набор массы'], ['tasty', 'Просто вкусно']], p.goal) + '</div>' +
      '<div class="fld"><label>Приёмов пищи в день</label>' + chipRow('data-meals', [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5+']], String(p.meals || '')) + '</div>' +
      '<div class="fld"><label>Опыт у плиты</label>' + chipRow('data-skill', [['new', 'Только начинаю'], ['ok', 'Готовлю иногда'], ['pro', 'Уверенно']], p.skill) + '</div>' +
      '<div class="fld"><label>Спорт</label>' + chipRow('data-sport', [['none', 'Нет'], ['light', '1–2 раза в неделю'], ['mid', '3–4 раза'], ['hard', '5+ и силовые']], p.sport) + '</div>' +
      '<div class="fld"><label>Своя норма КБЖУ на один приём пищи</label><div class="grid4">' + num('pk', p.kcal, 'ккал') + num('pp', p.prot, 'белок г') + num('pf', p.fat, 'жиры г') + num('pc', p.carb, 'углев. г') + '</div></div>' +
      '<button type="button" class="btn btn-soft btn-wide" data-psave style="margin-top:12px">Сохранить профиль</button></details>';
  }
  function readProf(s) { var v = function (id) { var x = parseInt(s.body.querySelector('#' + id).value, 10); return x > 0 ? x : null; }; return { age: v('pa'), height: v('ph'), weight: v('pw'), kcal: v('pk'), prot: v('pp'), fat: v('pf'), carb: v('pc') }; }
  function body() {
    var t = Z.theme.get(), Sx = Z.social, S = window.KukingStore, u = S && S.user && S.user(), inf = Sx.info() || {};
    /* 1. аккаунт — сверху, «Выйти» на виду */
    var h = '<div class="acc-card">' + (u
      ? '<div class="grow"><p style="font-weight:600">' + E(Sx.myNick() ? '@' + Sx.myNick() : 'Без ника') + '</p><p class="small muted">' + E(u.email) + '</p></div><button type="button" class="btn btn-soft btn-s" data-out>Выйти</button>'
      : '<div class="grow"><p style="font-weight:600">Ты без аккаунта</p><p class="small muted">Всё хранится в этом телефоне' + (window.KukingStore && KukingStore.enabled ? '. С аккаунтом заработают нейросеть, напоминания, друзья и синхронизация.' : ' — бесплатная версия без сервера.') + '</p></div>' + (window.KukingStore && KukingStore.enabled ? '<div class="stack" style="gap:6px"><button type="button" class="btn btn-act btn-s" data-up>Создать</button><button type="button" class="btn btn-ghost btn-s" data-in>Войти</button></div>' : '')) + '</div>';

    /* 2. напоминания: включить + время, закупка, мясо */
    var ps = Sx.pushState();
    h += '<details class="grp-d" open><summary>' + Z.icon('bell', 'ico-s') + 'Напоминания</summary><p class="small muted">Когда начать готовить, что докупить, и мягкий пинок, если давно ничего не готовил. Не чаще раза в день.</p>';
    h += ps === 'on' ? '<p style="margin-top:10px;color:var(--ok);font-weight:600">Включены</p>'
      : ps === 'install' ? '<p class="small" style="margin-top:10px">На iPhone напоминания работают из приложения на экране «Домой»: Safari → Поделиться → «На экран „Домой“». Открой оттуда и включи здесь.</p>'
      : ps === 'denied' ? '<p class="small" style="margin-top:10px">Запрещены в настройках телефона: Настройки → Уведомления → Хрум.</p>'
      : ps === 'nope' ? '<p class="small" style="margin-top:10px">Этот браузер не умеет уведомления.</p>'
      : '<button type="button" class="btn btn-act btn-wide" data-pon style="margin-top:10px"' + (u ? '' : ' disabled') + '>Включить напоминания</button>';
    h += '<p class="err" id="perr" hidden></p><button type="button" class="btn btn-soft btn-wide" data-pcfg style="margin-top:10px">Во сколько ем, день закупки, мясо</button></details>';

    /* 3. вкусы, посуда, тело — всё, что учитывает нейросеть */
    h += '<details class="grp-d"><summary>' + Z.icon('heart', 'ico-s') + 'Вкусы</summary><p class="small muted">Нейросеть учитывает это в каждом рецепте и меню.</p>' +
      '<form id="pf2"><div class="fld"><label for="sl">Люблю</label><input id="sl" class="inp" maxlength="300" value="' + E(inf.likes || '') + '" placeholder="Острое, говядина, азиатское"></div>' +
      '<div class="fld"><label for="sa">Исключить продукты</label><input id="sa" class="inp" maxlength="300" value="' + E(inf.avoid || '') + '" placeholder="Кинза, печень, орехи"><p class="small muted" style="margin-top:6px">Нейросеть не будет класть их в рецепты. Причину писать не нужно.</p></div>' +
      '<button class="btn btn-soft btn-wide" style="margin-top:12px"' + (u ? '' : ' disabled') + '>Сохранить вкусы</button></form></details>';
    h += profHTML();

    /* 4. оформление */
    h += '<details class="grp-d"><summary>' + Z.icon('palette', 'ico-s') + 'Оформление</summary><div class="seg" role="tablist" aria-label="Тема">' + [['auto', 'Как в системе'], ['light', 'Светлая'], ['dark', 'Тёмная']].map(function (x) { return '<button type="button" role="tab" data-th="' + x[0] + '" aria-selected="' + (t.theme === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="row" style="margin-top:14px;justify-content:space-between"><span>Акцент</span><div class="swatches">' + ACC.map(function (a) { return '<button type="button" class="sw" data-acc="' + a[0] + '" aria-pressed="' + (t.accent === a[0] || (a[0] === 'saffron' && !/beet|sorrel/.test(t.accent))) + '" aria-label="' + a[1] + '" style="background:' + a[2] + '"></button>'; }).join('') + '</div></div></details>';

    /* 5. про нейросеть и документы */
    h += '<details class="grp-d"><summary>' + Z.icon('chip', 'ico-s') + 'Про нейросеть</summary><p class="small muted">Рецепты, меню и фото делает DeepSeek в Yandex Cloud, серверы в России. Она учитывает вкусы, посуду, кладовку и профиль. КБЖУ считается примерно, это не медицинская рекомендация.' + (window.KukingAI && KukingAI.ready() ? '' : ' Работает после входа.') + '</p></details>';
    h += '<button type="button" class="btn btn-soft btn-wide" data-reonb style="margin:12px 0">' + Z.icon('target', 'ico-s') + 'Пройти знакомство заново</button>';
    h += '<details class="grp-d"><summary>' + Z.icon('doc', 'ico-s') + 'Документы</summary><div class="set-row"><a href="legal/terms.html" target="_blank" rel="noopener">Условия использования</a></div>' +
      '<div class="set-row"><a href="legal/privacy.html" target="_blank" rel="noopener">Политика конфиденциальности</a></div></details>';

    /* 6. удаление — в самом низу, свёрнуто */
    h += '<details class="grp-d grp-danger"><summary>' + Z.icon('trash', 'ico-s') + 'Удалить данные</summary><p class="small muted">' + (u ? 'Удалим аккаунт, план, оценки, фото, друзей и напоминания на сервере и всё, что хранится в этом телефоне. Вернуть не получится.' : 'Удалим план, оценки, кладовку и фото блюд из этого телефона. Вернуть не получится.') + '</p>' +
      '<button type="button" class="btn btn-soft btn-wide" data-del style="margin-top:10px;color:var(--warn)">' + (u ? 'Удалить аккаунт и все данные' : 'Удалить все данные') + '</button><p class="err" id="derr" role="alert" hidden></p></details>';
    h += '<p class="small muted" style="margin-top:16px;text-align:center">Хрум ' + E((window.KUKING_CONFIG || {}).version || '') + '</p>';
    return h;
  }
  /* удаление: первое нажатие взводит кнопку на 5 секунд, второе — удаляет */
  function delAll(b, s) {
    var S = window.KukingStore, u = S && S.user && S.user(), er = s.body.querySelector('#derr'), orig = u ? 'Удалить аккаунт и все данные' : 'Удалить все данные';
    function reset() { delete b.dataset.armed; b.disabled = false; b.textContent = orig; b.style.background = ''; b.style.color = 'var(--warn)'; }
    if (!b.dataset.armed) {
      b.dataset.armed = '1'; b.textContent = 'Точно? Нажми ещё раз — удалю навсегда'; b.style.background = 'var(--warn)'; b.style.color = 'var(--bg)'; Z.haptic(12);
      setTimeout(function () { if (b.isConnected && !b.disabled && b.dataset.armed) reset(); }, 5000);
      return;
    }
    b.disabled = true; b.innerHTML = '<span class="spin"></span>'; er.hidden = true;
    (u ? Z.social.deleteAccount() : Z.social.wipeLocal()).then(function () {
      Z.toast(u ? 'Аккаунт и данные удалены' : 'Данные удалены'); setTimeout(function () { location.replace(location.pathname); }, 900);
    }, function () {
      reset(); er.hidden = false; er.textContent = 'Не всё удалилось: сервер не подтвердил удаление. Проверь интернет и нажми ещё раз.';
    });
  }
  function open() {
    var s = Z.sheet('Настройки', body());
    s.body.onclick = function (e) {
      if (e.target.closest('[data-reonb]')) { s.close(); setTimeout(function () { onboard(true); }, 250); return; }
      var b;
      if ((b = e.target.closest('[data-th]'))) { Z.theme.set('theme', b.getAttribute('data-th')); s.body.querySelectorAll('[data-th]').forEach(function (x) { x.setAttribute('aria-selected', x === b); }); return; }
      if ((b = e.target.closest('[data-acc]'))) { Z.theme.set('accent', b.getAttribute('data-acc')); s.body.querySelectorAll('[data-acc]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); return; }
      if (e.target.closest('[data-pon]')) { var bb = e.target.closest('[data-pon]'); bb.disabled = true; bb.innerHTML = '<span class="spin"></span>'; Z.social.enablePush().then(function () { s.set(body()); Z.toast('Уведомления включены'); }, function (x) { bb.disabled = false; bb.textContent = 'Включить уведомления'; var er = s.body.querySelector('#perr'); er.hidden = false; er.textContent = x.message; }); return; }
      if ((b = e.target.closest('[data-kit]'))) { var k = b.getAttribute('data-kit'), kit = (D.profile().kit || []).slice(), i = kit.indexOf(k); if (i >= 0) kit.splice(i, 1); else kit.push(k); D.setProfile({ kit: kit }); b.setAttribute('aria-pressed', i < 0); return; }
      if (e.target.closest('[data-kitadd]')) { var n = s.body.querySelector('#kitn'), nv = n.value.trim().slice(0, 40); if (!nv) return; var kit2 = (D.profile().kit || []).slice(); if (kit2.indexOf(nv) < 0) kit2.push(nv); D.setProfile(Object.assign(readProf(s), { kit: kit2 })); var y = s.body.scrollTop; s.set(body()); s.body.scrollTop = y; return; }
      if ((b = e.target.closest('[data-sex], [data-goal], [data-sport], [data-skill], [data-meals]'))) { var key = b.hasAttribute('data-sex') ? 'sex' : b.hasAttribute('data-goal') ? 'goal' : b.hasAttribute('data-skill') ? 'skill' : b.hasAttribute('data-meals') ? 'meals' : 'sport', val = b.getAttribute('data-' + key), cur = D.profile()[key] === val ? null : val, o = {}; o[key] = cur; D.setProfile(o); s.body.querySelectorAll('[data-' + key + ']').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-' + key) === cur); }); return; }
      if ((b = e.target.closest('[data-diet]'))) { var dk = b.getAttribute('data-diet'), dl = (D.profile().diet || []).slice(), di = dl.indexOf(dk); if (di >= 0) dl.splice(di, 1); else dl.push(dk); D.setProfile({ diet: dl }); b.setAttribute('aria-pressed', di < 0); return; }
      if ((b = e.target.closest('[data-dshow]'))) { var sk = b.getAttribute('data-dshow'), sl = (D.profile().dietShow || D.profile().diet || []).slice(), si = sl.indexOf(sk); if (si >= 0) sl.splice(si, 1); else sl.push(sk); D.setProfile({ dietShow: sl }); b.setAttribute('aria-pressed', si < 0); return; }
      if (e.target.closest('[data-psave]')) { D.setProfile(readProf(s)); Z.toast('Профиль сохранён'); return; }
      if (e.target.closest('[data-pcfg]')) { s.close(); if (Z.planCfg) Z.planCfg(); return; }
      if (e.target.closest('[data-out]')) { window.KukingStore.signOut(); Z.wipeUser(); Z.ls.set('kuking:owner', 'guest'); location.reload(); return; }
      if (e.target.closest('[data-in]')) { s.close(); Z.askLogin('in'); return; }
      if (e.target.closest('[data-up]')) { s.close(); Z.askLogin('up'); return; }
      if ((b = e.target.closest('[data-del]'))) { delAll(b, s); }
    };
    s.body.onsubmit = function (e) {
      e.preventDefault();
      Z.social.saveInfo({ likes: s.body.querySelector('#sl').value.trim(), avoid: s.body.querySelector('#sa').value.trim() })
        .then(function () { Z.toast('Вкусы сохранены'); }, function () { Z.toast('Не сохранилось, проверь связь'); });
    };
  }
  Z.settings = { open: open, btn: function () { return '<button type="button" class="icon-btn" data-gear aria-label="Настройки">' + Z.icon('gear') + '</button>'; } };
  document.addEventListener('click', function (e) { if (e.target.closest('[data-gear]')) open(); });

  /* знакомство при первом входе: напоминания (одной кнопкой) и цель со спортом — можно пропустить */
  /* знакомство: первое касание должно быть волшебным. Можно назад, ветки по ответам, всё можно пропустить */
  var BEST = ('carbonara plov-uzbek kotlety butter-chicken beef-stroganoff-classic teriyaki-salmon tandoori syrniki shakshuka bolognese chicken-parm pad-thai gyudon oyakodon kung-pao chicken-kiev ' +
    'khachapuri lasagna caesar fried-rice bulgogi korean-chicken smash-burger chili-con-carne steak-frites pho-bo ramen risotto-mushroom shawarma-classic omlet pancakes cod-potato salmon-dill schnitzel goulash pelmeni borsch tacos-al-pastor').split(' ');
  /* норма на приём пищи (3 приёма в день) по формуле Миффлина — Сан Жеора: ориентир, не медицинская рекомендация */
  function calcNorm(p) {
    if (!(p.weight > 0 && p.height > 0 && p.age > 0 && p.sex)) return null;
    var bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
    var act = { none: 1.2, light: 1.375, mid: 1.55, hard: 1.725 }[p.sport || 'light'] || 1.375;
    var kcal = bmr * act * (p.goal === 'cut' ? 0.85 : p.goal === 'bulk' ? 1.12 : 1);
    var prot = p.weight * (p.goal === 'keep' ? 1.6 : 2) + (p.sport === 'hard' ? 0.2 * p.weight : 0), fat = p.weight * 0.9, carb = Math.max(0, (kcal - prot * 4 - fat * 9) / 4);
    var m = +p.meals || 3, r3 = function (x) { return Math.round(x / m / 5) * 5; };
    return { kcal: r3(kcal), prot: r3(prot), fat: r3(fat), carb: r3(carb) };
  }
  function onboard(force) {
    var S = window.KukingStore, u = S && S.user && S.user();
    if ((!force && Z.ls.get('kuking:onb2', false)) || document.querySelector('.onb-sheet') || document.querySelector('#lf')) return;
    Z.ls.set('kuking:onb2', Date.now());
    var step = 0, KITQ = [['Духовка', 'flame'], ['Мультиварка', 'soup'], ['Аэрогриль', 'flame'], ['Блендер', 'bolt'], ['Вок', 'pan'], ['Су-вид', 'clock'], ['Кухонные весы', 'scale']];
    var FEAT = [['book', '290 рецептов', 'классика мира, проверенная шефом-ревизором'], ['target', 'КБЖУ под тебя', 'порция пересчитывается под твою цель'], ['cal', 'План и покупки', 'неделя в пару тапов, список по отделам'],
      ['box', 'Кладовка', 'знаю, что дома, и не дам продуктам пропасть'], ['chip', 'Шеф-нейросеть', 'напишет рецепт под любое «хочу»'], ['guide', 'Гайды', 'как резать лук и понять, что мясо готово'], ['bell', 'Пинки', 'напомню, когда пора к плите']];
    function body() { var g = D.profile().goal; return g === 'cut' || g === 'keep' || g === 'bulk'; }
    var STEPS = [
      { id: 'hi', e: 'flame', t: 'Скажи цель — получи неделю еды', s: 'Неделя обедов и ужинов, которая добирает твою норму белка, со списком покупок и готовкой по шагам. Три вопроса, меньше минуты.', btn: 'Поехали', x0: 'Знакомимся' },
      { id: 'feat', later: true, e: 'pan', t: 'Что я умею', s: 'Коротко, чтобы ты знал, на что рассчитывать:', feat: true },
      { id: 'goal', e: 'target', t: 'Зачем готовим?', s: 'От этого зависят порции и КБЖУ.', key: 'goal', opts: [['cut', 'Сбросить вес'], ['keep', 'Держать форму'], ['bulk', 'Набрать массу'], ['tasty', 'Просто вкусно, без подсчётов']] },
      { id: 'sport', e: 'dumbbell', t: 'Как со спортом?', s: 'Спортсменам кладу больше белка. Честно, никто не проверяет.', key: 'sport', opts: [['none', 'Диван — мой спорт'], ['light', '1–2 раза в неделю'], ['mid', '3–4 раза'], ['hard', '5+ и железо']], when: body },
      { id: 'body', e: 'scale', t: 'Посчитаем твою норму', s: 'Нужно для точного КБЖУ. Эти данные хранятся только в твоём телефоне, на сервер не уходят. Норма — ориентир, а не медицинская рекомендация.', body: true, when: body },
      { id: 'meals', later: true, e: 'pan', t: 'Сколько раз в день ешь?', s: 'По этому делю норму на приёмы пищи и считаю, сколько готовить.', key: 'meals', opts: [['2', '2 раза — завтрак и ужин'], ['3', '3 раза — классика'], ['4', '4 раза — с перекусом'], ['5', '5+ — дробно, как спортсмен']] },
      { id: 'taste', later: true, e: 'heart', t: 'Что любишь, а что терпеть не можешь?', s: 'Тапни варианты или впиши своё. Что отметишь в «Не класть», я в рецепты не положу никогда. Причину писать не нужно.', taste: true },
      { id: 'diet', later: true, e: 'leaf', t: 'Есть ограничения?', s: 'Отметь, если нужно — буду строго соблюдать. Нет — жми «Дальше».', multi: 'diet' },
      { id: 'skill', later: true, e: 'knife', t: 'Как ты с плитой?', s: 'Новичкам распишу каждое движение, профи — без занудства.', key: 'skill', opts: [['new', 'Только начинаю'], ['ok', 'Готовлю иногда'], ['pro', 'Уверенно, удиви меня']] },
      { id: 'kit', later: true, e: 'pan', t: 'Что есть на кухне?', s: 'Сковороды и кастрюли считаю по умолчанию. Отметь технику — буду её использовать.', kit: true },
      { id: 'push', later: true, e: 'bell', t: 'Включи пинки. Серьёзно.', s: 'Без них Хрум — просто книжка, которую ты забудешь через неделю. С ними: «через 30 минут начинаем», «завтра закупка — вот список», «мясо в холодильник на разморозку» и лёгкий пинок, если давно не готовил. Не чаще раза в день, без спама и рекламы — слово шефа.', push: true },
      { id: 'fin', e: 'cal', t: 'Твоя неделя готова', s: 'Обед и ужин на 7 дней из проверенной книги, порции под тебя. Не нравится блюдо — заменишь в плане.', final: true }
    ];
    function vis() { return STEPS.filter(function (x) { return !x.later && (!x.when || x.when()); }); }
    function cur() { return vis()[Math.min(step, vis().length - 1)]; }
    function picks() {
      var p = D.profile(), diet = p.diet || [];
      var L = BEST.map(function (id, i) { return [i, D.byId('lib-' + id)]; }).filter(function (x) { var r = x[1]; if (!r) return false; var d = D.diet(r); return diet.every(function (y) { return d[y]; }) && !(p.skill === 'new' && D.level(r) === 3); });
      if (!L.length) L = D.all().filter(function (r) { var d = D.diet(r); return r.lib && !r.drink && (r.kind || 'main') === 'main' && diet.every(function (y) { return d[y]; }); }).map(function (r, i) { return [i + 40, r]; });
      /* хиты в порядке «кто кого вкуснее» + поправка на цель: худеешь — полегче, набираешь — побольше белка, новичку — попроще */
      return L.map(function (x) { var r = x[1], k = D.kcal(r) || {}, sc = 60 - x[0];
        if (p.goal === 'cut') sc -= (k.kcal || 800) / 40; if (p.goal === 'bulk') sc += (k.p || 0) / 4; if (p.skill === 'new' && D.level(r) === 1) sc += 6; if ((p.kit || []).indexOf('Аэрогриль') >= 0 && /курин|бедр|окороч/i.test(r.title)) sc += 2;
        return [sc + D.pref(r) * 0.3, r]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 3).map(function (x) { return x[1]; });
    }
    function num(id, v, ph) { return '<input id="' + id + '" class="inp" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="' + (v || '') + '" placeholder="' + ph + '">'; }
    function bodyO() {
      var st = cur(), V = vis(), p = D.profile(), ps = Z.social.pushState(), h = '<div class="onb">';
      h += '<div class="onb-top">' + (step > 0 ? '<button type="button" class="onb-back" data-bk aria-label="Назад">‹ Назад</button>' : '<span></span>') + '<div class="onb-dots">' + V.map(function (x, i) { return '<i class="' + (i === step ? 'on' : i < step ? 'done' : '') + '"></i>'; }).join('') + '</div><span></span></div>';
      h += '<div class="onb-e" aria-hidden="true">' + Z.icon(st.e) + '</div><p class="onb-t">' + st.t + '</p><p class="onb-s">' + st.s + '</p>';
      if (st.feat) h += '<div class="onb-feat">' + FEAT.map(function (f, i) { return '<div style="animation-delay:' + i * 70 + 'ms"><span>' + Z.icon(f[0]) + '</span><b>' + f[1] + '</b><i>' + f[2] + '</i></div>'; }).join('') + '</div>';
      if (st.opts) h += '<div class="onb-opts">' + st.opts.map(function (o) { return '<button type="button" class="onb-opt" data-ok="' + st.key + '" data-ov="' + o[0] + '" aria-pressed="' + (p[st.key] === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
      if (st.body) {
        var n = calcNorm(p);
        h += '<div class="onb-body"><div class="onb-opts onb-two">' + [['m', 'Мужчина'], ['f', 'Женщина']].map(function (o) { return '<button type="button" class="onb-opt" data-sex="' + o[0] + '" aria-pressed="' + (p.sex === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
          '<div class="grid4"><div class="fld"><label for="oa">Возраст</label>' + num('oa', p.age, 'лет') + '</div><div class="fld"><label for="oh">Рост</label>' + num('oh', p.height, 'см') + '</div><div class="fld"><label for="ow">Вес</label>' + num('ow', p.weight, 'кг') + '</div></div>' +
          '<div id="onorm">' + (n ? normHTML(n) : '<p class="small muted" style="margin-top:12px">Заполни всё — посчитаю норму на один приём пищи.</p>') + '</div></div>';
      }
      if (st.taste) {
        var LK = ['Острое', 'Говядина', 'Курица', 'Свинина', 'Рыба', 'Морепродукты', 'Сыр', 'Азия', 'Паста', 'Картошка'], AV = ['Грибы', 'Лук', 'Кинза', 'Печень', 'Рыба', 'Морепродукты', 'Орехи', 'Острое', 'Молочное', 'Баклажаны'];
        var has = function (f, w) { return String(p[f] || '').toLowerCase().indexOf(w.toLowerCase()) >= 0; };
        h += '<p class="onb-lbl">Люблю</p><div class="onb-chips">' + LK.map(function (x) { var w = x.replace(/^\S+ /, ''); return '<button type="button" class="chip" data-tl="likes" data-tw="' + w + '" aria-pressed="' + has('likes', w) + '">' + x + '</button>'; }).join('') + '</div>' +
          '<input id="olk" class="inp" maxlength="200" placeholder="Своё: например, кукуруза, сливочные соусы" style="margin-top:8px">' +
          '<p class="onb-lbl">Не класть</p><div class="onb-chips">' + AV.map(function (x) { var w = x.replace(/^\S+ /, ''); return '<button type="button" class="chip" data-tl="avoid" data-tw="' + w + '" aria-pressed="' + has('avoid', w) + '">' + x + '</button>'; }).join('') + '</div>' +
          '<input id="oav" class="inp" maxlength="200" placeholder="Своё: например, оливки, кешью" style="margin-top:8px">';
      }
      if (st.multi) h += '<div class="onb-opts">' + D.DIET.map(function (d) { return '<button type="button" class="onb-opt" data-diet="' + d[0] + '" aria-pressed="' + ((p.diet || []).indexOf(d[0]) >= 0) + '">' + d[1] + '</button>'; }).join('') + '</div>';
      if (st.kit) h += '<div class="onb-grid">' + KITQ.map(function (k) { return '<button type="button" class="onb-opt onb-tile" data-kit="' + E(k[0]) + '" aria-pressed="' + ((p.kit || []).indexOf(k[0]) >= 0) + '"><span>' + Z.icon(k[1]) + '</span>' + E(k[0].replace(/ \(.*\)/, '')) + '</button>'; }).join('') + '</div>';
      if (st.push) h += !u ? '<p class="small" style="margin-top:12px">Напоминания приходят с сервера, для них нужен аккаунт. Создашь потом в настройках, это 10 секунд.</p>' : ps === 'on' ? '<p class="onb-ok">Включено, жди пинков</p>'
        : ps === 'install' ? '<p class="small" style="margin-top:12px">На iPhone это работает из приложения на экране «Домой»: Поделиться → «На экран „Домой“». Потом включу в настройках.</p>'
        : ps === 'denied' ? '<p class="small" style="margin-top:12px">Уведомления запрещены в настройках телефона: Настройки → Уведомления → Хрум.</p>'
        : ps === 'nope' ? '' : '<ul class="onb-why"><li>Вовремя начнёшь — ужин будет к нужному часу</li><li>Не забудешь купить главное</li><li>Привычка готовить появится сама</li></ul><button type="button" class="btn btn-act btn-wide fx-shimmer fx-beam onb-cta" data-pon style="margin-top:16px">Включить пинки</button><p class="err" id="perr" hidden></p>';
      if (st.final) { h += weekHTML(); } else if (false) h += '<div class="onb-picks">' + picks().map(function (r) { var k = D.kcal(r) || {}; return '<a class="onb-pick" href="#/r/' + encodeURIComponent(r.id) + '" data-fin>' + Z.img.html(r, '', 'position:absolute;inset:0;height:100%') + '<span><b>' + E(r.title) + '</b><i>' + E(Z.dur(D.total(r))) + ' · ' + D.LEVEL[D.level(r)] + (k.kcal ? ' · ' + k.kcal + ' ккал' : '') + '</i></span></a>'; }).join('') + '</div>';
      var pushAsk = st.push && u && ps !== 'on' && ps !== 'nope' && ps !== 'denied' && ps !== 'install';
      if (pushAsk) h += '<button type="button" class="onb-later" data-nx>позже</button>';
      else h += '<button type="button" class="btn ' + (st.final ? 'btn-brand' : 'btn-soft') + ' btn-wide" data-nx style="margin-top:14px">' + (st.btn || (st.final ? 'Взять в план и покупки' : 'Дальше')) + '</button>';
      if (step > 0 && !st.final && !pushAsk) h += '<button type="button" class="btn btn-ghost btn-wide" data-skip>Пропустить знакомство</button>';
      if (st.final) h += '<button type="button" class="btn btn-ghost btn-wide" data-fin>Сначала посмотрю книгу</button><p class="small muted" style="margin-top:8px;text-align:center">Вкусы, ограничения и посуду уточнишь в настройках — неделя пересоберётся.</p>';
      return h + '</div>';
    }
    var week = null;
    function weekHTML() {
      week = D.quickWeek(); var p = D.profile(), mn = D.mealNorm(), m = +p.meals || 3, tot = { kcal: 0, p: 0 }, n = 0;
      var h = '<div class="onb-week">' + week.map(function (d) {
        return '<div class="ow-day"><p class="ow-d">' + E(Z.dayRel ? Z.dayRel(d.day) : d.day) + '</p>' + d.dishes.map(function (r) { var me = D.forMe(r), k = D.kcal(r) || {}, kc = me ? me.kcal : k.kcal, pr = me ? me.p : k.p; tot.kcal += kc || 0; tot.p += pr || 0; n++;
          return '<p class="ow-r"><span>' + E(r.title) + '</span><span class="scale">' + (kc || '?') + ' ккал · Б ' + (pr || '?') + '</span></p>'; }).join('') + '</div>'; }).join('') + '</div>';
      if (mn.prot && week.length) { var dayP = Math.round(tot.p / week.length), need = mn.prot * m; h = '<div class="onb-norm"><p class="small muted">Обед и ужин в среднем за день</p><b>' + dayP + ' г белка</b><span>это ' + Math.round(dayP / need * 100) + '% твоей дневной нормы (' + need + ' г). Остальное — завтрак и перекус, идеи во вкладке «Для тебя».</span></div>' + h; }
      return h;
    }
    function normHTML(n) { return '<div class="onb-norm"><p class="small muted">Твоя норма на один приём пищи</p><b>' + n.kcal + ' ккал</b><span>Б ' + n.prot + ' · Ж ' + n.fat + ' · У ' + n.carb + ' г</span><p class="small muted" style="margin-top:6px">Это ориентир для порций, не медицинская рекомендация. Поменять можно в настройках.</p></div>'; }
    function readBody() {
      var v = function (id) { var x = parseInt((s.body.querySelector('#' + id) || {}).value, 10); return x > 0 ? x : null; };
      var o = { age: v('oa'), height: v('oh'), weight: v('ow') }; D.setProfile(o);
      var n = calcNorm(D.profile()); if (n) D.setProfile(n);
      var box = s.body.querySelector('#onorm'); if (box) box.innerHTML = n ? normHTML(n) : '<p class="small muted" style="margin-top:12px">Заполни всё — посчитаю норму на один приём пищи.</p>';
    }
    var s = Z.sheet('Хрум', bodyO()); s.el.classList.add('onb-sheet');
    function readTaste() {
      ['likes', 'avoid'].forEach(function (f) { var inp = s.body.querySelector(f === 'likes' ? '#olk' : '#oav'); if (!inp || !inp.value.trim()) return; var L = String(D.profile()[f] || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); inp.value.split(',').forEach(function (x) { x = x.trim(); if (x && L.indexOf(x) < 0) L.push(x); }); var o = {}; o[f] = L.join(', '); D.setProfile(o); });
      var pp = D.profile(); if ((pp.likes || pp.avoid) && Z.social && Z.social.saveInfo && u) Z.social.saveInfo({ likes: pp.likes || '', avoid: pp.avoid || '' }).catch(function () {});
    }
    function go(n) { if (cur().taste) readTaste(); if (cur().body) readBody(); step = Math.max(0, Math.min(vis().length - 1, n)); s.set(bodyO()); s.body.scrollTop = 0; if (cur().final) setTimeout(function () { if (Z.fireworks) Z.fireworks(); else if (Z.fx) Z.fx.sparkle(s.body.querySelector('.onb-e'), 24); }, 300); }
    setTimeout(function () { if (Z.fx) Z.fx.sparkle(s.body.querySelector('.onb-e'), 16); }, 450);
    s.body.addEventListener('input', function (e) { if (/^o[ahw]$/.test(e.target.id)) readBody(); });
    s.body.onclick = function (e) {
      var b;
      if (e.target.closest('[data-bk]')) { go(step - 1); return; }
      if ((b = e.target.closest('[data-pon]'))) { b.disabled = true; b.innerHTML = '<span class="spin"></span>'; Z.social.enablePush().then(function () { s.set(bodyO()); Z.haptic([10, 40, 10]); if (Z.fx) Z.fx.sparkle(s.body.querySelector('.onb-e'), 20); setTimeout(function () { if (!s.closed && cur().push) go(step + 1); }, 1200); }, function (x) { b.disabled = false; b.textContent = 'Включить пинки'; var er = s.body.querySelector('#perr'); if (er) { er.hidden = false; er.textContent = x.message; } }); return; }
      if ((b = e.target.closest('[data-ok]'))) { var o = {}; o[b.getAttribute('data-ok')] = b.getAttribute('data-ov'); if (o.goal === 'tasty') { o.kcal = o.prot = o.fat = o.carb = null; } D.setProfile(o); if (o.meals) { var nn = calcNorm(D.profile()); if (nn) D.setProfile(nn); } Z.haptic(8); s.body.querySelectorAll('[data-ok]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if (Z.fx) Z.fx.sparkle(b, 8); setTimeout(function () { if (!s.closed) go(step + 1); }, 380); return; }
      if ((b = e.target.closest('[data-tl]'))) { var f = b.getAttribute('data-tl'), w = b.getAttribute('data-tw'), L = String(D.profile()[f] || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean), i = L.map(function (x) { return x.toLowerCase(); }).indexOf(w.toLowerCase()); if (i >= 0) L.splice(i, 1); else L.push(w); var o2 = {}; o2[f] = L.join(', '); D.setProfile(o2); b.setAttribute('aria-pressed', i < 0); Z.haptic(5); return; }
      if ((b = e.target.closest('[data-sex]'))) { D.setProfile({ sex: b.getAttribute('data-sex') }); s.body.querySelectorAll('[data-sex]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); readBody(); return; }
      if ((b = e.target.closest('[data-diet]'))) { var dk = b.getAttribute('data-diet'), dl = (D.profile().diet || []).slice(), di = dl.indexOf(dk); if (di >= 0) dl.splice(di, 1); else dl.push(dk); D.setProfile({ diet: dl }); b.setAttribute('aria-pressed', di < 0); Z.haptic(6); return; }
      if ((b = e.target.closest('[data-kit]'))) { var k = b.getAttribute('data-kit'), kit = (D.profile().kit || []).slice(), ki = kit.indexOf(k); if (ki >= 0) kit.splice(ki, 1); else kit.push(k); D.setProfile({ kit: kit }); b.setAttribute('aria-pressed', ki < 0); Z.haptic(6); return; }
      if (e.target.closest('[data-fin]')) { s.close(); return; }
      if (e.target.closest('[data-skip]')) { if (cur().taste) readTaste(); if (cur().body) readBody(); s.close(); Z.toast('Всё это есть в настройках, шестерёнка вверху'); return; }
      if (e.target.closest('[data-nx]')) { if (step < vis().length - 1) go(step + 1); else { D.takeWeek(week || D.quickWeek()); s.close(); Z.haptic([10, 40, 10]); Z.toast('Неделя в плане, покупки посчитаны'); Z.go('plan'); } }
    };
  }
  Z.onboard = onboard;
  var onbT = null; Z.on('change', function () { clearTimeout(onbT); onbT = setTimeout(onboard, 1500); });
  setTimeout(onboard, 3000);
})();
