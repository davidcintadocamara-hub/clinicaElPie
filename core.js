/* ================================================================
   NÚCLEO: cifrado, guardado local, Google Drive y sincronización
   - Los datos se guardan cifrados (AES-GCM 256) en este dispositivo (IndexedDB).
   - La clave se crea una sola vez y se guarda en la carpeta oculta de la app
     en el Google Drive del podólogo (appDataFolder). Así, con su cuenta de
     Google siempre puede recuperar los datos en cualquier dispositivo.
   - El archivo de datos en Drive también va cifrado.
   - Cada cambio guarda la fecha en que se hizo; al sincronizar se mezclan
     las dos copias registro a registro y gana el cambio más reciente.
   ================================================================ */
const CFG = window.APP_CONFIG || {};
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const DATA_FILE = 'datos.enc', KEY_FILE = 'clave.json';
const DEV = !!CFG.devFakeDrive;            // solo para pruebas locales

/* ---------- base64 ---------- */
function b64(buf) { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s) { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; }

/* ---------- IndexedDB ---------- */
const IDB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => { const r = indexedDB.open('podologo-app', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => rej(r.error); });
  },
  async get(k) { const db = await this.open(); return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async set(k, v) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); },
  async del(k) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); }
};

/* ---------- cifrado ---------- */
const Crypto = {
  async newRawKey() { return b64(crypto.getRandomValues(new Uint8Array(32))); },
  async importKey(raw) { return crypto.subtle.importKey('raw', unb64(raw), 'AES-GCM', false, ['encrypt', 'decrypt']); },
  async enc(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj))); return { v: 1, iv: b64(iv), ct: b64(ct) }; },
  async dec(key, box) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)); return JSON.parse(new TextDecoder().decode(pt)); },
  async pinHash(pin, salt) { const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']); return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unb64(salt), iterations: 150000, hash: 'SHA-256' }, base, 256)); }
};

/* ---------- inicio de sesión con Google (sin servidor, por redirección) ---------- */
const Auth = {
  get() { try { const t = JSON.parse(localStorage.getItem('g_tok') || 'null'); return t && t.exp > Date.now() + 60000 ? t.t : null; } catch { return null; } },
  // true si el permiso caduca en menos de "ms" (o ya ha caducado)
  soon(ms) { try { const t = JSON.parse(localStorage.getItem('g_tok') || 'null'); return !t || t.exp < Date.now() + ms; } catch { return true; } },
  set(t, secs) { localStorage.setItem('g_tok', JSON.stringify({ t, exp: Date.now() + secs * 1000 })); },
  clear() { localStorage.removeItem('g_tok'); },
  login(purpose = 'login', hint) {
    if (window.onBeforeLogin) window.onBeforeLogin();
    if (DEV) { if (purpose === 'silent' && CFG.devSilentFails) { sessionStorage.setItem('g_purpose', 'silent'); sessionStorage.setItem('g_err', 'login_required'); location.reload(); return; } Auth.set('dev-token', CFG.devTokenSecs || 3600); sessionStorage.setItem('g_purpose', purpose); location.reload(); return; }
    const st = b64(crypto.getRandomValues(new Uint8Array(12))).replace(/[^a-z0-9]/gi, '');
    sessionStorage.setItem('g_state', st); sessionStorage.setItem('g_purpose', purpose);
    const p = new URLSearchParams({ client_id: CFG.googleClientId, redirect_uri: CFG.redirectUri || (location.origin + location.pathname), response_type: 'token', scope: SCOPE, include_granted_scopes: 'true', state: st });
    if (hint) p.set('login_hint', hint);
    if (purpose === 'resetpin') p.set('prompt', 'select_account');
    if (purpose === 'silent') p.set('prompt', 'none');   // renovación sin pantallas si la sesión de Google sigue abierta
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + p;
  },
  // Lee la respuesta de Google al volver (#access_token=...). Devuelve el propósito o null.
  takeRedirect() {
    if (DEV) { const p = sessionStorage.getItem('g_purpose'), e = sessionStorage.getItem('g_err'); sessionStorage.removeItem('g_purpose'); sessionStorage.removeItem('g_err'); return p ? (e ? { purpose: p, error: e } : { purpose: p }) : null; }
    if (!location.hash.includes('access_token') && !location.hash.includes('error=')) return null;
    const h = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname);
    const purpose = sessionStorage.getItem('g_purpose') || 'login';
    if (h.get('error')) return { error: h.get('error'), purpose };
    if (h.get('state') !== sessionStorage.getItem('g_state')) return { error: 'state', purpose };
    Auth.set(h.get('access_token'), Number(h.get('expires_in') || 3600));
    return { purpose };
  }
};

/* ---------- Google Drive (carpeta oculta de la app) ---------- */
class AuthError extends Error { }
const Drive = {
  async api(path, opt = {}, raw) {
    const t = Auth.get(); if (!t) throw new AuthError('sin sesión');
    const r = await fetch((raw ? 'https://www.googleapis.com/upload/drive/v3/' : 'https://www.googleapis.com/drive/v3/') + path, { ...opt, headers: { Authorization: 'Bearer ' + t, ...(opt.headers || {}) } });
    if (r.status === 401) { Auth.clear(); throw new AuthError('sesión caducada'); }
    if (!r.ok) throw new Error('Drive ' + r.status + ': ' + (await r.text()).slice(0, 200));
    return r;
  },
  async email() { const r = await this.api('about?fields=user(emailAddress)'); return (await r.json()).user.emailAddress; },
  async find(name) { const q = encodeURIComponent(`name='${name}'`); const r = await this.api(`files?spaces=appDataFolder&q=${q}&fields=files(id,name,version,modifiedTime)&pageSize=10`); return (await r.json()).files[0] || null; },
  async list(prefix) { const q = encodeURIComponent(`name contains '${prefix}'`); const r = await this.api(`files?spaces=appDataFolder&q=${q}&fields=files(id,name)&pageSize=200`); return (await r.json()).files; },
  async read(id) { const r = await this.api(`files/${id}?alt=media`); return r.json(); },
  async create(name, obj) {
    const bd = 'b' + Math.random().toString(36).slice(2);
    const body = `--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name, parents: ['appDataFolder'] })}\r\n--${bd}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(obj)}\r\n--${bd}--`;
    const r = await this.api('files?uploadType=multipart&fields=id,version', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + bd }, body }, true);
    return r.json();
  },
  async update(id, obj) { const r = await this.api(`files/${id}?uploadType=media&fields=id,version`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) }, true); return r.json(); },
  async remove(id) { await this.api(`files/${id}`, { method: 'DELETE' }); }
};
// Drive de mentira para probar en el ordenador sin Google (solo con devFakeDrive)
if (DEV) {
  const store = () => JSON.parse(localStorage.getItem('fake_drive') || '{}'), put = s => localStorage.setItem('fake_drive', JSON.stringify(s));
  Object.assign(Drive, {
    async email() { if (!Auth.get()) throw new AuthError('x'); return CFG.devEmail || 'prueba@gmail.com'; },
    async find(n) { if (!Auth.get()) throw new AuthError('x'); const s = store(); const f = Object.values(s).find(f => f.name === n); return f ? { id: f.id, name: f.name, version: String(f.version) } : null; },
    async list(p) { return Object.values(store()).filter(f => f.name.includes(p)).map(f => ({ id: f.id, name: f.name })); },
    async read(id) { if (!Auth.get()) throw new AuthError('x'); return store()[id].obj; },
    async create(name, obj) { if (!Auth.get()) throw new AuthError('x'); const s = store(), id = 'f' + Math.random().toString(36).slice(2); s[id] = { id, name, obj, version: 1 }; put(s); return { id, version: '1' }; },
    async update(id, obj) { if (!Auth.get()) throw new AuthError('x'); const s = store(); s[id].obj = obj; s[id].version++; put(s); return { id, version: String(s[id].version) }; },
    async remove(id) { const s = store(); delete s[id]; put(s); }
  });
}

/* ---------- registros y mezcla ----------
   Cada registro tiene una clave "tipo:padre:id". D.mod guarda cuándo cambió cada uno
   y D.del cuándo se borró. Así dos dispositivos pueden mezclar sin perder nada. */
function emptyData() { return { v: 1, pacientes: [], citas: [], legend: [], semana: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }, dias: {}, pin: null, tarifas: { quiropodia: 27, revision: 15, exploracion: null, cirugia: null, otra: null, domicilio: 35 }, mod: {}, del: {} }; }
function recordsOf(d) {
  const r = new Map();
  d.pacientes.forEach(p => {
    const { visitas, marcas, ...rest } = p;
    r.set(`p::${p.id}`, rest);
    (visitas || []).forEach(v => r.set(`v:${p.id}:${v.id}`, v));
    (marcas || []).forEach(m => r.set(`m:${p.id}:${m.id}`, m));
  });
  d.citas.forEach(c => r.set(`c::${c.id}`, c));
  d.legend.forEach(l => r.set(`l::${l.id}`, l));
  Object.entries(d.dias).forEach(([k, v]) => r.set(`d::${k}`, { v }));
  r.set('s::semana', { v: d.semana });
  if (d.pin) r.set('x::pin', d.pin);
  if (d.tarifas) r.set('t::tarifas', { v: d.tarifas });
  if (d.justTxt) r.set('j::texto', { v: d.justTxt });
  return r;
}
function buildData(recs, legendOrder) {
  const d = emptyData(); const P = new Map();
  for (const [k, val] of recs) if (k.startsWith('p::')) P.set(val.id, { ...val, visitas: [], marcas: [] });
  for (const [k, val] of recs) {
    const [t, par] = k.split(':');
    if (t === 'v' || t === 'm') { const p = P.get(par); if (p) (t === 'v' ? p.visitas : p.marcas).push(val); }
    else if (t === 'c') d.citas.push(val);
    else if (t === 'l') d.legend.push(val);
    else if (t === 'd') d.dias[k.slice(3)] = val.v;
    else if (t === 's') d.semana = val.v;
    else if (t === 'x') d.pin = val;
    else if (t === 't') d.tarifas = val.v;
    else if (t === 'j') d.justTxt = val.v;
  }
  d.pacientes = [...P.values()];
  if (legendOrder) d.legend.sort((a, b) => { const ia = legendOrder.indexOf(a.id), ib = legendOrder.indexOf(b.id); return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib); });
  return d;
}
const strip = o => JSON.stringify(o);
let SNAP = new Map();
function snapshot(d) { SNAP = new Map([...recordsOf(d)].map(([k, v]) => [k, strip(v)])); }
// Marca con la hora actual lo que haya cambiado desde la última vez
function stampChanges(d) {
  const now = Date.now(), cur = recordsOf(d); let changed = false;
  for (const [k, v] of cur) { const s = strip(v); if (SNAP.get(k) !== s) { d.mod[k] = now; delete d.del[k]; changed = true; } }
  for (const k of SNAP.keys()) if (!cur.has(k)) { d.del[k] = now; delete d.mod[k]; changed = true; }
  SNAP = new Map([...cur].map(([k, v]) => [k, strip(v)]));
  return changed;
}
function mergeData(a, b) {
  const ra = recordsOf(a), rb = recordsOf(b), out = new Map(), mod = {}, del = {};
  const keys = new Set([...ra.keys(), ...rb.keys(), ...Object.keys(a.del || {}), ...Object.keys(b.del || {})]);
  for (const k of keys) {
    const ta = Math.max(ra.has(k) ? (a.mod[k] || 1) : 0, (a.del || {})[k] || 0);
    const tb = Math.max(rb.has(k) ? (b.mod[k] || 1) : 0, (b.del || {})[k] || 0);
    const [side, rec, t] = ta >= tb ? [a, ra, ta] : [b, rb, tb];
    if ((side.del || {})[k] === t && !(rec.has(k) && side.mod[k] > t)) del[k] = t;
    else if (rec.has(k)) { out.set(k, rec.get(k)); mod[k] = side.mod[k] || t; }
  }
  // Un registro hijo cuyo paciente se borró no se pierde: se queda guardado en "del" del padre
  const d = buildData(out, a.legend.map(l => l.id).concat(b.legend.map(l => l.id)));
  const cutoff = Date.now() - 400 * 86400000;           // las marcas de borrado se guardan 400 días
  for (const k in del) if (del[k] < cutoff) delete del[k];
  d.mod = mod; d.del = del;
  return d;
}

/* ---------- almacén: guarda local y sincroniza con Drive ---------- */
const Store = {
  key: null, email: null, fileId: null, version: null, state: 'idle', lastSync: null, err: '', listeners: [],
  on(fn) { this.listeners.push(fn); },
  emit() { this.listeners.forEach(f => f()); },
  async loadLocal() {
    const [key, box, meta] = await Promise.all([IDB.get('key'), IDB.get('data'), IDB.get('meta')]);
    if (!key) return null;
    this.key = key; Object.assign(this, meta || {});
    const d = box ? await Crypto.dec(key, box) : emptyData();
    return d;
  },
  async saveLocal(d) {
    await IDB.set('data', await Crypto.enc(this.key, d));
  },
  async saveMeta() { await IDB.set('meta', { email: this.email, fileId: this.fileId, version: this.version, lastSync: this.lastSync, dirty: this.dirty }); },
  // Primera conexión en este dispositivo: obtiene (o crea) la clave en Drive
  async connect(expectEmail) {
    const email = await Drive.email();
    if (expectEmail && email.toLowerCase() !== expectEmail.toLowerCase()) throw new Error(`Has entrado con ${email}, pero esta app usa ${expectEmail}. Vuelve a entrar con esa cuenta.`);
    let kf = await Drive.find(KEY_FILE), raw;
    if (kf) raw = (await Drive.read(kf.id)).k;
    else { raw = await Crypto.newRawKey(); await Drive.create(KEY_FILE, { k: raw, creada: new Date().toISOString(), nota: 'Clave de cifrado de la app de pacientes. No borrar.' }); kf = await Drive.find(KEY_FILE); if (!kf) throw new Error('No se pudo guardar la clave en Drive'); raw = (await Drive.read(kf.id)).k; }
    this.key = await Crypto.importKey(raw); this.email = email;
    await IDB.set('key', this.key); await this.saveMeta();
  },
  // Sincroniza: baja la copia de Drive si cambió, mezcla y sube el resultado.
  // Devuelve { data, remote } (remote = true si llegaron cambios de otro dispositivo) o null si falló.
  async sync(d) {
    if (this.state === 'syncing') return null;
    this.state = 'syncing'; this.err = ''; this.emit();
    try {
      const meta = await Drive.find(DATA_FILE);
      let merged = d, remote = false;
      if (meta && meta.version !== this.version) {
        const r = await Crypto.dec(this.key, await Drive.read(meta.id));
        merged = mergeData(d, r);
        // solo cuenta como «cambios de otro dispositivo» si de verdad trae algo más nuevo
        remote = Object.entries(r.mod || {}).some(([k, t]) => t > ((d.mod || {})[k] || 0)) || Object.entries(r.del || {}).some(([k, t]) => t > ((d.del || {})[k] || 0));
      }
      const box = await Crypto.enc(this.key, merged);
      const res = meta ? await Drive.update(meta.id, box) : await Drive.create(DATA_FILE, box);
      this.fileId = res.id || (meta && meta.id); this.version = String(res.version || '');
      this.lastSync = Date.now(); this.dirty = false;
      await this.saveMeta();
      this.state = 'ok'; this.emit();
      return { data: merged, remote };
    } catch (e) {
      console.warn(e);
      this.state = e instanceof AuthError ? 'auth' : 'error'; this.err = e.message; this.emit();
      return null;
    }
  }
};
