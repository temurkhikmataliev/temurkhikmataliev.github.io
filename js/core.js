/* Общие помощники для генераторов задач.
   Текст на трёх языках: T('по-русски', 'қазақша', 'in English'). Формулы пишутся в $...$ (KaTeX).
   Каждый генератор возвращает обычный объект задачи:
   {k:'c' выбор | 'm' несколько ответов | 'p' соответствие | 'n' ввод числа, q, o, a, s, v, u, f} */
const MX = {topics: [], sat: [], multi: [], match: [], ctx: [], lit: [], en: false};
const r = String.raw;
const T = (ru, kk, en) => [ru, kk, en];
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nz = (a, b) => { let x; do x = R(a, b); while (!x); return x; };
const rd = x => Math.round(x * 1e6) / 1e6;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => a * b / gcd(a, b);
/* число для формулы: 12500 -> 12\,500, 0.5 -> 0{,}5 */
const n = x => {
  x = rd(x);
  let [i, d] = String(Math.abs(x)).split('.');
  if (i.length > 4) i = i.replace(/\B(?=(\d{3})+$)/g, r`\,`);
  return (x < 0 ? '-' : '') + i + (d ? (MX.en ? '.' : '{,}') + d : '');
};
const m = x => '$' + (typeof x === 'number' ? n(x) : x) + '$';
const sg = x => (x < 0 ? '- ' : '+ ') + n(Math.abs(x));
const par = x => x < 0 ? `(${n(x)})` : n(x);
/* обыкновенная дробь, сразу сокращённая */
const fr = (a, b) => {
  const g = gcd(a, b) || 1; a /= g; b /= g;
  if (b < 0) { a = -a; b = -b; }
  return b === 1 ? n(a) : (a < 0 ? '-' : '') + r`\frac{${Math.abs(a)}}{${b}}`;
};
/* многочлен по коэффициентам от старшего: poly([1,-3,2]) -> x^2 - 3x + 2 */
const poly = (c, x = 'x') => {
  let s = '';
  c.forEach((k, i) => {
    if (!k) return;
    const p = c.length - 1 - i, a = Math.abs(k), t = (a === 1 && p ? '' : n(a)) + (p ? x + (p > 1 ? `^{${p}}` : '') : '');
    s += s ? (k < 0 ? ' - ' : ' + ') + t : (k < 0 ? '-' : '') + t;
  });
  return s || '0';
};
const pl = (k, one, few, many) => {
  const a = k % 10, b = k % 100;
  return k + ' ' + (a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many);
};
const key = x => JSON.stringify(x);
/* выбор из вариантов: верный ответ + неверные */
const ch = (q, right, wrong, s, o = {}) => {
  const seen = new Set([key(right)]), w = [];
  for (const x of wrong) if (!seen.has(key(x)) && w.length < (o.max || 3)) { seen.add(key(x)); w.push(x); }
  const list = o.keep ? [...w, right].sort((a, b) => o.keep.indexOf(a) - o.keep.indexOf(b)) : shuf([right, ...w]);
  return {k: 'c', q, o: list, a: list.indexOf(right), s, f: o.f};
};
/* ответ-число: неверные варианты добираются рядом с верным */
const num = (q, a, s, wrong = [], o = {}) => {
  a = rd(a);
  const seen = new Set([a]), w = [], add = x => { x = rd(x); if (Number.isFinite(x) && !seen.has(x) && (a < 0 || x >= 0 || o.neg)) { seen.add(x); w.push(x); } };
  wrong.forEach(add); w.splice(3);
  const st = o.st || (Number.isInteger(a) ? (Math.abs(a) >= 1000 ? 100 : Math.abs(a) >= 60 ? 10 : 1) : 10 ** -(String(a).split('.')[1].length));
  for (const j of shuf([1, -1, 2, -2]).concat(3, 4, 5, 6)) if (w.length < 3) add(a + j * st);
  const u = o.u, lab = x => u ? (Array.isArray(u) ? u.map(t => m(x) + ' ' + t) : m(x) + (u === '°' ? '' : ' ') + u) : m(x);
  const vals = shuf([a, ...w]);
  return {k: 'c', q, o: vals.map(lab), a: vals.indexOf(a), v: a, u, s, f: o.f};
};
const multi = (q, items, s) => { const l = shuf(items); return {k: 'm', q, o: l.map(x => x[0]), a: l.flatMap((x, i) => x[1] ? [i] : []), s}; };
const match = (q, left, right, extra, s) => {
  const all = []; for (const x of [...right, ...extra]) if (!all.some(y => key(y) === key(x)) && all.length < 4) all.push(x);
  const l = shuf(all); return {k: 'p', q, l: left, o: l, a: right.map(x => l.findIndex(y => key(y) === key(x))), s};
};
/* тема: класс, значок, название, правило, генератор(d), где d = 1..3 — сложность */
const topic = (g, sym, t, rule, gen) => MX.topics.push({id: g + '-' + (MX.topics.filter(x => x.g === g).length + 1), g, sym, t, rule, gen});

/* ---------- рисунки ---------- */
const svg = (w, h, body, alt = '') => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${alt}">${body}</svg>`;
const tx = (x, y, t, e = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${e}>${t}</text>`;
const FIG = {
  dots(k, kind) {
    const c = kind % 3, one = (x, y) => c === 0
      ? `<g transform="translate(${x} ${y})"><path d="M0-9C-14-18-19 2-10 12-6 17-2 15 0 13 2 15 6 17 10 12 19 2 14-18 0-9Z" fill="var(--a)"/><path d="M0-9Q1-16 6-18" stroke="currentColor" stroke-width="2.5" fill="none"/></g>`
      : c === 1 ? `<path transform="translate(${x} ${y})" d="M0-17 5-5 17-5 7 3 11 15 0 8-11 15-7 3-17-5-5-5Z" fill="var(--c)"/>`
      : `<g transform="translate(${x} ${y})"><circle r="15" fill="var(--b)"/><path d="M-13-7Q0 3 13-7M-13 8Q0-2 13 8" stroke="var(--card)" stroke-width="2" fill="none"/></g>`;
    let s = ''; for (let i = 0; i < k; i++) s += one(24 + i % 5 * 44, 24 + Math.floor(i / 5) * 42);
    return svg(224, 48 + Math.floor((k - 1) / 5) * 42, s);
  },
  clock(hh, mm) {
    let s = '<circle cx="80" cy="80" r="74" fill="var(--card)" stroke="currentColor" stroke-width="5"/>';
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; s += tx(80 + 57 * Math.sin(a), 86 - 57 * Math.cos(a), i, 'font-size="16"'); }
    const hand = (a, l, w, c) => `<line x1="80" y1="80" x2="${80 + l * Math.sin(a)}" y2="${80 - l * Math.cos(a)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    s += hand((hh % 12 + mm / 60) * Math.PI / 6, 30, 7, 'currentColor') + hand(mm * Math.PI / 30, 45, 4, 'var(--a)') + '<circle cx="80" cy="80" r="5" fill="currentColor"/>';
    return svg(160, 160, s);
  },
  rect: (a, b) => svg(230, 130, `<rect x="14" y="26" width="160" height="90" fill="var(--soft)" stroke="var(--b)" stroke-width="3"/>${tx(94, 18, a)}${tx(203, 76, b)}`),
  bars(k, j) {
    let s = ''; const w = 224 / k;
    for (let i = 0; i < k; i++) s += `<rect x="${3 + i * w}" y="4" width="${w}" height="42" fill="${i < j ? 'var(--c)' : 'var(--card)'}" stroke="currentColor" stroke-width="2"/>`;
    return svg(230, 50, s);
  },
  tri: (a, b, c, right) => svg(230, 150, `<path d="M${right ? 40 : 20} 122H200L${right ? 40 : 80} 20Z" fill="var(--soft)" stroke="var(--b)" stroke-width="3"/>${right ? '<path d="M40 108H54V122" fill="none" stroke="var(--b)" stroke-width="2"/>' : ''}${tx(right ? 20 : 34, 74, a)}${tx(115, 143, b)}${tx(right ? 142 : 160, 62, c)}`),
  angles: (a, b, c) => svg(230, 140, `<path d="M16 122H214L84 16Z" fill="var(--soft)" stroke="var(--b)" stroke-width="3"/>${tx(52, 113, a)}${tx(88, 54, b)}${tx(170, 113, c)}`),
  circle: t => svg(150, 150, `<circle cx="75" cy="75" r="68" fill="var(--soft)" stroke="var(--b)" stroke-width="3"/><path d="M75 75H143" stroke="currentColor" stroke-width="2"/><circle cx="75" cy="75" r="3.5" fill="currentColor"/>${tx(108, 67, t)}`),
  graph(fn, step = 0.1) {
    const X = x => 110 + x * 20, Y = y => 110 - y * 20; let s = '';
    for (let i = -5; i <= 5; i++) s += `<path d="M${X(i)} 4V216M4 ${Y(i)}H216" stroke="var(--line)"/>`;
    s += `<path d="M110 4V216M4 110H216" stroke="currentColor" stroke-width="1.6"/>${tx(208, 104, 'x')}${tx(121, 15, 'y')}${tx(126, 125, '1', 'font-size="13"')}${tx(101, 95, '1', 'font-size="13"')}`;
    let d = ''; for (let x = -5.3; x <= 5.3; x += step) { const y = fn(x); d += Math.abs(y) < 5.3 ? (d && !d.endsWith(' ') ? 'L' : 'M') + X(x).toFixed(1) + ',' + Y(y).toFixed(1) : ' '; }
    return svg(220, 220, s + `<path d="${d}" fill="none" stroke="var(--a)" stroke-width="3"/>`);
  },
  chart(vals, labs) {
    const M = Math.max(...vals); let s = '';
    vals.forEach((v, i) => { const h = v / M * 96, x = 14 + i * 54; s += `<rect x="${x}" y="${122 - h}" width="38" height="${h}" fill="var(--b)"/>${tx(x + 19, 116 - h, v)}${tx(x + 19, 140, labs[i], 'font-size="13"')}`; });
    return svg(20 + vals.length * 54, 146, s + `<path d="M6 122H${14 + vals.length * 54}" stroke="currentColor" stroke-width="2"/>`);
  }
};
const CM = T('см', 'см', 'cm'), CM2 = T('см²', 'см²', 'cm²'), CM3 = T('см³', 'см³', 'cm³'), KMH = T('км/ч', 'км/сағ', 'km/h'), KM = T('км', 'км', 'km');
const CALC = T('Вычислите: ', 'Есепте: ', 'Calculate: '), SOLVE = T('Решите уравнение: ', 'Теңдеуді шеш: ', 'Solve the equation: '), SIMP = T('Упростите: ', 'Ықшамда: ', 'Simplify: ');
const pre = (p, tex) => p.map(t => t + '$' + tex + '$');
const en1 = (k, one) => k + ' ' + one + (k === 1 ? '' : 's');
