/* 3D: сцена, персонаж Барс (снежный барс в тақие) и учебные модели. Нужен three.js r128.
   W3.mount(элемент, сцена) показывает сцену, W3.stop() убирает. Сцена: {root, cam, look, width, tick(dt, t), pick(объект)} */
const W3 = (() => {
  if (!window.THREE) return {ok: false, stop() {}};
  let R3; try { R3 = new THREE.WebGLRenderer({antialias: true, alpha: true}); } catch (e) { return {ok: false, stop() {}}; }
  R3.setPixelRatio(Math.min(devicePixelRatio, 2)); R3.outputEncoding = THREE.LinearEncoding;
  R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const C = {a: 0xf04a24, b: 0x2a5be8, c: 0xffc400, t: 0x0f8a80, w: 0xfffaf0, k: 0x1d1608, p: 0x8a4fd0, g: 0x9aa3ad};
  const mats = {}, mat = c => mats[c] ||= new THREE.MeshStandardMaterial({color: c, roughness: .55});
  const mesh = (geo, c, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, typeof c === 'number' ? mat(c) : c); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 28, 20), c, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const cyl = (a, b, h, c, x, y, z, n = 32) => mesh(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z);
  const group = (...o) => { const g = new THREE.Group(); o.forEach(x => g.add(x)); return g; };
  /* надпись на плоскости */
  const label = (text, size = 1, color = '#fff', bg = null) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 96px Unbounded, Onest, sans-serif'; x.font = f;
    c.width = Math.max(128, x.measureText(text).width + 48); c.height = 128;
    if (bg) { x.fillStyle = bg; x.beginPath(); x.moveTo(30, 0); x.arcTo(c.width, 0, c.width, 128, 30); x.arcTo(c.width, 128, 0, 128, 30); x.arcTo(0, 128, 0, 0, 30); x.arcTo(0, 0, c.width, 0, 30); x.fill(); }
    x.font = f; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, 70);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(size * c.width / 128, size), new THREE.MeshBasicMaterial({map: t, transparent: true, side: THREE.DoubleSide})); o.renderOrder = 2; return o;
  };
  const put = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const tube = (pts, r, c) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(24, pts.length * 3), r, 10), c);

  /* ---------- Барс ---------- */
  function Bars() {
    const F = 0xe9edf0, S = 0x5b6570, g = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); g.add(body);
    body.add(ball(.42, F, 0, .62, 0, 1, 1.12, .9), ball(.3, 0xffffff, 0, .58, .16, .95, 1.1, .85));
    for (const [x, y, z] of [[-.36, .8, -.12], [.36, .8, -.12], [-.4, .55, -.06], [.4, .55, -.06], [-.2, .9, -.28], [.2, .9, -.28], [0, .7, -.38], [-.24, .5, -.32], [.24, .5, -.32]]) body.add(ball(.065, S, x, y, z, 1, 1, .7));
    const limb = (x, y, z, len) => { const l = new THREE.Group(); l.position.set(x, y, z); l.add(mesh(new THREE.CylinderGeometry(.11, .12, len, 16), F, 0, -len / 2, 0), ball(.135, 0xffffff, 0, -len, .04, 1, .85, 1.25)); body.add(l); return l; };
    const armL = limb(-.38, .88, .04, .3), armR = limb(.38, .88, .04, .3), legL = limb(-.19, .34, .02, .22), legR = limb(.19, .34, .02, .22);
    head.position.y = 1.32; body.add(head);
    head.add(ball(.44, F, 0, 0, 0, 1.08, .95, .95), ball(.2, 0xffffff, -.1, -.13, .32, 1, .8, .8), ball(.2, 0xffffff, .1, -.13, .32, 1, .8, .8), ball(.06, 0xe88a8f, 0, -.03, .46, 1.3, .85, .8));
    for (const s of [-1, 1]) {
      head.add(ball(.15, F, s * .34, .34, -.04, 1, 1, .55), ball(.09, 0xf2b9ba, s * .345, .345, .035, 1, 1, .4));
      for (const [x, y, z] of [[.2, .31, .25], [.4, .1, .17], [.42, -.1, .08], [.34, .2, -.24]]) head.add(ball(.045, S, s * x, y, z, 1, 1, .7));
      for (const y of [-.12, -.18]) { const w = cyl(.007, .007, .34, 0x8b949e, s * .37, y, .34, 6); w.rotation.z = s * (Math.PI / 2 + (y + .15) * 4); w.castShadow = false; head.add(w); }
    }
    const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * .17, .06, .36); e.add(ball(.085, 0x14202b, 0, 0, 0, .85, 1.1, .6), ball(.03, 0xffffff, -.02, .04, .05)); head.add(e); return e; });
    const smile = mesh(new THREE.TorusGeometry(.075, .012, 8, 20, Math.PI), 0x5a4038, 0, -.13, .49); smile.rotation.z = Math.PI; head.add(smile);
    /* тақия */
    const hat = group(cyl(.29, .33, .17, 0x1746c9, 0, 0, 0), cyl(.335, .335, .04, 0xffc400, 0, -.075, 0)); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, o = box(.07, .07, .02, 0xffc400, Math.sin(a) * .31, .01, Math.cos(a) * .31); o.rotation.set(0, a, Math.PI / 4); hat.add(o); }
    hat.position.set(0, .42, -.02); hat.rotation.x = -.08; head.add(hat);
    /* хвост: цепочка, чтобы он качался */
    const tail = []; let par = new THREE.Group(); par.position.set(0, .4, -.32); body.add(par);
    for (let i = 0; i < 8; i++) { const s = new THREE.Group(); s.add(ball(.115 + i * .004, i % 2 ? S : F, 0, .06, 0)); s.position.y = i ? .125 : 0; s.rotation.x = i ? -.02 : -1.25; par.add(s); par = s; tail.push(s); }
    let hop = null, mood = null, run = 0, T = 0;
    return {
      g, head,
      hopTo(p, dur = .55, h = .9, done) { hop = {a: g.position.clone(), b: p.clone(), t: 0, dur, h, done}; },
      get busy() { return !!hop; },
      joy() { mood = {k: 'joy', t: 0}; }, sad() { mood = {k: 'sad', t: 0}; }, wave() { mood = {k: 'wave', t: 0}; }, run(v) { run = v; },
      tick(dt, t) {
        T += dt; const br = calm ? 0 : Math.sin(T * 2.4);
        body.scale.set(1 - br * .008, 1 + br * .014, 1 - br * .008); body.position.y = 0; body.rotation.set(0, 0, 0); head.rotation.set(0, 0, br * .03); armL.rotation.set(0, 0, -.35); armR.rotation.set(0, 0, .35); legL.rotation.x = legR.rotation.x = 0;
        tail.forEach((s, i) => { if (i) { s.rotation.z = calm ? 0 : Math.sin(T * 2 - i * .5) * .13; s.rotation.x = i < 4 ? .16 : .3; } });
        const bl = T % 3.7 < .12 ? .1 : 1; eyes.forEach(e => e.scale.y = bl);
        if (run) { const s = Math.sin(T * 13 * run); legL.rotation.x = s; legR.rotation.x = -s; armL.rotation.x = -s * .9; armR.rotation.x = s * .9; body.position.y = Math.abs(Math.cos(T * 13 * run)) * .09; body.rotation.x = .12; }
        if (mood) {
          mood.t += dt; const k = mood.t;
          if (mood.k === 'joy') { body.position.y = Math.abs(Math.sin(k * 7)) * .35; armL.rotation.z = -2.6; armR.rotation.z = 2.6; if (k > 1.35) mood = null; }
          else if (mood.k === 'sad') { head.rotation.x = .35 * Math.min(1, k * 4); head.rotation.y = Math.sin(k * 8) * .25; if (k > 1.5) mood = null; }
          else { armR.rotation.z = 2.5 + Math.sin(k * 11) * .35; head.rotation.z = .12; if (k > 1.9) mood = null; }
        }
        if (hop) { hop.t = Math.min(1, hop.t + dt / hop.dur); const k = hop.t; g.position.lerpVectors(hop.a, hop.b, k); g.position.y += Math.sin(Math.PI * k) * hop.h; armL.rotation.z = -1.7; armR.rotation.z = 1.7; if (k === 1) { const f = hop.done; hop = null; f && f(); } }
      }
    };
  }

  /* ---------- учебные модели ---------- */
  const cubes = (n, c, x0, col = 5) => { const g = group(); for (let i = 0; i < n; i++) g.add(box(.42, .42, .42, c, x0 + (i % col) * .47, .21, -Math.floor(i / col) * .47)); return g; };
  const sector = (a, b, c, h = .28, r = 1.15) => mesh(new THREE.CylinderGeometry(r, r, h, Math.max(3, Math.ceil(48 * (b - a) / 6.283)), 1, false, a, b - a), new THREE.MeshStandardMaterial({color: c, side: THREE.DoubleSide, roughness: .55}));
  const wedge = (a, b, c, h = .28, r = 1.15) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, a, b, false); s.lineTo(0, 0); const o = mesh(new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: false, curveSegments: 24}), c); return o; };
  const plate = () => { const g = group(box(3.5, 3.5, .1, C.w, 0, 0, -.08)); for (let i = -3; i <= 3; i++) { const v = box(.018, 3.4, .02, 0xd9cfb4, i * .5, 0, 0), h = box(3.4, .018, .02, 0xd9cfb4, 0, i * .5, 0); v.castShadow = h.castShadow = false; g.add(v, h); } g.add(box(.045, 3.4, .04, C.k, 0, 0, .01), box(3.4, .045, .04, C.k, 0, 0, .01)); g.position.y = 1.9; return g; };
  const curve = (f, c = C.a) => { const parts = []; let p = []; for (let x = -3.3; x <= 3.31; x += .06) { const y = f(x); if (Number.isFinite(y) && Math.abs(y) <= 3.35) p.push(V(x * .5, y * .5, .07)); else { if (p.length > 2) parts.push(p); p = []; } } if (p.length > 2) parts.push(p); return parts.map(q => tube(q, .045, c)); };
  const star = (c = C.c, s = 1) => { const h = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? .1 : .22) * s; h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const o = mesh(new THREE.ExtrudeGeometry(h, {depth: .08 * s, bevelEnabled: false}), c); return o; };
  const crate = () => group(box(.6, .6, .6, C.p, 0, .3, 0), put(label('x', .5), 0, .31, .305));
  const GR = {
    line: (k = .8, b = .6) => curve(x => x * k + b), cross: (b = 0, c = 2) => [...curve(x => x + b), ...curve(x => c - x, C.b), ball(.1, C.c, (c - b) / 4, (c + b) / 4, .1)], par: (b = 0, c = -2) => curve(x => x * x + b * x + c), vertex: (a = .7, p = 1, q = -2) => [...curve(x => a * (x - p) ** 2 + q), ball(.1, C.b, p / 2, q / 2, .1)],
    parline: (b = 2) => { const o = [...curve(x => x * x - 2), ...curve(() => b, C.b)], r = Math.sqrt(b + 2); if (b + 2 >= 0) o.push(ball(.1, C.c, r / 2, b / 2, .1), ball(.1, C.c, -r / 2, b / 2, .1)); return o; },
    tan: (x0 = 1) => [...curve(x => x * x / 2 - 1), ...curve(x => x0 * (x - x0) + x0 * x0 / 2 - 1, C.b), ball(.11, C.c, x0 / 2, (x0 * x0 / 2 - 1) / 2, .1)], tan3: (x0 = 1) => { const f = x => x ** 3 / 3 - x; return [...curve(f), ...curve(x => (x0 * x0 - 1) * (x - x0) + f(x0), C.b), ball(.11, C.c, x0 / 2, f(x0) / 2, .1)]; },
    sin: (a = 1.6, k = 1.9) => curve(x => a * Math.sin(x * k)), cubic: () => curve(x => x ** 3 / 3 - 1.7 * x), exp: (a = 2) => curve(x => a ** x), log: (a = 2) => curve(x => x > .002 ? Math.log(x) / Math.log(a) : NaN), root: (c = 2) => curve(x => x >= -c ? Math.sqrt(x + c) : NaN), point: (x = 2, y = 1) => [ball(.13, C.a, x / 2, y / 2, .1), ...(x ? [box(Math.abs(x) / 2, .05, .05, C.b, x / 4, 0, .06)] : []), ...(y ? [box(.05, Math.abs(y) / 2, .05, C.t, x / 2, y / 4, .06)] : [])],
    vector: (x = 2.5, y = 2) => { if (!x && !y) return [ball(.1, C.a, 0, 0, .08)]; const l = Math.hypot(x, y) / 2, o = group(box(l, .08, .08, C.a, l / 2, 0, .08)), e = mesh(new THREE.ConeGeometry(.13, .3, 18), C.a, l - .1, 0, .08); e.rotation.z = -Math.PI / 2; o.add(e); o.rotation.z = Math.atan2(y, x); return [o]; }
  };
  const MODELS = {
    apples: n => { const g = group(); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .72, a = group(ball(.29, C.a, 0, .27, 0, 1, .92, 1), cyl(.02, .03, .18, 0x6b4a21, 0, .58, 0, 8), put(label(String(i + 1), .36, '#1d1608', '#ffd22e'), 0, 1.05, 0)); const lf = ball(.09, 0x3c9a3f, .09, .62, 0, 1.3, .35, .7); a.add(lf); a.position.x = x; g.add(a); } return {g, tick: t => g.children.forEach((a, i) => a.position.y = Math.max(0, Math.sin(t * 2.2 - i * .7)) ** 6 * .3)}; },
    add: (a, b) => { const p = cubes(a, C.a, 0, 3), q = cubes(b, C.b, 0, 3), g = group(p, q, put(label(`${a} + ${b} = ${a + b}`, .5, '#1d1608', '#ffd22e'), 0, 2, 0)); return {g, tick: t => { const k = (Math.cos(t * .9) + 1) / 2; p.position.x = -1.3 - k * .35; q.position.x = .15 + k * .6; }}; },
    compare: (a, b, ta = a, tb = b) => { const g = group(); [[a, C.a, -.6, ta], [b, C.b, .6, tb]].forEach(([n, c, x, tx]) => { const h = Math.min(.36, 2.6 / Math.max(a, b)); for (let i = 0; i < n; i++) g.add(box(.7, h * .94, .7, c, x, h * (i + .5), 0)); g.add(put(label(String(tx), .5, '#1d1608', '#ffd22e'), x, h * n + .4, 0)); }); return {g}; },
    array: (a, b) => { const s = Math.min(.5, 3 / a), g = group(); for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) g.add(box(s * .9, s * .5, s * .9, j % 2 ? C.b : C.a, (i - (a - 1) / 2) * s, s * .25, (j - (b - 1) / 2) * s)); g.add(put(label(`${a} × ${b} = ${a * b}`, .5, '#1d1608', '#ffd22e'), 0, 1.7, -.6)); return {g, tick: t => g.children.forEach((o, i) => { if (i < a * b) o.position.y = s * .25 + Math.max(0, Math.sin(t * 2 - Math.floor(i / a) * .9)) ** 4 * .25; })}; },
    clock: (h, mm, still) => { const g = group(), f = cyl(1.3, 1.3, .22, C.b, 0, 0, 0, 48), w = cyl(1.13, 1.13, .24, C.w, 0, 0, 0, 48); f.rotation.x = w.rotation.x = Math.PI / 2; g.add(f, w); for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.add(put(label(String(i), .3, '#1d1608'), Math.sin(a) * .9, Math.cos(a) * .9, .14)); } const hand = (l, r, c, z) => { const o = group(box(r, l, .06, c, 0, l / 2 - .08, 0)); o.position.z = z; g.add(o); return o; }, H = hand(.62, .11, C.k, .17), M = hand(.9, .07, C.a, .22); g.position.y = 1.45; return {g, tick: t => { const q = h * 60 + mm + (calm || still ? 0 : (1 - Math.cos(t * .5)) * 30); M.rotation.z = -q * Math.PI / 30; H.rotation.z = -q * Math.PI / 360; }}; },
    line: (a, b) => { const lo = Math.min(a, b, 0) - 0, hi = Math.max(a, b, lo + 6), k = 3.8 / (hi - lo), g = group(box(4.3, .46, .6, C.t, 0, .23, 0)); for (let i = lo; i <= hi; i++) { const x = (i - (lo + hi) / 2) * k; const l = label(String(i), .34); g.add(put(l, x, .21, .31), box(.04, .03, .4, C.w, x, .46, 0)); } const s = group(ball(.17, C.c, 0, .63, 0)); g.add(s); const X = i => (i - (lo + hi) / 2) * k; return {g, tick: t => { const n = Math.abs(b - a), q = (t * 1.3) % (n + 2), i = Math.min(n, Math.floor(q)), f = i < n ? q - i : 0, d = Math.sign(b - a); s.position.x = X(a + d * (i + f)); s.position.y = Math.sin(Math.PI * f) * .5; }}; },
    prism: n => { const o = cyl(1.05, 1.05, .5, C.t, 0, .27, 0, n), g = group(o); for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n; g.add(ball(.11, C.c, Math.sin(a) * 1.05, .53, Math.cos(a) * 1.05)); } g.rotation.x = .35; g.position.y = .4; return {g: group(g), tick: t => { g.children.forEach((s, i) => i && s.scale.setScalar(Math.floor(t * 1.6) % n === i - 1 ? 1.7 : 1)); }}; },
    stairs: l => { const M = Math.max(...l), w = Math.min(.75, 3.6 / l.length), g = group(); l.forEach((v, i) => { const h = v / M * 2.1, x = (i - (l.length - 1) / 2) * w; g.add(box(w * .94, h, .8, [C.a, C.t, C.b, C.p][i % 4], x, h / 2, 0), put(label(String(v), .38, '#1d1608', '#ffd22e'), x, h + .3, 0)); }); return {g}; },
    balance: (a, b, c) => { const beam = group(box(3.4, .1, .16, C.k, 0, 0, 0)), g = group(cyl(.5, .6, .14, C.k, 0, .07, 0), cyl(.07, .09, 1.7, C.k, 0, .9, 0), beam); beam.position.y = 1.75; const pan = s => { const p = group(cyl(.85, .7, .08, C.c, 0, -1.05, 0), cyl(.015, .015, 1.02, C.k, -.55, -.53, 0, 6), cyl(.015, .015, 1.02, C.k, .55, -.53, 0, 6)); p.children[1].rotation.z = -.55 * 1; p.children[2].rotation.z = .55; p.position.x = s * 1.6; beam.add(p); return p; }, L = pan(-1), Q = pan(1); for (let i = 0; i < a; i++) { const o = crate(); o.scale.setScalar(.62); L.add(put(o, -.35 + i * .4, -1.01, -.2)); } for (let i = 0; i < b; i++) L.add(box(.19, .19, .19, C.a, -.42 + (i % 5) * .21, -.91 + Math.floor(i / 5) * .2, .3)); for (let i = 0; i < c; i++) Q.add(box(.19, .19, .19, C.b, -.42 + (i % 5) * .21, -.91 + Math.floor(i / 5) * .2, .1)); return {g, tick: t => { const k = calm ? 0 : Math.sin(t * 1.4) * .045; beam.rotation.z = k; L.rotation.z = Q.rotation.z = -k; }}; },
    coins: n => { const g = group(); for (let i = 0; i < n; i++) { const c = cyl(.42, .42, .11, i % 3 === 1 ? C.g : C.c, -.55 + (i % 2) * 1.1, .07 + Math.floor(i / 2) * .125, (i % 3) * .03); g.add(c); } const f = cyl(.62, .62, .13, C.c, 0, 1.9, 0), s = group(f, put(label('₸', .8, '#1d1608'), 0, 1.9, .08), (() => { const b = label('₸', .8, '#1d1608'); b.rotation.y = Math.PI; return put(b, 0, 1.9, -.08); })()); f.rotation.x = Math.PI / 2; g.add(s); return {g, tick: t => { s.rotation.y = calm ? 0 : t * 1.4; }}; },
    word: s => { const g = group(), k = [...s], w = Math.min(.62, 3.9 / k.length); k.forEach((ch, i) => g.add(group(box(w * .92, w * .92, w * .92, [C.a, C.t, C.b][i % 3]), put(label(ch, w * .8), 0, 0, w * .47)))); g.children.forEach((o, i) => o.position.set((i - (k.length - 1) / 2) * w, .9, 0)); return {g, tick: t => g.children.forEach((o, i) => { o.position.y = .9 + (calm ? 0 : Math.sin(t * 2 - i * .6) * .12); })}; },
    pie: (j, k) => { const g = group(), p = []; for (let i = 0; i < k; i++) { const a = i * 2 * Math.PI / k, o = wedge(a + .02, a + 2 * Math.PI / k - .02, i < j ? C.a : 0xf6e3b4); p.push([o, a + Math.PI / k, i < j]); g.add(o); } const q = group(g); g.rotation.x = -.95; g.position.y = .95; q.add(put(label(`${j}/${k}`, .55, '#1d1608', '#ffd22e'), 0, 2.35, 0)); return {g: q, tick: t => p.forEach(([o, a, on]) => { const m = on ? .14 + (calm ? 0 : Math.sin(t * 1.8) * .1) : 0; o.position.set(Math.cos(a) * m, Math.sin(a) * m, on ? .1 : 0); })}; },
    tiles: n => { const g = group(); for (let i = 0; i < 100; i++) g.add(box(.25, .25, i < n ? .22 : .1, i < n ? C.a : 0xf6e3b4, (i % 10 - 4.5) * .27, 2.7 - Math.floor(i / 10) * .27, 0)); g.add(put(label(n + '%', .5, '#1d1608', '#ffd22e'), 0, 3.15, 0)); g.scale.setScalar(.92); return {g}; },
    box: (a, b, c) => { const g = group(), L = []; for (let y = 0; y < c; y++) { const l = group(); for (let x = 0; x < a; x++) for (let z = 0; z < b; z++) l.add(box(.44, .44, .44, [C.a, C.t, C.b, C.p][y % 4], (x - (a - 1) / 2) * .47, 0, (z - (b - 1) / 2) * .47)); g.add(l); L.push(l); } g.add(put(label(`${a}·${b}·${c} = ${a * b * c}`, .45, '#1d1608', '#ffd22e'), 0, c * .47 + 1.15, 0)); return {g, tick: t => L.forEach((l, i) => l.position.y = .23 + i * (.47 + (calm ? 0 : (1 - Math.cos(t * 1.3)) * .13)))}; },
    solid: (kind, a = 3, H = 4) => { const h = H * .42, r = kind === 'pyramid' ? a * .4 : a * .31, n = kind === 'pyramid' ? 4 : 40, o = cyl(0, r, h, C.a, 0, h / 2, 0, n), s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, n), new THREE.MeshStandardMaterial({color: C.b, transparent: true, opacity: .25, depthWrite: false})); s.position.y = h / 2; return {g: group(o, s)}; },
    area: n => { const g = plate(); curve(x => x < 0 ? NaN : x * x / 3).forEach(o => g.add(o)); const w = 1.5 / n; for (let i = 0; i < n; i++) { const h = (3 * (i + 1) / n) ** 2 / 6; g.add(box(w * .92, h, .05, i % 2 ? C.b : C.t, w * (i + .5), h / 2, .02)); } return {g}; },
    share: (a, b) => { const g = group(), q = Math.floor(a / b); for (let i = 0; i < a; i++) { const r = Math.floor(i / b), rest = r >= q; g.add(ball(.13, rest ? C.a : C.b, (i % b - (b - 1) / 2) * .36, .14 + (q - r) * .02, .9 - r * .3 + (rest ? .25 : 0))); } g.rotation.x = .75; g.position.y = 1.1; const o = group(g); return {g: o}; },
    angle: d => { const g = group(), a = d * Math.PI / 180, ray = (x, c) => { const o = group(box(2.1, .1, .14, c, 1.05, 0, 0)); o.rotation.z = x; return o; }, q = ray(a, C.a); g.add(ray(0, C.k), q, ball(.13, C.c, 0, 0, 0), wedge(0, a, C.c, .06, .7)); g.position.set(-.8, .5, 0); const s = g.children[3]; return {g: group(g), tick: t => { const k = calm ? a : a * (.75 + .25 * Math.sin(t * 1.2)); q.rotation.z = k; if (Math.abs((s.userData.k || 0) - k) > .02) { s.userData.k = k; s.geometry.dispose(); s.geometry = wedge(0, k, C.c, .06, .7).geometry; } }}; },
    ring: d => { const g = group(mesh(new THREE.TorusGeometry(1.15, .06, 12, 64), C.b)), w = wedge(0, Math.min(d, 359) * Math.PI / 180, 0xf6e3b4, .05, 1.1), p = ball(.13, C.a), r = group(box(1.15, .06, .06, C.a, .575, 0, .06)); g.add(w, p, r, ball(.08, C.k)); g.position.y = 1.45; return {g, tick: t => { const a = calm || d < 360 ? d * Math.PI / 180 + (calm ? 0 : Math.sin(t) * .3) : t % (2 * Math.PI); p.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, .06); r.rotation.z = a; }}; },
    graph: (k, ...v) => { const g = plate(); GR[k](...v).forEach(o => g.add(o)); return {g}; },
    square: (a, b) => { const k = 2.3 / (a + b), g = group(), P = (w, h, x, y, c, t) => g.add(box(w * k - .04, h * k - .04, .2, c, (x + w / 2) * k, (y + h / 2) * k, 0), put(label(t, .42), (x + w / 2) * k, (y + h / 2) * k, .12)); P(a, a, 0, b, C.a, 'a²'); P(b, b, a, 0, C.b, 'b²'); P(a, b, 0, 0, C.t, 'ab'); P(b, a, a, b, C.t, 'ab'); g.position.set(-1.15, .3, 0); return {g: group(g)}; },
    pyth: (a, b) => { const k = .24, g = group(), sq = (n, c) => { const s = group(); for (let i = 0; i < n * n; i++) s.add(box(k * .92, k * .92, .16, c, (i % n + .5) * k, (Math.floor(i / n) + .5) * k, 0)); return s; }, c = Math.hypot(a, b), A = sq(a, C.a), B = sq(b, C.b), D = sq(c, C.c); A.position.set(-a * k, 0, 0); B.position.set(0, -b * k, 0); D.position.set(0, a * k, 0); D.rotation.z = -Math.atan2(a, b); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(b * k, 0); s.lineTo(0, a * k); const t = mesh(new THREE.ExtrudeGeometry(s, {depth: .12, bevelEnabled: false}), C.k, 0, 0, -.06); g.add(A, B, D, t); g.position.set(-.45, b * k + .1, 0); return {g: group(g)}; },
    dice: (a, b) => { const P = {1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]}, die = (n, c) => { const g = group(box(.95, .95, .95, c)), F = [[n, 0, 0], [7 - n, Math.PI, 0], [2, Math.PI / 2, 0], [5, -Math.PI / 2, 0]]; F.forEach(([v, r]) => { const f = group(); P[v].forEach(([x, y]) => { const o = cyl(.085, .085, .02, C.w, x * .26, y * .26, .48, 16); o.rotation.x = Math.PI / 2; f.add(o); }); f.rotation.y = r; g.add(f); }); const top = group(); P[(n % 6) + 1].forEach(([x, z]) => top.add(cyl(.085, .085, .02, C.w, x * .26, .48, z * .26, 16))); g.add(top); return g; }, p = die(a, C.a), q = die(b, C.b); return {g: group(p, q), tick: t => { const k = calm ? 1 : t % 5, u = Math.min(1, k / 1.1), h = Math.abs(Math.cos(u * 7.85)) * (1 - u) * 1.6; p.position.set(-.75, .48 + h, 0); q.position.set(.75, .48 + h * .8, .1); p.rotation.set((1 - u) * 9, .25, (1 - u) * 6); q.rotation.set((1 - u) * -7, -.3, (1 - u) * 8); }}; }
  };

  /* ---------- показ ---------- */
  let cur = null, raf = 0, last = 0, T = 0, seen = true, drag = null;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 120), hemi = new THREE.HemisphereLight(0xffffff, 0xe2c48c, .66), sun = new THREE.DirectionalLight(0xfff6e6, .5), target = V(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; scene.add(hemi, sun, sun.target);
  const cv = R3.domElement, size = () => { const p = cv.parentElement; if (!p) return; const w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; R3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(0); };
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y'; cv.setAttribute('aria-hidden', 'true');
  const ro = new ResizeObserver(size), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) loop(); });
  function draw(dt, quiet) {
    if (!cur) return; T += dt; const fov = cur.fov || 24; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cur.tick && cur.tick(dt, T);
    const half = Math.tan(cam.fov * Math.PI / 360), need = cam.aspect < 1 && cur.narrow ? cur.narrow : cur.width, d = Math.max(need / 2 / half / cam.aspect, (cur.height || 4) / 2 / half), dir = cur.dir || V(0, .32, 1);
    target.lerp(cur.look, dt ? Math.min(1, dt * 5) : 1); cam.position.copy(target).addScaledVector(dir.clone().normalize(), d); cam.lookAt(target);
    sun.position.copy(target).add(V(-5, 9, 7)); sun.target.position.copy(target); const s = Math.max(need, cur.height || 4) * .75; Object.assign(sun.shadow.camera, {left: -s, right: s, top: s, bottom: -s, near: .5, far: 40}); sun.shadow.camera.updateProjectionMatrix();
    if (!quiet) R3.render(scene, cam);
  }
  function loop() { cancelAnimationFrame(raf); last = performance.now(); const f = now => { if (!cur || !seen) return; draw(Math.min(.05, (now - last) / 1000)); last = now; raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  const free = o => o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material && !Object.values(mats).includes(x.material)) { x.material.map && x.material.map.dispose(); x.material.dispose(); } });
  const stop = () => { cancelAnimationFrame(raf); if (cur) { scene.remove(cur.root); free(cur.root); cur = null; } ro.disconnect(); io.disconnect(); cv.remove(); };
  const mount = (el, s) => { stop(); cur = s; scene.add(s.root); el.prepend(cv); T = 0; target.copy(s.look); size(); ro.observe(el); io.observe(el); seen = true; loop(); };
  const ray = new THREE.Raycaster(), hit = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera({x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2}, cam); for (const h of ray.intersectObjects(cur.root.children, true)) { let o = h.object; while (o) { if (o.userData.hit !== undefined) return o.userData.hit; o = o.parent; } } };
  cv.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, m: 0}; });
  cv.addEventListener('pointermove', e => { if (!cur) return; if (drag && e.buttons) { const dx = e.clientX - drag.x; drag.m += Math.abs(dx); drag.x = e.clientX; cur.spin && cur.spin(dx * .01); } else if (cur.pick) cv.style.cursor = hit(e) !== undefined ? 'pointer' : ''; });
  cv.addEventListener('pointerup', e => { if (cur && drag && drag.m < 8 && cur.pick) cur.pick(hit(e), e); drag = null; });
  const floor = (c, w = 60, d = 60) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), c === null ? new THREE.ShadowMaterial({opacity: .2}) : mat(c)); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; return o; };
  return {ok: true, free, V, C, calm, mesh, box, ball, cyl, group, label, put, tube, star, crate, floor, wedge, plate, curve, Bars, MODELS, mount, stop, step: draw, get cur() { return cur; }, mat};
})();
