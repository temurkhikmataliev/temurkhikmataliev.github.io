/* Интерфейс: выбор класса, занятия, экзамены, ошибки. Данные хранятся в localStorage этого браузера. */
{
const $ = s => document.querySelector(s), app = $('#app');
const STORE = 'math1-11';
let S = {};
try { S = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) {}
S.t ||= {}; S.bad ||= []; S.best ||= {}; S.g ||= 5;
const LANGS = ['ru', 'kk', 'en'];
if (!LANGS.includes(S.lang)) S.lang = LANGS.find(l => new RegExp('^' + l, 'i').test(navigator.language)) || 'ru';
S.gb ||= {}; S.l ||= {};
/* задачи, сохранённые до появления трёх языков, показываем по-русски */
const fix3 = x => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' ? [x[0], x[0], x[0]] : x;
const fixQ = q => { ['q', 's', 'c', 'u'].forEach(k => q[k] = fix3(q[k])); if (q.o) q.o = q.o.map(fix3); if (q.l) q.l = q.l.map(fix3); return q; };
S.bad.forEach(fixQ); if (S.run) [S.run.qs, S.run.first?.qs || []].forEach(l => l.forEach(fixQ));
let shape = '';
const pack = () => { const {cloud, run, at, ...x} = S; return x; };
const save = () => { const now = JSON.stringify(pack()); if (now !== shape) { if (shape) { S.at = Date.now(); later(); } shape = now; } try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} };
/* дневник в облаке: сначала читаем, соединяем с тем, что есть здесь, и только потом записываем */
let timer = 0, busy = false, dirty = false, state = '';
const later = () => { if (!S.cloud || !Cloud.on) return; dirty = true; clearTimeout(timer); timer = setTimeout(sync, 15000); };
const merge = r => {
  if (!r) return; const newer = (r.at || 0) > (S.at || 0);
  for (const k in r.t) if (!S.t[k] || r.t[k][1] > S.t[k][1]) S.t[k] = r.t[k];
  for (const k in r.best) if (!S.best[k] || r.best[k][0] > S.best[k][0]) S.best[k] = r.best[k];
  for (const k in r.gb) S.gb[k] = Math.max(S.gb[k] || 0, r.gb[k]);
  Object.assign(S.l, r.l); if (newer) { S.g = r.g; S.name = r.name || S.name; S.bad = r.bad || []; S.at = r.at; }
};
async function sync() {
  if (!S.cloud || !Cloud.on || busy) return; busy = true; dirty = false; const me0 = S;
  try {
    const r = await Cloud.load(S.cloud); if (S !== me0) return;
    const old = JSON.stringify(pack()); merge(r); const now = JSON.stringify(pack()); shape = now;
    if (!r || JSON.stringify({...r, at: 0}) !== JSON.stringify({...pack(), at: 0})) await Cloud.store(S.cloud, {...pack(), at: S.at || Date.now()});
    if (S !== me0) return; state = 'ok'; save();
    if (old !== now && /^(#grade.*|#me|)$/.test(location.hash)) { chrome(); redraw && redraw(); }
  } catch (e) { state = /TOKEN|USER/.test(e.message) ? 'out' : 'net'; dirty = true; } finally { busy = false; const m = $('#cstate'); if (m) m.textContent = cloudText(); }
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty && S.cloud && Cloud.on && state === 'ok') { clearTimeout(timer); dirty = false; Cloud.store(S.cloud, {...pack(), at: S.at || Date.now()}, true).catch(() => { dirty = true; }); } });
addEventListener('online', () => dirty && sync());
/* ученики этого устройства: текущий лежит в S, остальные ждут здесь под своими именами */
const USERS = STORE + '-users'; let U = {};
try { U = JSON.parse(localStorage.getItem(USERS)) || {}; } catch (e) {}
const same = n => n.trim().toLowerCase(), saveU = () => { try { localStorage.setItem(USERS, JSON.stringify(U)); } catch (e) {} };
const blank = () => ({t: {}, bad: [], best: {}, gb: {}, l: {}, g: S.g, lang: S.lang});
/* вход по имени: знакомого ученика вспоминаем, гостю сохраняем всё, что он уже решил */
const enter = name => {
  name = name.trim().replace(/\s+/g, ' ').slice(0, 24); if (!name) return false;
  const k = '_' + same(name), old = U[k];
  if (S.name && same(S.name) !== same(name)) U['_' + same(S.name)] = S;
  if (old) { old.lang = S.lang; S = old; delete U[k]; } else if (S.name && same(S.name) !== same(name)) S = blank();
  S.name = name; save(); saveU(); return true;
};
const leave = () => { if (S.name && !S.cloud) U['_' + same(S.name)] = S; S = blank(); save(); saveU(); };

/* ---------- тексты ---------- */
const L = x => Array.isArray(x) ? x[LANGS.indexOf(S.lang)] : x ?? '';
const W = {
  mist: T('Ошибки', 'Қателер', 'Mistakes'), ent: T('ЕНТ', 'ҰБТ', 'UNT'), title: T('Выбери свою ступеньку', 'Өз баспалдағыңды таңда', 'Pick your step'),
  lead: T('Нажми на номер класса. Барс прыгнет туда и покажет темы, объяснения, задачи и игры.', 'Сынып нөмірін бас. Барс сонда секіріп, тақырыптарды, түсіндірмелерді, есептер мен ойындарды көрсетеді.', 'Tap your grade. Bars the snow leopard hops there and shows you topics, lessons, problems and games.'),
  games: T('Игры', 'Ойындар', 'Games'), learn: T('Объяснение', 'Түсіндірме', 'Lesson'), solve: T('Решать', 'Шығару', 'Practise'), ex: T('Пример', 'Мысал', 'Example'), idea: T('Главная мысль', 'Негізгі ой', 'The idea'), go: T('Решать задачи', 'Есеп шығару', 'Start practising'),
  hi: T('Привет, я Барс!', 'Сәлем, мен Барспын!', 'Hi, I am Bars!'), hello: n => T(`Привет, ${n}!`, `Сәлем, ${n}!`, `Hi, ${n}!`), lessons: T('Уроки', 'Сабақтар', 'Lessons'),
  reglead: T('Запишись под своим именем, и сайт запомнит твой класс и пройденные уроки.', 'Өз атыңмен тіркел, сонда сайт сыныбың мен өткен сабақтарыңды есте сақтайды.', 'Sign up with your name and the site will remember your grade and finished lessons.'), name: T('Твоё имя', 'Атың', 'Your name'), cl: T('Твой класс', 'Сыныбың', 'Your grade'), reg: T('Записаться', 'Тіркелу', 'Sign up'), signin: T('Вход', 'Кіру', 'Sign in'),
  back2: T('Рады видеть тебя снова. Продолжим с того места, где ты остановился? Можно и выбрать другой класс.', 'Қайта келгеніңе қуаныштымыз. Тоқтаған жеріңнен жалғастыр немесе басқа сыныпты таңда.', 'Good to see you. Pick up where you left off, or choose another grade.'),
  new2: T('Готово, ты в списке. Теперь сайт помнит тебя на этом устройстве. Начнём с урока?', 'Дайын, сен тізімдесің. Енді сайт сені осы құрылғыда есте сақтайды. Сабақтан бастаймыз ба?', 'Done, you are on the list. The site will remember you on this device. Shall we start with a lesson?'),
  room: g => T(`Уроки ${g} класса`, `${g}-сынып сабақтары`, `Grade ${g} lessons`), roomp: T('Барс объясняет каждую тему на 3D-модели. Меняй в ней числа, разбери примеры и реши задачу.', 'Барс әр тақырыпты 3D-модельмен түсіндіреді. Ондағы сандарды өзгерт, мысалдарды талда және есеп шығар.', 'Bars explains every topic with a 3D model. Change its numbers, study the examples and solve a problem.'),
  les: k => T(`Урок ${k}`, `${k}-сабақ`, `Lesson ${k}`), begin: T('Начать урок', 'Сабақты бастау', 'Start the lesson'), done: T('Пройден', 'Өтілді', 'Done'), passed: (a, b) => T(`Пройдено уроков: ${a} из ${b}`, `Өтілген сабақ: ${a} / ${b}`, `Lessons done: ${a} of ${b}`), alld: T('Все уроки класса пройдены. Повтори любой или реши задачи по всем темам.', 'Сыныптың барлық сабағы өтілді. Кез келгенін қайтала немесе барлық тақырыптан есеп шығар.', 'You have finished every lesson in this grade. Repeat any of them or practise all topics.'),
  tryit: T('Попробуй сам', 'Өзің байқап көр', 'Try it yourself'), trylead: T('Меняй числа и смотри, что происходит с моделью.', 'Сандарды өзгертіп, модельге не болатынын бақыла.', 'Change the numbers and watch what happens to the model.'), think: T('Сначала подумай сам, потом открой решение.', 'Алдымен өзің ойлан, содан кейін шешімін аш.', 'Think first, then open the solution.'), showsol: T('Показать решение', 'Шешімін көрсету', 'Show the solution'), turn: T('Теперь твоя очередь', 'Енді сенің кезегің', 'Now it is your turn'), nextl: T('Следующий урок', 'Келесі сабақ', 'Next lesson'), quick: T('Задача для разминки', 'Бой жазу есебі', 'Warm-up problem'), listen: T('Послушать', 'Тыңдау', 'Listen'),
  login: T('Логин', 'Логин', 'Username'), pass: T('Пароль', 'Құпиясөз', 'Password'), join: T('Записаться', 'Тіркелу', 'Sign up'), ent2: T('Войти', 'Кіру', 'Sign in'), signout: T('Выйти', 'Шығу', 'Sign out'), have: T('Уже есть логин? Войти', 'Логинің бар ма? Кіру', 'Already have a username? Sign in'), nohave: T('Нет логина? Записаться', 'Логинің жоқ па? Тіркелу', 'No username yet? Sign up'),
  joinlead: T('Придумай логин и пароль. С ними ты войдёшь с любого телефона или компьютера, и твои уроки будут там же.', 'Логин мен құпиясөз ойлап тап. Олармен кез келген телефон не компьютерден кіресің, сабақтарың сонда болады.', 'Choose a username and password. Use them on any phone or computer and your lessons will be there.'),
  loginhelp: T('Логин: от 3 до 20 букв или цифр, без пробелов. Пароль: не короче 6 знаков. Запиши их: восстановить пароль нельзя.', 'Логин: 3–20 әріп не цифр, бос орынсыз. Құпиясөз: кемінде 6 таңба. Жазып ал: құпиясөзді қалпына келтіру мүмкін емес.', 'Username: 3 to 20 letters or digits, no spaces. Password: at least 6 characters. Write them down: a lost password cannot be restored.'),
  addlogin: T('Входить с любого устройства', 'Кез келген құрылғыдан кіру', 'Use any device'), wait: T('Секунду…', 'Бір сәт…', 'One moment…'), sync0: T('Проверяем дневник…', 'Күнделікті тексеріп жатырмыз…', 'Checking your record…'), sync1: T('Дневник сохранён, он откроется с любого устройства.', 'Күнделік сақталды, ол кез келген құрылғыда ашылады.', 'Your record is saved and opens on any device.'), sync2: T('Нет связи. Сохраним, когда интернет появится.', 'Байланыс жоқ. Интернет пайда болғанда сақтаймыз.', 'No connection. We will save when you are back online.'), sync3: T('Вход устарел. Выйди и войди снова.', 'Кіру ескірді. Шығып, қайта кір.', 'Your sign-in has expired. Sign out and sign in again.'),
  e: {EMAIL_EXISTS: T('Этот логин занят. Придумай другой.', 'Бұл логин бос емес. Басқасын ойлап тап.', 'That username is taken. Try another.'), BAD: T('Логин или пароль не подходит.', 'Логин не құпиясөз сәйкес емес.', 'Wrong username or password.'), NET: T('Нет связи. Проверь интернет и попробуй ещё раз.', 'Байланыс жоқ. Интернетті тексеріп, қайтала.', 'No connection. Check the internet and try again.'), LOGIN: T('Логин: от 3 до 20 букв или цифр, без пробелов.', 'Логин: 3–20 әріп не цифр, бос орынсыз.', 'Username: 3 to 20 letters or digits, no spaces.'), WEAK_PASSWORD: T('Пароль должен быть не короче 6 знаков.', 'Құпиясөз кемінде 6 таңба болуы керек.', 'The password needs at least 6 characters.'), TOO_MANY_ATTEMPTS_TRY_LATER: T('Слишком много попыток. Подожди немного.', 'Әрекет тым көп. Сәл күте тұр.', 'Too many attempts. Wait a little.'), ANY: T('Не получилось. Попробуй ещё раз позже.', 'Болмады. Кейінірек қайталап көр.', 'That did not work. Try again later.')},
  meh: T('Мой дневник', 'Менің күнделігім', 'My record'), okn: T('Верных ответов', 'Дұрыс жауап', 'Correct answers'), ren: T('Сохранить', 'Сақтау', 'Save'), out: T('Сменить ученика', 'Оқушыны ауыстыру', 'Switch student'), who: T('Кто занимается?', 'Кім оқиды?', 'Who is learning?'), newu: T('Новый ученик', 'Жаңа оқушы', 'New student'), local: T('Дневник хранится на этом устройстве, в этом браузере. Пароль не нужен.', 'Күнделік осы құрылғыдағы осы браузерде сақталады. Құпиясөз керек емес.', 'Your record is kept on this device, in this browser. No password needed.'), taken: T('Такое имя уже есть. Выбери другое.', 'Мұндай ат бар. Басқасын таңда.', 'That name is already used. Choose another.'), all: T('Все темы', 'Барлық тақырып', 'All topics'), grade: T('Класс', 'Сынып', 'Grade'), topic: T('Тема', 'Тақырып', 'Topic'), play: T('Играть', 'Ойнау', 'Play'), allg: T('Все игры', 'Барлық ойын', 'All games'), cont2: T('Понятно, дальше', 'Түсінікті, әрі қарай', 'Got it, continue'),
  win: T('Победа!', 'Жеңіс!', 'You did it!'), lose: T('Попробуем ещё раз?', 'Тағы бір рет көрейік пе?', 'Shall we try again?'), pts: k => T(`Верных ответов: ${k}`, `Дұрыс жауап: ${k}`, `Correct answers: ${k}`), no3d: T('Для этой игры нужен браузер с поддержкой 3D (WebGL).', 'Бұл ойынға 3D (WebGL) қолдайтын браузер керек.', 'This game needs a browser with 3D (WebGL) support.'), life: T('Жизни', 'Өмір', 'Lives'),
  r: [T('1–4 класс', '1–4-сынып', 'Grades 1–4'), T('4–9 класс', '4–9-сынып', 'Grades 4–9'), T('9–11 класс', '9–11-сынып', 'Grades 9–11')],
  cls: g => T(`${g} класс`, `${g}-сынып`, `Grade ${g}`), mix: T('Решать все темы подряд', 'Барлық тақырыптан шығару', 'Practise all topics'),
  check: T('Проверить', 'Тексеру', 'Check'), next: T('Дальше', 'Келесі', 'Next'), other: T('Другая задача', 'Басқа есеп', 'Another problem'), yes: T('Верно!', 'Дұрыс!', 'Correct!'), no: T('Неверно', 'Қате', 'Not quite'), part: T('Частично верно', 'Жартылай дұрыс', 'Partly correct'),
  right: T('Правильный ответ: ', 'Дұрыс жауап: ', 'Correct answer: '), ans: T('Ответ', 'Жауап', 'Answer'), rule: T('Правило', 'Ереже', 'Rule'), of: T('из', '/', 'of'), task: T('Задача', 'Есеп', 'Problem'),
  again: T('Ещё раз', 'Тағы бір рет', 'Try again'), back: T('К темам', 'Тақырыптарға', 'Back to topics'), res: T('Результат', 'Нәтиже', 'Result'), start: T('Начать', 'Бастау', 'Start'), cont: T('Продолжить начатый', 'Бастағанды жалғастыру', 'Continue where I left off'),
  finish: T('Завершить', 'Аяқтау', 'Finish'), prev: T('Назад', 'Артқа', 'Back'), sure: k => T(`Без ответа осталось заданий: ${k}. Завершить?`, `Жауапсыз қалған тапсырма: ${k}. Аяқтайсың ба?`, `Unanswered questions: ${k}. Finish anyway?`), stay: T('Продолжить решать', 'Шығаруды жалғастыру', 'Keep working'),
  empty: T('Ошибок пока нет. Когда ответишь неверно, задача появится здесь, и её можно будет решить снова.', 'Әзірге қате жоқ. Қате жауап берсең, есеп осында пайда болады және оны қайта шығаруға болады.', 'No mistakes yet. When you get one wrong, it appears here so you can try it again.'),
  choose: T('Выбрать задачи', 'Есеп таңдау', 'Choose problems'), fix: T('Решить заново', 'Қайта шығару', 'Solve again'), nob: k => T(`Задач для повторения: ${k}`, `Қайталауға арналған есеп: ${k}`, `Problems to review: ${k}`),
  foot: T('Задачи составлены в формате ЕНТ и SAT, это не официальные варианты.', 'Есептер ҰБТ және SAT форматында құрастырылған, ресми нұсқалар емес.', 'The problems follow the UNT and SAT formats and are not official tests.'),
  solved: T('верно', 'дұрыс', 'correct'), no0: T('начать', 'бастау', 'start'), best: T('Лучший результат', 'Ең жақсы нәтиже', 'Best result'), mod: k => T(`Модуль ${k}`, `${k}-модуль`, `Module ${k}`), mod2: T('Перейти к модулю 2', '2-модульге өту', 'Go to module 2'),
  good: T('Отлично, тема освоена.', 'Керемет, тақырып меңгерілді.', 'Excellent, you have mastered this topic.'), mid: T('Хорошо. Посмотри ошибки и попробуй ещё раз.', 'Жақсы. Қателеріңді қарап, тағы бір рет байқап көр.', 'Good. Look at your mistakes and try once more.'), low: T('Прочитай правило и реши ещё раз, получится лучше.', 'Ережені оқып, тағы бір рет шығар, жақсырақ болады.', 'Read the rule and try again, it will go better.'),
  many: T('Можно выбрать несколько ответов', 'Бірнеше жауап таңдауға болады', 'You can choose several answers')
};
const EX = {
  ent: {min: 80, name: T('Пробный ЕНТ: математика', 'Сынақ ҰБТ: математика', 'Practice UNT: mathematics'), info: T('Профильный предмет: 40 заданий, 50 баллов. На весь ЕНТ даётся 240 минут на 120 заданий, поэтому здесь 80 минут.', 'Бейіндік пән: 40 тапсырма, 50 балл. Бүкіл ҰБТ-да 120 тапсырмаға 240 минут беріледі, сондықтан мұнда 80 минут.', 'Profile subject: 40 questions, 50 points. The whole UNT gives 240 minutes for 120 questions, so here you get 80 minutes.'),
    parts: [[T('Один ответ', 'Бір жауап', 'Single answer'), 25, 25], [T('По общему тексту', 'Ортақ мәтін бойынша', 'Based on a shared text'), 5, 5], [T('На соответствие', 'Сәйкестендіру', 'Matching'), 5, 10], [T('Несколько ответов', 'Бірнеше жауап', 'Multiple answers'), 5, 10]]},
  lit: {min: 20, name: T('Математическая грамотность', 'Математикалық сауаттылық', 'Mathematical literacy'), info: T('Обязательная часть ЕНТ: 10 заданий, 10 баллов, 20 минут.', 'ҰБТ-ның міндетті бөлігі: 10 тапсырма, 10 балл, 20 минут.', 'Compulsory part of the UNT: 10 questions, 10 points, 20 minutes.')},
  sat: {min: 35, name: T('SAT Math', 'SAT Math', 'SAT Math'), info: T('Два модуля по 22 задания и 35 минут. Второй модуль легче или труднее в зависимости от первого. Условия на английском, как на экзамене, разбор на русском.', '22 тапсырмадан, 35 минуттан екі модуль. Екінші модуль біріншісінің нәтижесіне қарай жеңілдеу не қиындау болады. Шарттары емтихандағыдай ағылшынша, талдауы қазақша.', 'Two modules of 22 questions, 35 minutes each. The second module is easier or harder depending on the first. Questions are in English, as in the exam.'),
    parts: [['Algebra', 14], ['Advanced Math', 14], ['Problem-Solving and Data Analysis', 8], ['Geometry and Trigonometry', 8]]}
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* текст с формулами $...$ и $$...$$ в HTML */
const loc = t => S.lang !== 'en' ? t : t.replace(/\{,\}/g, '.').replace(/;\\,/g, ',\\,').replace(/ : /g, ' \\div ').replace(/\\operatorname\{(c?)tg\}/g, (_, c) => c ? '\\cot' : '\\tan');
const math = x => L(x).split(/(\$\$[^$]+\$\$|(?<!\\)\$(?:\\.|[^$\\])+\$)/).map((p, i) => {
  if (!(i % 2)) return esc(p.replace(/\\\$/g, '$')).replace(/(^|\s)-(?=\d)/g, '$1−');
  const big = p.startsWith('$$'), t = loc(big ? p.slice(2, -2) : p.slice(1, -1));
  try { return katex.renderToString(big ? t : (/\\frac|\\int/.test(t) ? '\\displaystyle ' : '') + t, {throwOnError: false, displayMode: big, strict: 'ignore'}); } catch (e) { return esc(t); }
}).join('');
const num2 = s => { s = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-'); const f = /^(-?\d*\.?\d+)\/(\d*\.?\d+)$/.exec(s); return f ? f[1] / f[2] : /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; };
const okNum = (q, a) => Math.abs(num2(a) - q.v) < 1e-6 || (!Number.isInteger(rd(q.v * 1000)) && Math.abs(num2(a) - q.v) < 6e-4);
const max = q => q.k === 'm' || q.k === 'p' ? 2 : 1;
const score = (q, a) => {
  if (a == null) return 0;
  if (q.k === 'c') return +(a === q.a);
  if (q.k === 'n') return +okNum(q, a);
  if (q.k === 'p') return q.a.filter((x, i) => a[i] === x).length;
  const miss = q.a.filter(x => !a.includes(x)).length + a.filter(x => !q.a.includes(x)).length;
  return a.length ? Math.max(0, 2 - miss) : 0;
};
const filled = (q, a) => a != null && (q.k === 'n' ? a !== '' : q.k === 'c' || (q.k === 'p' ? a.filter(x => x != null).length === 2 : a.length > 0));
const remember = q => { const c = {...q}; S.bad = [c, ...S.bad.filter(x => key(x.q) !== key(q.q) || key(x.f) !== key(q.f))].slice(0, 60); };

/* ---------- карточка задачи ----------
   set(ответ) вызывается при выборе; shown = true показывает верные ответы и разбор */
function taskHTML(q, a, shown) {
  const dis = shown ? 'disabled' : '', len = q.o ? Math.max(...q.o.map(x => L(x).replace(/\\infty/g, 'ooo').replace(/\\[a-zA-Z]+|[{}$\\,;]/g, '').length)) : 0;
  let h = (q.c ? `<div class="ctx">${math(q.c)}</div>` : '') + `<div class="q">${math(q.q)}</div>` + (q.f || '');
  if (q.k === 'c' || q.k === 'm') {
    h += q.k === 'm' ? `<p class="mut sm" style="margin-top:8px">${L(W.many)}</p>` : '';
    h += `<div class="opts ${len > 22 ? 'long' : len < 7 ? 'short' : ''}">` + q.o.map((o, i) => {
      const on = q.k === 'm' ? (a || []).includes(i) : a === i, r = q.k === 'm' ? q.a.includes(i) : q.a === i;
      return `<button type="button" class="opt ${q.k === 'm' ? 'sq' : ''} ${shown ? (r ? 'good' : on ? 'wrong' : '') : ''}" data-o="${i}" aria-pressed="${on}" ${dis}><i></i><span>${math(o)}</span></button>`;
    }).join('') + '</div>';
  } else if (q.k === 'n') h += `<div class="type"><label for="answer">${L(W.ans)}:</label><input id="answer" inputmode="decimal" autocomplete="off" value="${esc(a ?? '').replace(/"/g, '&quot;')}" class="${shown ? (score(q, a) ? 'good' : 'wrong') : ''}" ${dis}>${q.u ? `<span>${L(q.u)}</span>` : ''}${shown ? '' : '<button type="button" data-ins="-" aria-label="минус">−</button><button type="button" data-ins="/" aria-label="дробь">/</button>'}</div>`;
  else h += '<div class="pair">' + q.l.map((l, i) => `<div><p>${math(l)}</p><div class="row">${q.o.map((o, j) => { const on = a?.[i] === j; return `<button type="button" class="opt ${shown ? (q.a[i] === j ? 'good' : on ? 'wrong' : '') : ''}" data-p="${i}" data-o="${j}" aria-pressed="${on}" ${dis}><span>${math(o)}</span></button>`; }).join('')}</div></div>`).join('') + '</div>';
  if (shown) {
    const s = score(q, a), full = s === max(q);
    h += `<div class="say ${full ? '' : 'no'}" role="status"><b>${L(full ? W.yes : s ? W.part : W.no)}</b>${!full && q.k === 'n' ? `<p>${L(W.right)}${math(m(q.v))}</p>` : ''}<p>${math(q.s)}</p></div>`;
  }
  return h;
}
function bindTask(el, q, get, set) {
  el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    const i = +b.dataset.o; let a = get();
    if (q.k === 'c') a = i;
    else if (q.k === 'm') a = (a || []).includes(i) ? a.filter(x => x !== i) : [...(a || []), i];
    else { a = [...(a || [null, null])]; a[+b.dataset.p] = i; }
    el.querySelectorAll('[data-o]').forEach(x => { const j = +x.dataset.o; x.setAttribute('aria-pressed', q.k === 'c' ? a === j : q.k === 'm' ? a.includes(j) : a[+x.dataset.p] === j); });
    set(a);
  });
  const inp = el.querySelector('#answer');
  if (inp) { inp.oninput = () => set(inp.value); el.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { const c = b.dataset.ins; inp.value = c === '-' ? (inp.value.startsWith('-') ? inp.value.slice(1) : '-' + inp.value) : inp.value + c; set(inp.value); inp.focus(); }); }
}
const mark = (q, ok) => { if (q.t) { const x = S.t[q.t] ||= [0, 0]; x[1]++; x[0] += ok ? 1 : 0; } if (!ok) remember(q); save(); };

/* одиночная карточка с проверкой: используется на главной, в теме и в ошибках */
function card(box, q, {onDone, onNext, nextLabel}) {
  let a = null, shown = false;
  const draw = () => {
    box.innerHTML = taskHTML(q, a, shown) + `<div class="foot"><button type="button" class="btn go" ${shown || filled(q, a) ? '' : 'disabled'}>${L(shown ? nextLabel || W.next : W.check)}</button></div>`;
    bindTask(box, q, () => a, x => { a = x; box.querySelector('.go').disabled = !filled(q, a); });
    const inp = box.querySelector('#answer');
    if (inp && !shown) inp.onkeydown = e => { if (e.key === 'Enter' && filled(q, a)) { e.preventDefault(); go(); } };
    box.querySelector('.go').onclick = go;
  };
  const go = () => {
    if (shown) return onNext();
    shown = true; const ok = score(q, a) === max(q); draw(); onDone(ok, a); box.querySelector('.go').focus({preventScroll: true});
  };
  draw(); return draw;
}
const fresh = (t, d, type) => { const q = {...make(t.gen, d), t: t.id}; if (type && q.v !== undefined) q.k = 'n'; return q; };

/* ---------- главная: лестница из 11 ступеней, по ней прыгает Барс ---------- */
let demo = null, heroGo = null;
const stepColor = i => i <= 4 ? 0xe2401b : i <= 9 ? 0x0f8a80 : 0x2a5be8;
function hero(el, g) {
  if (!W3.ok) { el.remove(); return; }
  const {V, box, group, label, put, floor, Bars} = W3, root = group(floor(null)), b = Bars(), W = 1.32, X = i => (i - 6) * W, Y = i => .35 + i * .26, at = i => V(X(i), Y(i), .1);
  for (let i = 1; i <= 11; i++) { const s = box(W * .95, Y(i), 1.7, stepColor(i), X(i), Y(i) / 2, 0); s.userData.hit = i; const l = label(String(i), Math.min(.78, Y(i) * .85)); s.add(put(l, 0, Y(i) / 2 - l.geometry.parameters.height * .56, .87)); root.add(s); }
  root.add(b.g); b.g.position.copy(at(g)); let cur = g;
  const s = {root, look: V(0, 1.95, 0), width: 15.6, narrow: 7.6, height: 5.2, fov: 11, dir: V(0, .16, 1), pick: i => i && choose(i), tick(dt, t) { b.tick(dt, t); const w = el.clientWidth < 620; s.width = w ? 7.6 : 15.6; s.look.set(w ? Math.max(X(3.3), Math.min(X(8.7), b.g.position.x)) : 0, w ? 1.5 + cur * .16 : 1.95, 0); }};
  W3.mount(el, s); b.wave();
  heroGo = i => { if (i === cur) return b.joy(); const d = Math.sign(i - cur), jump = () => { if (cur === i) { heroGo.busy = false; b.joy(); return; } cur += d; b.g.rotation.y = d * .5; b.hopTo(at(cur), Math.max(.16, .5 / Math.sqrt(Math.abs(i - cur) + 1)), .8, () => { b.g.rotation.y = 0; if (heroGo.to !== i) return; jump(); }); }; heroGo.to = i; if (b.busy) { b.g.position.copy(at(cur)); } jump(); };
}
const choose = g => { S.g = g; save(); if (location.hash !== '#grade-' + g) history.replaceState(null, '', '#grade-' + g); chrome(); demo = null; panel(); if ($('#rg')) $('#rg').value = g; app.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === g)); if (heroGo) heroGo(g); };
const topicsOf = g => MX.topics.filter(t => t.g === g), nextOf = g => topicsOf(g).find(t => !S.l[t.id]);
const thumb = t => `<div class="th" style="background-image:url(img/grade-${t.g}.jpg);background-position:0 ${topicsOf(t.g).indexOf(t) / 7 * 100}%"></div>`;
/* дальше по программе: урок того же класса, который ещё не пройден */
const after = t => { const ts = topicsOf(t.g), i = ts.indexOf(t); return [...ts.slice(i + 1), ...ts.slice(0, i)].find(x => !S.l[x.id]); };
function panel() {
  const g = S.g, ts = topicsOf(g), n = ts.filter(t => S.l[t.id]).length, nx = nextOf(g);
  $('#panel').innerHTML = `<header><div><h2>${L(W.room(g))}</h2><p>${L(W.roomp)}</p></div><div class="prog"><span>${L(W.passed(n, ts.length))}</span><u><i style="width:${n / ts.length * 100}%"></i></u></div></header>
    ${nx ? `<article class="nextl">${thumb(nx)}<div><span class="mut">${L(W.les(ts.indexOf(nx) + 1))}</span><h3>${L(nx.t)}</h3><p>${math(LESSON[nx.id][0])}</p><a class="btn" href="#learn-${nx.id}">${L(W.begin)}</a></div></article>` : `<p class="alld">${L(W.alld)}</p>`}
    <ol class="lessons">${ts.map((t, i) => { const x = S.t[t.id]; return `<li class="${S.l[t.id] ? 'ok' : ''}"><a href="#learn-${t.id}">${thumb(t)}<span>${L(W.les(i + 1))}${S.l[t.id] ? ` · <em>${L(W.done)}</em>` : ''}</span><b>${L(t.t)}</b></a><div><a class="go" href="#learn-${t.id}">${L(W.learn)}</a><a href="#topic-${t.id}">${L(W.solve)}</a></div>${x ? `<small>${x[0]} ${L(W.of)} ${x[1]} ${L(W.solved)}</small>` : ''}</li>`; }).join('')}</ol>
    <div class="warm"><div><h3>${L(W.quick)}</h3><div class="row"><a class="btn two" href="#mix-${g}">${L(W.mix)}</a><a class="btn two" href="#games">${L(W.games)}</a></div></div><div class="task" id="demo"></div></div>`;
  const nextDemo = () => { const q = fresh(pick(ts), 1); demo = {g, q}; show(); };
  const show = () => card($('#demo'), demo.q, {onDone: ok => mark(demo.q, ok), onNext: nextDemo, nextLabel: W.other});
  demo && demo.g === g ? show() : nextDemo();
  greet();
}
let isNew = null;
/* шапка главной: гостю предлагаем записаться, ученика узнаём по имени */
function greet() {
  const el = $('#greet'); if (!el) return; const nx = nextOf(S.g);
  if (S.name) { el.innerHTML = `<h1>${esc(L(W.hello(S.name)))}</h1><p>${L(isNew === S.name ? W.new2 : W.back2)}</p><div class="row">${nx ? `<a class="btn" href="#learn-${nx.id}">${L(W.begin)}: ${L(nx.t)}</a>` : `<a class="btn" href="#mix-${S.g}">${L(W.mix)}</a>`}</div>`; return; }
  if (Cloud.on) { el.innerHTML = `<h1>${L(W.title)}</h1><p>${L(W.joinlead)}</p><div class="row"><a class="btn" href="#join">${L(W.join)}</a><a class="btn two" href="#me">${L(W.ent2)}</a></div>`; return; }
  const typed = $('#rn')?.value || '';
  el.innerHTML = `<h1>${L(W.title)}</h1><p>${L(W.reglead)}</p>${regForm(typed)}`; bindReg(() => { chrome(); home(S.g); if (heroGo) heroGo(S.g); });
}
const regForm = (v = '') => `<form class="reg" id="reg"><label for="rn">${L(W.name)}<input id="rn" name="name" maxlength="24" autocomplete="given-name" required value="${esc(v).replace(/"/g, '&quot;')}"></label><label for="rg">${L(W.cl)}<select id="rg">${Array.from({length: 11}, (_, i) => `<option ${i + 1 === S.g ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label><button class="btn">${L(W.reg)}</button></form>`;
const bindReg = done => { $('#reg').onsubmit = e => { e.preventDefault(); const g = +$('#rg').value, known = U['_' + same($('#rn').value)]; if (!enter($('#rn').value)) return $('#rn').focus(); if (!known) { S.g = g; isNew = S.name; } save(); demo = null; if (/^#grade/.test(location.hash)) history.replaceState(null, '', '#grade-' + S.g); done(); }; };

/* ---------- вход и запись с логином (если подключено облако) ---------- */
const cloudText = () => L({ok: W.sync1, net: W.sync2, out: W.sync3}[state] || W.sync0);
const logFields = neu => `<label for="cl">${L(W.login)}<input id="cl" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" required></label><label for="cp">${L(W.pass)}<input id="cp" type="password" autocomplete="${neu ? 'new' : 'current'}-password" minlength="${neu ? 6 : 1}" required></label>`;
const cloudForm = (form, act) => { form.onsubmit = async e => {
  e.preventDefault(); const msg = $('#cmsg'), b = form.querySelector('button'), l = Cloud.clean($('#cl').value); if (!Cloud.good(l)) { msg.textContent = L(W.e.LOGIN); return $('#cl').focus(); }
  b.disabled = true; msg.textContent = L(W.wait);
  try { await act(l, $('#cp').value); } catch (x) { b.disabled = false; const k = /NOT_FOUND|INVALID_(PASSWORD|LOGIN)|USER_DISABLED/.test(x.message) ? 'BAD' : x.message; msg.textContent = L(W.e[k] || W.e.ANY); }
}; };
const goHome = () => { demo = null; const h = '#grade-' + S.g; if (location.hash === h) route(); else location.hash = h; };
function joinPage() {
  redraw = joinPage; if (S.name) { location.hash = '#me'; return; }
  app.innerHTML = `<section class="work"><h1>${L(W.join)}</h1><p style="margin:14px 0 0;font-size:18px">${L(W.joinlead)}</p><form class="reg col" id="cform"><label for="rn">${L(W.name)}<input id="rn" maxlength="24" autocomplete="given-name" required></label><label for="rg">${L(W.cl)}<select id="rg">${Array.from({length: 11}, (_, i) => `<option ${i + 1 === S.g ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>${logFields(1)}<p class="mut sm">${L(W.loginhelp)}</p><button class="btn">${L(W.join)}</button><p id="cmsg" class="warn" role="status"></p></form><p style="margin-top:16px"><a href="#me">${L(W.have)}</a></p></section>`;
  cloudForm($('#cform'), async (l, p) => { const n = $('#rn').value.trim().replace(/\s+/g, ' '), g = +$('#rg').value; if (!n) throw new Error('ANY'); const c = await Cloud.join(l, p); S.cloud = c; S.name = n; S.g = g; isNew = n; S.at = Date.now(); save(); sync(); goHome(); });
}
function signPage(others) {
  app.innerHTML = `<section class="work"><h1>${L(W.signin)}</h1><form class="reg col" id="cform">${logFields()}<button class="btn">${L(W.ent2)}</button><p id="cmsg" class="warn" role="status"></p></form><p style="margin-top:16px"><a href="#join">${L(W.nohave)}</a></p>${others.length ? `<h3 style="margin-top:30px">${L(W.who)}</h3><div class="users">${others.map((u, i) => `<button type="button" class="btn two" data-u="${i}">${esc(u.name)} · ${L(W.cls(u.g))}</button>`).join('')}</div>` : ''}</section>`;
  app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { enter(others[b.dataset.u].name); goHome(); });
  cloudForm($('#cform'), async (l, p) => { const c = await Cloud.enter(l, p), r = await Cloud.load(c); S = Object.assign(blank(), r || {}, {lang: S.lang, cloud: c}); S.name ||= l; state = 'ok'; shape = ''; save(); goHome(); });
}

/* ---------- дневник ученика ---------- */
function me() {
  const others = Object.values(U).filter(u => u.name && (!S.name || same(u.name) !== same(S.name)));
  redraw = me;
  if (!S.name && Cloud.on) return signPage(others);
  if (!S.name) {
    app.innerHTML = `<section class="work"><h1>${L(others.length ? W.who : W.signin)}</h1>${others.length ? `<div class="users">${others.map((u, i) => `<button type="button" class="btn two" data-u="${i}">${esc(u.name)} · ${L(W.cls(u.g))}</button>`).join('')}</div><h3>${L(W.newu)}</h3>` : ''}<p style="margin-bottom:14px">${L(W.reglead)}</p>${regForm()}<p class="mut sm" style="margin-top:18px">${L(W.local)}</p></section>`;
    app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { enter(others[b.dataset.u].name); demo = null; location.hash = '#grade-' + S.g; });
    bindReg(() => { location.hash = '#grade-' + S.g; }); return;
  }
  const ok = Object.values(S.t).reduce((s, x) => s + x[0], 0), rows = Array.from({length: 11}, (_, i) => i + 1).map(g => [g, topicsOf(g).filter(t => S.l[t.id]).length, topicsOf(g).length]).filter(r => r[1] || r[0] === S.g);
  app.innerHTML = `<section class="work"><h1>${esc(S.name)}</h1><p class="mut" style="margin:8px 0 22px">${L(W.meh)}. ${L(W.okn)}: ${ok}</p>
    ${rows.map(([g, a, b]) => `<div class="hbar"><span><a href="#grade-${g}">${L(W.cls(g))}</a></span><b>${L(W.passed(a, b))}</b><u><i style="width:${a / b * 100}%"></i></u></div>`).join('')}
    <form class="reg" id="ren"><label for="rn">${L(W.name)}<input id="rn" maxlength="24" required value="${esc(S.name).replace(/"/g, '&quot;')}"></label><button class="btn two">${L(W.ren)}</button></form><p id="rnmsg" role="status"></p>
    <div class="foot"><a class="btn" href="#grade-${S.g}">${L(W.room(S.g))}</a><button type="button" class="btn two" id="out">${L(S.cloud ? W.signout : W.out)}</button></div>${S.cloud ? `<p class="mut sm" style="margin-top:18px">${L(W.login)}: ${esc(S.cloud.login)}. <span id="cstate" role="status">${cloudText()}</span></p>` : Cloud.on ? `<h3 style="margin-top:34px">${L(W.addlogin)}</h3><p style="margin-top:8px">${L(W.joinlead)}</p><form class="reg col" id="cform">${logFields(1)}<p class="mut sm">${L(W.loginhelp)}</p><button class="btn">${L(W.join)}</button><p id="cmsg" class="warn" role="status"></p></form>` : `<p class="mut sm" style="margin-top:18px">${L(W.local)}</p>`}</section>`;
  if ($('#cform')) cloudForm($('#cform'), async (l, p) => { S.cloud = await Cloud.join(l, p); S.at = Date.now(); save(); await sync(); me(); });
  $('#ren').onsubmit = e => { e.preventDefault(); const n = $('#rn').value.trim().replace(/\s+/g, ' '); if (!n) return; if (U['_' + same(n)] && same(n) !== same(S.name)) { $('#rnmsg').textContent = L(W.taken); return; } S.name = n; save(); chrome(); me(); };
  $('#out').onclick = async () => { clearTimeout(timer); if (S.cloud && dirty) { $('#out').disabled = true; await sync(); if (dirty) { $('#out').disabled = false; return; } } leave(); Cloud.forget(); state = ''; shape = ''; demo = null; chrome(); me(); scrollTo(0, 0); };
}
function home(g) {
  S.g = g; save();
  const range = (a, b) => Array.from({length: b - a + 1}, (_, i) => a + i);
  const ruler = (c, a, b, i) => `<div class="ruler ${c}"><span>${L(W.r[i])}</span>${range(a, b).map(x => `<button type="button" data-g="${x}" aria-pressed="${x === g}" aria-label="${L(W.cls(x))}">${x}</button>`).join('')}</div>`;
  app.innerHTML = `<section class="hero"><div class="pad" id="greet"></div><div class="stage" id="hero"></div><div class="scale pad">${ruler('r1', 1, 4, 0)}${ruler('r2', 4, 9, 1)}${ruler('r3', 9, 11, 2)}</div></section>
    <section class="grade pad" id="panel"></section>${gamesBand()}${examsHTML()}`;
  panel(); hero($('#hero'), g);
  app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => choose(+b.dataset.g));
}
const bars = p => `<div class="parts">${p.map(([a, k, pts]) => `<div><span>${L(a)}</span><b>${k}${pts ? ` · ${pts} ${L(T(pts === 25 || pts === 5 || pts === 10 ? 'баллов' : 'балла', 'балл', 'points'))}` : ''}</b><u><i style="width:${k / (pts ? 25 : 14) * 100}%"></i></u></div>`).join('')}</div>`;
/* ---------- игры ---------- */
const GI = {
  run: {n: T('Горная тропа', 'Тау соқпағы', 'Mountain trail'), d: T('Барс бежит к трём воротам. Направь его в ворота с верным ответом.', 'Барс үш қақпаға қарай жүгіреді. Оны дұрыс жауабы бар қақпаға бағытта.', 'Bars runs towards three gates. Steer him through the one with the right answer.'), h: T('Стрелки ← → или касание меняют дорожку. Нажми на выбранный ответ ещё раз, чтобы ускориться.', '← → пернелері немесе экранға түрту жолақты ауыстырады. Жылдамдау үшін таңдаған жауапты тағы бір рет бас.', 'Use ← → or tap to change lanes. Tap the chosen answer again to speed up.'), any: 1, g: '1–11'},
  tower: {n: T('Башня', 'Мұнара', 'Tower'), d: T('Каждый верный ответ кладёт новый блок. Построй башню до флага.', 'Әр дұрыс жауап жаңа блок қояды. Мұнараны жалауға дейін сал.', 'Every right answer adds a block. Build the tower up to the flag.'), h: T('Времени сколько угодно. Ошибка роняет верхний блок.', 'Уақыт шектелмеген. Қате жауап жоғарғы блокты құлатады.', 'Take your time. A wrong answer knocks off the top block.'), any: 1, g: '1–11'},
  scales: {n: T('Весы и уравнения', 'Таразы және теңдеулер', 'Balancing equations'), d: T('Узнай, сколько весит коробка x, снимая поровну с двух чаш.', 'Екі табақтан тең алып, x қорабының салмағын біл.', 'Find the weight of box x by taking the same from both pans.'), h: T('Так решают любое уравнение: одно и то же действие с обеими частями.', 'Кез келген теңдеу осылай шешіледі: екі жағына бірдей амал қолданамыз.', 'This is how every equation is solved: do the same to both sides.'), g: '2–7'},
  build: {n: T('Строитель', 'Құрылысшы', 'Builder'), d: T('Собери из кубиков фигуру с нужной площадью или объёмом.', 'Текшелерден ауданы немесе көлемі берілген фигура құра.', 'Use cubes to build a shape with the given area or volume.'), h: T('Меняй длину, ширину и высоту кнопками − и +. Потяни фигуру, чтобы повернуть.', 'Ұзындығын, енін және биіктігін − және + батырмаларымен өзгерт. Бұру үшін фигураны сүйре.', 'Change length, width and height with − and +. Drag the shape to turn it.'), g: '3–6'},
  slide: {n: T('Звёздная горка', 'Жұлдызды төбе', 'Star slide'), d: T('Подбери числа в формуле, чтобы Барс проехал через все звёзды.', 'Барс барлық жұлдыздан өтуі үшін формуладағы сандарды таңда.', 'Choose the numbers in the formula so that Bars slides through every star.'), h: T('Сначала прямые, потом параболы. Одна клетка равна единице.', 'Алдымен түзулер, содан кейін параболалар. Бір тор көз — бір бірлік.', 'Lines first, then parabolas. One square is one unit.'), g: '7–11'}
};
const gameCards = () => `<div class="games">${Object.entries(GI).map(([k, x]) => `<a class="gm ${k}" href="#play-${k}"><img src="img/${k}.jpg" alt="" width="640" height="400" loading="lazy"><b>${L(x.n)}</b><span>${L(x.d)}</span><small>${L(W.grade)} ${x.g}${S.gb[k] != null ? ` · ${L(W.best)}: ${S.gb[k]}` : ''}</small></a>`).join('')}</div>`;
const gamesBand = () => `<section class="gband pad"><h2>${L(T('Игры с Барсом', 'Барспен ойындар', 'Games with Bars'))}</h2>${gameCards()}</section>`;
let alive = null;
function play(name) {
  const I = GI[name];
  if (!W3.ok) { app.innerHTML = `<section class="work"><h2>${L(I.n)}</h2><p>${L(W.no3d)}</p></section>`; redraw = () => play(name); return; }
  const me = alive = {}, keys = [];
  app.innerHTML = `<section class="play"><div class="stage ${name}" id="stage"><div class="hud"><b id="ghp" aria-label="${L(W.life)}"></b><b id="gno"></b></div></div><div class="gbox" id="gbox"></div></section>`;
  const box = $('#gbox'), hp = () => { $('#ghp').textContent = I.any ? '♥'.repeat(g.lives) + '♡'.repeat(3 - g.lives) : ''; };
  let begin = null, n0 = 0, scene = null;
  const opts = sel => box.querySelectorAll(sel);
  const g = {
    box, score: 0, lives: 3, math, t: math, slow: S.g <= 4 ? 20 : S.g <= 8 ? 28 : 45,
    later: (f, ms) => setTimeout(() => alive === me && f(), ms), key: f => keys.push(f),
    ask(k) { const ts = MX.topics.filter(t => S.gt && S.gt.startsWith(S.g + '-') ? t.id === S.gt : t.g === S.g), d = n0 < 3 ? 1 : n0 < 7 ? 2 : 3; n0++; let q; do q = fresh(pick(ts), d); while (k === 3 && q.o.length < 3); if (q.o.length > k) { const r = q.o[q.a]; q.o = shuf([r, ...shuf(q.o.filter((_, i) => i !== q.a)).slice(0, k - 1)]); q.a = q.o.indexOf(r); } return q; },
    panel(h, no) { if (alive !== me) return; box.innerHTML = h; $('#gno').textContent = no || ''; hp(); },
    hud(q, a, b, cb, lane) {
      const len = Math.max(...q.o.map(x => L(x).replace(/\\[a-zA-Z]+|[{}$\\,;]/g, '').length));
      g.panel(`<div class="q">${math(q.q)}</div>${q.f || ''}<div class="gopts ${lane ? 'three' : ''} ${len > 16 ? 'long' : ''}">${q.o.map((o, i) => `<button type="button" class="opt" data-c="${i}">${lane ? `<em>${'ABC'[i]}</em>` : ''}<span>${math(o)}</span></button>`).join('')}</div>`, `${a} / ${b}`);
      opts('[data-c]').forEach(b => b.onclick = () => { if (!lane) opts('[data-c]').forEach(x => x.disabled = true); cb(+b.dataset.c); }); if (lane) g.mark(lane());
    },
    mark: l => opts('[data-c]').forEach((b, i) => b.setAttribute('aria-pressed', i === l)),
    bonus: k => { $('#gno').textContent = $('#gno').textContent.replace(/^(★ \d+ {2})?/, `★ ${k}  `); },
    good(q) { g.score++; if (q) { mark(q, true); const b = box.querySelector(`[data-c="${q.a}"]`); b && b.classList.add('good'); } },
    bad(q, i, next) { g.lives--; hp(); mark(q, false); opts('[data-c]').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('good'); else if (j === i) b.classList.add('wrong'); }); const e = LESSON[q.t]; box.insertAdjacentHTML('beforeend', `<div class="say no" role="status"><b>${L(W.right)}${math(q.o[q.a])}</b><p>${math(q.s)}</p>${e ? `<p>${math(e[0])}</p>` : ''}</div><div class="foot"><button type="button" class="btn" id="gnext">${L(W.cont2)}</button></div>`); $('#gnext').onclick = next; $('#gnext').focus({preventScroll: true}); $('#gnext').scrollIntoView({block: 'nearest'}); },
    end(win) { if (alive !== me) return; S.gb[name] = Math.max(S.gb[name] || 0, g.score); save(); g.panel(`<h2>${L(win ? W.win : W.lose)}</h2><p>${L(W.pts(g.score))}</p><div class="foot"><button type="button" class="btn" id="ga">${L(W.again)}</button><a class="btn two" href="#games">${L(W.allg)}</a></div>`); $('#ga').onclick = () => play(name); redraw = () => g.end(win); },
    start(s, next) { scene = s; begin = next; }
  };
  GAMES[name](g); me.keys = keys; W3.mount($('#stage'), scene);
  const intro = () => {
    const ts = MX.topics.filter(t => t.g === S.g);
    g.panel(`<h2>${L(I.n)}</h2><p>${L(I.d)}</p><p class="mut">${L(I.h)}</p>${I.any ? `<div class="pickers"><label>${L(W.grade)}<select id="gg">${Array.from({length: 11}, (_, i) => `<option ${i + 1 === S.g ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label><label>${L(W.topic)}<select id="gt"><option value="">${L(W.all)}</option>${ts.map(t => `<option value="${t.id}" ${S.gt === t.id ? 'selected' : ''}>${L(t.t)}</option>`).join('')}</select></label></div>` : ''}<div class="foot"><button type="button" class="btn" id="gs">${L(W.play)}</button></div>`);
    if (I.any) { $('#gg').onchange = e => { S.g = +e.target.value; S.gt = ''; save(); g.slow = S.g <= 4 ? 20 : S.g <= 8 ? 28 : 45; intro(); }; $('#gt').onchange = e => { S.gt = e.target.value; save(); }; }
    $('#gs').onclick = () => { redraw = null; me.on = true; begin(); $('#stage').scrollIntoView({block: 'start'}); };
  };
  redraw = intro; intro(); me.g = g;
}
addEventListener('keydown', e => { if (alive && alive.on && !/INPUT|SELECT/.test(e.target.tagName) && !(e.target.tagName === 'BUTTON' && e.key === ' ')) alive.keys.forEach(f => f(e)); });
function games() { app.innerHTML = `<section class="gband pad"><h1>${L(T('Игры с Барсом', 'Барспен ойындар', 'Games with Bars'))}</h1>${gameCards()}</section>`; redraw = games; }

/* ---------- объяснение темы: Барс и 3D-модель ---------- */
function learn(t) {
  const [idea, spec] = LESSON[t.id], Y = TRY(t.id), v = Y.p.map(p => p[1]), ex = [fresh(t, 1), fresh(t, 2)], open = [false, false]; let i = 0, bars = null, swap = null, quiz = null;
  const no = topicsOf(t.g).indexOf(t) + 1;
  const steps = () => `<div class="steps">${Y.p.map(([n], j) => `<div><span>${/_/.test(L(n)) ? math(`$${L(n)}$`) : L(n)}</span><button type="button" data-t="${j}" data-s="-1" aria-label="${L(n)} −">−</button><b></b><button type="button" data-t="${j}" data-s="1" aria-label="${L(n)} +">+</button></div>`).join('')}</div>`;
  const pages = [
    () => `<h3>${L(W.idea)}</h3><p>${math(idea)}</p>${voice() ? `<button type="button" class="btn two" id="say" style="margin-top:14px">${L(W.listen)}</button>` : ''}`,
    () => `<h3>${L(W.tryit)}</h3><p>${L(W.trylead)}</p>${steps()}<div class="cap" id="cap" role="status"></div>`,
    () => `<h3>${L(W.rule)}</h3><p>${math(t.rule)}</p>`,
    ...ex.map((q, k) => () => `<h3>${L(W.ex)} ${k + 1}</h3><div class="q">${math(q.q)}</div>${q.f || ''}${open[k] ? `<div class="say"><p>${math(q.s)}</p><b>${L(W.ans)}: ${math(q.o[q.a])}</b></div>` : `<p class="mut" style="margin:14px 0">${L(W.think)}</p><button type="button" class="btn" id="sol">${L(W.showsol)}</button>`}`),
    () => `<h3>${L(W.turn)}</h3><div class="mini" id="quiz"></div>`
  ];
  app.innerHTML = `<section class="lesson pad"><header><h2>${L(t.t)}</h2><a href="#class-${t.g}">${L(W.room(t.g))}</a></header><div class="stage" id="stage"></div><div class="bubble" id="bub"></div></section>`;
  if (W3.ok) {
    const {V, group, floor, Bars, MODELS, free} = W3, root = group(floor(null)); let M, turn = 0; bars = Bars(); root.add(bars.g); bars.g.position.set(-2.75, 0, .7); bars.g.rotation.y = .45;
    swap = (name, args) => { if (M) { root.remove(M.g); free(M.g); } M = MODELS[name](...args); M.g.position.x += .75; root.add(M.g); };
    swap(spec[0], spec.slice(1));
    const spinning = /array|prism|box|solid|coins|dice/;
    W3.mount($('#stage'), {root, look: V(-.25, 1.6, 0), width: 7.4, narrow: 6.8, height: 4.6, dir: V(0, .2, 1), spin: k => turn += k, tick(dt, tm) { bars.tick(dt, tm); M.tick && M.tick(tm); const flat = !spinning.test(swap.name0 || spec[0]); if (!flat && !W3.calm) turn += dt * .3; M.g.rotation.y = flat && !W3.calm ? turn + Math.sin(tm * .7) * .16 : turn; }}); bars.wave();
  } else $('#stage').remove();
  const tune = () => { if (Y.fix) Y.fix(v); app.querySelectorAll('.steps div').forEach((d, j) => { const [, , a, b] = Y.p[j], [m, p] = d.querySelectorAll('button'); d.querySelector('b').textContent = String(v[j]).replace('-', '−'); m.disabled = v[j] <= a; p.disabled = v[j] >= b; }); $('#cap').innerHTML = math(Y.cap(v)); if (swap) { swap.name0 = Y.m; swap(Y.m, Y.args(v)); } };
  const finished = () => { S.l[t.id] = 1; save(); };
  const show = () => {
    const last = i === pages.length - 1, nx = after(t);
    $('#bub').innerHTML = `<div class="dots">${pages.map((_, j) => `<i class="${j <= i ? 'c' : ''}"></i>`).join('')}</div>${pages[i]()}<div class="foot">${i ? `<button type="button" class="btn two" id="lb">${L(W.prev)}</button>` : ''}${last ? '' : `<button type="button" class="btn" id="ln">${L(W.next)}</button>`}</div>${last ? `<div class="foot" id="fin" ${S.l[t.id] ? '' : 'hidden'}><a class="btn" href="#topic-${t.id}">${L(W.go)}</a>${nx ? `<a class="btn two" href="#learn-${nx.id}">${L(W.nextl)}: ${L(nx.t)}</a>` : `<a class="btn two" href="#class-${t.g}">${L(W.room(t.g))}</a>`}</div>` : ''}`;
    if (i === 1) { tune(); app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const [, , a, z, st] = Y.p[b.dataset.t], j = +b.dataset.t; v[j] = Math.max(a, Math.min(z, v[j] + b.dataset.s * (st || 1))); tune(); }); }
    if (last) { quiz ||= fresh(t, 1); card($('#quiz'), quiz, {onDone: ok => { mark(quiz, ok); finished(); $('#fin').hidden = false; bars && (ok ? bars.joy() : bars.sad()); }, onNext: () => { quiz = fresh(t, 1 + (Math.random() > .5)); show(); }, nextLabel: W.other}); }
    if ($('#sol')) $('#sol').onclick = () => { open[i - 3] = true; show(); bars && bars.joy(); $('#ln').focus({preventScroll: true}); };
    if ($('#say')) $('#say').onclick = () => speak(L(idea));
    const go = d => { hush(); i += d; show(); bars && bars.wave(); const f = $('#sol') || $('#ln') || $('#quiz button'); f && f.focus({preventScroll: true}); };
    if ($('#lb')) $('#lb').onclick = () => go(-1); if ($('#ln')) $('#ln').onclick = () => go(1);
  };
  redraw = () => { hush(); app.querySelector('.lesson h2').textContent = L(t.t); const a = app.querySelector('.lesson header a'); a.textContent = L(W.room(t.g)); show(); }; show();
}
/* чтение вслух: кнопка видна, только если в браузере есть голос для этого языка */
const synth = window.speechSynthesis, voice = () => synth && synth.getVoices().find(x => x.lang.toLowerCase().startsWith(S.lang)), hush = () => synth && synth.cancel();
const speak = text => { hush(); const u = new SpeechSynthesisUtterance(text.replace(/\\(cdot|times)/g, '×').replace(/[$\\{}]/g, '')); u.voice = voice(); u.lang = u.voice.lang; u.rate = .92; synth.speak(u); };
if (synth) synth.getVoices();

/* ---------- блок экзаменов ---------- */
const examsHTML = () => `<div class="exams"><section><h2>${L(W.ent)}</h2><p>${L(EX.ent.info)}</p>${bars(EX.ent.parts)}<div class="row"><a class="btn" href="#ent">${L(W.start)}</a><a class="btn two" href="#lit">${L(EX.lit.name)}</a></div></section>
  <section><h2>SAT Math</h2><p>${L(EX.sat.info)}</p>${bars(EX.sat.parts)}<div class="row"><a class="btn" href="#sat">${L(W.start)}</a></div></section></div>`;

/* ---------- занятие ---------- */
let lesson = null, redraw = null;
function run(id, title, qs, rule, backTo) {
  lesson = {id, i: 0, res: []};
  const step = () => {
    const {i, res} = lesson;
    window.scrollTo(0, 0);
    if (i >= qs.length) {
      const k = res.filter(Boolean).length, tp = MX.topics.find(t => t.id === id), nl = tp && after(tp);
      app.innerHTML = `<section class="work"><h2>${L(title)}</h2><p class="score">${k} ${L(W.of)} ${qs.length}</p><div class="dots">${res.map(x => `<i class="${x ? 'y' : 'n'}"></i>`).join('')}</div><p>${L(k >= qs.length * .85 ? W.good : k >= qs.length * .5 ? W.mid : W.low)}</p><div class="foot">${nl ? `<a class="btn" href="#learn-${nl.id}">${L(W.nextl)}: ${L(nl.t)}</a>` : ''}<button type="button" class="btn ${nl ? 'two' : ''}" id="again">${L(W.again)}</button><a class="btn two" href="${backTo}">${L(W.back)}</a>${k < qs.length ? `<a class="btn two" href="#mistakes">${L(W.mist)}</a>` : ''}</div></section>`;
      $('#again').onclick = () => route(); redraw = step; return;
    }
    const frame = () => { app.innerHTML = `<section class="work"><header><h2>${L(title)}</h2><span class="mut">${L(W.task)} ${i + 1} ${L(W.of)} ${qs.length}</span></header><div class="dots">${qs.map((_, j) => `<i class="${j < res.length ? (res[j] ? 'y' : 'n') : j === i ? 'c' : ''}"></i>`).join('')}</div>${rule ? `<div class="rule"><b>${L(W.rule)}.</b> ${math(rule)} <a href="#learn-${id}">${L(W.learn)}</a></div>` : ''}<div class="task" id="task"></div></section>`; };
    frame();
    const draw = card($('#task'), qs[i], {onDone: ok => { res.push(ok); mark(qs[i], ok); if (id === 'mistakes' && ok) { S.bad = S.bad.filter(x => key(x.q) !== key(qs[i].q)); save(); } app.querySelectorAll('.dots i')[i].className = ok ? 'y' : 'n'; }, onNext: () => { lesson.i++; step(); }});
    redraw = () => { frame(); const box = $('#task'); box.replaceWith(Object.assign(document.createElement('div'), {id: 'task', className: 'task'})); card($('#task'), qs[i], {onDone: ok => { if (res.length === i) { res.push(ok); mark(qs[i], ok); } }, onNext: () => { lesson.i++; step(); }}); };
  };
  step();
}

/* ---------- экзамен ---------- */
let tick = 0;
function examIntro(kind) {
  const e = EX[kind], b = S.best[kind], live = S.run && S.run.kind === kind;
  app.innerHTML = `<section class="work"><h1>${L(e.name)}</h1><p style="margin:14px 0 20px;font-size:18px">${L(e.info)}</p>${b != null ? `<p class="mut" style="margin-bottom:16px">${L(W.best)}: ${b[0]} ${L(W.of)} ${b[1]}</p>` : ''}<div class="foot">${live ? `<button type="button" class="btn" id="cont">${L(W.cont)}</button>` : ''}<button type="button" class="btn ${live ? 'two' : ''}" id="start">${L(W.start)}</button>${kind === 'ent' ? `<a class="btn two" href="#lit">${L(EX.lit.name)}</a>` : ''}</div></section>`;
  redraw = () => examIntro(kind);
  $('#start').onclick = () => { S.run = {kind, mod: 1, qs: TEST[kind](), ans: [], i: 0, end: Date.now() + e.min * 6e4}; save(); exam(); };
  if (live) $('#cont').onclick = exam;
}
const center = () => { const b = $('.nums [aria-current=true]'), n = $('.nums'); n.scrollTo({left: b.offsetLeft - n.offsetLeft - n.clientWidth / 2 + 22, behavior: 'instant'}); };
function exam() {
  const X = S.run, e = EX[X.kind]; let ask = false;
  window.scrollTo(0, 0); clearInterval(tick);
  const left = () => Math.max(0, Math.ceil((X.end - Date.now()) / 1000)), clock = () => { const s = left(); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const draw = () => {
    const q = X.qs[X.i], last = X.i === X.qs.length - 1, un = X.qs.filter((q, i) => !filled(q, X.ans[i])).length;
    app.innerHTML = `<section class="work"><header><h2>${L(e.name)}${X.kind === 'sat' ? '. ' + L(W.mod(X.mod)) : ''}</h2><span class="time" id="time" role="timer">${clock()}</span></header>
      <div class="nums">${X.qs.map((q, i) => `<button type="button" data-n="${i}" class="${filled(q, X.ans[i]) ? 'f' : ''}" aria-current="${i === X.i}">${i + 1}</button>`).join('')}</div>
      ${ask ? `<div class="confirm" role="alert"><p>${L(W.sure(un))}</p><div class="foot"><button type="button" class="btn" id="end2">${L(W.finish)}</button><button type="button" class="btn two" id="stay">${L(W.stay)}</button></div></div>` : ''}
      <div class="task">${taskHTML(q, X.ans[X.i], false)}</div>
      <div class="foot"><button type="button" class="btn two" id="prev" ${X.i ? '' : 'disabled'}>${L(W.prev)}</button><button type="button" class="btn" id="next" ${last ? 'hidden' : ''}>${L(W.next)}</button><button type="button" class="btn ${last ? '' : 'two'}" id="end" style="margin-left:auto">${L(X.kind === 'sat' && X.mod === 1 ? W.mod2 : W.finish)}</button></div></section>`;
    center();
    bindTask($('.task'), q, () => X.ans[X.i], a => { X.ans[X.i] = a; save(); $(`[data-n="${X.i}"]`).classList.toggle('f', filled(q, a)); });
    const to = i => { X.i = i; ask = false; save(); draw(); };
    app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => to(+b.dataset.n));
    $('#prev').onclick = () => to(X.i - 1); $('#next').onclick = () => to(X.i + 1);
    const inp = $('#answer'); if (inp) inp.onkeydown = ev => { if (ev.key === 'Enter' && !last) to(X.i + 1); };
    $('#end').onclick = () => { if (X.qs.some((q, i) => !filled(q, X.ans[i]))) { ask = true; draw(); $('.confirm').scrollIntoView({block: 'center'}); } else finish(); };
    if (ask) { $('#end2').onclick = finish; $('#stay').onclick = () => { ask = false; draw(); }; }
  };
  redraw = draw; draw();
  tick = setInterval(() => { const t = $('#time'); if (!t) return clearInterval(tick); t.textContent = clock(); t.classList.toggle('low', left() < 300); if (!left()) finish(); }, 1000);
}
function finish() {
  const X = S.run; clearInterval(tick);
  if (X.kind === 'sat' && X.mod === 1) {
    const ok = X.qs.filter((q, i) => score(q, X.ans[i])).length;
    S.run = {kind: 'sat', mod: 2, first: {qs: X.qs, ans: X.ans}, qs: TEST.sat(ok >= 14), ans: [], i: 0, end: Date.now() + EX.sat.min * 6e4}; save(); return exam();
  }
  const qs = [...(X.first?.qs || []), ...X.qs], ans = [...(X.first ? X.first.qs.map((_, i) => X.first.ans[i]) : []), ...X.qs.map((_, i) => X.ans[i])];
  S.run = null;
  const pts = qs.reduce((s, q, i) => s + score(q, ans[i]), 0), all = qs.reduce((s, q) => s + max(q), 0);
  qs.forEach((q, i) => { if (score(q, ans[i]) < max(q)) remember(q); });
  if (!S.best[X.kind] || S.best[X.kind][0] < pts) S.best[X.kind] = [pts, all];
  save(); report(X.kind, qs, ans, pts, all, 0);
}
function report(kind, qs, ans, pts, all, i) {
  const grp = {}, name = q => kind === 'sat' ? SATDOM[q.dom] : kind === 'lit' ? '' : L(EX.ent.parts[q.k === 'm' ? 3 : q.k === 'p' ? 2 : q.c ? 1 : 0][0]);
  qs.forEach((q, j) => { const g = grp[name(q)] ||= [0, 0]; g[0] += score(q, ans[j]); g[1] += max(q); });
  app.innerHTML = `<section class="work"><h2>${L(EX[kind].name)}</h2><p class="score">${pts} ${L(W.of)} ${all}</p>${kind === 'lit' ? '' : Object.entries(grp).map(([a, [x, y]]) => `<div class="hbar"><span>${a}</span><b>${x} ${L(W.of)} ${y}</b><u><i style="width:${x / y * 100}%"></i></u></div>`).join('')}
    <div class="nums" style="margin-top:24px">${qs.map((q, j) => { const s = score(q, ans[j]); return `<button type="button" data-n="${j}" class="${s === max(q) ? 'y' : s ? 'h' : 'n'}" aria-current="${j === i}">${j + 1}</button>`; }).join('')}</div><div class="task">${taskHTML(qs[i], ans[i], true)}</div>
    <div class="foot"><button type="button" class="btn" id="next" ${i === qs.length - 1 ? 'disabled' : ''}>${L(W.next)}</button><button type="button" class="btn two" id="again">${L(W.again)}</button></div></section>`;
  center();
  const y = scrollY, to = j => { report(kind, qs, ans, pts, all, j); scrollTo({top: y, behavior: 'instant'}); };
  app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => to(+b.dataset.n));
  $('#next').onclick = () => to(i + 1); $('#again').onclick = () => { examIntro(kind); scrollTo(0, 0); };
  redraw = () => to(i);
}

/* ---------- ошибки ---------- */
function mistakes() {
  app.innerHTML = `<section class="work"><h1>${L(W.mist)}</h1><p style="margin:14px 0 20px;font-size:18px">${L(S.bad.length ? W.nob(S.bad.length) : W.empty)}</p><div class="foot">${S.bad.length ? `<button type="button" class="btn" id="fix">${L(W.fix)}</button>` : `<a class="btn" href="#grade-${S.g}">${L(W.choose)}</a>`}</div></section>`;
  redraw = mistakes;
  if (S.bad.length) $('#fix').onclick = () => run('mistakes', W.mist, S.bad.slice(0, 10), null, '#grade-' + S.g);
}

/* ---------- адреса и шапка ---------- */
function chrome() {
  document.documentElement.lang = S.lang;
  const h = location.hash;
  $('#logo').href = '#grade-' + S.g;
  $('#nav').innerHTML = [['#class-' + S.g, W.lessons], ['#games', W.games], ['#ent', W.ent], ['#sat', 'SAT'], ['#mistakes', W.mist]].map(([a, t]) => `<a href="${a}" ${h === a ? 'aria-current="page"' : ''}>${L(t)}</a>`).join('');
  $('#me').textContent = S.name || L(W.signin); if (h === '#me') $('#me').setAttribute('aria-current', 'page'); else $('#me').removeAttribute('aria-current');
  $('#lang').innerHTML = [['ru', 'Рус', 'Русский'], ['kk', 'Қаз', 'Қазақша'], ['en', 'Eng', 'English']].map(([k, a, b]) => `<button type="button" lang="${k}" data-l="${k}" aria-pressed="${S.lang === k}" aria-label="${b}">${a}</button>`).join('');
  document.title = L(T('Математика 1–11 класс', 'Математика 1–11-сынып', 'Math for grades 1–11')); $('#logo').textContent = L(T('Математика 1–11', 'Математика 1–11', 'Math 1–11'));
  $('#foot').textContent = L(W.foot);
}
function route() {
  clearInterval(tick); redraw = null; alive = null; heroGo = null; W3.stop(); hush(); chrome();
  const [, name, arg] = /^#([a-z]+)-?([\w-]*)$/.exec(location.hash) || [];
  const t = name === 'topic' && MX.topics.find(t => t.id === arg), g = +arg;
  if (t) return run(t.id, t.t, [1, 1, 1, 2, 2, 2, 2, 3, 3, 3].map((d, i) => fresh(t, d, i % 3 === 2)), t.rule, '#class-' + t.g);
  const le = name === 'learn' && MX.topics.find(t => t.id === arg);
  if (le) { learn(le); return scrollTo(0, 0); }
  if (location.hash === '#me') { me(); return scrollTo(0, 0); }
  if (name === 'join' && Cloud.on) { joinPage(); return scrollTo(0, 0); }
  if (name === 'games') { games(); return scrollTo(0, 0); }
  if (name === 'play' && GI[arg]) { play(arg); return scrollTo(0, 0); }
  if (name === 'mix' && g >= 1 && g <= 11) return run('mix', W.cls(g), TEST.grade(g), null, '#grade-' + g);
  if (EX[name]) { examIntro(name); return scrollTo(0, 0); }
  if (name === 'mistakes') { mistakes(); return scrollTo(0, 0); }
  const G = (name === 'grade' || name === 'class') && g >= 1 && g <= 11 ? g : S.g;
  home(G); redraw = () => { W3.stop(); home(S.g); }; if (name === 'class') $('#panel').scrollIntoView({behavior: 'instant'}); else scrollTo(0, 0);
}
$('#lang').onclick = e => { const l = e.target.closest('[data-l]'); if (!l) return; S.lang = l.dataset.l; save(); chrome(); $(`#lang [data-l="${S.lang}"]`).focus(); if (redraw) redraw(); };
addEventListener('hashchange', route);
addEventListener('keydown', e => { if (/^[1-6]$/.test(e.key) && !/INPUT/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) { const b = app.querySelector(`.opts [data-o="${e.key - 1}"]:not([disabled])`); if (b) b.click(); } });
/* надписи на 3D-ступенях рисуются этим шрифтом, поэтому ждём его, но недолго */
Promise.race([document.fonts.load('700 64px Unbounded', '0123456789x+=%'), new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => { shape = JSON.stringify(pack()); route(); sync(); });
}
