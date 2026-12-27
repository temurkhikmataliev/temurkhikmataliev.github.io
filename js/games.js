/* Игры с Барсом. GAMES[имя](площадка, инструменты) строит сцену и управление.
   Инструменты g: {ask() — задача с вариантами, hud(html), panel, good(), bad(q), end(итог), t(текст), math, lives} */
const GAMES = {};
if (W3.ok) {
const {V, C, box, ball, cyl, group, label, put, star, floor, plate, curve, Bars, mesh, mat, crate} = W3;
const plain = s => { s = Array.isArray(s) ? s[0] : s; const k = /^\$(-?[\d{},\\]+)\$$/.exec(s); return k ? k[1].replace('{,}', ',').replace(/\\,/g, '').replace('-', '−') : null; };
const tree = (x, z, s = 1) => { const g = group(cyl(.09, .12, .5, 0x7a5230, 0, .25, 0, 8)); [[.62, .9, .85], [.48, .75, 1.35], [.32, .6, 1.8]].forEach(([r, h, y]) => g.add(mesh(new THREE.ConeGeometry(r, h, 9), 0x2f8f57, 0, y, 0))); g.position.set(x, 0, z); g.scale.setScalar(s); return g; };
const peak = (x, z, h) => { const g = group(mesh(new THREE.ConeGeometry(h * .75, h, 6), 0x6f8fb0, 0, h / 2, 0), mesh(new THREE.ConeGeometry(h * .27, h * .36, 6), 0xffffff, 0, h * .825, 0)); g.position.set(x, -.2, z); g.traverse(o => o.castShadow = false); return g; };

/* 1. Горная тропа: три ворот, верный ответ на одной из дорожек */
GAMES.run = g => {
  const root = group(floor(0xdff0e2, 80, 120)), bars = Bars(), LX = [-1.7, 0, 1.7], moving = [], decor = []; root.add(bars.g); bars.g.rotation.y = Math.PI; bars.run(1);
  root.add(box(5.6, .06, 120, 0xf2d9a0, 0, .02, -30)); [-.85, .85].forEach(x => { for (let i = 0; i < 30; i++) { const o = box(.07, .02, .8, 0xffffff, x, .06, -i * 2.4); o.castShadow = false; root.add(o); decor.push([o, 72]); } });
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, o = tree(s * (4 + Math.random() * 4), -i * 3.4, .8 + Math.random() * .7); root.add(o); decor.push([o, 74.8]); }
  [-24, -11, 3, 15, 27].forEach((x, i) => root.add(peak(x, -62, 13 + i % 3 * 4)));
  let lane = 1, q = null, gates = null, time = 0, need = 20, pause = true, n = 0, gem = 0; const TOTAL = 10, FAR = 34;
  const gate = (i, t) => { const c = [C.a, C.t, C.b][i], o = group(box(.16, 2.3, .2, c, -.72, 1.15, 0), box(.16, 2.3, .2, c, .72, 1.15, 0), box(1.6, .7, .22, c, 0, 2.55, 0)); const l = label(t, .52); const w = l.geometry.parameters.width; if (w > 1.45) l.scale.setScalar(1.45 / w); o.add(put(l, 0, 2.55, .13)); o.position.x = LX[i]; return o; };
  const next = () => {
    if (n >= TOTAL || g.lives <= 0) return g.end(g.score >= 7);
    n++; q = g.ask(3); if (gates) root.remove(gates); gates = group(...q.o.map((o, i) => gate(i, plain(o) || 'ABC'[i]))); gates.position.z = -FAR; root.add(gates); time = 0; need = g.slow; pause = false; bars.run(1);
    moving.splice(0).forEach(o => root.remove(o)); for (let i = 0; i < 5; i++) { const o = star(C.c, 1.5); o.position.set(LX[R(0, 2)], .7, -6 - i * 4.6); root.add(o); moving.push(o); }
    g.hud(q, n, TOTAL, i => { if (i === lane) need = Math.min(need, time + 1.6 + (need - time) * .02); go(i); }, () => lane);
  };
  const go = i => { lane = Math.max(0, Math.min(2, i)); g.mark(lane); };
  g.key(e => { if (e.key === 'ArrowLeft') go(lane - 1); else if (e.key === 'ArrowRight') go(lane + 1); else if (e.key === 'ArrowUp' || e.key === ' ') need = Math.min(need, time + 1.6); else return; e.preventDefault(); });
  const s = {root, look: V(0, 1, -2.9), width: 7.4, narrow: 7.2, height: 6.6, fov: 48, dir: V(0, .34, 1), bg: 'sky', pick: (_, e) => { const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; go(x < .36 ? 0 : x > .64 ? 2 : 1); }, tick(dt) {
    bars.tick(dt); bars.g.position.x += (LX[lane] - bars.g.position.x) * Math.min(1, dt * 9); if (pause) return;
    const left = need - time, z = gates.position.z, v = (0 - z) / Math.max(.05, left); time += dt; const dz = Math.min(-z, v * dt); gates.position.z += dz;
    decor.forEach(([o, L]) => { o.position.z += dz; if (o.position.z > 9) o.position.z -= L; });
    moving.forEach(o => { o.position.z += dz; o.rotation.y += dt * 3; if (o.visible && Math.abs(o.position.z) < .5 && Math.abs(o.position.x - bars.g.position.x) < .7) { o.visible = false; gem++; g.bonus(gem); } });
    if (gates.position.z >= -.05) { pause = true; bars.run(0); const ok = lane === q.a; if (ok) { bars.joy(); g.good(q); g.later(next, 1100); } else { bars.sad(); g.bad(q, lane, next); } }
  }};
  g.start(s, next); return s;
};

/* 2. Башня: верный ответ кладёт блок, ошибка роняет верхний */
GAMES.tower = g => {
  const root = group(floor(0xdff0e2, 80, 80)), bars = Bars(), H = .62, blocks = [], falling = []; root.add(bars.g, cyl(2.2, 2.4, .3, 0xf2d9a0, 0, .15, 0)); [-9, -3.5, 4, 10].forEach((x, i) => root.add(peak(x * 1.6, -26, 9 + i % 2 * 4))); [[-4, -2], [4.3, -3], [-5.5, 1], [5.6, 0]].forEach(([x, z]) => root.add(tree(x, z)));
  const flag = group(cyl(.05, .05, 1.5, C.k, 0, .75, 0, 8), box(.8, .45, .05, C.a, .42, 1.25, 0)), GOAL = 8; root.add(put(flag, 1.7, GOAL * H + .3, 0), box(.12, GOAL * H, .12, C.k, 1.7, GOAL * H / 2 + .3, 0)); for (let i = 1; i <= GOAL; i++) root.add(box(.5, .05, .14, C.c, 1.7, i * H + .3, 0));
  bars.g.position.y = .3; let q, n = 0;
  const top = () => .3 + blocks.length * H, s = {root, look: V(0, 1.7, 0), width: 6.4, narrow: 5.2, height: 5.8, dir: V(0, .22, 1), bg: 'sky', tick(dt) {
    bars.tick(dt); s.look.y = 1.7 + blocks.length * H * .85;
    blocks.forEach((b, i) => { const y = .3 + i * H + H / 2; b.position.y += (y - b.position.y) * Math.min(1, dt * 12); });
    for (const f of falling.slice()) { f.v -= dt * 14; f.o.position.y += f.v * dt; f.o.position.x += f.d * dt * 3; f.o.rotation.z -= f.d * dt * 4; if (f.o.position.y < -3) { root.remove(f.o); falling.splice(falling.indexOf(f), 1); } }
  }};
  const next = () => { if (blocks.length >= GOAL || g.lives <= 0) return g.end(blocks.length >= GOAL); n++; q = g.ask(4); g.hud(q, blocks.length, GOAL, i => {
    if (i === q.a) { g.good(q); const b = box(1.7 - blocks.length * .06, H * .97, 1.3, [C.a, C.t, C.b, C.p, C.c][blocks.length % 5], (Math.random() - .5) * .14, top() + 3, 0); const l = label(String(blocks.length + 1), .42); b.add(put(l, 0, 0, .66)); bars.hopTo(V(0, top() + H, 0), .7, 1.5, () => bars.joy()); g.later(() => { root.add(b); blocks.push(b); }, 230); g.later(next, 1500); }
    else { bars.sad(); if (blocks.length) { const o = blocks.pop(); falling.push({o, v: 2.5, d: Math.random() < .5 ? 1 : -1}); bars.hopTo(V(0, top(), 0), .5, .5); } g.bad(q, i, next); }
  }); };
  g.start(s, next); return s;
};

/* 3. Весы: решаем уравнение, делая одно и то же с двумя чашами */
GAMES.scales = g => {
  const root = group(floor(null)), bars = Bars(); root.add(bars.g); bars.g.position.set(-3.1, 0, .6); bars.g.rotation.y = .5;
  const beam = group(box(4.2, .13, .2, C.k)), stand = group(cyl(.7, .85, .18, C.k, 0, .09, 0), cyl(.09, .13, 2.5, C.k, 0, 1.3, 0)); beam.position.y = 2.6; const SC = group(beam, stand); SC.position.x = .5; root.add(SC);
  const pans = [-1, 1].map(s => { const p = group(cyl(1.12, .95, .1, C.c, 0, -1.6, 0, 40)); [-1, 1].forEach(k => { const w = cyl(.018, .018, 1.8, C.k, k * .43, -.8, 0, 6); w.rotation.z = k * .5; p.add(w); }); p.position.x = s * 2; const load = group(); p.add(load); beam.add(p); return {p, load}; });
  let eq, round = 0, tilt = 0, hist = []; const ROUNDS = 5, side = (a, b) => (a ? (a === 1 ? '' : a) + 'x' : '') + (b || !a ? (a ? ' + ' : '') + b : '');
  const draw = () => pans.forEach(({load}, s) => { while (load.children.length) load.remove(load.children[0]); const [a, b] = eq[s]; for (let i = 0; i < a; i++) { const o = crate(); o.scale.setScalar(.72); load.add(put(o, -.62 + (i % 3) * .47, -1.55 + Math.floor(i / 3) * .45, -.35)); } for (let i = 0; i < b; i++) load.add(box(.23, .23, .23, s ? C.b : C.a, -.52 + (i % 5) * .26, -1.43 + Math.floor(i / 10) * .25, .15 + Math.floor(i % 10 / 5) * .27)); });
  const show = msg => {
    const [[a, b], [c, d]] = eq, solved = (a === 1 && !b && !c) || (c === 1 && !d && !a), tex = side(a, b) + ' = ' + side(c, d);
    const D = [2, 3, 4, 5].filter(k => [a, b, c, d].every(x => x % k === 0) && (a || c));
    g.panel(`<p class="gq">${g.math('$' + tex + '$')}</p>${hist.length ? `<p class="mut">${hist.map(h => g.math('$' + h + '$')).join(' → ')}</p>` : ''}<p role="status">${msg}</p><div class="foot">${solved ? '' : `<button type="button" class="btn" data-a="1" ${b && d ? '' : 'disabled'}>−1</button><button type="button" class="btn" data-a="x" ${a && c ? '' : 'disabled'}>${g.math('$-x$')}</button>${[2, 3, 4].map(k => `<button type="button" class="btn two" data-a="d${k}">÷${k}</button>`).join('')}`}</div>`, `${round} / ${ROUNDS}`);
    g.box.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
      const k = x.dataset.a, old = tex;
      if (k[0] === 'd') { const z = +k[1]; if (!D.includes(z)) { bars.sad(); tilt = .5; return show(g.t(T(`На ${z} поровну не делится. Сначала убери лишние кубики с обеих чаш.`, `${z}-ге тең бөлінбейді. Алдымен екі табақтан да артық текшелерді ал.`, `This does not split equally by ${z}. First take the extra cubes off both pans.`))); } eq = eq.map(s => s.map(v => v / z)); }
      else { const i = k === 'x' ? 0 : 1; eq = eq.map(s => s.map((v, j) => j === i ? v - 1 : v)); }
      if (k === '1' && hist.minus) hist[hist.length - 1] = hist[hist.length - 1]; else hist.push(old); hist.minus = k === '1'; tilt = .12; draw();
      const [[a2, b2], [c2, d2]] = eq; if ((a2 === 1 && !b2 && !c2) || (c2 === 1 && !d2 && !a2)) { bars.joy(); g.good(); show(g.t(T(`Одна коробка весит ${a2 ? d2 : b2}. Значит, x = ${a2 ? d2 : b2}.`, `Бір қорап ${a2 ? d2 : b2} тартады. Демек, x = ${a2 ? d2 : b2}.`, `One box weighs ${a2 ? d2 : b2}, so x = ${a2 ? d2 : b2}.`))); g.later(next, 2300); }
      else show(g.t(b2 && d2 ? T('Весы в равновесии. Продолжай убирать поровну.', 'Таразы тепе-теңдікте. Екі жақтан бірдей алуды жалғастыр.', 'Still balanced. Keep taking away equally.') : a2 && c2 ? T('Убери по одной коробке с каждой чаши.', 'Әр табақтан бір қораптан ал.', 'Take one box off each pan.') : T('Коробок несколько, а весят они вместе. Раздели обе чаши поровну.', 'Қорап бірнешеу, олар бірге осынша тартады. Екі табақты да тең бөл.', 'There are several boxes with this total weight. Divide both pans equally.')));
    });
  };
  const next = () => { if (round >= ROUNDS) return g.end(true); round++; hist = []; const x = R(1, 5); eq = round < 3 ? (b => [[1, b], [0, x + b]])(R(2, 7)) : round < 5 ? ((a, b) => [[a, b], [0, a * x + b]])(R(2, 3), R(1, 5)) : ((c, a, b) => [[c + a, b], [c, a * x + b]])(R(1, 2), 2, R(1, 4)); draw(); show(g.t(round === 1 ? T('В фиолетовой коробке спрятан вес x. Снимай одинаковое с обеих чаш, пока коробка не останется одна.', 'Күлгін қорапта x салмағы жасырынған. Қорап жалғыз қалғанша екі табақтан да бірдей ал.', 'The purple box hides the weight x. Take the same from both pans until one box is left alone.') : T('Новое уравнение. Чего можно снять поровну?', 'Жаңа теңдеу. Екі жақтан бірдей нені алуға болады?', 'A new equation. What can you take off equally?'))); };
  const s = {root, look: V(-.35, 1.55, 0), width: 9.6, narrow: 9.4, height: 4.2, dir: V(0, .3, 1), tick(dt, t) { bars.tick(dt); tilt *= Math.exp(-dt * 1.6); const k = Math.sin(t * 5) * tilt * .5; beam.rotation.z = k; pans.forEach(p => p.p.rotation.z = -k); }};
  g.start(s, next); return s;
};

/* 4. Строитель: собрать фигуру с нужной площадью или объёмом */
GAMES.build = g => {
  const root = group(floor(null)), bars = Bars(), B = group(); root.add(bars.g, B); bars.g.position.set(-2.7, 0, .9); bars.g.rotation.y = .5; B.position.x = .7;
  let d = [2, 2, 1], round = 0, task; const ROUNDS = 5;
  const draw = () => { while (B.children.length) { B.children[0].geometry.dispose(); B.remove(B.children[0]); } const [a, b, c] = d; for (let y = 0; y < c; y++) for (let x = 0; x < a; x++) for (let z = 0; z < b; z++) if (x === 0 || x === a - 1 || z === b - 1 || z === 0 || y === c - 1) B.add(box(.47, .47, .47, [C.a, C.t, C.b, C.p, C.c, C.a][y % 6], (x - (a - 1) / 2) * .5, y * .5 + .235, (z - (b - 1) / 2) * .5)); };
  const N = [T('Длина', 'Ұзындығы', 'Length'), T('Ширина', 'Ені', 'Width'), T('Высота', 'Биіктігі', 'Height')];
  const show = (msg = '', bad) => {
    const flat = round < 3, [a, b, c] = d;
    g.panel(`<p class="gq">${g.t(task.q)}</p><div class="steps">${N.slice(0, flat ? 2 : 3).map((t, i) => `<div><span>${g.t(t)}</span><button type="button" data-i="${i}" data-s="-1" aria-label="${g.t(t)} −1" ${d[i] < 2 ? 'disabled' : ''}>−</button><b>${d[i]}</b><button type="button" data-i="${i}" data-s="1" aria-label="${g.t(t)} +1" ${d[i] > 7 ? 'disabled' : ''}>+</button></div>`).join('')}</div>${msg ? `<p class="${bad ? 'warn' : ''}" role="status">${msg}</p>` : ''}<div class="foot"><button type="button" class="btn" data-ok>${g.t(T('Готово', 'Дайын', 'Done'))}</button></div>`, `${round} / ${ROUNDS}`);
    g.box.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { const i = x.dataset.i, sg = x.dataset.s; d[i] += +sg; draw(); show(); const f = g.box.querySelector(`[data-i="${i}"][data-s="${sg}"]`); f && f.focus(); });
    g.box.querySelector('[data-ok]').onclick = () => { const v = task.f(...d); if (task.ok(...d)) { bars.joy(); g.good(); g.box.querySelectorAll('button').forEach(b => b.disabled = true); g.box.insertAdjacentHTML('beforeend', `<div class="say"><b>${g.t(T('Верно!', 'Дұрыс!', 'Correct!'))}</b><p>${g.math(v)}</p></div>`); g.later(next, 2200); } else { bars.sad(); show(`${g.t(T('Сейчас получается: ', 'Қазір шығатыны: ', 'Right now you have: '))}${g.math(v)}`, 1); } };
  };
  const next = () => {
    if (round >= ROUNDS) return g.end(true); round++; const a = R(3, 6), b = R(2, a - 1), c = R(2, 4), S = a * b, P = 2 * (a + b), VV = S * c, F = 2 * (a * b + b * c + a * c); d = round < 3 ? [2, 2, 1] : [2, 2, 2];
    const s1 = (x, y) => `$S = ${x} \\cdot ${y} = ${x * y}$`, s2 = (x, y) => s1(x, y) + `, $P = 2(${x} + ${y}) = ${2 * (x + y)}$`, s3 = (x, y, z) => `$V = ${x} \\cdot ${y} \\cdot ${z} = ${x * y * z}$`;
    task = [
      {q: T(`Построй прямоугольник с площадью ${S}.`, `Ауданы ${S} болатын тіктөртбұрыш құр.`, `Build a rectangle with area ${S}.`), f: s1, ok: (x, y) => x * y === S},
      {q: T(`Построй прямоугольник: площадь ${S}, периметр ${P}.`, `Тіктөртбұрыш құр: ауданы ${S}, периметрі ${P}.`, `Build a rectangle with area ${S} and perimeter ${P}.`), f: s2, ok: (x, y) => x * y === S && 2 * (x + y) === P},
      {q: T(`Построй коробку с объёмом ${VV}.`, `Көлемі ${VV} болатын қорап құр.`, `Build a box with volume ${VV}.`), f: s3, ok: (x, y, z) => x * y * z === VV},
      {q: T(`Объём ${VV}, а высота ${c}. Построй коробку.`, `Көлемі ${VV}, биіктігі ${c} болатын қорап құр.`, `Build a box with volume ${VV} and height ${c}.`), f: s3, ok: (x, y, z) => x * y * z === VV && z === c},
      {q: T(`Объём ${VV}, полная поверхность ${F}. Построй коробку.`, `Көлемі ${VV}, толық бетінің ауданы ${F} болатын қорап құр.`, `Build a box with volume ${VV} and surface area ${F}.`), f: (x, y, z) => s3(x, y, z) + `, $S = 2(${x * y} + ${y * z} + ${x * z}) = ${2 * (x * y + y * z + x * z)}$`, ok: (x, y, z) => x * y * z === VV && 2 * (x * y + y * z + x * z) === F}
    ][round - 1]; draw(); show();
  };
  const s = {root, look: V(-.3, 1.05, 0), width: 8.4, narrow: 8, height: 4.6, dir: V(.25, .55, 1), spin: k => B.rotation.y += k, tick(dt) { bars.tick(dt); }};
  g.start(s, next); return s;
};

/* 5. Горка: подбери формулу, чтобы линия прошла через звёзды */
GAMES.slide = g => {
  const root = group(floor(null)), bars = Bars(), P = plate(), old = []; root.add(P, bars.g); P.scale.setScalar(1.25); P.position.y = 2.3; bars.g.scale.setScalar(.5); const U = .625;
  let p = [0, 0, 0], round = 0, goal, line = [], stars = [], ride = null; const ROUNDS = 6, f = (q, x) => round <= 3 ? q[0] * x + q[1] : q[0] * (x - q[1]) ** 2 + q[2];
  const at = (x, y) => V(x * U, 2.3 + y * U, .35), draw = () => { line.forEach(o => { P.remove(o); o.geometry.dispose(); }); line = curve(x => f(p, x)); line.forEach(o => P.add(o)); };
  const tex = q => round <= 3 ? `$y = ${poly([q[0], q[1]])}$` : `$y = ${q[0] === 1 ? '' : q[0] === -1 ? '-' : n(q[0])}${q[1] ? `(x ${sg(-q[1])})^2` : 'x^2'} ${q[2] ? sg(q[2]) : ''}$`;
  const show = msg => {
    const nm = round <= 3 ? ['k', 'b'] : ['a', 'p', 'q'];
    g.panel(`<p class="gq">${g.math(p[0] === 0 && round > 3 ? '$y = ' + p[2] + '$' : tex(p))}</p><p role="status">${msg || g.t(round <= 3 ? T('Проведи линию через обе звезды: k меняет наклон, b поднимает линию.', 'Сызықты екі жұлдыз арқылы өткіз: k көлбеуін өзгертеді, b сызықты көтереді.', 'Send the line through both stars: k changes the slope, b lifts the line.') : T('Проведи параболу через все звёзды: a меняет ширину и направление, p сдвигает вбок, q поднимает.', 'Параболаны барлық жұлдыз арқылы өткіз: a ені мен бағытын, p бүйірге ығысуын, q биіктігін өзгертеді.', 'Send the parabola through all stars: a changes width and direction, p shifts it sideways, q lifts it.'))}</p><div class="steps">${nm.map((t, i) => `<div><span>${g.math('$' + t + '$')}</span><button type="button" data-i="${i}" data-s="-1" aria-label="${t} −1" ${p[i] <= -3 ? 'disabled' : ''}>−</button><b>${String(p[i]).replace('-', '−')}</b><button type="button" data-i="${i}" data-s="1" aria-label="${t} +1" ${p[i] >= 3 ? 'disabled' : ''}>+</button></div>`).join('')}</div><div class="foot"><button type="button" class="btn" data-ok>${g.t(T('Поехали!', 'Кеттік!', 'Go!'))}</button></div>`, `${round} / ${ROUNDS}`);
    g.box.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { const i = x.dataset.i, sg = x.dataset.s; p[i] += +sg; draw(); show(); const b = g.box.querySelector(`[data-i="${i}"][data-s="${sg}"]`); b && b.focus(); });
    g.box.querySelector('[data-ok]').onclick = () => { if (ride) return; const ok = stars.every(s => Math.abs(f(p, s.x) - s.y) < 1e-9); const xs = []; for (let x = -2.8; x <= 2.81; x += .1) if (Math.abs(f(p, x)) <= 2.9) xs.push(x); if (!xs.length) xs.push(0); ride = {xs, t: 0, ok}; };
  };
  const next = () => {
    if (round >= ROUNDS) return g.end(true); round++; p = round <= 3 ? [0, 0] : [0, 0, 0]; let xs; for (;;) { goal = round <= 3 ? [nz(-2, 2), R(-2, 2)] : [pick([1, -1, 1, 2]), R(-1, 1), R(-2, 2)]; xs = [-2, -1, 0, 1, 2].filter(x => Math.abs(f(goal, x)) <= 2.6); if (xs.length >= (round <= 3 ? 2 : 3)) break; }
    stars.forEach(s => root.remove(s.o)); stars = shuf(xs).slice(0, round <= 3 ? 2 : 3).map(x => { const o = star(C.c, 1.6), y = f(goal, x); o.position.copy(at(x, y)); o.position.z = .2; root.add(o); return {x, y, o}; }); draw(); bars.g.position.set(-3.75, 0, .6); show();
  };
  const s = {root, look: V(-.55, 2.1, 0), width: 8.2, narrow: 7.6, height: 5.2, dir: V(0, .1, 1), tick(dt) {
    bars.tick(dt); stars.forEach(s => s.o.rotation.y = s.o.visible ? s.o.rotation.y + dt * 1.5 : 0);
    if (ride) { ride.t += dt / 1.8; const i = Math.min(1, ride.t) * (ride.xs.length - 1), x = ride.xs[Math.floor(i)], q = at(x, f(p, x)); bars.g.position.copy(q); stars.forEach(s => { if (Math.abs(s.x - x) < .15 && Math.abs(f(p, x) - s.y) < .3) s.o.scale.setScalar(1.5); });
      if (ride.t >= 1) { const ok = ride.ok; ride = null; stars.forEach(s => s.o.scale.setScalar(1)); if (ok) { bars.joy(); g.good(); g.box.querySelectorAll('button').forEach(b => b.disabled = true); g.later(next, 1500); } else { bars.sad(); const s = stars.find(s => Math.abs(f(p, s.x) - s.y) > 1e-9), v = f(p, s.x); show(g.t(T(`Мимо звезды $(${s.x}; ${s.y})$. При $x = ${s.x}$ у тебя $y = ${v}$, а нужно ${s.y}.`, `$(${s.x}; ${s.y})$ жұлдызынан өтпеді. $x = ${s.x}$ болғанда сенде $y = ${v}$, керегі ${s.y}.`, `Missed the star $(${s.x}; ${s.y})$. At $x = ${s.x}$ you get $y = ${v}$, but need ${s.y}.`)).replace(/\$([^$]+)\$/g, (_, z) => g.math('$' + z + '$'))); bars.g.position.set(-3.75, 0, .6); } } }
  }};
  g.start(s, next); return s;
};
}
