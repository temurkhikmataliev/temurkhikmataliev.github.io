/* Учётные записи: логин и пароль проверяет Firebase Authentication, дневник ученика лежит в Firestore: users/{uid}.
   Почта не нужна: из логина получается технический адрес, на который ничего не приходит. */
const Cloud = (() => {
  const on = !!(CLOUD.apiKey && CLOUD.projectId), AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:', DB = `https://firestore.googleapis.com/v1/projects/${CLOUD.projectId}/databases/(default)/documents/users/`;
  let id = null, till = 0;
  const call = async (url, opt) => {
    let r; try { r = await fetch(url, opt); } catch (e) { throw new Error('NET'); }
    const j = await r.json().catch(() => ({})); if (r.ok) return j;
    throw Object.assign(new Error((j.error?.message || 'HTTP ' + r.status).split(' ')[0]), {status: r.status});
  };
  const mail = async login => { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(login)); return 'u' + [...new Uint8Array(h)].slice(0, 20).map(x => x.toString(16).padStart(2, '0')).join('') + '@example.com'; };
  const auth = async (kind, login, password) => {
    const j = await call(AUTH + kind + '?key=' + CLOUD.apiKey, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email: await mail(login), password, returnSecureToken: true})});
    id = j.idToken; till = Date.now() + (j.expiresIn - 60) * 1000; return {uid: j.localId, login, rt: j.refreshToken};
  };
  const token = async c => {
    if (id && Date.now() < till) return id;
    const j = await call('https://securetoken.googleapis.com/v1/token?key=' + CLOUD.apiKey, {method: 'POST', headers: {'content-type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({grant_type: 'refresh_token', refresh_token: c.rt})});
    c.rt = j.refresh_token; till = Date.now() + (j.expires_in - 60) * 1000; return id = j.id_token;
  };
  return {
    on, clean: s => s.trim().toLowerCase(), good: s => /^[\p{L}\d._-]{3,20}$/u.test(s),
    join: (l, p) => auth('signUp', l, p), enter: (l, p) => auth('signInWithPassword', l, p), forget: () => { id = null; till = 0; },
    async load(c) { try { const j = await call(DB + c.uid, {headers: {authorization: 'Bearer ' + await token(c)}}); return JSON.parse(j.fields.state.stringValue); } catch (e) { if (e.status === 404) return null; throw e; } },
    async store(c, state, last) { const body = JSON.stringify({fields: {state: {stringValue: JSON.stringify(state)}}}); await call(DB + c.uid, {method: 'PATCH', keepalive: !!last && new Blob([body]).size < 6e4, headers: {'content-type': 'application/json', authorization: 'Bearer ' + await token(c)}, body}); }
  };
})();
