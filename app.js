const APP_VERSION = '1.7.1';
{
/* ======= utilidades ======= */
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const p2 = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const fmt = s => { const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MON = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const longDate = s => { const d = parse(s); return `${DOW[d.getDay()]} ${d.getDate()} de ${MON[d.getMonth()]}`; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const digits = s => String(s || '').replace(/\D/g, '');
const ageOf = y => y ? new Date().getFullYear() - Number(y) : null;
const toMin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const toHM = m => p2(Math.floor(m / 60)) + ':' + p2(m % 60);
const r2 = n => Math.round(n * 100) / 100;
const eur = n => r2(n || 0).toLocaleString('es-ES', { minimumFractionDigits: r2(n || 0) % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const money = s => { const t = String(s ?? '').trim().replace(/\s|€/g, '').replace(',', '.'); if (!t) return null; const n = Number(t); return isFinite(n) && n >= 0 ? r2(n) : null; };
const numTxt = n => n == null ? '' : String(n).replace('.', ',');
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);

/* ======= logo (cruz verde en contorno, pie azul y línea de pulso) ======= */
const LOGO = `<path d="M32,6H44V18H56V30H44V42H32V30H20V18H32Z" fill="none" stroke="#79c21f" stroke-width="3.4" stroke-linejoin="round"/>
<g fill="#1f3c9e"><path d="M16,37c4.6,0,7,4,6.6,9.6c-.3,3.4-1.6,5.4-1.2,8c.3,2.6-1.6,4.6-4.6,4.4c-4.2-.3-7.2-4.4-7.6-10c-.4-6,2.2-12,6.8-12z"/>
<ellipse cx="20.4" cy="31.6" rx="3.2" ry="3.8"/><ellipse cx="15" cy="30.6" rx="2.2" ry="2.6"/><ellipse cx="10.8" cy="32.2" rx="1.9" ry="2.3"/><ellipse cx="7.6" cy="35" rx="1.7" ry="2"/><ellipse cx="5.6" cy="38.8" rx="1.5" ry="1.7"/></g>
<path d="M38,42V50H31l-2.4-6.5-3.6,13-3.4-10-2.2,3.5H3" fill="none" stroke="#fff" stroke-width="6.4" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M38,42V50H31l-2.4-6.5-3.6,13-3.4-10-2.2,3.5H3" fill="none" stroke="#79c21f" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`;
$('#logo').innerHTML = LOGO;
// Guiño navideño: del 1 de diciembre al 7 de enero (Reyes), y se quita solo. Hasta el 25: Papá Noel cruza la
// cabecera; del 26 al 7: los tres Reyes en camello siguiendo la estrella. Solo CSS (transform), en una capa detrás
// de los botones y sin recibir toques: no carga archivos ni frena la app.
{ const n = new Date(), mo = n.getMonth(), dd = n.getDate();
  if (mo === 11 || (mo === 0 && dd <= 7)) { const top = document.querySelector('.top'); top.classList.add('xmas');
    const fig = mo === 11 && dd <= 25 ? `<svg class="fig santa" viewBox="0 0 160 44" aria-hidden="true"><g stroke="#7a4a22" stroke-width="2" stroke-linecap="round" fill="none"><path d="M54 24 Q80 14 104 20"/><path d="M98 21 Q120 16 134 20"/></g><g fill="#8a5a2b"><ellipse cx="114" cy="26" rx="11" ry="6"/><ellipse cx="146" cy="24" rx="11" ry="6"/><circle cx="125" cy="18" r="4.5"/><circle cx="157" cy="16" r="4.5"/></g><g stroke="#8a5a2b" stroke-width="2.2" stroke-linecap="round"><path d="M106 30 l-4 8 M110 31 l-1 8 M120 30 l3 8 M123 29 l6 6 M138 28 l-4 8 M142 29 l-1 8 M152 28 l3 8 M155 27 l6 6"/></g><g stroke="#d9b98a" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M124 14 l-2 -6 M122 9 l-3 -1 M127 14 l2 -6 M129 9 l3 -1 M156 12 l-2 -6 M154 7 l-3 -1 M159 12 l2 -6"/></g><circle cx="160" cy="17" r="2.4" fill="#ff3b30"/><path d="M4 22 h46 q6 0 6 8 q0 6 -8 6 h-38 q-6 0 -6 -6z" fill="#d6332a"/><path d="M2 40 h52 q6 0 8 -5" stroke="#f2c94c" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M10 34 v6 M44 34 v6" stroke="#f2c94c" stroke-width="2"/><rect x="6" y="12" width="13" height="12" rx="2" fill="#2e8b57"/><rect x="11" y="12" width="3" height="12" fill="#f2c94c"/><circle cx="34" cy="17" r="9" fill="#d6332a"/><circle cx="36" cy="9" r="5" fill="#f6d2b8"/><path d="M31 10 q5 9 10 0 q-1 6 -5 7 q-4 -1 -5 -7z" fill="#fff"/><path d="M31 7 q4 -9 11 -3 l2 4" fill="#d6332a"/><circle cx="44" cy="8.5" r="1.8" fill="#fff"/><rect x="30" y="6" width="12" height="2.6" rx="1.3" fill="#fff"/></svg>` : `<svg class="fig reyes" viewBox="0 0 190 44" aria-hidden="true"><g transform="translate(0 0)"><path d="M6 30 q2 -12 12 -12 q4 -8 9 0 q4 -7 9 0 q3 2 4 -6 l4 -6 q4 0 4 3 l-4 2 q-2 10 -6 16 q-2 4 -8 4 h-18 q-6 0 -6 -1z" fill="#c8964e"/><g stroke="#c8964e" stroke-width="2.4" stroke-linecap="round"><path d="M12 32 l-2 10 M18 33 l1 9 M32 33 l-1 9 M36 32 l3 9"/></g><path d="M18 22 l5 -14 l6 14z" fill="#f2c94c"/><circle cx="23.5" cy="6.5" r="3.4" fill="#e7b48f"/><path d="M20 3.6 l1 -3.6 l1.6 2.4 l1 -2.8 l1 2.8 l1.6 -2.4 l1 3.6z" fill="#ffe27a"/><rect x="14" y="20" width="18" height="4" rx="2" fill="#7b3fa0" opacity=".8"/></g><g transform="translate(50 0)"><path d="M6 30 q2 -12 12 -12 q4 -8 9 0 q4 -7 9 0 q3 2 4 -6 l4 -6 q4 0 4 3 l-4 2 q-2 10 -6 16 q-2 4 -8 4 h-18 q-6 0 -6 -1z" fill="#c8964e"/><g stroke="#c8964e" stroke-width="2.4" stroke-linecap="round"><path d="M12 32 l-2 10 M18 33 l1 9 M32 33 l-1 9 M36 32 l3 9"/></g><path d="M18 22 l5 -14 l6 14z" fill="#9b59b6"/><circle cx="23.5" cy="6.5" r="3.4" fill="#e7b48f"/><path d="M20 3.6 l1 -3.6 l1.6 2.4 l1 -2.8 l1 2.8 l1.6 -2.4 l1 3.6z" fill="#ffe27a"/><rect x="14" y="20" width="18" height="4" rx="2" fill="#7b3fa0" opacity=".8"/></g><g transform="translate(100 0)"><path d="M6 30 q2 -12 12 -12 q4 -8 9 0 q4 -7 9 0 q3 2 4 -6 l4 -6 q4 0 4 3 l-4 2 q-2 10 -6 16 q-2 4 -8 4 h-18 q-6 0 -6 -1z" fill="#c8964e"/><g stroke="#c8964e" stroke-width="2.4" stroke-linecap="round"><path d="M12 32 l-2 10 M18 33 l1 9 M32 33 l-1 9 M36 32 l3 9"/></g><path d="M18 22 l5 -14 l6 14z" fill="#2e8b57"/><circle cx="23.5" cy="6.5" r="3.4" fill="#e7b48f"/><path d="M20 3.6 l1 -3.6 l1.6 2.4 l1 -2.8 l1 2.8 l1.6 -2.4 l1 3.6z" fill="#ffe27a"/><rect x="14" y="20" width="18" height="4" rx="2" fill="#7b3fa0" opacity=".8"/></g><g class="star"><path d="M120 9 Q150 6 172 8" stroke="url(#tail)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M178 2 l2.2 4.6 5 .7 -3.6 3.5 .9 5 -4.5 -2.4 -4.5 2.4 .9 -5 -3.6 -3.5 5 -.7z" fill="#ffe27a"/></g><defs><linearGradient id="tail"><stop offset="0" stop-color="#ffe27a" stop-opacity="0"/><stop offset="1" stop-color="#ffe27a"/></linearGradient></defs></svg>`;
    top.insertAdjacentHTML('afterbegin', `<div class="xm" aria-hidden="true"><i class="sn1"></i><i class="sn2"></i>${fig}</div>`);
    $('#logo').insertAdjacentHTML('afterend', '<svg class="hat" viewBox="0 0 40 30" aria-hidden="true"><path d="M4 24 C10 6 22 2 32 8 L36 18 C28 12 20 14 14 24Z" fill="#d6332a"/><rect x="2" y="21" width="22" height="7" rx="3.5" fill="#fff"/><circle cx="35" cy="19" r="4" fill="#fff"/></svg>'); } }
$('#fav').href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#fff"/>${LOGO}</svg>`);

/* ======= patologías y formas ======= */
const SHAPES = ['cuadrado', 'circulo', 'triangulo', 'asterisco', 'rombo', 'cruz', 'ondas', 'anillo', 'zigzag', 'estrella'];
const COLORS = ['#e65100', '#8e24aa', '#d32f2f', '#b8860b', '#00897b', '#1e63d6', '#3949ab', '#c2185b', '#5d4037', '#2e7d32', '#00acc1', '#212121'];
const LEGEND0 = [
  { id: 'heloma', nombre: 'Heloma', forma: 'cuadrado', color: '#e65100' },
  { id: 'una', nombre: 'Uña clavada', forma: 'circulo', color: '#8e24aa' },
  { id: 'papiloma', nombre: 'Papiloma', forma: 'triangulo', color: '#d32f2f' },
  { id: 'onico', nombre: 'Onicomicosis', forma: 'asterisco', color: '#b8860b' },
  { id: 'silicona', nombre: 'Silicona', forma: 'rombo', color: '#00897b' },
  { id: 'cirugia', nombre: 'Cirugía', forma: 'cruz', color: '#1e63d6' },
  { id: 'hiper', nombre: 'Hiperhidrosis', forma: 'ondas', color: '#3949ab' },
  { id: 'ulcera', nombre: 'Úlcera', forma: 'anillo', color: '#c2185b' },
  { id: 'grieta', nombre: 'Grieta', forma: 'zigzag', color: '#5d4037' }];
function shape(f, x, y, s, c) {
  const st = `stroke="${c}" stroke-width="${s * .36}" stroke-linecap="round" fill="none"`;
  const fl = `fill="${c}" stroke="#fff" stroke-width="${s * .16}"`;
  switch (f) {
    case 'cuadrado': return `<rect x="${x - s * .85}" y="${y - s * .85}" width="${s * 1.7}" height="${s * 1.7}" ${fl}/>`;
    case 'triangulo': return `<polygon points="${x},${y - s * 1.05} ${x + s * 1.05},${y + s * .8} ${x - s * 1.05},${y + s * .8}" ${fl}/>`;
    case 'rombo': return `<polygon points="${x},${y - s * 1.15} ${x + s * .95},${y} ${x},${y + s * 1.15} ${x - s * .95},${y}" ${fl}/>`;
    case 'asterisco': { let d = ''; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + Math.PI / 2, dx = Math.cos(a) * s, dy = Math.sin(a) * s; d += `M${(x - dx).toFixed(1)},${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`; } return `<path d="${d}" ${st}/>`; }
    case 'cruz': { const t = s * .36, l = s; return `<polygon points="${[[-t, -l], [t, -l], [t, -t], [l, -t], [l, t], [t, t], [t, l], [-t, l], [-t, t], [-l, t], [-l, -t], [-t, -t]].map(([a, b]) => (x + a) + ',' + (y + b)).join(' ')}" ${fl}/>`; }
    case 'ondas': { const w = s, h = s * .3, row = yy => `M${x - w},${yy}q${w / 2},${-h * 2} ${w},0t${w},0`; return `<path d="${row(y - s * .4)}${row(y + s * .45)}" ${st}/>`; }
    case 'anillo': return `<circle cx="${x}" cy="${y}" r="${s * .8}" fill="#fff" stroke="${c}" stroke-width="${s * .42}"/>`;
    case 'zigzag': return `<path d="M${x - s},${y - s * .7}L${x - s * .35},${y + s * .7}L${x + s * .1},${y - s * .5}L${x + s * .55},${y + s * .6}L${x + s},${y - s * .7}" ${st} stroke-linejoin="round"/>`;
    case 'estrella': { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .5 : s * 1.15, a = -Math.PI / 2 + i * Math.PI / 5; p.push((x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1)); } return `<polygon points="${p.join(' ')}" ${fl}/>`; }
    default: return `<circle cx="${x}" cy="${y}" r="${s * .95}" ${fl}/>`;
  }
}
const icon = (f, c) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${shape(f, 12, 12, 9, c)}</svg>`;

/* ======= datos: en memoria (D), cifrados en el dispositivo y sincronizados con Drive ======= */
let D = null;
function sample(d0) {
  const t = today(), y = new Date().getFullYear();
  const P = (num, nombre, anio, tel, al, ant, med) => ({ id: uid(), prueba: true, num, nombre, anio, tel, alergias: al, antecedentes: ant, medicacion: med, visitas: [], marcas: [] });
  const ps = [
    P(975, 'Amanda Ruiz Pérez', 1972, '555 123 456', 'Penicilina', 'Diabetes tipo 2', 'Metformina 850 mg'),
    P(516, 'Isabel Moreno Díaz', 1958, '555 304 118', '', 'Hipertensión', 'Enalapril'),
    P(552, 'Delia Fernández Gil', 1990, '555 772 905', 'Látex', '', ''),
    P(595, 'María Ángeles Romero', 1966, '555 418 220', '', 'Artrosis de rodilla', 'Paracetamol si dolor'),
    P(1036, 'Manuel Ortega Vidal', 1949, '555 418 220', 'AINE', 'Anticoagulado (Sintrom)', 'Acenocumarol'),
    P(1082, 'Salvador Jiménez León', 1981, '555 639 150', '', 'Fumador', ''),
    P(882, 'Jorge Castillo Núñez', 2008, '555 246 372', '', 'Deportista (fútbol)', ''),
    P(1041, 'Antonia Lama Herrera', 1975, '555 262 169', 'Yodo', 'Hipotiroidismo', 'Eutirox 75')];
  const a = ps[0];
  const pa = { id: uid(), inicio: addDays(t, -84), total: 120, cerrado: null }; a.paps = [pa];
  a.visitas.push({ id: uid(), fecha: addDays(t, -84), motivos: ['exploracion'], tratamiento: 'Papiloma en talón derecho. Primera sesión de crioterapia.', cobros: {}, pagoPap: 30, papId: pa.id });
  a.visitas.push({ id: uid(), fecha: addDays(t, -42), motivos: ['revision', 'quiropodia'], tratamiento: 'Papiloma reducido. Segunda crioterapia. Quiropodia general.', cobros: { revision: 15, quiropodia: 27 }, pagoPap: 30, papId: pa.id });
  a.visitas.push({ id: uid(), fecha: addDays(t, -14), motivos: ['revision'], tratamiento: 'Uña clavada en 1er dedo izquierdo. Espiculotomía.', cobros: { revision: 15 }, pagoPap: 20, papId: pa.id });
  const pd = { id: uid(), inicio: addDays(t, -30), total: 90, cerrado: null }; ps[2].paps = [pd];
  ps[2].visitas.push({ id: uid(), fecha: addDays(t, -30), motivos: ['exploracion'], tratamiento: 'Tres papilomas en planta izquierda. Primera sesión.', cobros: {}, pagoPap: 25, papId: pd.id });
  ps[2].marcas.push({ id: uid(), tipo: 'papiloma', x: 70, y: 170, zona: '5ª cabeza metatarsal pie izq.', fecha: addDays(t, -30), resuelta: null });
  ps[2].marcas.push({ id: uid(), tipo: 'papiloma', x: 100, y: 330, zona: 'Talón pie izq.', fecha: addDays(t, -30), resuelta: null });
  ps[1].visitas.push({ id: uid(), fecha: addDays(t, -1), motivos: ['quiropodia'], tratamiento: '', cobros: { quiropodia: 27 } });
  ps[4].domicilio = true; ps[4].direccion = 'Calle Sol 5'; ps[4].municipio = 'Álora';
  ps[4].visitas.push({ id: uid(), fecha: addDays(t, -1), motivos: ['revision', 'quiropodia'], tratamiento: 'Revisión de heloma en casa.', cobros: { domicilio: 35 } });
  ps[6].visitas.push({ id: uid(), fecha: addDays(t, -3), motivos: ['quiropodia', 'otra'], tratamiento: 'Toma de molde.', cobros: { quiropodia: 27, otra: 60 }, otra: 'Plantillas' });
  a.marcas.push({ id: uid(), tipo: 'papiloma', x: 290, y: 330, zona: 'Talón pie dcho.', fecha: addDays(t, -84), resuelta: addDays(t, -14) });
  a.marcas.push({ id: uid(), tipo: 'papiloma', x: 318, y: 306, zona: 'Talón pie dcho.', fecha: addDays(t, -42), resuelta: null });
  a.marcas.push({ id: uid(), tipo: 'una', x: 170, y: 52, zona: 'Uña 1er dedo pie izq.', fecha: addDays(t, -14), resuelta: null });
  a.marcas.push({ id: uid(), tipo: 'heloma', x: 62, y: 180, zona: '5ª cabeza metatarsal pie izq.', fecha: addDays(t, -42), resuelta: null });
  a.marcas.push({ id: uid(), tipo: 'heloma', x: 338, y: 180, zona: '5ª cabeza metatarsal pie dcho.', fecha: addDays(t, -42), resuelta: null });
  ps[5].visitas.push({ id: uid(), fecha: addDays(t, -20), motivos: ['cirugia'], tratamiento: 'Matricectomía parcial 1er dedo derecho. Cura en 7 días.', cobros: { cirugia: 180 } });
  ps[5].visitas.push({ id: uid(), fecha: addDays(t, -13), motivos: ['revision'], tratamiento: 'Cura. Buena evolución.', cobros: { revision: 15 } });
  ps[5].marcas.push({ id: uid(), tipo: 'cirugia', x: 230, y: 52, zona: 'Uña 1er dedo pie dcho.', fecha: addDays(t, -20), resuelta: null });
  ps[3].visitas.push({ id: uid(), fecha: addDays(t, -30), motivos: ['quiropodia'], tratamiento: '', cobros: { quiropodia: 27 } });
  ps[3].marcas.push({ id: uid(), tipo: 'onico', x: 107, y: 68, zona: 'Uña 3er dedo pie izq.', fecha: addDays(t, -30), resuelta: null });
  ps[3].marcas.push({ id: uid(), tipo: 'onico', x: 293, y: 68, zona: 'Uña 3er dedo pie dcho.', fecha: addDays(t, -30), resuelta: null });
  const C = (dd, hora, texto, dur = 20) => ({ id: uid(), prueba: true, fecha: addDays(t, dd), hora, dur, texto, pacienteId: null, creada: new Date().toISOString() });
  const citas = [
    C(0, '09:40', 'Carmen'), C(0, '10:00', '555 201 490'), C(0, '10:20', 'P1036 Manuel'), C(0, '10:40', 'Angeles y Pepa paciente', 40),
    C(0, '11:20', '555 705 475 margarita'), C(0, '11:40', 'María angeles P595'), C(0, '12:00', 'Pepi hidalgo'), C(0, '12:20', '555 594 015 dolore'),
    C(0, '13:00', 'calle sol 5 barriada el puente 555 266 808'),
    C(1, '17:00', '555 639 150 salvador'), C(1, '17:20', '555 759 936'), C(1, '17:40', '555 002 309 Alejandro exploración'), C(1, '18:40', 'P66'),
    C(-1, '17:00', 'Amanda P975'), C(-1, '17:20', 'Carmen iglesia'), C(-1, '17:40', '555 262 169 Antonia'), C(-1, '18:00', 'P516 isabel'),
    C(-1, '18:20', 'P552 Delia'), C(-1, '19:20', 'Jorge 882'), C(-1, '19:40', 'salvador P1082'),
    C(2, '09:00', 'P1082 salvador cirugía', 60), C(2, '10:00', 'Rosa'), C(3, '10:20', 'P975 Amanda revisión')];
  const free = ps.filter(p => !d0.pacientes.some(x => x.num === p.num));
  fixMarks({ pacientes: free });
  d0.pacientes.push(...free); d0.citas.push(...citas);
  citas.forEach(c => autoLink(c, d0));
  return free.length;
}
let saveT = null, syncT = null;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    saveT = null;
    if (!D) return;
    if (stampChanges(D)) Store.dirty = true;
    try { await Store.saveLocal(D); await Store.saveMeta(); } catch (e) { toast('No se pudo guardar en el dispositivo: ' + e.message); }
    paintSync();
    clearTimeout(syncT); syncT = setTimeout(doSync, 2000);
  }, 250);
}
async function flushNow() {
  if (!saveT || !D) return;
  clearTimeout(saveT); saveT = null;
  if (stampChanges(D)) Store.dirty = true;
  await Store.saveLocal(D); await Store.saveMeta();
}
async function doSync(manual) {
  if (!D || !Store.key) return;
  if (!Auth.get()) { Store.state = 'auth'; paintSync(); if (manual) { await flushNow(); Auth.login('login', Store.email); } return; }
  await flushNow();
  const r = await Store.sync(JSON.parse(JSON.stringify(D)));
  if (!r) {
    paintSync();
    if (manual && Store.state === 'auth') Auth.login('login', Store.email);
    else if (manual && Store.state === 'error') toast('No se pudo sincronizar. Revisa la conexión.');
    return;
  }
  if (stampChanges(D)) Store.dirty = true;          // cambios hechos mientras se sincronizaba
  D = keepRefs(D, fixMarks(mergeData(D, r.data))); snapshot(D);
  await Store.saveLocal(D); await Store.saveMeta();
  if (Store.dirty) { clearTimeout(syncT); syncT = setTimeout(doSync, 1500); }
  if (r.remote) softRender();
  paintSync();
  if (manual) toast('Sincronizado con Google Drive');
}
/* Al sincronizar se crean objetos nuevos. Para que las pantallas y ventanas abiertas sigan escribiendo
   en los datos de verdad, se reutilizan los objetos que ya había (se actualiza su contenido). */
function keepRefs(old, nu) {
  const upd = (o, n) => { Object.keys(o).forEach(k => { if (!(k in n)) delete o[k]; }); return Object.assign(o, n); };
  const reuse = (oa, na) => { const m = new Map((oa || []).map(x => [x.id, x])); return (na || []).map(x => m.has(x.id) ? upd(m.get(x.id), x) : x); };
  const op = new Map(old.pacientes.map(p => [p.id, p]));
  nu.pacientes = nu.pacientes.map(np => {
    const o = op.get(np.id); if (!o) return np;
    np.visitas = reuse(o.visitas, np.visitas); np.marcas = reuse(o.marcas, np.marcas);
    if (np.paps) np.paps = reuse(o.paps, np.paps);
    return upd(o, np);
  });
  nu.citas = reuse(old.citas, nu.citas); nu.legend = reuse(old.legend, nu.legend);
  return nu;
}
// Vuelve a pintar con los cambios de otro dispositivo, sin molestar si se está escribiendo
const editing = () => V.screen === 'app' && V.tab === 'pac' && V.view === 'edit';
function softRender() {
  const a = document.activeElement;
  if (document.querySelector('dialog[open]') || (a && a.matches('input,textarea')) || editing()) { V.pendingRender = true; return; }
  const y = scrollY; render(); scrollTo(0, y);
}
document.addEventListener('focusout', () => setTimeout(() => { if (V.pendingRender && !document.querySelector('dialog[open]') && !(document.activeElement && document.activeElement.matches('input,textarea'))) { V.pendingRender = false; softRender(); } }, 400));
function autoLink(c, d = D) {
  const m = /\b[ph](\d{1,6})\b/i.exec(c.texto);
  if (m) { const p = d.pacientes.find(p => p.num === Number(m[1])); if (p) c.pacienteId = p.id; }
}
const pat = id => D.pacientes.find(p => p.id === id);
const typ = id => D.legend.find(t => t.id === id) || { nombre: '(borrada)', forma: 'circulo', color: '#888' };

/* ======= estado de pantalla ======= */
const V = { screen: 'boot', unlocked: false, lastAct: Date.now(), tab: 'age', view: 'list', pid: null, q: '', day: today(), legendOpen: false, visitId: null, seg: 'all', prefill: null, cajaMode: 'd', cajaRef: today() };

/* ======= avisos y diálogos ======= */
let tt;
function toast(msg, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Deshacer</button>' : ''}`;
  if (undo) t.querySelector('button').onclick = () => { t.classList.remove('show'); undo(); };
  t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), undo ? 5000 : 2200);
}
function dlg(html, bind, sheet) {
  const d = document.createElement('dialog');
  if (sheet) d.className = 'sheet';
  d.innerHTML = `<div class="dc"><div class="kb" hidden><button type="button" class="btn sm" data-kb>Ocultar teclado ⌄</button></div>${html}</div>`;
  document.body.appendChild(d);
  const kb = d.querySelector('.kb');
  d.addEventListener('focusin', e => { if (e.target.matches('input[type=text],input[type=search],input[type=tel],input[type=number],textarea')) kb.hidden = false; });
  d.addEventListener('focusout', () => setTimeout(() => { if (!d.contains(document.activeElement) || !document.activeElement.matches('input,textarea')) kb.hidden = true; }, 50));
  kb.querySelector('[data-kb]').onmousedown = e => e.preventDefault();
  kb.querySelector('[data-kb]').onclick = () => { document.activeElement && document.activeElement.blur(); kb.hidden = true; };
  const ro = new ResizeObserver(fitDialogs); ro.observe(d);
  d.addEventListener('close', () => ro.disconnect());
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); });
  bind && bind(d);
  d.showModal(); fitDialogs();
  return d;
}
/* el diálogo se ajusta a la parte visible de la pantalla cuando sale el teclado */
function fitDialogs() {
  const vv = window.visualViewport; if (!vv) return;
  document.documentElement.style.setProperty('--vh', vv.height + 'px');
  const small = matchMedia('(max-width:600px)').matches;
  $$('dialog[open]').forEach(d => {
    if (!small) { d.style.inset = ''; d.style.margin = ''; return; }
    d.style.inset = 'auto 0 auto 0'; d.style.margin = '0 auto';
    if (d.classList.contains('sheet')) d.style.top = Math.max(vv.offsetTop, vv.offsetTop + vv.height - d.offsetHeight) + 'px';
    else d.style.top = Math.max(vv.offsetTop + 6, vv.offsetTop + (vv.height - d.offsetHeight) / 2) + 'px';
  });
}
if (window.visualViewport) { visualViewport.addEventListener('resize', fitDialogs); visualViewport.addEventListener('scroll', fitDialogs); }
function ask(msg, ok, cb) {
  dlg(`<p>${msg}</p><div class="acts"><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="ok">${esc(ok)}</button></div>`,
    d => { d.querySelector('#ok').onclick = () => { d.close(); cb(); }; });
}

/* ======= render general ======= */
function render() {
  const inApp = V.screen === 'app';
  $('.tabs').hidden = !inApp; $('#syncb').hidden = !inApp;
  if (!inApp) { renderGate(); return; }
  $('#tab-pac').classList.toggle('on', V.tab === 'pac');
  $('#tab-age').classList.toggle('on', V.tab === 'age');
  $('#tab-caja').classList.toggle('on', V.tab === 'caja');
  const m = $('#main');
  if (V.tab === 'caja' && !V.unlocked) V.tab = 'age';
  if (V.tab === 'caja') { setTop('Caja', '', '<button id="lockb">Bloquear</button>'); m.innerHTML = cajaHTML(); bindCaja(); }
  else if (V.tab === 'age') { setTop('Agenda', '', `<button id="wkbtn">Semana tipo</button>`); m.innerHTML = agendaHTML(); bindAgenda(); }
  else if (V.view === 'ficha' && pat(V.pid)) { m.innerHTML = fichaHTML(); bindFicha(); }
  else if (V.view === 'edit') { m.innerHTML = editHTML(); bindEdit(); }
  else { V.view = 'list'; if (!V.unlocked) V.seg = 'all'; setTop('Pacientes', '', V.unlocked ? '<button id="lockb">Bloquear</button>' : ''); m.innerHTML = listHTML(); bindList(); }
}
function setTop(t, sub, act, back) {
  $('#topback').hidden = !back; $('#logo').style.display = back ? 'none' : '';
  $('#ttl').innerHTML = esc(t) + (sub ? `<small>${sub}</small>` : '');
  $('#topact').innerHTML = act;
}
$('#tab-pac').onclick = () => { V.backToAge = false; V.tab = 'pac'; if (V.view === 'edit') V.view = 'list'; render(); scrollTo(0, 0); };
$('#tab-age').onclick = () => { V.backToAge = false; V.tab = 'age'; render(); scrollTo(0, 0); };
$('#tab-caja').onclick = () => withPin(() => { V.tab = 'caja'; render(); scrollTo(0, 0); });

/* ======= PACIENTES: listado ======= */
function matches(p, q) {
  const n = norm(q).trim(); if (!n) return true;
  const hm = /^[ph]?(\d+)$/.exec(n.replace(/\s/g, ''));
  if (hm && String(p.num).startsWith(hm[1])) return true;
  const dq = digits(q); if (dq.length >= 3 && digits(p.tel).includes(dq)) return true;
  const name = norm(p.nombre);
  return n.split(/\s+/).every(w => name.includes(w));
}
function listHTML() {
  const n = papList().length;
  return `<div class="seg2" role="tablist"><button data-seg="all" class="${V.seg === 'all' ? 'on' : ''}">Todos</button><button data-seg="dom" class="${V.seg === 'dom' ? 'on' : ''}">🏠 Domicilios</button><button data-seg="pap" class="${V.seg === 'pap' ? 'on' : ''}">Papilomas${n ? ' · ' + n : ''}</button></div>
    ${V.seg === 'pap' ? `<div id="pl">${papRowsHTML()}</div>` : `<div class="search"><input id="q" type="search" placeholder="Nombre, nº de paciente (P975) o teléfono" value="${esc(V.q)}" autocomplete="off" enterkeyhint="search"></div>
    <button class="btn pri full" id="new" style="min-height:50px;margin-bottom:12px">+ Nuevo paciente</button>
    <div id="pl">${rowsHTML()}</div>`}`;
}
/* --- tratamientos de papilomas: uno por paciente, con precio total y pagos en cada visita --- */
const papOpen = p => (p.paps || []).find(x => !x.cerrado);
const papVisits = (p, pp) => p.visitas.filter(v => v.papId === pp.id).sort((a, b) => a.fecha.localeCompare(b.fecha));
const papPaid = (p, pp) => r2(papVisits(p, pp).reduce((s, v) => s + (v.pagoPap || 0), 0));
const papLeft = (p, pp) => r2(Math.max(0, (pp.total || 0) - papPaid(p, pp)));
const lastVisit = p => p.visitas.reduce((m, v) => v.fecha > m ? v.fecha : m, '');
function papList() {
  return D.pacientes.filter(p => papOpen(p)).map(p => {
    const pp = papOpen(p), lv = lastVisit(p), ref = lv && lv >= pp.inicio ? lv : pp.inicio;
    return { p, pp, ref, dias: daysBetween(ref, today()) };
  }).sort((a, b) => b.dias - a.dias);
}
function papRowsHTML() {
  const l = papList();
  if (!l.length) return '<p class="empty">Ningún paciente tiene un tratamiento de papilomas abierto. Se empieza desde la ficha.</p>';
  return `<p class="muted" style="font-size:14px;margin:0 0 8px">Ordenados por los días que llevan sin venir. En rojo, más de 3 semanas.</p>
    <ul class="plist paplist">${l.map(({ p, pp, dias }) => `<li><button data-p="${p.id}"><span class="num">P${p.num}</span><span style="flex:1"><span class="pname">${esc(p.nombre)}</span><br>
      <span class="pmeta">${papVisits(p, pp).length} ${papVisits(p, pp).length === 1 ? 'sesión' : 'sesiones'} · quedan ${eur(papLeft(p, pp))}</span></span>
      <span class="dpill ${dias > 21 ? 'late' : ''}">hace ${dias} ${dias === 1 ? 'día' : 'días'}</span></button>
      <div class="pacts">${p.tel ? `<a class="btn sm" href="tel:${esc(digits(p.tel))}">Llamar</a>` : ''}<button class="btn sm pri" data-cita="${p.id}">Dar cita</button></div></li>`).join('')}</ul>`;
}
function rowsHTML() {
  const l = D.pacientes.filter(p => matches(p, V.q) && (V.seg !== 'dom' || p.domicilio)).sort((a, b) => a.num - b.num);
  if (!D.pacientes.length) return `<p class="empty">Todavía no hay pacientes. Pulsa <b>+ Nuevo paciente</b> para crear el primero.</p>`;
  if (!l.length) return V.seg === 'dom' && !V.q ? '<p class="empty">Todavía no hay pacientes de domicilio. Se marcan en Editar ficha.</p>' : `<p class="empty">Ningún paciente coincide con «${esc(V.q)}».</p>`;
  return `<ul class="plist">${l.map(p => {
    const lv = p.visitas.reduce((m, v) => v.fecha > m ? v.fecha : m, '');
    const t = today(), cs = D.citas.filter(c => c.pacienteId === p.id);
    const nx = cs.filter(c => c.fecha >= t).sort((a, b) => (a.fecha + (a.hora || '99')).localeCompare(b.fecha + (b.hora || '99')))[0];
    const lc = cs.filter(c => c.fecha < t).reduce((m, c) => c.fecha > m ? c.fecha : m, '');
    const last = [lv, lc].sort().pop();
    const cita = nx ? `<span class="pnext">Cita: ${nx.fecha === t ? 'hoy' : fmt(nx.fecha).slice(0, 5)}${nx.hora ? ' ' + nx.hora : ' (sin hora)'}</span>` : '';
    return `<li><button data-p="${p.id}"><span class="num">P${p.num}</span><span style="flex:1"><span class="pname">${esc(p.nombre)}</span>${p.domicilio ? '<span class="dom">🏠 Domicilio</span>' : ''}<br><span class="pmeta">${[p.anio ? ageOf(p.anio) + ' años' : '', esc(p.tel), last ? 'último día ' + fmt(last) : 'aún no ha venido'].filter(Boolean).join(' · ')}</span>${cita ? '<br>' + cita : ''}</span>${p.alergias && V.unlocked ? '<span class="al">⚠ Alergias</span>' : ''}</button></li>`;
  }).join('')}</ul>`;
}
function bindList() {
  const lb = $('#lockb'); if (lb) lb.onclick = lockNow;
  $$('[data-seg]').forEach(b => b.onclick = () => { const g = b.dataset.seg; if (g === 'pap') withPin(() => { V.seg = 'pap'; render(); }); else { V.seg = g; render(); } });
  $('#pl').onclick = e => {
    const c = e.target.closest('[data-cita]');
    if (c) { const p = pat(c.dataset.cita); V.prefill = { texto: `P${p.num} ${p.nombre}`, nombre: p.nombre }; V.tab = 'age'; render(); scrollTo(0, 0); return; }
    const b = e.target.closest('[data-p]'); if (b) openPat(b.dataset.p);
  };
  if (V.seg === 'pap') return;
  const q = $('#q');
  q.oninput = () => { V.q = q.value; $('#pl').innerHTML = rowsHTML(); };
  $('#new').onclick = () => withPin(() => { V.view = 'edit'; V.pid = null; render(); });
}
function openPat(id) { withPin(() => openPat2(id)); }
function openPat2(id) {
  V.pid = id; V.view = 'ficha'; V.tab = 'pac';
  const p = pat(id), t = today();
  const v = p.visitas.find(v => v.fecha === t);
  V.visitId = v ? v.id : null;
  render(); scrollTo(0, 0);
}

/* ======= PACIENTES: ficha ======= */
const MOTIVOS = [['quiropodia', 'Quiropodia'], ['exploracion', 'Exploración'], ['revision', 'Revisión'], ['cirugia', 'Cirugía'], ['otra', 'Otra']];
const motName = k => k === 'domicilio' ? 'Domicilio' : (MOTIVOS.find(m => m[0] === k) || [, k])[1];
// «Otra» puede llevar escrito qué ha sido (silicona, plantilla…)
const conName = (k, v) => k === 'domicilio' ? 'Domicilios' : k === 'otra' && v && v.otra ? cap(v.otra) : motName(k);
function fichaHTML() {
  const p = pat(V.pid);
  setTop(p.nombre, `${p.anio ? ageOf(p.anio) + ' años · ' : ''}P${p.num} · ${esc(p.tel || 'sin teléfono')}`, `<button id="edit">Editar</button>`, true);
  const v = curVisit(p);
  const nxt = D.citas.filter(c => c.pacienteId === p.id && c.fecha >= today()).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];
  const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(dirTxt(p) + (muni(p) ? ', Málaga' : ''));
  return `<section class="card"><div class="facts">
      ${p.domicilio ? `<div class="domf"><b>🏠 Domicilio</b>${p.direccion ? `${esc(dirTxt(p))} · <a href="${mapsUrl}" target="_blank" rel="noopener">Abrir en Mapas</a>` : '<span class="muted">Sin dirección: añádela en Editar</span>'}</div>` : ''}
      ${p.alergias ? `<div class="alg"><b>Alergias</b>${esc(p.alergias)}</div>` : ''}
      <div><b>Antecedentes</b>${esc(p.antecedentes) || '<span class="muted">—</span>'}</div>
      <div><b>Medicación</b>${esc(p.medicacion) || '<span class="muted">—</span>'}</div>
      ${p.alergias ? '' : '<div><b>Alergias</b><span class="muted">Ninguna registrada</span></div>'}
    </div>${nxt ? `<div class="nextc">Próxima cita: <b>${longDate(nxt.fecha)}, ${nxt.hora || 'sin hora'}</b></div>` : ''}
    <button class="btn sm" id="pjus" style="margin-top:10px">📄 Justificante de asistencia</button></section>
    <div class="cols">
      <div>
        <section class="card">
          <h2>Visita · ${fmt(today())} <span class="saved" id="saved">${V.visitId ? 'Guardada ✓' : ''}</span></h2>
          <div class="motivos">${MOTIVOS.map(([k, l]) => `<button class="mot ${v.motivos.includes(k) ? 'on' : ''}" data-m="${k}" aria-pressed="${v.motivos.includes(k)}"><i></i>${l}</button>`).join('')}</div>
        </section>
        <section class="card" id="cobro">${cobroHTML(p, v)}</section>
        <section class="card" id="papc">${papHTML(p)}</section>
        <section class="card" id="mapc">${mapHTML(p)}</section>
      </div>
      <div>
        <section class="card">
          <h2>Tratamiento <span class="muted" style="font-weight:500;font-size:14px">(opcional)</span></h2>
          <textarea id="trat" rows="3" placeholder="Lo que hayas hecho o quieras recordar">${esc(v.tratamiento)}</textarea>
        </section>
        <section class="card"><h2>Historial de visitas</h2><div id="hist">${histHTML(p)}</div></section>
      </div>
    </div>`;
}
/* Desde la 1.3.2 las etiquetas dicen Derecho a la izquierda e Izquierdo a la derecha (vista de frente a las plantas).
   Las marcas NO se mueven: se quedan donde estaban en el dibujo. Solo su texto de zona cambia de pie para cuadrar con la etiqueta.
   (La 1.3.1 las había movido al otro dibujo, marcadas con v2: aquí vuelven a su sitio.) Se hace una sola vez por marca (v3). */
const swapPie = z => String(z || '').replace(/pie (izq|dcho)\./, (_, a) => a === 'izq' ? 'pie dcho.' : 'pie izq.');
function fixMarks(d) { d.pacientes.forEach(p => (p.marcas || []).forEach(m => { if (!m.v3) { if (m.v2) m.x = W - m.x; delete m.v2; m.zona = swapPie(m.zona); m.v3 = 1; } })); return d; }
/* --- dibujo del pie (rectangular, como el boceto). Coordenadas del pie izquierdo; el derecho es su reflejo --- */
const W = 400, H = 400;
const TOES = [{ n: 1, x: 156, w: 32, top: 30 }, { n: 2, x: 123, w: 20, top: 50 }, { n: 3, x: 90, w: 20, top: 54 }, { n: 4, x: 57, w: 20, top: 60 }, { n: 5, x: 24, w: 20, top: 66 }];
const TB = 112;
const ORD = { 1: '1er', 2: '2º', 3: '3er', 4: '4º', 5: '5º' };
function foot(side) {
  let g = '';
  TOES.forEach(t => {
    const h = TB - t.top;
    g += `<rect class="z" data-z="dedo" data-n="${t.n}" data-s="${side}" x="${t.x}" y="${t.top}" width="${t.w}" height="${h}" rx="4"/>`;
    g += `<rect class="z nl" data-z="una" data-n="${t.n}" data-s="${side}" x="${t.x + 4}" y="${t.top + 4}" width="${t.w - 8}" height="${h * .42}" rx="3"/>`;
  });
  // espacios entre los dedos (zona interdigital), un poco más anchos que el hueco para que se toquen bien
  for (let i = 0; i < 4; i++) {
    const a = TOES[i], b = TOES[i + 1], x0 = b.x + b.w - 3, x1 = a.x + 3, y0 = Math.max(a.top, b.top) + 14;
    g += `<rect class="z ig" data-z="inter" data-n="${a.n}" data-s="${side}" x="${x0}" y="${y0}" width="${x1 - x0}" height="${TB - y0 + 4}" rx="4"/>`;
  }
  g += `<path class="z" data-z="planta" data-s="${side}" d="M24,122 H190 V226 H128 V384 H24 Z" stroke-linejoin="round"/>`;
  g += `<path class="dl" d="M90,122 V226 M140,122 V226 M24,226 H128 M24,290 H128"/>`;
  return side === 'L' ? `<g>${g}</g>` : `<g transform="translate(${W},0) scale(-1,1)">${g}</g>`;
}
function zone(z, n, side, lx, ly) {
  const pie = side === 'L' ? 'pie dcho.' : 'pie izq.';   // vista de frente a las plantas, paciente tumbado: el pie derecho queda a la izquierda
  if (z === 'una') return `Uña ${ORD[n]} dedo ${pie}`;
  if (z === 'dedo') return `${ORD[n]} dedo ${pie}`;
  if (z === 'inter') return `Entre ${ORD[n]} y ${ORD[+n + 1]} dedo ${pie}`;
  if (ly < 226) return (lx > 140 ? '1ª cabeza metatarsal' : lx < 90 ? '5ª cabeza metatarsal' : 'Metatarsales centrales') + ' ' + pie;
  if (ly < 290) return 'Mediopié ' + pie;
  return 'Talón ' + pie;
}
function mapHTML(p) {
  const ms = p.marcas.slice().sort((a, b) => (a.resuelta ? 0 : 1) - (b.resuelta ? 0 : 1));
  const used = [...new Set(p.marcas.map(m => m.tipo))];
  return `<h2>Pies <span class="muted" style="font-weight:500;font-size:14px">· toca una zona para marcar</span></h2>
    <svg class="feet" id="feet" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dibujo de los dos pies">
      <text x="115" y="18">Derecho</text><text x="285" y="18">Izquierdo</text>
      ${foot('L')}${foot('R')}
      ${ms.map(m => `<g class="mk" data-k="${m.id}"><circle cx="${m.x}" cy="${m.y}" r="13" fill="transparent"/>${shape(typ(m.tipo).forma, m.x, m.y, 9, m.resuelta ? '#9e9e9e' : typ(m.tipo).color)}</g>`).join('')}
    </svg>
    <div class="legbar"><button class="btn sm" id="legt">${V.legendOpen ? 'Ocultar leyenda' : 'Ver leyenda'}</button>
      <span class="muted" style="font-size:14px">${p.marcas.filter(m => !m.resuelta).length} activas · ${p.marcas.filter(m => m.resuelta).length} resueltas (en gris)</span></div>
    ${V.legendOpen ? `<div class="leg">${D.legend.map(t => `<span>${icon(t.forma, t.color)}${esc(t.nombre)}</span>`).join('')}<span>${icon('circulo', '#9e9e9e')}Resuelta</span></div>` : ''}`;
}
const curVisit = p => p.visitas.find(x => x.id === V.visitId) || { motivos: [], tratamiento: '', cobros: {} };
const tarifa = k => { const t = (D.tarifas || {})[k]; return t == null ? null : t; };
const visitTotal = v => r2(Object.values(v.cobros || {}).reduce((s, n) => s + (n || 0), 0) + (v.pagoPap || 0));
const papOf = (p, v) => (v && v.papId && (p.paps || []).find(x => x.id === v.papId)) || papOpen(p);
function cobroHTML(p, v) {
  const pp = papOf(p, v), cob = v.cobros || {};
  // Domicilio: un solo precio (35 € por defecto) haga lo que haga, papilomas incluidos
  if (p.domicilio) return `<h2>Cobro de hoy <span class="dom">🏠 Domicilio</span></h2>${v.motivos.length ? `<div class="cl"><label for="co-domicilio">Domicilio <span class="muted" style="font-weight:500">(${v.motivos.map(k => conName(k, v)).join(', ').toLowerCase()})</span></label><span class="eu"><input id="co-domicilio" data-co="domicilio" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="${numTxt(cob.domicilio)}">€</span></div>${v.motivos.includes('otra') ? `<div class="cl"><input id="co-otra" class="otx" type="text" autocomplete="off" placeholder="Otra: ¿qué ha sido?" value="${esc(v.otra || '')}"></div>` : ''}<div class="ctot"><span>Total</span><b id="ctot">${eur(visitTotal(v))}</b></div>` : '<p class="muted" style="font-size:14px">Marca el motivo de la visita y aparece el precio del domicilio. Lo puedes cambiar.</p>'}`;
  const lines = v.motivos.map(k => `<div class="cl">${k === 'otra' ? `<input id="co-otra" class="otx" type="text" autocomplete="off" placeholder="Otra: ¿qué ha sido?" value="${esc(v.otra || '')}" aria-label="Qué ha sido">` : `<label for="co-${k}">${motName(k)}</label>`}<span class="eu"><input id="co-${k}" data-co="${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="${numTxt(cob[k])}">€</span></div>`);
  if (pp) {
    const left = r2(Math.max(0, pp.total - papPaid(p, pp) + (v.papId === pp.id ? v.pagoPap || 0 : 0)));
    lines.push(`<div class="cl pap"><label for="co-pap">Papilomas <span class="muted" id="papleft" data-left="${left}">· quedan ${eur(r2(Math.max(0, left - (v.papId === pp.id ? v.pagoPap || 0 : 0))))}</span></label><span class="eu"><input id="co-pap" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="${v.papId === pp.id ? numTxt(v.pagoPap) : ''}">€</span></div>`);
  }
  return `<h2>Cobro de hoy</h2>${lines.length ? lines.join('') + `<div class="ctot"><span>Total</span><b id="ctot">${eur(visitTotal(v))}</b></div>`
    : '<p class="muted" style="font-size:14px">Marca el motivo de la visita y aparece aquí lo que se cobra. Puedes cambiar cualquier importe.</p>'}`;
}
function papHTML(p) {
  const pp = papOpen(p), old = (p.paps || []).filter(x => x.cerrado);
  const prev = old.length ? `<p class="muted" style="font-size:14px;margin-top:8px">${old.map(o => `Tratamiento anterior: ${fmt(o.inicio)} → curado el ${fmt(o.cerrado)} · ${eur(o.total)}${papLeft(p, o) ? ` · <b style="color:var(--red)">quedan ${eur(papLeft(p, o))}</b>` : ''}`).join('<br>')}</p>` : '';
  if (!pp) return `<h2>Papilomas</h2><button class="btn full" id="papnew">+ Empezar tratamiento de papilomas</button>${prev}`;
  const paid = papPaid(p, pp), left = papLeft(p, pp), vs = papVisits(p, pp), pct = pp.total ? Math.min(100, paid / pp.total * 100) : 0;
  return `<h2>Tratamiento de papilomas <span class="muted" style="font-weight:500;font-size:14px">desde ${fmt(pp.inicio)}</span></h2>
    <div class="papsum"><div><b>${eur(paid)}</b><small>pagado</small></div><div><b>${eur(pp.total)}</b><small>precio total</small></div><div class="${left ? 'left' : 'ok'}"><b>${eur(left)}</b><small>quedan</small></div></div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <p class="muted" style="font-size:14px;margin:8px 0">${vs.length ? `${vs.length} ${vs.length === 1 ? 'sesión' : 'sesiones'}: ` + vs.map(v => `${fmt(v.fecha).slice(0, 5)} (${eur(v.pagoPap)})`).join(', ') : 'Todavía sin sesiones pagadas. El pago de cada día se apunta en «Cobro de hoy».'}</p>
    <div class="row"><button class="btn sm" id="papedit">Cambiar precio</button><span class="sp"></span><button class="btn sm pri" id="papdone">Curado: cerrar tratamiento</button></div>${prev}`;
}
function papPriceDlg(p, pp) {
  dlg(`<h2>${pp ? 'Precio del tratamiento' : 'Tratamiento de papilomas'}</h2><p class="muted" style="font-size:14px">Precio total que le das al paciente para tratar todos sus papilomas. En cada visita apuntas lo que paga.</p>
    <label class="f" for="ppt">Precio total</label><span class="eu big"><input id="ppt" type="text" inputmode="decimal" autocomplete="off" value="${pp ? numTxt(pp.total) : ''}" placeholder="Ej.: 120">€</span><div class="err" id="ppe"></div>
    <div class="acts"><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="ppok">${pp ? 'Guardar' : 'Empezar'}</button></div>`, d => {
    const i = d.querySelector('#ppt'); setTimeout(() => i.focus(), 30);
    d.querySelector('#ppok').onclick = () => {
      const n = money(i.value); if (n == null || n <= 0) return d.querySelector('#ppe').textContent = 'Escribe el precio, por ejemplo 120.';
      if (pp) pp.total = n; else { p.paps = p.paps || []; p.paps.push({ id: uid(), inicio: today(), total: n, cerrado: null }); }
      d.close(); save(); refreshFicha(); toast(pp ? 'Precio cambiado' : `Tratamiento de papilomas: ${eur(n)}`);
    };
  });
}
function papClose(p, pp) {
  const left = papLeft(p, pp), act = p.marcas.filter(m => m.tipo === 'papiloma' && !m.resuelta);
  ask(`¿Dar por <b>curado</b> el tratamiento de papilomas?${act.length ? ` Los ${act.length} papilomas marcados en el pie pasan a gris.` : ''}${left ? `<br><br>Ojo: quedan <b>${eur(left)}</b> sin pagar. Seguirán apuntados como pendientes.` : ''}`, 'Curado', () => {
    pp.cerrado = today(); act.forEach(m => m.resuelta = today()); save(); refreshFicha();
    toast('Tratamiento cerrado', () => { pp.cerrado = null; act.forEach(m => m.resuelta = null); save(); refreshFicha(); });
  });
}
function refreshFicha() {
  const p = pat(V.pid); if (!p || V.view !== 'ficha' || V.tab !== 'pac') return;
  $('#cobro').innerHTML = cobroHTML(p, curVisit(p)); $('#papc').innerHTML = papHTML(p); bindCobro(); refreshMap();
}
function bindCobro() {
  const p = pat(V.pid);
  $$('#cobro input').forEach(i => i.oninput = () => saveVisit());
  const pn = $('#papnew'); if (pn) pn.onclick = () => papPriceDlg(p);
  const pe = $('#papedit'); if (pe) pe.onclick = () => papPriceDlg(p, papOpen(p));
  const pd = $('#papdone'); if (pd) pd.onclick = () => papClose(p, papOpen(p));
}
function histHTML(p) {
  const vs = p.visitas.filter(v => v.id !== V.visitId).sort((a, b) => b.fecha.localeCompare(a.fecha));
  if (!vs.length) return '<p class="muted">Aún no hay visitas anteriores.</p>';
  return `<ul class="hist">${vs.map(v => {
    const mk = p.marcas.filter(m => m.fecha === v.fecha);
    const tot = visitTotal(v);
    return `<li data-v="${v.id}"><span class="d">${fmt(v.fecha)}</span> · <span class="m">${v.motivos.map(k => conName(k, v)).join(', ') || (v.pagoPap ? 'Papilomas' : 'Sin motivo')}</span>${tot ? ` <span class="hm">${eur(tot)}${v.pagoPap ? ` <small>(papilomas ${eur(v.pagoPap)})</small>` : ''}</span>` : ''}
      ${v.tratamiento ? `<p>${esc(v.tratamiento)}</p>` : ''}
      ${mk.length ? `<div class="mks">${mk.map(m => `<span>${icon(typ(m.tipo).forma, typ(m.tipo).color)} ${esc(typ(m.tipo).nombre)}, ${esc(m.zona)}</span>`).join('')}</div>` : ''}</li>`;
  }).join('')}</ul>`;
}
function bindFicha() {
  const p = pat(V.pid);
  $('#topback').onclick = () => { V.view = 'list'; render(); scrollTo(0, 0); };
  $('#edit').onclick = () => { V.view = 'edit'; render(); };
  $('#pjus').onclick = () => justFromPat(pat(V.pid));
  $$('.mot').forEach(b => b.onclick = () => {
    b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on'));
    saveVisit(); $('#cobro').innerHTML = cobroHTML(p, curVisit(p)); bindCobro();
  });
  $('#trat').oninput = () => saveVisit();
  bindCobro();
  bindMap();
  $('#hist').onclick = e => { const li = e.target.closest('[data-v]'); if (li) editVisit(li.dataset.v); };
}
function saveVisit() {
  const p = pat(V.pid), pp = papOf(p, p.visitas.find(x => x.id === V.visitId));
  const motivos = $$('.mot.on').map(b => b.dataset.m), tratamiento = $('#trat').value;
  let v = p.visitas.find(x => x.id === V.visitId);
  // importes: los escritos se respetan; un motivo recién marcado toma su precio de Tarifas
  const typed = {}; $$('#cobro [data-co]').forEach(i => typed[i.dataset.co] = money(i.value));
  const cobros = {};
  if (p.domicilio) { if (motivos.length) { const n = 'domicilio' in typed ? typed.domicilio : tarifa('domicilio'); if (n != null) cobros.domicilio = n; } }
  else motivos.forEach(k => { const n = k in typed ? typed[k] : tarifa(k); if (n != null) cobros[k] = n; });
  const pi = $('#co-pap'), pago = pi ? money(pi.value) : (v && v.papId ? v.pagoPap : null);
  const papId = pi ? (pago != null ? pp.id : null) : (v ? v.papId || null : null);
  if (!motivos.length && !tratamiento.trim() && pago == null) {
    if (v) { p.visitas = p.visitas.filter(x => x !== v); V.visitId = null; save(); }
    $('#saved').textContent = ''; paintTotals(p, { motivos, cobros, pagoPap: null }); return;
  }
  if (!v) { v = { id: uid(), fecha: today() }; p.visitas.push(v); V.visitId = v.id; }
  const oi = $('#co-otra'), otra = motivos.includes('otra') ? (oi ? oi.value.trim() : v.otra || '') : '';
  Object.assign(v, { motivos, tratamiento, cobros, pagoPap: pago, papId, otra }); save();
  $('#saved').textContent = 'Guardada ✓';
  paintTotals(p, v);
}
function paintTotals(p, v) {
  const t = $('#ctot'); if (t) t.textContent = eur(visitTotal(v));
  const l = $('#papleft'); if (l) l.textContent = '· quedan ' + eur(r2(Math.max(0, Number(l.dataset.left) - (v.pagoPap || 0))));
  $('#papc').innerHTML = papHTML(p); const pn = $('#papnew'), pe = $('#papedit'), pd = $('#papdone');
  if (pn) pn.onclick = () => papPriceDlg(p); if (pe) pe.onclick = () => papPriceDlg(p, papOpen(p)); if (pd) pd.onclick = () => papClose(p, papOpen(p));
}
function bindMap() {
  const p = pat(V.pid), svg = $('#feet');
  $('#legt').onclick = () => { V.legendOpen = !V.legendOpen; $('#mapc').innerHTML = mapHTML(p); bindMap(); };
  svg.onclick = e => {
    const mk = e.target.closest('[data-k]');
    if (mk) return markDlg(mk.dataset.k);
    const z = e.target.closest('[data-z]'); if (!z) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const sp = pt.matrixTransform(svg.getScreenCTM().inverse());
    const side = z.dataset.s, lx = side === 'L' ? sp.x : W - sp.x;
    const zn = zone(z.dataset.z, z.dataset.n, side, lx, sp.y);
    const x = Math.round(sp.x), y = Math.round(sp.y);
    svg.insertAdjacentHTML('beforeend', `<circle class="sel" id="selc" cx="${x}" cy="${y}" r="12"/>`);
    const d = dlg(`<h2>¿Qué marcas?</h2><p class="muted" style="margin-bottom:10px">${esc(zn)}</p>
      <div class="pick">${D.legend.map(t => `<button data-t="${t.id}">${icon(t.forma, t.color)}${esc(t.nombre)}</button>`).join('')}
      <button data-t="+" style="border-style:dashed">+ Nueva patología</button></div>
      <div class="acts"><span class="sp"></span><button class="btn" data-x>Cancelar</button></div>`, d => {
      d.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
        d.close();
        const add = t => {
          const m = { id: uid(), tipo: t, x, y, zona: zn, fecha: today(), resuelta: null, v3: 1 };
          p.marcas.push(m); save(); refreshMap();
          toast(`${typ(t).nombre}: ${zn}`, () => { p.marcas = p.marcas.filter(q => q !== m); save(); refreshMap(); });
        };
        if (b.dataset.t === '+') typeDlg(add); else add(b.dataset.t);
      });
    }, true);
    d.addEventListener('close', () => { const s = $('#selc'); if (s) s.remove(); });
  };
}
function refreshMap() { const p = pat(V.pid); $('#mapc').innerHTML = mapHTML(p); bindMap(); $('#hist').innerHTML = histHTML(p); }
function markDlg(id) {
  const p = pat(V.pid), m = p.marcas.find(x => x.id === id), t = typ(m.tipo);
  dlg(`<h2 class="row">${icon(t.forma, m.resuelta ? '#9e9e9e' : t.color)} ${esc(t.nombre)}</h2>
    <p>${esc(m.zona)}</p><p class="muted">Marcada el ${fmt(m.fecha)}${m.resuelta ? ` · resuelta el ${fmt(m.resuelta)}` : ''}</p>
    <div class="acts"><button class="btn del" id="mdel">Borrar</button><span class="sp"></span>
    ${m.resuelta ? '<button class="btn" id="mre">Reabrir</button>' : '<button class="btn pri" id="mres">Resuelta ✓</button>'}<button class="btn" data-x>Cerrar</button></div>`, d => {
    d.querySelector('#mdel').onclick = () => { d.close(); const i = p.marcas.indexOf(m); p.marcas.splice(i, 1); save(); refreshMap(); toast('Marca borrada', () => { p.marcas.splice(i, 0, m); save(); refreshMap(); }); };
    const r = d.querySelector('#mres'), ro = d.querySelector('#mre');
    if (r) r.onclick = () => { d.close(); m.resuelta = today(); save(); refreshMap(); toast('Marcada como resuelta', () => { m.resuelta = null; save(); refreshMap(); }); };
    if (ro) ro.onclick = () => { d.close(); m.resuelta = null; save(); refreshMap(); };
  }, true);
}
function typeDlg(done) {
  let forma = SHAPES.find(f => !D.legend.some(l => l.forma === f)) || 'estrella', color = COLORS.find(c => !D.legend.some(l => l.color === c)) || COLORS[0];
  dlg(`<h2>Nueva patología</h2><label class="f" for="tn">Nombre</label><input id="tn" type="text" placeholder="Ej.: Úlcera, Fisura, Hallux valgus">
    <label class="f">Símbolo</label><div class="shapes" id="shs"></div>
    <label class="f">Color</label><div class="colors" id="cls"></div><div class="err" id="te"></div>
    <div class="acts"><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="tok">Guardar</button></div>`, d => {
    const paint = () => {
      d.querySelector('#shs').innerHTML = SHAPES.map(f => `<button data-f="${f}" class="${f === forma ? 'on' : ''}" aria-label="${f}">${icon(f, color)}</button>`).join('');
      d.querySelector('#cls').innerHTML = COLORS.map(c => `<button data-c="${c}" class="${c === color ? 'on' : ''}" style="background:${c}" aria-label="color"></button>`).join('');
      d.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { forma = b.dataset.f; paint(); });
      d.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { color = b.dataset.c; paint(); });
    };
    paint();
    d.querySelector('#tok').onclick = () => {
      const n = d.querySelector('#tn').value.trim(); if (!n) return d.querySelector('#te').textContent = 'Escribe un nombre.';
      const t = { id: uid(), nombre: n, forma, color }; D.legend.push(t); save(); d.close(); done && done(t.id);
    };
  }, true);
}
function editVisit(id) {
  const p = pat(V.pid), v = p.visitas.find(x => x.id === id);
  let mot = [...v.motivos], otra = v.otra || ''; const cob = { ...(v.cobros || {}) };
  const pap = (p.paps || []).find(x => x.id === v.papId) || papOpen(p);
  dlg(`<h2>Visita del ${fmt(v.fecha)}</h2><label class="f" for="vf">Fecha</label><input id="vf" type="date" value="${v.fecha}">
    <label class="f">Motivo</label><div class="motivos" id="vm"></div>
    <label class="f">Cobro</label><div id="vc"></div>
    ${pap ? `<div class="cl pap"><label for="vp">Pago de papilomas</label><span class="eu"><input id="vp" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="${v.papId ? numTxt(v.pagoPap) : ''}">€</span></div>` : ''}
    <label class="f" for="vt">Tratamiento</label><textarea id="vt" rows="4">${esc(v.tratamiento)}</textarea>
    <div class="acts"><button class="btn del" id="vdel">Borrar visita</button><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="vok">Guardar</button></div>`, d => {
    const keep = () => d.querySelectorAll('[data-vc]').forEach(i => cob[i.dataset.vc] = money(i.value));
    const paint = () => {
      d.querySelector('#vm').innerHTML = MOTIVOS.map(([k, l]) => `<button class="mot ${mot.includes(k) ? 'on' : ''}" data-m="${k}"><i></i>${l}</button>`).join('');
      const ot = d.querySelector('#vo'); if (ot) otra = ot.value;
      d.querySelector('#vc').innerHTML = mot.length ? mot.map(k => `<div class="cl">${k === 'otra' ? `<input id="vo" class="otx" type="text" autocomplete="off" placeholder="Otra: ¿qué ha sido?" value="${esc(otra)}">` : `<label for="vc-${k}">${motName(k)}</label>`}<span class="eu"><input id="vc-${k}" data-vc="${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="${numTxt(cob[k])}">€</span></div>`).join('') : '<p class="muted" style="font-size:14px">Sin motivo marcado.</p>';
      d.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { keep(); const k = b.dataset.m; if (mot.includes(k)) mot = mot.filter(x => x !== k); else { mot = [...mot, k]; if (cob[k] == null) cob[k] = tarifa(k); } paint(); });
    };
    paint();
    d.querySelector('#vok').onclick = () => {
      keep(); const vo = d.querySelector('#vo'); if (vo) otra = vo.value; const cobros = {}; mot.forEach(k => { if (cob[k] != null) cobros[k] = cob[k]; });
      const vp = d.querySelector('#vp'), pago = vp ? money(vp.value) : v.pagoPap;
      Object.assign(v, { fecha: d.querySelector('#vf').value || v.fecha, motivos: mot, tratamiento: d.querySelector('#vt').value, cobros, otra: mot.includes('otra') ? otra.trim() : '', pagoPap: pago, papId: pago != null && pap ? pap.id : null });
      save(); d.close(); refreshFicha(); toast('Visita guardada');
    };
    d.querySelector('#vdel').onclick = () => { d.close(); ask(`¿Borrar la visita del ${fmt(v.fecha)}?`, 'Borrar', () => { p.visitas = p.visitas.filter(x => x !== v); save(); refreshFicha(); }); };
  });
}

/* ======= PACIENTES: alta y edición ======= */
const FIELDS = [['nombre', 'Nombre completo', 'text'], ['anio', 'Año de nacimiento', 'number'], ['tel', 'Teléfono', 'tel'],
  ['domicilio', 'Paciente de domicilio (voy yo a su casa)', 'check'], ['direccion', 'Calle y número', 'text'], ['municipio', 'Municipio', 'text'],
  ['alergias', 'Alergias', 'area'], ['antecedentes', 'Antecedentes', 'area'], ['medicacion', 'Medicación', 'area']];
const DIRF = ['direccion', 'municipio'];
const muni = p => p && p.municipio != null ? p.municipio : 'Álora';        // casi todos los domicilios son en Álora
const dirTxt = p => [p.direccion, muni(p)].filter(Boolean).join(', ');
function editHTML() {
  const p = pat(V.pid), nuevo = !p;
  const num = p ? p.num : Math.max(0, ...D.pacientes.map(x => x.num)) + 1;
  setTop(nuevo ? 'Nuevo paciente' : 'Editar ficha', `Nº de paciente P${num} (automático)`, '', true);
  return `<form class="card" id="pf" style="max-width:720px;margin:0 auto">
    ${FIELDS.map(([k, l, t]) => t === 'check' ? `<label class="chk" for="f-${k}"><input id="f-${k}" type="checkbox" ${p && p[k] ? 'checked' : ''}> 🏠 ${l}</label>`
      : `<div class="${DIRF.includes(k) ? 'dirw' : ''}" ${DIRF.includes(k) && !(p && p.domicilio) ? 'hidden' : ''}><label class="f" for="f-${k}">${l}${k === 'anio' ? ' <span class="muted" id="agev"></span>' : ''}</label>${t === 'area'
      ? `<textarea id="f-${k}" rows="2">${esc(p && p[k])}</textarea>`
      : `<input id="f-${k}" type="${t}" ${t === 'number' ? 'inputmode="numeric" min="1900" max="2100" placeholder="Ej.: 1972"' : ''} ${t === 'tel' ? 'inputmode="tel"' : ''} ${k === 'direccion' ? 'placeholder="Ej.: Calle Sol 5"' : ''} value="${esc(k === 'municipio' ? muni(p) : p && p[k])}">`}</div>`).join('')}
    <div class="err" id="pe"></div>
    <div class="acts"><button class="btn pri" type="submit" style="min-width:160px">${nuevo ? 'Crear paciente' : 'Guardar'}</button><button class="btn" type="button" id="cancel">Cancelar</button>
    <span class="sp"></span>${nuevo ? '' : '<button class="btn del" type="button" id="pdel">Borrar paciente</button>'}</div></form>`;
}
function bindEdit() {
  // Lo que se escribe se guarda al momento (cifrado en el dispositivo y luego en Drive), campo a campo.
  // Así nada se pierde aunque llegue una sincronización, se cierre la app o se vaya a otra pantalla.
  let p = pat(V.pid);
  const orig = p ? Object.fromEntries(FIELDS.map(([k]) => [k, p[k]])) : null;   // para «Cancelar»
  const read = () => { const v = {}; FIELDS.forEach(([k, , t]) => v[k] = t === 'check' ? $('#f-' + k).checked : $('#f-' + k).value.trim()); v.anio = v.anio && /^\d{4}$/.test(v.anio) ? Number(v.anio) : (v.anio ? (p && p.anio) || null : null); return v; };
  let tw = null;
  const store = () => {
    clearTimeout(tw); tw = null;
    if (!$('#pf')) return;
    if (p) p = pat(p.id) || p;
    const v = read();
    if (!p) {
      if (!v.nombre) return;                                     // se crea al escribir el nombre
      p = { id: uid(), num: Math.max(0, ...D.pacientes.map(x => x.num)) + 1, visitas: [], marcas: [], nuevaFicha: true };
      D.pacientes.push(p); V.pid = p.id;
    }
    Object.assign(p, v, v.nombre ? {} : { nombre: p.nombre }); save();
  };
  $('#pf').addEventListener('input', () => { clearTimeout(tw); tw = setTimeout(store, 300); });
  $('#f-domicilio').addEventListener('change', () => { $$('.dirw').forEach(e => e.hidden = !$('#f-domicilio').checked); store(); });
  $('#pf').addEventListener('focusout', () => { if (tw) store(); });
  const cancel = () => {
    clearTimeout(tw); tw = null;
    if (orig) Object.assign(p, orig);
    else if (p) { D.pacientes = D.pacientes.filter(x => x !== p); V.pid = null; }
    save(); if (V.backToAge) { V.backToAge = false; V.view = 'list'; V.tab = 'age'; render(); return; } V.view = orig ? 'ficha' : 'list'; render();
  };
  $('#topback').onclick = () => { store(); if (p && !p.nombre) p.nombre = 'Paciente nuevo'; if (V.backToAge) { V.backToAge = false; V.view = 'list'; V.tab = 'age'; render(); return; } V.view = p ? 'ficha' : 'list'; render(); };
  $('#cancel').onclick = cancel;
  const ag = () => { const y = $('#f-anio').value; $('#agev').textContent = y.length === 4 ? `→ ${ageOf(y)} años` : ''; };
  $('#f-anio').addEventListener('input', ag); ag();
  if (!p) $('#f-nombre').focus();
  $('#pf').onsubmit = e => {
    e.preventDefault();
    if (!$('#f-nombre').value.trim()) return $('#pe').textContent = 'Falta el nombre.';
    const nueva = !orig; store(); delete p.nuevaFicha; save();
    if (V.backToAge) { V.backToAge = false; V.view = 'list'; V.tab = 'age'; render(); toast(`Ficha P${p.num} guardada y vinculada a la cita`); return; }
    if (nueva) { openPat(p.id); toast(`Paciente P${p.num} creado`); } else { V.view = 'ficha'; render(); toast('Ficha guardada'); }
  };
  const del = $('#pdel');
  if (del) del.onclick = () => ask(`¿Borrar a <b>${esc(p.nombre)}</b> con todo su historial?`, 'Borrar', () => {
    D.pacientes = D.pacientes.filter(x => x !== p); D.citas.forEach(c => { if (c.pacienteId === p.id) c.pacienteId = null; }); save(); V.view = 'list'; render(); toast('Paciente borrado');
  });
}

/* ======= AGENDA ======= */
const TURNOS = { m: ['Mañana', '09:00', '15:00'], t: ['Tarde', '15:00', '22:00'] };
const turnsOf = d => D.dias[d] ?? D.semana[parse(d).getDay()] ?? [];
// citas con hora; las «sin hora» (pacientes que se pasan cuando pueden) van aparte
const citasOf = d => D.citas.filter(c => c.fecha === d && c.hora).sort((a, b) => a.hora.localeCompare(b.hora));
const sinHoraOf = d => D.citas.filter(c => c.fecha === d && !c.hora).sort((a, b) => (a.creada || '').localeCompare(b.creada || ''));
function agendaHTML() {
  const t = today(), days = [];
  for (let i = -14; i <= 365; i++) days.push(addDays(t, i));     // hasta un año adelante, para citas a largo plazo
  // semanas: la actual en blanco; las demás alternan dos colores. Lunes de la semana actual:
  const mon0 = addDays(t, -((parse(t).getDay() + 6) % 7));
  const per = {}; D.citas.forEach(c => per[c.fecha] = (per[c.fecha] || 0) + 1);
  const d = V.day, tu = turnsOf(d), cs = citasOf(d), sh = sinHoraOf(d);
  const mv = V.moving && D.citas.find(c => c.id === V.moving);
  const pf = mv ? `<div class="pfbar mv"><span>Cambiar la cita de <b>${esc(mv.texto)}</b> (${fmt(mv.fecha).slice(0, 5)} ${mv.hora || 'sin hora'}): elige el nuevo día y un hueco libre</span><button class="btn sm" id="mvx">Cancelar</button></div>`
    : V.prefill ? `<div class="pfbar"><span>Elige un hueco libre o «Sin hora» para la cita de <b>${esc(V.prefill.nombre)}</b></span><button class="btn sm" id="pfx">Cancelar</button></div>` : '';
  const shc = tu.length || sh.length ? `<section class="card sinh"><h2>Sin hora <span class="muted" style="font-weight:500;font-size:14px">· se pasan cuando pueden</span></h2>
    ${sh.length ? `<ul class="slots">${sh.map(c => citaRow(c)).join('')}</ul>` : ''}
    ${tu.length ? `<button class="btn full" id="nosh" style="margin-top:${sh.length ? 8 : 0}px">+ Cita sin hora</button>` : ''}</section>` : '';
  return `${pf}<div class="monl" id="monl">${cap(MON[parse(d).getMonth()])} ${parse(d).getFullYear()}</div><div class="days" id="days">${days.map(x => {
    const n = per[x] || 0, dt = parse(x), op = turnsOf(x).length, wk = Math.floor(daysBetween(mon0, x) / 7);
    const wc = wk === 0 ? '' : Math.abs(wk) % 2 ? 'wA' : 'wB';
    return `<button class="day ${wc} ${x === d ? 'on' : ''} ${x === t ? 'today' : ''} ${op ? '' : 'closed'}" data-d="${x}"><div class="w">${dt.getDate() === 1 ? `<b class="m1">${MON[dt.getMonth()].slice(0, 3)}</b>` : DOW[dt.getDay()].slice(0, 3)}</div><div class="n">${dt.getDate()}</div><div class="c">${n ? n + (n === 1 ? ' cita' : ' citas') : op ? '' : 'Cerrado'}</div></button>`;
  }).join('')}</div>
  <div class="dayhead"><h2>${cap(longDate(d))}${d === t ? ' · hoy' : ''}</h2>
    ${Object.entries(TURNOS).map(([k, [l]]) => `<button class="turn ${tu.includes(k) ? 'on' : ''}" data-tu="${k}" aria-pressed="${tu.includes(k)}">${l}</button>`).join('')}
    <button class="turn cerr ${tu.length ? '' : 'on'}" id="cerrar" aria-pressed="${!tu.length}">Cerrado</button>
    ${d !== t ? '<button class="btn sm" id="gotoday">Hoy</button>' : ''}</div>
  ${tu.length || cs.length ? slotsHTML(d, tu, cs, shc) : shc + `<div class="card closedbox"><p><b>Cerrado.</b> Este día no se pueden dar citas. Si quieres abrirlo:</p>
    <div class="row" style="justify-content:center"><button class="btn pri" data-open="m">Mañana 9–15</button><button class="btn pri" data-open="t">Tarde 15–22</button><button class="btn" data-open="mt">Todo el día</button></div></div>`}
  <p class="note" style="margin-top:12px">Toca una hora libre, escribe y guarda. Para vincular la cita con una ficha, tócala después.</p>`;
}
function slotsHTML(d, tu, cs, extra = '') {
  const inT = (c, k) => toMin(c.hora) >= toMin(TURNOS[k][1]) && toMin(c.hora) < toMin(TURNOS[k][2]);
  // Lista del día en tramos de 20 minutos y por orden de hora: libres como franja estrecha verde,
  // una cita larga ocupa tantas filas como tramos, y lo que esté fuera de turno sale en su sitio.
  const rows = [], minM = toMin(TURNOS.m[1]), maxT = toMin(TURNOS.t[2]);
  const early = cs.filter(c => toMin(c.hora) < minM), late = cs.filter(c => toMin(c.hora) >= maxT);
  if (early.length) rows.push('<li class="sh outh">Fuera de turno</li>', ...early.map(c => citaRow(c, true)));
  ['m', 't'].forEach(k => {
    const [l, a, b] = TURNOS[k], A = toMin(a), B = toMin(b), mine = cs.filter(c => inT(c, k));
    if (!tu.includes(k)) { if (mine.length) rows.push(`<li class="sh outh">${l} · fuera de turno</li>`, ...mine.map(c => citaRow(c, true))); return; }
    rows.push(`<li class="sh">${l}</li>`);
    for (let m = A; m < B; m += 20) {
      const starts = mine.filter(c => toMin(c.hora) >= m && toMin(c.hora) < m + 20);
      if (starts.length) { rows.push(...starts.map(c => citaRow(c))); continue; }
      const cov = cs.find(c => toMin(c.hora) < m && toMin(c.hora) + (c.dur || 20) > m);
      if (cov) rows.push(contRow(cov, toHM(m)));
      else rows.push(`<li class="frs" data-free="${toHM(m)}"><span class="t">${toHM(m)}</span>libre</li>`);
    }
  });
  if (late.length) rows.push('<li class="sh outh">Fuera de turno</li>', ...late.map(c => citaRow(c, true)));
  const booked = `<ul class="slots">${rows.join('')}</ul>`;
  // (1.5.3) sin tarjeta «Huecos libres»: las citas se dan tocando la franja libre de la lista
  return `<div class="daylist">${extra}
    <section><h2 class="bh">Citas dadas · ${cs.length}</h2>${daySum(d)}${booked}</section></div>`;
}
/* Estado de la cita: «atendida» sola en cuanto hay visita apuntada ese día en su ficha; a mano: deslizar o dentro de la cita */
function daySum(d) {
  const all = D.citas.filter(c => c.fecha === d); if (!all.length) return '';
  const n = k => all.filter(c => estadoOf(c) === k).length, ok = n('ok'), no = n('no'), pe = all.length - ok - no;
  return `<p class="dsum">${ok ? `<span class="g">✓ ${ok} ${ok === 1 ? 'atendida' : 'atendidas'}</span>` : ''}${no ? `<span class="n">✕ ${no} no ${no === 1 ? 'vino' : 'vinieron'}</span>` : ''}${pe ? `<span>${pe} por venir</span>` : ''}</p>
    <p class="note" style="margin:-4px 0 8px">Desliza una cita → atendida · ← no vino</p>`;
}
function setEstado(c, st, quiet) {
  const prev = c.estado; c.estado = st; save(); keepScroll(render);
  if (!quiet) toast(st === 'no' ? 'Marcada: no vino' : st === 'ok' ? 'Marcada: atendida' : 'Marcada: pendiente', () => { c.estado = prev; save(); keepScroll(render); });
}
/* deslizar sobre una cita: a la derecha atendida, a la izquierda no vino (el desplazamiento vertical sigue funcionando) */
function bindSwipe(root) {
  let st = null;
  root.addEventListener('pointerdown', e => {
    const li = e.target.closest('.slot[data-c]'); if (!li || (e.pointerType === 'mouse' && e.button !== 0)) return;
    st = { li, x: e.clientX, y: e.clientY, dx: 0, on: false, id: e.pointerId };
  });
  root.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { st = null; return; } if (Math.abs(dx) < 14) return; st.on = true; try { st.li.setPointerCapture(e.pointerId); } catch { } }
    st.dx = dx; const ul = st.li.parentElement;
    st.li.style.transform = `translateX(${dx}px)`; st.li.style.transition = 'none';
    let lab = ul.querySelector('.swlab'); if (!lab) { lab = document.createElement('div'); lab.className = 'swlab'; ul.appendChild(lab); }
    const far = Math.abs(dx) > 90;
    lab.style.top = st.li.offsetTop + 'px'; lab.style.height = st.li.offsetHeight + 'px';
    lab.className = 'swlab ' + (dx > 0 ? 'r' : 'l') + (far ? ' far' : '');
    lab.textContent = dx > 0 ? '✓ Atendida' : 'No vino';
  });
  const end = e => {
    if (!st || (e && e.pointerId !== st.id)) return;
    const { li, dx, on } = st; st = null; if (!on) return;
    li.dataset.swiped = '1'; setTimeout(() => delete li.dataset.swiped, 400);
    li.style.transition = 'transform .15s'; li.style.transform = '';
    const lab = li.parentElement && li.parentElement.querySelector('.swlab'); if (lab) lab.remove();
    if (Math.abs(dx) > 90) { const c = D.citas.find(x => x.id === li.dataset.c); if (c) { if (navigator.vibrate) navigator.vibrate(15); setEstado(c, dx > 0 ? 'ok' : 'no'); } }
  };
  root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
}
function estadoOf(c) {
  if (c.estado === 'ok' || c.estado === 'no') return c.estado;
  if (c.estado === 'pend') return '';
  const p = c.pacienteId && pat(c.pacienteId);
  return p && p.visitas.some(v => v.fecha === c.fecha) ? 'ok' : '';
}
const EST = { ok: '✓ Atendida', no: 'No vino' };
// fila de continuación de una cita larga (40 o 60 min)
function contRow(c, hm) {
  const es = estadoOf(c);
  return `<li class="slot busy long cont ${es}" data-c="${c.id}"><span class="t">${hm}</span><span class="x"><b>↳ ${esc(c.texto)} <span class="muted" style="font-weight:600">(sigue)</span></b></span></li>`;
}
function citaRow(c, out) {
  const p = c.pacienteId && pat(c.pacienteId), es = estadoOf(c), dm = p && p.domicilio ? '<span class="dom">🏠 Domicilio</span>' : '';
  const stt = es ? `<span class="st">${EST[es]}</span>` : '';
  const dsd = c.desde ? `<span class="desde">cambiada desde el ${fmt(c.desde.slice(0, 10)).slice(0, 5)}${c.desde.length > 10 ? ' ' + c.desde.slice(11) : ''}</span>` : '';
  const mvg = V.moving === c.id ? ' moving' : '';
  const lk = `<span class="lk ${p ? 'ok' : ''}">${p ? `✓ Ficha: P${p.num} ${esc(p.nombre)}` : 'Sin vincular a ficha'}</span>`
    + (c.grupo ? `<span class="grp">👥 Vienen juntos: ${D.citas.filter(x => x.grupo === c.grupo && x !== c).map(x => esc((x.pacienteId && pat(x.pacienteId) || {}).nombre || x.texto).split(' ')[0]).join(', ')}</span>` : '')
    + (c.tel ? `<span class="pmeta">📞 ${esc(c.tel)} (de quien llamó)</span>` : '');
  if (!c.hora) return `<li class="slot busy nh ${es}${mvg}" data-c="${c.id}"><span class="x" style="padding-left:14px"><b>${esc(c.texto)}</b>${dm}${lk}${dsd}</span>${stt}</li>`;
  return `<li class="slot busy ${c.dur > 20 ? 'long' : ''} ${out ? 'out' : ''} ${es}${mvg}" data-c="${c.id}"><span class="t">${c.hora}</span>
    <span class="x"><b>${esc(c.texto)}</b>${dm}${lk}${dsd}${c.dur > 20 ? `<span class="du2">${c.hora}–${toHM(toMin(c.hora) + c.dur)}</span>` : ''}</span>${stt}</li>`;
}
function freeFrom(d, hm, ignoreId) {
  // minutos libres seguidos desde hm (dentro del turno), máx 60
  const tu = turnsOf(d), cs = citasOf(d).filter(c => c.id !== ignoreId), s = toMin(hm);
  const end = Math.max(...tu.map(k => toMin(TURNOS[k][1]) <= s && s < toMin(TURNOS[k][2]) ? toMin(TURNOS[k][2]) : 0), s + 20);
  let f = 0;
  while (f < 60 && s + f < end && !cs.some(c => toMin(c.hora) < s + f + 20 && toMin(c.hora) + c.dur > s + f)) f += 20;
  return f;
}
function bindAgenda() {
  const box = $('#days'), on = box.querySelector('.on');
  if (on) box.scrollLeft = on.offsetLeft - box.clientWidth / 2 + on.clientWidth / 2;
  // el mes de arriba cambia según los días que estás viendo
  const ml = $('#monl'), paintMon = () => {
    const R = box.getBoundingClientRect();
    const vis = [...box.children].filter(b => { const r = b.getBoundingClientRect(); return r.right > R.left + 10 && r.left < R.right - 10; });
    if (!vis.length) return;
    const lab = x => { const q = parse(x); return cap(MON[q.getMonth()]) + ' ' + q.getFullYear(); };
    const f = lab(vis[0].dataset.d), l = lab(vis[vis.length - 1].dataset.d);
    ml.textContent = f === l ? f : f + ' → ' + l;
  };
  box.addEventListener('scroll', () => requestAnimationFrame(paintMon), { passive: true }); paintMon();
  box.onclick = e => { const b = e.target.closest('[data-d]'); if (b) { V.day = b.dataset.d; keepScroll(render); } };
  const gt = $('#gotoday'); if (gt) gt.onclick = () => { V.day = today(); render(); };
  $$('[data-tu]').forEach(b => b.onclick = () => {
    const k = b.dataset.tu, cur = turnsOf(V.day);
    D.dias[V.day] = cur.includes(k) ? cur.filter(x => x !== k) : ['m', 't'].filter(x => x === k || cur.includes(x));
    save(); keepScroll(render);
  });
  $$('[data-open]').forEach(b => b.onclick = () => { D.dias[V.day] = b.dataset.open.split(''); save(); keepScroll(render); });
  $$('[data-free]').forEach(li => li.onclick = () => V.moving ? moveCita(V.day, li.dataset.free) : newCita(V.day, li.dataset.free));
  const mx = $('#mvx'); if (mx) mx.onclick = () => { V.moving = null; keepScroll(render); };
  $$('[data-c]').forEach(li => li.onclick = () => { if (!li.dataset.swiped) editCita(li.dataset.c); });
  if (!bindSwipe.done) { bindSwipe.done = true; bindSwipe($('#main')); }
  $('#wkbtn').onclick = weekDlg;
  const px = $('#pfx'); if (px) px.onclick = () => { V.prefill = null; keepScroll(render); };
  const ns = $('#nosh'); if (ns) ns.onclick = () => V.moving ? moveCita(V.day, '') : newCita(V.day, '');
  $('#cerrar').onclick = () => {
    const n = D.citas.filter(c => c.fecha === V.day).length;
    if (!turnsOf(V.day).length) return;
    const go = () => { D.dias[V.day] = []; save(); keepScroll(render); toast('Día cerrado: no se pueden dar citas'); };
    if (n) ask(`Este día ya tiene <b>${n} ${n === 1 ? 'cita' : 'citas'}</b>. Si lo cierras, las citas se quedan (no se borran) pero no se podrán dar más. ¿Cerrarlo?`, 'Cerrar el día', go); else go();
  };
}
function keepScroll(fn) { const y = scrollY; fn(); scrollTo(0, y); }
function durSeg(max, cur) { return `<div class="seg" id="dur">${[20, 40, 60].map(n => `<button type="button" data-n="${n}" class="${n === cur ? 'on' : ''}" ${n > max ? 'disabled' : ''}>${n} min</button>`).join('')}</div>`; }
// crea una ficha con el nombre y el teléfono escritos en la cita
function newPatFromText(tx) {
  const tel = (tx.match(/[\d ]{9,}/) || [''])[0].trim();
  const nombre = tx.replace(/[\d ]{9,}/, ' ').replace(/\b[ph]\d+\b/i, '').replace(/\s+/g, ' ').trim();
  const np = { id: uid(), num: Math.max(0, ...D.pacientes.map(x => x.num)) + 1, nombre: nombre ? cap(nombre) : 'Paciente nuevo', anio: null, tel, alergias: '', antecedentes: '', medicacion: '', visitas: [], marcas: [] };
  D.pacientes.push(np); return np;
}
// Cambiar una cita de día u hora: se elige en la agenda igual que al dar cita (solo huecos libres de días abiertos)
function moveCita(d, hm) {
  const c = D.citas.find(x => x.id === V.moving); V.moving = null; if (!c) return keepScroll(render);
  const prev = { fecha: c.fecha, hora: c.hora, dur: c.dur, estado: c.estado, desde: c.desde };
  c.desde = c.desde || `${c.fecha} ${c.hora || ''}`.trim();
  c.fecha = d; c.hora = hm; if (hm) c.dur = Math.min(c.dur || 20, freeFrom(d, hm, c.id) || 20); delete c.estado;
  save(); keepScroll(render);
  toast(`Cita cambiada · ${fmt(d).slice(0, 5)} ${hm || 'sin hora'}`, () => { Object.assign(c, prev); if (prev.estado === undefined) delete c.estado; if (prev.desde === undefined) delete c.desde; save(); keepScroll(render); });
}
function newCita(d, hm) {
  // Una llamada, una o varias personas. La 1ª va en el hueco tocado; cada «+ Otra persona» va seguida de la
  // anterior o, si no cabe, en el siguiente hueco libre del día (se avisa). Cada una con su ficha y duración.
  const P = [{ texto: V.prefill ? V.prefill.texto : '', link: null, nuevo: false, dur: 20, hora: hm, manual: false, warn: '' }];
  const cs0 = citasOf(d), tu = turnsOf(d);
  const overl = (s, du, upto) => cs0.some(c => toMin(c.hora) < s + du && toMin(c.hora) + c.dur > s)
    || P.slice(0, upto).some(q => q.hora && toMin(q.hora) < s + du && toMin(q.hora) + q.dur > s);
  const inTurn = (s, du) => tu.some(k => toMin(TURNOS[k][1]) <= s && s + du <= toMin(TURNOS[k][2]));
  const plan = () => {
    if (!hm) return;
    for (let i = 1; i < P.length; i++) {
      const q = P[i], prev = P[i - 1]; q.warn = '';
      if (q.manual) { if (q.hora && overl(toMin(q.hora), q.dur, i)) q.warn = 'choca'; continue; }
      if (!prev.hora) { q.hora = null; q.warn = 'nohay'; continue; }
      const e = toMin(prev.hora) + prev.dur;
      if (!overl(e, q.dur, i) && (inTurn(e, q.dur) || !inTurn(toMin(prev.hora), prev.dur))) { q.hora = toHM(e); continue; }
      let f = null;
      for (let s = Math.ceil(e / 20) * 20; s + q.dur <= 24 * 60; s += 20) if (inTurn(s, q.dur) && !overl(s, q.dur, i)) { f = s; break; }
      q.hora = f == null ? null : toHM(f); q.warn = f == null ? 'nohay' : 'salto';
    }
  };
  const max0 = hm ? freeFrom(d, hm) : 20;
  const segI = (i, q) => `<div class="seg"${i ? '' : ' id="dur"'} data-di="${i}">${[20, 40, 60].map(n => `<button type="button" data-n="${n}" class="${n === q.dur ? 'on' : ''}" ${!i && n > max0 ? 'disabled' : ''}>${n} min</button>`).join('')}</div>`;
  const WARN = { salto: 'No cabía seguida: la pongo en el siguiente hueco libre.', nohay: 'No queda hueco libre este día: pon la hora a mano.', choca: 'Esa hora ya está ocupada: elige otra.' };
  dlg(`<h2 id="nch">${hm || 'Sin hora'} · ${longDate(d)}</h2>${hm ? '' : '<p class="muted" style="font-size:14px;margin-bottom:8px">Para quien se pasa cuando puede. Ocupa un hueco cuando llegue.</p>'}
    <form id="cf"><div id="pp"></div>
    <button type="button" class="btn full" id="addp" style="margin-top:12px">+ Otra persona</button>
    <div class="acts"><button class="btn" type="button" data-x>Cancelar</button><button class="btn pri" type="submit" id="csv" style="flex:1;min-height:52px;font-size:17px">Guardar cita</button></div></form>`, dl => {
    const pp = dl.querySelector('#pp'), multi = () => P.length > 1;
    const card = p => `<span class="num">P${p.num}</span><span style="flex:1"><b>${esc(p.nombre)}</b>${p.domicilio ? '<span class="dom">🏠 Domicilio</span>' : ''}<br><span class="pmeta">${esc(p.tel || 'sin teléfono')}</span></span>`;
    const blk = i => pp.querySelector(`.pb[data-i="${i}"]`);
    // la hora y el aviso de cada persona (sin repintar los campos, para no perder lo escrito)
    const paintTimes = () => {
      plan();
      P.forEach((q, i) => { const b = blk(i); if (!b) return;
        const ti = b.querySelector('.pth'); if (ti && document.activeElement !== ti) ti.value = q.hora || '';
        const w = b.querySelector('.pw'); if (w) { w.textContent = WARN[q.warn] || ''; w.hidden = !q.warn; w.className = 'pw ' + (q.warn === 'salto' ? 'info' : 'bad'); } });
      dl.querySelector('#csv').textContent = multi() ? `Guardar ${P.length} citas` : 'Guardar cita';
    };
    const paintNs = i => {
      const q = P[i], b = blk(i), ns = b.querySelector('.ns'), ct = b.querySelector('input.ct'), p = q.link && pat(q.link);
      if (p) { ns.innerHTML = `<div class="sugg linked"><button type="button" class="nsx">${card(p)}<span class="lk ok">✓ Vinculada<br><u>quitar</u></span></button></div>`; ns.querySelector('.nsx').onclick = () => { q.link = null; paintNs(i); ct.focus(); }; return; }
      if (q.nuevo) { ns.innerHTML = `<div class="sugg linked"><button type="button" class="nsx"><span class="num">🆕</span><span style="flex:1"><b>Ficha nueva</b><br><span class="pmeta">se crea al guardar</span></span><span class="lk ok">✓<br><u>quitar</u></span></button></div>`; ns.querySelector('.nsx').onclick = () => { q.nuevo = false; paintNs(i); ct.focus(); }; return; }
      const t = ct.value.trim();
      if (t.length < 2) { ns.innerHTML = ''; return; }
      const seen = new Set(), l = [];
      [...suggest(t), ...D.pacientes.filter(x => matches(x, t))].forEach(x => { if (!seen.has(x.id)) { seen.add(x.id); l.push(x); } });
      ns.innerHTML = (l.length ? `<p class="muted" style="font-size:13px;margin:6px 0 0">Toca para vincular a su ficha:</p><div class="sugg">${l.slice(0, 4).map(x => `<button type="button" data-nl="${x.id}">${card(x)}</button>`).join('')}</div>` : '')
        + `<button type="button" class="btn full bigb pri2 nsnew" ${i ? '' : 'id="nsnew"'} style="margin-top:8px">+ Paciente nuevo: ${multi() ? 'crear su ficha al guardar' : 'guardar la cita y crear su ficha'}</button>`;
      ns.querySelectorAll('[data-nl]').forEach(x => { x.onmousedown = e => e.preventDefault(); x.onclick = () => { q.link = x.dataset.nl; paintNs(i); }; });
      ns.querySelector('.nsnew').onclick = () => { if (!ct.value.trim()) return; q.nuevo = true; if (multi()) paintNs(i); else submit(); };
    };
    const paintAll = () => {
      pp.innerHTML = P.map((q, i) => `<div class="pb${multi() ? ' multi' : ''}" data-i="${i}">
        ${multi() ? `<div class="pbh"><b>Persona ${i + 1}</b>${hm ? (i ? `<input type="time" class="pth" step="1200" value="${q.hora || ''}" aria-label="Hora de la persona ${i + 1}">` : `<span class="pt0">${hm}</span>`) : ''}${i ? `<button type="button" class="btn sm del pdel" aria-label="Quitar persona ${i + 1}">✕</button>` : ''}</div>` : ''}
        <input class="ct" ${i ? '' : 'id="ct"'} type="text" placeholder="${i ? 'Nombre, P975 o teléfono de la otra persona' : 'Nombre, P975 o teléfono'}" autocomplete="off" enterkeyhint="done" style="font-size:18px;min-height:54px" value="${esc(q.texto)}">
        <div class="ns"${i ? '' : ' id="ns"'}></div>
        ${hm ? `<label class="f">Duración</label>${segI(i, q)}` : ''}
        <p class="pw" hidden></p></div>`).join('');
      P.forEach((q, i) => {
        const b = blk(i), ct = b.querySelector('input.ct');
        ct.addEventListener('input', () => { q.texto = ct.value; paintNs(i); });
        b.querySelectorAll('.seg button').forEach(x => x.onclick = () => { q.dur = +x.dataset.n; b.querySelectorAll('.seg button').forEach(y => y.classList.toggle('on', y === x)); paintTimes(); });
        const ti = b.querySelector('.pth'); if (ti) ti.onchange = () => { if (ti.value) { q.hora = ti.value; q.manual = true; } else q.manual = false; paintTimes(); };
        const dx = b.querySelector('.pdel'); if (dx) dx.onclick = () => { P.splice(i, 1); paintAll(); };
        paintNs(i);
      });
      paintTimes();
    };
    dl.querySelector('#addp').onclick = () => {
      P.push({ texto: '', link: null, nuevo: false, dur: 20, hora: null, manual: false, warn: '' });
      paintAll(); const b = blk(P.length - 1); b.querySelector('input.ct').focus(); b.scrollIntoView({ block: 'nearest' });
    };
    const submit = () => {
      P.forEach((q, i) => { q.texto = blk(i).querySelector('input.ct').value.trim(); });
      const e0 = P.findIndex(q => !q.texto);
      if (e0 >= 0) { if (e0) toast(`Escribe quién es la persona ${e0 + 1}, o quítala con ✕`); blk(e0).querySelector('input.ct').focus(); return; }
      plan();
      const bad = P.findIndex(q => hm && (!q.hora || q.warn === 'choca'));
      if (bad >= 0) { paintTimes(); toast(`Revisa la hora de la persona ${bad + 1}`); blk(bad).scrollIntoView({ block: 'nearest' }); return; }
      // teléfono de quien llama, para los que no tienen uno propio
      const p0 = P[0].link && pat(P[0].link), tel0 = (P[0].texto.match(/[\d ]{9,}/) || [''])[0].trim() || (p0 && p0.tel) || '';
      const g = multi() ? uid() : null, now = new Date().toISOString(), made = [], news = [];
      P.forEach((q, i) => {
        const c = { id: uid(), fecha: d, hora: hm ? q.hora : null, dur: q.dur, texto: q.texto, pacienteId: null, creada: now };
        if (q.link && pat(q.link)) c.pacienteId = q.link;
        else if (q.nuevo) { const np = newPatFromText(q.texto); c.pacienteId = np.id; news.push(np); }
        else autoLink(c);
        if (g) c.grupo = g;
        const own = /[\d ]{9,}/.test(q.texto) || (c.pacienteId && (pat(c.pacienteId) || {}).tel);
        if (i && !own && tel0) c.tel = tel0;
        D.citas.push(c); made.push(c);
      });
      V.prefill = null; save(); dl.close();
      const undo = () => { D.citas = D.citas.filter(x => !made.includes(x)); save(); keepScroll(render); };
      const msg = made.length > 1 ? `${made.length} citas guardadas · ${made.map(c => c.hora || 'sin hora').join(', ')}` : `Cita guardada · ${hm || 'sin hora'}`;
      if (news.length) {
        withPin(() => { V.pid = news[0].id; V.view = 'edit'; V.tab = 'pac'; V.backToAge = true; render(); scrollTo(0, 0); });
        toast(news.length > 1 ? `${msg}. Completa las fichas nuevas (P${news.map(p => p.num).join(', P')})` : `${made.length > 1 ? msg : 'Cita guardada'}. Completa la ficha P${news[0].num}`);
      } else { keepScroll(render); toast(msg, undo); }
    };
    dl.querySelector('#cf').onsubmit = e => { e.preventDefault(); submit(); };
    paintAll(); setTimeout(() => blk(0).querySelector('input.ct').focus(), 30);
  }, true);
}
function suggest(texto) {
  const dq = digits(texto), words = norm(texto).split(/\s+/).filter(w => w.length > 2 && !/\d/.test(w));
  const hm = /\b[ph](\d+)\b/i.exec(texto);
  return D.pacientes.map(p => {
    let s = 0;
    if (hm && p.num === +hm[1]) s += 10;
    if (dq.length >= 6 && digits(p.tel).includes(dq.slice(-9))) s += 6;
    const n = norm(p.nombre); words.forEach(w => { if (n.split(/\s+/).some(x => x.startsWith(w))) s += 2; });
    return { p, s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map(x => x.p);
}
function editCita(id) {
  const c = D.citas.find(x => x.id === id);
  let dur = c.dur, link = c.pacienteId, est = estadoOf(c) || 'pend';
  const max = c.hora ? freeFrom(c.fecha, c.hora, c.id) : 20;
  dlg(`<h2>${c.hora || 'Sin hora'} · ${longDate(c.fecha)}</h2>
    <label class="f" for="et">Cita</label><input id="et" type="text" value="${esc(c.texto)}" autocomplete="off">

    <label class="f">Ficha del paciente</label><div id="lk"></div>
    ${c.hora ? `<label class="f">Duración</label>${durSeg(max, dur)}` : ''}
    <label class="f">Estado</label><div class="states" id="cst">${[['pend', 'Pendiente'], ['ok', '✓ Atendida'], ['no', 'No vino']].map(([k, l]) => `<button type="button" data-st="${k}" class="${k === est ? 'on ' + k : ''}">${l}</button>`).join('')}</div>
    <p class="muted" style="font-size:13px;margin-top:4px">Normalmente no hace falta: se marca sola al apuntar la visita, o deslizando la cita.</p>
    <div class="acts"><button class="btn del" id="cdel">Borrar cita</button><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="cok">Guardar</button></div>`, dl => {
    const paintLink = () => {
      const p = link && pat(link), box = dl.querySelector('#lk');
      if (p) { box.innerHTML = `<div class="sugg"><button id="opf"><span class="num">P${p.num}</span><span style="flex:1"><b>${esc(p.nombre)}</b>${p.domicilio ? '<span class="dom">🏠 Domicilio</span>' : ''}<br><span class="pmeta">${esc(p.tel)} · abrir ficha</span></span></button></div><button class="btn bigb" id="unl" style="margin-top:8px">Desvincular</button>`;
        box.querySelector('#unl').onclick = () => { link = null; paintLink(); };
        box.querySelector('#opf').onclick = () => { commit(); dl.close(); openPat(p.id); };
        return; }
      const s = suggest(dl.querySelector('#et').value);
      box.innerHTML = (s.length ? '<p class="muted" style="font-size:14px">¿Es alguno de estos?</p>' : '<p class="muted" style="font-size:14px">No encuentro ninguna ficha parecida. Busca otra:</p>') +
        `<div class="sugg">${s.map(p => `<button data-l="${p.id}"><span class="num">P${p.num}</span><span style="flex:1"><b>${esc(p.nombre)}</b>${p.domicilio ? '<span class="dom">🏠 Domicilio</span>' : ''}<br><span class="pmeta">${esc(p.tel)}</span></span></button>`).join('')}</div>
        <input id="ls" type="search" placeholder="Buscar ficha por nombre, número o teléfono" style="margin-top:8px"><div class="sugg" id="lsr"></div>
        <button class="btn full bigb pri2" id="newp" style="margin-top:10px">+ Crear ficha nueva con esta cita</button>`;
      box.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { link = b.dataset.l; paintLink(); });
      const ls = box.querySelector('#ls');
      ls.oninput = () => {
        const r = ls.value.trim() ? D.pacientes.filter(p => matches(p, ls.value)).slice(0, 5) : [];
        box.querySelector('#lsr').innerHTML = r.map(p => `<button data-l="${p.id}"><span class="num">P${p.num}</span><span style="flex:1"><b>${esc(p.nombre)}</b>${p.domicilio ? '<span class="dom">🏠 Domicilio</span>' : ''}<br><span class="pmeta">${esc(p.tel)}</span></span></button>`).join('');
        box.querySelectorAll('#lsr [data-l]').forEach(b => b.onclick = () => { link = b.dataset.l; paintLink(); });
      };
      box.querySelector('#newp').onclick = () => {
        const tx = dl.querySelector('#et').value, tel = (tx.match(/[\d ]{9,}/) || [''])[0].trim();
        const nombre = tx.replace(/[\d ]{9,}/, '').replace(/\b[ph]\d+\b/i, '').trim();
        const np = { id: uid(), num: Math.max(0, ...D.pacientes.map(x => x.num)) + 1, nombre: nombre || 'Paciente nuevo', anio: null, tel, alergias: '', antecedentes: '', medicacion: '', visitas: [], marcas: [] };
        D.pacientes.push(np); link = np.id; commit(); dl.close(); withPin(() => { V.pid = np.id; V.view = 'edit'; V.tab = 'pac'; render(); }); toast(`Ficha P${np.num} creada: complétala`);
      };
    };
    paintLink();
    dl.querySelector('#et').oninput = () => { if (!link) paintLink(); };
    dl.querySelectorAll('#dur button').forEach(b => b.onclick = () => { dur = +b.dataset.n; dl.querySelectorAll('#dur button').forEach(x => x.classList.toggle('on', x === b)); });
    dl.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { est = b.dataset.st; dl.querySelectorAll('[data-st]').forEach(x => x.className = x === b ? 'on ' + est : ''); });
    const est0 = est;
    const commit = () => { c.texto = dl.querySelector('#et').value.trim() || c.texto; c.dur = dur; c.pacienteId = link || null; if (est !== est0) c.estado = est; save(); };
    // «Cambiar día/hora» en la franja de arriba (la de «Ocultar teclado»), siempre visible
    const kb = dl.querySelector('.kb'); kb.classList.add('keep');
    kb.insertAdjacentHTML('afterbegin', '<button type="button" class="btn sm" id="cmv">📅 Cambiar día/hora</button><button type="button" class="btn sm" id="cjus">📄 Justificante</button>');
    dl.querySelector('#cmv').onclick = () => { commit(); dl.close(); V.moving = c.id; V.prefill = null; V.tab = 'age'; render(); scrollTo(0, 0); };
    dl.querySelector('#cok').onclick = () => { commit(); dl.close(); keepScroll(render); toast('Cita guardada'); };
    dl.querySelector('#cjus').onclick = () => { commit(); dl.close(); keepScroll(render); justDlg(c); };
    dl.querySelector('#cdel').onclick = () => { dl.close(); const i = D.citas.indexOf(c); D.citas.splice(i, 1); save(); keepScroll(render); toast('Cita borrada', () => { D.citas.push(c); save(); keepScroll(render); }); };
  }, true);
}
function weekDlg() {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const s = JSON.parse(JSON.stringify(D.semana));
  dlg(`<h2>Semana tipo</h2><p class="muted" style="font-size:14px;margin-bottom:10px">Los turnos que se abren solos cada semana. Cualquier día lo puedes cambiar en la agenda con un toque.</p>
    <div class="wk" id="wk"></div>
    <div class="acts"><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="wok">Guardar</button></div>`, d => {
    const paint = () => {
      d.querySelector('#wk').innerHTML = order.map(i => `<span>${DOW[i]}</span>${['m', 't'].map(k => `<button class="turn ${(s[i] || []).includes(k) ? 'on' : ''}" data-i="${i}" data-k="${k}">${TURNOS[k][0]}</button>`).join('')}<button class="turn cerr ${(s[i] || []).length ? '' : 'on'}" data-i="${i}" data-k="x">Cerrado</button>`).join('');
      d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = b.dataset.i, k = b.dataset.k, c = s[i] || []; s[i] = k === 'x' ? [] : c.includes(k) ? c.filter(x => x !== k) : ['m', 't'].filter(x => x === k || c.includes(x)); paint(); });
    };
    paint();
    d.querySelector('#wok').onclick = () => { D.semana = s; save(); d.close(); keepScroll(render); toast('Semana tipo guardada'); };
  });
}


/* ======= CAJA: lo cobrado por día, semana o mes ======= */
function cajaRange() {
  const r = V.cajaRef, d = parse(r);
  if (V.cajaMode === 'd') return [r, r, cap(longDate(r)) + (r === today() ? ' · hoy' : '')];
  if (!['d', 'm', 'q'].includes(V.cajaMode)) V.cajaMode = 'd';
  if (V.cajaMode === 'q') { const q = Math.floor(d.getMonth() / 3), a = iso(new Date(d.getFullYear(), q * 3, 1)), b = iso(new Date(d.getFullYear(), q * 3 + 3, 0)); return [a, b, `${['1er', '2º', '3er', '4º'][q]} trimestre ${d.getFullYear()} (${MON[q * 3].slice(0, 3)}–${MON[q * 3 + 2].slice(0, 3)})`]; }
  const a = iso(new Date(d.getFullYear(), d.getMonth(), 1)), b = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  return [a, b, cap(MON[d.getMonth()]) + ' ' + d.getFullYear()];
}
function cajaRows(a, b) {
  const rows = [];
  D.pacientes.forEach(p => p.visitas.forEach(v => {
    if (v.fecha < a || v.fecha > b) return;
    Object.entries(v.cobros || {}).forEach(([k, n]) => { if (n) rows.push({ fecha: v.fecha, p, vid: v.id, concepto: conName(k, v), importe: n }); });
    if (v.pagoPap) rows.push({ fecha: v.fecha, p, vid: v.id, concepto: 'Papilomas', importe: v.pagoPap });
  }));
  return rows.sort((x, y) => x.fecha.localeCompare(y.fecha) || x.p.nombre.localeCompare(y.p.nombre));
}
function cajaData() {
  const [a, b, title] = cajaRange(), rows = cajaRows(a, b);
  const total = r2(rows.reduce((s, r) => s + r.importe, 0)), visits = new Set(rows.map(r => r.vid)).size;
  const by = {}; rows.forEach(r => by[r.concepto] = r2((by[r.concepto] || 0) + r.importe));
  const conc = Object.entries(by).sort((x, y) => y[1] - x[1]);
  const days = {}; rows.forEach(r => days[r.fecha] = r2((days[r.fecha] || 0) + r.importe));
  let pend = 0, npend = 0; D.pacientes.forEach(p => (p.paps || []).forEach(pp => { const l = papLeft(p, pp); if (l > 0) { pend += l; npend++; } }));
  return { a, b, title, rows, total, visits, conc, days, pend: r2(pend), npend };
}
function cajaHTML() {
  const c = cajaData(), max = Math.max(1, ...c.conc.map(x => x[1]));
  return `<div class="seg cseg">${[['d', 'Día'], ['m', 'Mes'], ['q', 'Trimestre']].map(([k, l]) => `<button data-cm="${k}" class="${V.cajaMode === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="cnav"><button class="btn" data-cn="-1" aria-label="Anterior">‹</button><h2>${esc(c.title)}</h2><button class="btn" data-cn="1" aria-label="Siguiente">›</button></div>
    ${V.cajaRef !== today() ? '<p style="text-align:center;margin:-4px 0 10px"><button class="btn sm" id="ctoday">Volver a hoy</button></p>' : ''}
    <div class="kpis"><div class="card"><small>Cobrado</small><b>${eur(c.total)}</b></div><div class="card"><small>Visitas cobradas</small><b>${c.visits}</b></div>
      <div class="card"><small>Papilomas pendiente</small><b class="${c.pend ? 'red' : ''}">${eur(c.pend)}</b><small>${c.npend} ${c.npend === 1 ? 'paciente' : 'pacientes'}, de todo el tiempo</small></div></div>
    ${c.rows.length ? `<section class="card"><h2>Por concepto</h2>${c.conc.map(([k, n]) => `<div class="cbar"><span>${k === 'Domicilios' ? '🏠 ' : ''}${esc(k)}</span><span class="bar"><i style="width:${n / max * 100}%"></i></span><b>${eur(n)}</b></div>`).join('')}</section>
    <section class="card"><h2>Detalle</h2><ul class="cdet">${c.rows.map(r => `<li data-p="${r.p.id}">${V.cajaMode !== 'd' ? `<span class="d">${fmt(r.fecha).slice(0, 5)}</span>` : ''}<span class="x"><b>${esc(r.p.nombre)}</b> <span class="muted">P${r.p.num}</span><br><span class="muted">${esc(r.concepto)}</span></span><b>${eur(r.importe)}</b></li>`).join('')}</ul></section>`
      : `<p class="empty card">No hay nada cobrado ${V.cajaMode === 'd' ? 'este día' : V.cajaMode === 'q' ? 'este trimestre' : 'este mes'}.</p>`}
    <div class="row" style="margin-top:4px"><button class="btn pri" id="xls" style="flex:1">Descargar Excel</button><button class="btn pri" id="pdf" style="flex:1">Informe PDF</button></div>
    <p class="note" style="margin-top:10px">Lo cobrado sale de lo apuntado en «Cobro de hoy» de cada visita. Para corregir un importe, abre la visita en la ficha.</p>`;
}
function bindCaja() {
  $('#lockb').onclick = lockNow;
  $$('[data-cm]').forEach(b => b.onclick = () => { V.cajaMode = b.dataset.cm; render(); });
  $$('[data-cn]').forEach(b => b.onclick = () => {
    const n = +b.dataset.cn, d = parse(V.cajaRef);
    if (V.cajaMode === 'd') V.cajaRef = addDays(V.cajaRef, n);
    else if (V.cajaMode === 'q') V.cajaRef = iso(new Date(d.getFullYear(), d.getMonth() + 3 * n, 1));
    else V.cajaRef = iso(new Date(d.getFullYear(), d.getMonth() + n, 1));
    render();
  });
  const ct = $('#ctoday'); if (ct) ct.onclick = () => { V.cajaRef = today(); render(); };
  $$('.cdet [data-p]').forEach(li => li.onclick = () => openPat(li.dataset.p));
  $('#xls').onclick = cajaExcel;
  $('#pdf').onclick = cajaPDF;
  loadPDF().catch(() => { });   // se prepara antes para que el botón responda al instante
}
const cajaName = c => 'Caja ' + (c.a === c.b ? c.a : c.a + ' a ' + c.b);
function loadXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'xlsx.mini.min.js'; s.onload = () => ok(window.XLSX); s.onerror = () => ko(new Error('No se pudo cargar')); document.head.appendChild(s); });
}
async function cajaExcel() {
  let X; try { X = await loadXLSX(); } catch { return toast('No se pudo preparar el Excel. Comprueba la conexión.'); }
  const c = cajaData();
  const res = [['Caja', c.title], [], ['Concepto', 'Importe (€)'], ...c.conc.map(([k, n]) => [k, n]), ['TOTAL', c.total], [], ['Visitas cobradas', c.visits], ['Papilomas pendiente de cobro (todo el tiempo)', c.pend]];
  if (c.a !== c.b) res.push([], ['Día', 'Importe (€)'], ...Object.entries(c.days).sort().map(([d, n]) => [fmt(d), n]));
  const det = [['Fecha', 'Nº paciente', 'Paciente', 'Concepto', 'Importe (€)'], ...c.rows.map(r => [fmt(r.fecha), 'P' + r.p.num, r.p.nombre, r.concepto, r.importe])];
  const wb = X.utils.book_new(), s1 = X.utils.aoa_to_sheet(res), s2 = X.utils.aoa_to_sheet(det);
  s1['!cols'] = [{ wch: 44 }, { wch: 14 }]; s2['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 30 }, { wch: 16 }, { wch: 12 }];
  X.utils.book_append_sheet(wb, s1, 'Resumen'); X.utils.book_append_sheet(wb, s2, 'Detalle');
  X.writeFile(wb, cajaName(c) + '.xlsx');
}
/* --- informe PDF: se crea un PDF de verdad (funciona también en la app instalada en el iPhone) --- */
function loadScript(src, glob) {
  if (glob()) return Promise.resolve(glob());
  if (!loadScript.p) loadScript.p = {};
  return loadScript.p[src] = loadScript.p[src] || new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(glob()); s.onerror = () => { delete loadScript.p[src]; ko(new Error('No se pudo cargar')); }; document.head.appendChild(s); });
}
const loadPDF = () => loadScript('jspdf.umd.min.js', () => window.jspdf && window.jspdf.jsPDF);
function logoPNG() {
  return new Promise(ok => {
    const img = new Image(), c = document.createElement('canvas'); c.width = c.height = 256;
    img.onload = () => { const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(0, 0, 256, 256, 56) : g.rect(0, 0, 256, 256); g.fill(); g.drawImage(img, 16, 16, 224, 224); ok(c.toDataURL('image/png')); };
    img.onerror = () => ok(null);
    img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${LOGO}</svg>`);
  });
}
const PAL = ['#1f3c9e', '#79c21f', '#e65100', '#8e24aa', '#00897b', '#c2185b', '#b8860b', '#3949ab', '#5d4037', '#00acc1'];
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
async function cajaPDF() {
  const btn = $('#pdf'); if (btn) { btn.disabled = true; btn.textContent = 'Preparando…'; }
  const reset = () => { const b = $('#pdf'); if (b) { b.disabled = false; b.textContent = 'Informe PDF'; } };
  let J; try { J = await loadPDF(); } catch { reset(); return toast('No se pudo preparar el PDF. Comprueba la conexión.'); }
  const c = cajaData(), logo = await logoPNG();
  const doc = new J({ unit: 'mm', format: 'a4' }), PW = 210, PH = 297, M = 14, CW = PW - 2 * M;
  const fill = h => doc.setFillColor(...hex(h)), ink = h => doc.setTextColor(...hex(h)), draw = h => doc.setDrawColor(...hex(h));
  const font = (sz, st = 'normal') => { doc.setFont('helvetica', st); doc.setFontSize(sz); };
  const E = n => eur(n).replace(/ /g, ' ');
  // cabecera
  fill('#1f3c9e'); doc.rect(0, 0, PW, 38, 'F'); fill('#79c21f'); doc.rect(0, 38, PW, 1.6, 'F');
  if (logo) doc.addImage(logo, 'PNG', M, 8, 22, 22);
  ink('#ffffff'); font(21, 'bold'); doc.text('Informe de caja', M + 28, 18);
  font(12.5); doc.text(c.title, M + 28, 26);
  font(9); doc.text('Clínica podológica', PW - M, 15, { align: 'right' }); doc.text('Generado el ' + fmt(today()), PW - M, 21, { align: 'right' });
  let y = 48;
  // tarjetas
  const media = c.visits ? r2(c.total / c.visits) : 0;
  const K = [['COBRADO', E(c.total), '#1f3c9e', '#e6ebfa'], ['VISITAS COBRADAS', String(c.visits), '#141a33', '#f1f3f9'], ['MEDIA POR VISITA', E(media), '#141a33', '#f1f3f9'], ['PAPILOMAS PENDIENTE', E(c.pend), c.pend ? '#c62828' : '#141a33', c.pend ? '#fdecec' : '#f1f3f9']];
  const kw = (CW - 3 * 4) / 4;
  K.forEach(([l, v, col, bg], i) => {
    const x = M + i * (kw + 4); fill(bg); doc.roundedRect(x, y, kw, 25, 3, 3, 'F');
    ink('#59627f'); font(7.5, 'bold'); doc.text(l, x + kw / 2, y + 7, { align: 'center' });
    ink(col); font(i === 0 ? 17 : 15, 'bold'); doc.text(v, x + kw / 2, y + 17, { align: 'center' });
  });
  font(7.5); ink('#59627f'); doc.text(`Pendiente de papilomas: ${c.npend} ${c.npend === 1 ? 'paciente' : 'pacientes'}, contando todo el tiempo.`, PW - M, y + 30, { align: 'right' });
  y += 38;
  const sec = t => { ink('#141a33'); font(13, 'bold'); doc.text(t, M, y); fill('#79c21f'); doc.rect(M, y + 2, 14, 1, 'F'); y += 9; };
  const need = h => { if (y + h > PH - 16) { doc.addPage(); y = 18; } };
  if (!c.rows.length) { ink('#59627f'); font(12); doc.text('No hay nada cobrado en este periodo.', PW / 2, y + 10, { align: 'center' }); y += 20; }
  else {
    // por concepto
    sec('Por concepto');
    const max = Math.max(...c.conc.map(x => x[1])), bx = M + 42, bw = CW - 42 - 46;
    c.conc.forEach(([k, n], i) => {
      need(9); const col = k === 'Papilomas' ? '#d32f2f' : PAL[i % PAL.length];
      ink('#141a33'); font(10.5, 'bold'); doc.text(doc.splitTextToSize(k, 40)[0], M, y + 4.2);
      fill('#eef1f8'); doc.roundedRect(bx, y, bw, 6, 3, 3, 'F'); fill(col); doc.roundedRect(bx, y, Math.max(6, bw * n / max), 6, 3, 3, 'F');
      font(10.5, 'bold'); doc.text(E(n), PW - M - 14, y + 4.2, { align: 'right' });
      ink('#59627f'); font(9); doc.text(Math.round(n / c.total * 100) + '%', PW - M, y + 4.2, { align: 'right' });
      y += 9;
    });
    draw('#dbe0ee'); doc.setLineWidth(.3); doc.line(M, y, PW - M, y); y += 5.5;
    ink('#141a33'); font(11, 'bold'); doc.text('Total', M, y); doc.text(E(c.total), PW - M - 14, y, { align: 'right' }); y += 10;
    // por día (semana o mes)
    if (c.a !== c.b) {
      const qm = V.cajaMode === 'q';
      need(62); sec(qm ? 'Cada mes del trimestre' : 'Cada día del mes');
      const days = []; for (let d = c.a; d <= c.b; d = addDays(d, 1)) days.push(d);
      const bars = qm ? [0, 1, 2].map(k => { const m0 = parse(c.a); const mm = new Date(m0.getFullYear(), m0.getMonth() + k, 1); const key = iso(mm).slice(0, 7); return { lab: cap(MON[mm.getMonth()]), n: r2(days.filter(x => x.startsWith(key)).reduce((t, x) => t + (c.days[x] || 0), 0)) }; })
        : days.map(x => ({ lab: String(parse(x).getDate()), n: c.days[x] || 0 }));
      const ch = 40, top = y, base = y + ch, cw2 = CW / bars.length, dm = Math.max(1, ...bars.map(b => b.n));
      draw('#dbe0ee'); doc.setLineWidth(.2); [0, .5, 1].forEach(f => doc.line(M, base - ch * f, PW - M, base - ch * f));
      ink('#59627f'); font(6.5); doc.text(E(dm), M, top - 1);
      const few = bars.length <= 7;
      bars.forEach((b, i) => {
        const n = b.n, x = M + i * cw2, h = ch * n / dm;
        if (n) { fill('#1f3c9e'); doc.rect(x + cw2 * (few ? .3 : .18), base - h, cw2 * (few ? .4 : .64), h, 'F'); }
        if (n && few) { ink('#141a33'); font(9, 'bold'); doc.text(E(n), x + cw2 / 2, base - h - 1.5, { align: 'center' }); }
        ink('#59627f'); font(few ? 9 : 6.5); doc.text(b.lab, x + cw2 / 2, base + 4, { align: 'center' });
      });
      y = base + 12;
      if (Object.keys(c.days).length) {
        const best = Object.entries(c.days).sort((a, b) => b[1] - a[1])[0], nd = Object.keys(c.days).length;
        ink('#59627f'); font(9); doc.text(`Días con cobros: ${nd} · media por día trabajado: ${E(r2(c.total / nd))} · mejor día: ${cap(longDate(best[0]))} (${E(best[1])})`, M, y - 4); y += 4;
      }
    }
  }
  // papilomas pendientes
  const pend = []; D.pacientes.forEach(p => (p.paps || []).forEach(pp => { const l = papLeft(p, pp); if (l > 0) pend.push({ p, pp, l, paid: papPaid(p, pp) }); }));
  if (pend.length) {
    need(24); sec('Papilomas pendientes de cobro');
    pend.sort((a, b) => b.l - a.l).forEach(({ p, pp, l, paid }) => {
      need(8); ink('#141a33'); font(10, 'bold'); doc.text(`P${p.num}  ${p.nombre}`, M, y);
      font(9); ink('#59627f'); doc.text(`${pp.cerrado ? 'curado' : 'en curso'} · pagado ${E(paid)} de ${E(pp.total)}`, M + 95, y);
      ink('#c62828'); font(10, 'bold'); doc.text('quedan ' + E(l), PW - M, y, { align: 'right' }); y += 6.5;
    });
    y += 4;
  }
  // detalle
  if (c.rows.length) {
    need(24); sec('Detalle de cobros');
    const cols = [[M + 2, 'Fecha'], [M + 26, 'Nº'], [M + 44, 'Paciente'], [M + 120, 'Concepto'], [PW - M - 2, 'Importe']];
    const head = () => { fill('#1f3c9e'); doc.rect(M, y - 4.6, CW, 7, 'F'); ink('#ffffff'); font(9, 'bold'); cols.forEach(([x, t], i) => doc.text(t, x, y, i === 4 ? { align: 'right' } : {})); y += 7; };
    head();
    c.rows.forEach((r, i) => {
      if (y + 6 > PH - 16) { doc.addPage(); y = 18; head(); }
      if (i % 2) { fill('#f4f6fb'); doc.rect(M, y - 4.4, CW, 6.6, 'F'); }
      ink('#141a33'); font(9);
      doc.text(fmt(r.fecha), cols[0][0], y); doc.text('P' + r.p.num, cols[1][0], y);
      doc.text(doc.splitTextToSize(r.p.nombre, 74)[0], cols[2][0], y); doc.text(doc.splitTextToSize(r.concepto, 44)[0], cols[3][0], y);
      font(9, 'bold'); doc.text(E(r.importe), cols[4][0], y, { align: 'right' }); y += 6.6;
    });
    draw('#141a33'); doc.setLineWidth(.5); doc.line(M, y - 3.6, PW - M, y - 3.6); y += 2;
    ink('#141a33'); font(11, 'bold'); doc.text('Total', M + 2, y); doc.text(E(c.total), PW - M - 2, y, { align: 'right' });
  }
  // pie de página
  const np = doc.getNumberOfPages();
  for (let i = 1; i <= np; i++) { doc.setPage(i); ink('#9aa2bd'); font(8); doc.text(`Informe de caja · ${c.title}`, M, PH - 8); doc.text(`Página ${i} de ${np}`, PW - M, PH - 8, { align: 'right' }); }
  const name = cajaName(c) + '.pdf', blob = doc.output('blob');
  reset(); sharePDF(blob, name);
}
// En el móvil abre el menú de compartir (guardar en Archivos, imprimir, WhatsApp, correo…). En el ordenador lo descarga.
async function sharePDF(blob, name, what = 'Informe') {
  const file = new File([blob], name, { type: 'application/pdf' });
  const mobile = matchMedia('(pointer:coarse)').matches;
  if (mobile && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
    // si el navegador pide un toque más, se ofrece un botón
    return dlg(`<h2>${what} listo</h2><p>${esc(name)}</p><div class="acts"><span class="sp"></span><button class="btn" data-x>Cerrar</button><button class="btn pri" id="shr">Compartir o guardar</button></div>`, d => {
      d.querySelector('#shr').onclick = async () => { d.close(); try { await navigator.share({ files: [file], title: name }); } catch (e) { if (e.name !== 'AbortError') dlPDF(blob, name, what); } };
    });
  }
  dlPDF(blob, name, what);
}
function dlPDF(blob, name, what = 'Informe') {
  const u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  toast(what + ' descargado');
}

/* ======= JUSTIFICANTE DE ASISTENCIA: desde la cita, texto editable y PDF para WhatsApp o correo ======= */
const CLINICA = { nombre: 'Clínica El Pie', dir: 'Avd Constitución local, 29500 Álora', tel: '691430741', nif: '45746874N', colg: '1469', podologo: 'Antonio Ángel Fernández Romero', firma: 'Ángel Fernández Romero' };
const JUST_TXT = 'El/la paciente {nombre} ha acudido hoy, {fecha}, a consulta podológica a las {hora}.';
const justFill = (tpl, v) => {
  let t = tpl || JUST_TXT;
  if (!v.hora) t = t.replace(/\s*a las \{hora\}/, '').replace('{hora}', '');
  // si no es de hoy, «hoy, {fecha}» pasa a «el día {fecha}»
  if (v.fecha && v.fecha !== fmt(today())) t = t.replace(/\bhoy,?\s*\{fecha\},?/i, 'el día {fecha}');
  return t.replace(/\{nombre\}/g, v.nombre).replace(/\{fecha\}/g, v.fecha).replace(/\{hora\}/g, v.hora);
};
// Desde la ficha: la cita de hoy (la que esté en curso o la última ya empezada); si no hay, la cita pasada más
// reciente a la que vino; si no, el último día con visita apuntada; y si nada, hoy. Nunca una cita futura.
function justFromPat(p) {
  const t = today(), now = toHM(new Date().getHours() * 60 + new Date().getMinutes());
  const mine = D.citas.filter(c => c.pacienteId === p.id && estadoOf(c) !== 'no');
  const hoy = mine.filter(c => c.fecha === t).sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
  const cur = hoy.filter(c => !c.hora || c.hora <= now).pop() || hoy[0];
  const past = mine.filter(c => c.fecha < t).sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || ''))).pop();
  const c = cur || past;
  const lv = lastVisit(p);
  if (c && !(lv && lv > c.fecha)) return justDlg(c, p);
  justDlg({ fecha: lv || t, hora: '', texto: p.nombre }, p);
}
function justDlg(c, pp) {
  const p = pp || (c.pacienteId && pat(c.pacienteId));
  const nom0 = p ? p.nombre : c.texto.replace(/[\d ]{9,}/, '').replace(/\b[ph]\d+\b/i, '').trim();
  dlg(`<h2>Justificante de asistencia</h2>
    <label class="f" for="jn">Paciente</label><input id="jn" type="text" value="${esc(nom0)}" autocomplete="off">
    <div class="row" style="gap:10px"><div style="flex:1"><label class="f" for="jf">Fecha</label><input id="jf" type="date" value="${c.fecha}"></div>
      <div style="flex:1"><label class="f" for="jh">Hora</label><input id="jh" type="time" value="${c.hora || ''}"></div></div>
    <label class="f" for="jt">Texto del justificante</label><textarea id="jt" rows="5"></textarea>
    <label class="chk" style="margin-top:8px;display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" id="jdef"> Usar este texto a partir de ahora</label>
    <p class="muted" style="font-size:13px;margin-top:6px">Al compartir se crea el PDF y se abre el menú del teléfono: elige WhatsApp o correo y el contacto.</p>
    <div class="acts"><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="jok">Compartir PDF</button></div>`, d => {
    const q = x => d.querySelector(x), vals = () => ({ nombre: q('#jn').value.trim(), fecha: q('#jf').value ? fmt(q('#jf').value) : '', hora: q('#jh').value });
    let touched = false;
    const regen = () => { if (!touched) q('#jt').value = justFill(D.justTxt, vals()); };
    regen();
    q('#jt').oninput = () => { touched = true; };
    ['#jn', '#jf', '#jh'].forEach(x => q(x).oninput = regen);
    q('#jok').onclick = async () => {
      const v = vals(), txt = q('#jt').value.trim();
      if (!v.nombre || !txt) return toast('Falta el nombre o el texto');
      if (q('#jdef').checked) {
        let t = txt; [['nombre', v.nombre], ['fecha', v.fecha], ['hora', v.hora]].forEach(([k, x]) => { if (x) t = t.split(x).join('{' + k + '}'); });
        D.justTxt = t; save();
      }
      const b = q('#jok'); b.disabled = true; b.textContent = 'Preparando…';
      try { await justPDF(v, txt); d.close(); }
      catch { b.disabled = false; b.textContent = 'Compartir PDF'; toast('No se pudo preparar el PDF. Comprueba la conexión.'); }
    };
  });
}
async function justPDF(v, txt) {
  const J = await loadPDF(), logo = await logoPNG();
  const doc = new J({ unit: 'mm', format: 'a4' }), L = 25, W = 160, K = CLINICA;
  doc.setTextColor(20, 26, 51);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(26); doc.text(K.nombre, L, 34);
  doc.setFontSize(10);
  [K.dir, `Telf: ${K.tel}   NIF: ${K.nif}`, `Nº Colg: ${K.colg}`, `Podólogo: ${K.podologo}`].forEach((t, i) => doc.text(t, L, 42 + i * 5));
  if (logo) doc.addImage(logo, 'PNG', 150, 20, 32, 32);
  doc.setDrawColor(20, 26, 51); doc.setLineWidth(0.7); doc.line(L, 74, L + W, 74); doc.line(L, 88, L + W, 88);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text('Justificante Podológico', 105, 83.5, { align: 'center' });
  // texto con el nombre, la fecha y la hora en negrita, partido en líneas
  doc.setFontSize(11.5);
  const marks = [v.nombre, v.fecha, v.hora].filter(Boolean);
  const words = [];
  txt.split(/\n/).forEach((para, pi) => {
    if (pi) words.push({ br: true });
    let rest = para; const segs = [];
    while (rest) {
      let at = -1, m = '';
      marks.forEach(x => { const i = rest.indexOf(x); if (i >= 0 && (at < 0 || i < at)) { at = i; m = x; } });
      if (at < 0) { segs.push([rest, false]); break; }
      if (at) segs.push([rest.slice(0, at), false]);
      segs.push([m, true]); rest = rest.slice(at + m.length);
    }
    segs.forEach(([t, bold]) => t.split(/(\s+)/).forEach(w => { if (w) words.push({ w, bold }); }));
  });
  let x = L, y = 104; const lh = 6.2;
  words.forEach(o => {
    if (o.br) { x = L; y += lh; return; }
    if (/^\s+$/.test(o.w)) { if (x > L) x += doc.setFont('helvetica', 'normal').getTextWidth(' '); return; }
    doc.setFont('helvetica', o.bold ? 'bold' : 'normal');
    const w = doc.getTextWidth(o.w);
    if (x + w > L + W && x > L) { x = L; y += lh; }
    doc.text(o.w, x, y); x += w;
  });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11.5);
  const fy = Math.max(y + 40, 190);
  doc.text('Atentamente', L, fy); doc.text(K.firma, L, fy + 6); doc.text('Colg. ' + K.colg, L, fy + 12);
  const name = `Justificante ${v.nombre} ${v.fecha.replace(/\//g, '-')}.pdf`.replace(/[\\/:*?"<>|]/g, '');
  await sharePDF(doc.output('blob'), name, 'Justificante');
}

/* ======= PIN: solo para abrir fichas. La agenda y el vínculo de citas funcionan sin PIN ======= */
const LOCK_MIN = 10;
// El PIN se pide una vez al día en cada dispositivo (decisión de David). «Bloquear» lo vuelve a pedir.
const unlockToday = () => { V.unlocked = true; try { localStorage.setItem('unlDay', today()); } catch { } };
const unlockedToday = () => { try { return localStorage.getItem('unlDay') === today(); } catch { return false; } };
function lockNow() { V.unlocked = false; try { localStorage.removeItem('unlDay'); } catch { } if (V.tab === 'pac') V.view = 'list'; if (V.tab === 'caja') V.tab = 'age'; V.seg = 'all'; render(); toast('Fichas y caja bloqueadas'); }
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { V.lastAct = Date.now(); }, { passive: true }));
setInterval(() => { if (V.unlocked && !editing() && !unlockedToday()) { V.unlocked = false; V.seg = 'all'; const wc = V.tab === 'caja'; if (wc) V.tab = 'age'; if ((V.tab === 'pac' || wc) && V.screen === 'app') { if (V.tab === 'pac') V.view = 'list'; render(); } } }, 20000);
const keypad = () => `<div class="dots" id="dots"></div><div class="err" id="pinerr" style="text-align:center"></div>
  <div class="pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}" aria-label="${k === '⌫' ? 'Borrar' : k}">${k}</button>`).join('')}</div>`;
// Conecta un teclado numérico de 4 cifras; onDone(code) se llama al completar
function bindKeypad(root, onDone) {
  let code = '';
  const paint = () => { root.querySelector('#dots').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < code.length ? 'on' : ''}"></i>`).join(''); };
  const press = k => { if (k === '⌫') code = code.slice(0, -1); else if (code.length < 4) code += k; paint(); if (code.length === 4) { const c = code; code = ''; setTimeout(paint, 200); onDone(c); } };
  paint();
  root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => press(b.dataset.k));
  return press;
}
async function checkPin(code) { return !!D.pin && (await Crypto.pinHash(code, D.pin.salt)) === D.pin.hash; }
async function storePin(code) {
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  D.pin = { salt, hash: await Crypto.pinHash(code, salt) }; save();
}
function withPin(fn) {
  if (V.unlocked) return fn();
  if (!D.pin) return setPinDlg(fn);
  dlg(`<h2>PIN para ver las fichas</h2><p class="muted" style="font-size:14px">Solo se pide una vez al día. La agenda no lo necesita.</p>
    ${keypad()}<div class="acts"><button class="btn sm" id="forgot" type="button">He olvidado el PIN</button><span class="sp"></span><button class="btn" data-x>Cancelar</button></div>`, d => {
    const press = bindKeypad(d, async c => {
      if (await checkPin(c)) { unlockToday(); d.close(); fn(); }
      else d.querySelector('#pinerr').textContent = 'PIN incorrecto';
    });
    d.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('⌫'); });
    d.querySelector('#forgot').onclick = () => { d.close(); resetPin(); };
  });
}
// Crear o cambiar el PIN (se escribe dos veces)
function setPinDlg(after, title = 'Crea tu PIN') {
  let first = null;
  dlg(`<h2>${esc(title)}</h2><p class="muted" style="font-size:14px" id="pmsg">4 cifras. Se pedirá solo al abrir las fichas de los pacientes. Si lo olvidas, lo cambias entrando con tu cuenta de Google.</p>
    ${keypad()}<div class="acts"><span class="sp"></span><button class="btn" data-x>Cancelar</button></div>`, d => {
    const press = bindKeypad(d, async c => {
      if (!first) { first = c; d.querySelector('#pmsg').textContent = 'Repítelo para confirmar.'; d.querySelector('#pinerr').textContent = ''; return; }
      if (c !== first) { first = null; d.querySelector('#pmsg').textContent = 'No coincidían. Escríbelo otra vez.'; return; }
      await storePin(c); unlockToday(); d.close(); toast('PIN guardado'); after && after();
    });
    d.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('⌫'); });
  });
}
function resetPin() {
  ask('Para poner un PIN nuevo, vuelve a entrar con tu cuenta de Google. Tus datos no se tocan.', 'Entrar con Google', async () => { await flushNow(); Auth.login('resetpin', Store.email); });
}
/* ======= estado de la copia en Drive (botón de la cabecera) ======= */
function paintSync() {
  const b = $('#syncb'); if (!b) return;
  let t, cls;
  if (Store.state === 'syncing') { t = '↻ Guardando'; cls = ''; }
  else if (localStorage.getItem('needLogin')) { t = '⚠ Conectar'; cls = 'warn'; }
  else if (Store.state === 'auth' || !Auth.get()) { t = Store.dirty ? '↻ Pendiente' : '✓ Drive'; cls = Store.dirty ? '' : 'ok'; }
  else if (Store.state === 'error') { t = '⚠ Sin conexión'; cls = 'warn'; }
  else if (Store.dirty) { t = '↻ Pendiente'; cls = ''; }
  else { t = '✓ Drive'; cls = 'ok'; }
  b.textContent = t; b.className = cls;
}
Store.on(paintSync);
const hhmm = ts => { const d = new Date(ts); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
function accountDlg() {
  const tok = !!Auth.get(), np = D.pacientes.filter(p => p.prueba).length;
  const st = Store.state === 'error' ? 'No se ha podido conectar con Google Drive. Tus cambios están guardados en este dispositivo y se subirán solos cuando vuelva la conexión.'
    : !tok ? (localStorage.getItem('needLogin') ? 'Google ha cerrado tu sesión. Vuelve a entrar para seguir guardando en Drive. Mientras tanto, todo se guarda en este dispositivo.' : (Store.dirty ? 'Los últimos cambios están guardados en este dispositivo y se subirán a Drive solos la próxima vez que abras la app.' : 'Todo guardado. La conexión con Google se renueva sola al abrir la app.'))
      : Store.dirty ? 'Subiendo los últimos cambios a Drive…' : `Todo guardado en tu Google Drive${Store.lastSync ? ' (' + (new Date(Store.lastSync).toDateString() === new Date().toDateString() ? 'hoy a las ' + hhmm(Store.lastSync) : fmt(iso(new Date(Store.lastSync)))) + ')' : ''}.`;
  dlg(`<h2>Copia en Google Drive</h2><p>${st}</p><p class="muted" style="font-size:14px;margin-top:6px">Cuenta: ${esc(Store.email || '—')}</p>
    <div class="menu">
      ${tok ? '<button class="btn full" data-a="sync">Sincronizar ahora</button>' : '<button class="btn pri full" data-a="login">Conectar con Google</button>'}
      <button class="btn full" data-a="lock">Bloquear fichas</button>
      <button class="btn full" data-a="tarifas">Precios de los tratamientos</button>
      <button class="btn full" data-a="pin">Cambiar PIN</button>
      <button class="btn full" data-a="install">Cómo instalarla en el móvil</button>
      ${np ? `<button class="btn full del" data-a="delprueba">Borrar los ${np} pacientes de prueba y sus citas</button>` : '<button class="btn full" data-a="prueba">Añadir pacientes de prueba</button>'}
    </div>
    <p class="muted" style="font-size:13px;margin-top:10px">Los datos van cifrados, en este dispositivo y en tu Google Drive. Versión ${APP_VERSION}.</p>
    <div class="acts"><span class="sp"></span><button class="btn" data-x>Cerrar</button></div>`, d => {
    d.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a; d.close();
      if (a === 'sync') doSync(true);
      else if (a === 'login') { await flushNow(); Auth.login('login', Store.email); }
      else if (a === 'lock') lockNow();
      else if (a === 'pin') withPin(() => setPinDlg(null, 'Nuevo PIN'));
      else if (a === 'tarifas') withPin(tarifasDlg);
      else if (a === 'install') installDlg();
      else if (a === 'prueba') { const n = sample(D); save(); render(); toast(`${n} pacientes de prueba añadidos`); }
      else if (a === 'delprueba') ask(`¿Borrar los ${np} pacientes de prueba y sus citas de prueba? Los pacientes que hayas creado tú no se tocan.`, 'Borrar', () => {
        const ids = new Set(D.pacientes.filter(p => p.prueba).map(p => p.id));
        D.pacientes = D.pacientes.filter(p => !p.prueba);
        D.citas = D.citas.filter(c => !c.prueba).map(c => ids.has(c.pacienteId) ? { ...c, pacienteId: null } : c);
        V.view = 'list'; save(); render(); toast('Pacientes de prueba borrados');
      });
    });
  });
}
function tarifasDlg() {
  dlg(`<h2>Precios de los tratamientos</h2><p class="muted" style="font-size:14px">Al marcar un motivo en la visita se pone este precio. Siempre lo puedes cambiar a mano en cada visita. Déjalo vacío si no tiene precio fijo.</p>
    ${MOTIVOS.map(([k, l]) => `<div class="cl"><label for="tf-${k}">${l}</label><span class="eu"><input id="tf-${k}" data-tf="${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="sin precio" value="${numTxt(tarifa(k))}">€</span></div>`).join('')}
    <div class="cl"><label for="tf-domicilio">🏠 Domicilio <span class="muted" style="font-weight:500">(cualquier tratamiento)</span></label><span class="eu"><input id="tf-domicilio" data-tf="domicilio" type="text" inputmode="decimal" autocomplete="off" placeholder="sin precio" value="${numTxt(tarifa('domicilio'))}">€</span></div>
    <p class="muted" style="font-size:14px;margin-top:8px">Los papilomas no tienen precio fijo: el total se pone en la ficha de cada paciente. En los domicilios van incluidos en su precio.</p>
    <div class="acts"><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="tfok">Guardar</button></div>`, d => {
    d.querySelector('#tfok').onclick = () => {
      const t = {}; d.querySelectorAll('[data-tf]').forEach(i => t[i.dataset.tf] = money(i.value));
      D.tarifas = t; save(); d.close(); toast('Precios guardados');
    };
  });
}
function installDlg() {
  infoDlg(`<h2>Instalarla en el móvil</h2>
    <p><b>iPhone:</b> abre esta página en <b>Safari</b>, pulsa el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba) y elige <b>Añadir a pantalla de inicio</b>.</p>
    <p style="margin-top:8px"><b>Android:</b> en Chrome, pulsa el menú ⋮ y elige <b>Instalar aplicación</b>.</p>
    <p style="margin-top:8px"><b>Portátil:</b> en Chrome o Edge, pulsa el icono de instalar de la barra de direcciones.</p>`);
}
function infoDlg(html) { dlg(html + '<div class="acts"><span class="sp"></span><button class="btn pri" data-x>Entendido</button></div>'); }

/* ======= pantallas de entrada ======= */
function renderGate() {
  setTop('Clínica podológica', '', '');
  const m = $('#main'); const s = V.screen;
  const box = inner => `<div class="gate"><svg class="glogo" viewBox="0 0 64 64" aria-hidden="true">${LOGO}</svg>${inner}</div>`;
  if (s === 'boot' || s === 'connecting') m.innerHTML = box(`<p class="muted">${s === 'boot' ? 'Abriendo…' : 'Conectando con tu Google Drive…'}</p>`);
  else if (s === 'welcome') {
    m.innerHTML = box(`<h2>Pacientes y agenda</h2>
      <p>Entra con tu cuenta de Google. Tus datos se guardan cifrados en este dispositivo y en tu Google Drive, y solo tú puedes abrirlos.</p>
      ${V.gateMsg ? `<p class="err">${esc(V.gateMsg)}</p>` : ''}
      <button class="btn pri full gbtn" id="glogin">Entrar con Google</button>
      <p class="muted" style="font-size:14px">Si es la primera vez, Google te avisará de que la app no está verificada: es normal, porque es tuya. Pulsa <b>Continuar</b>.</p>`);
    $('#glogin').onclick = () => Auth.login('login');
  } else if (s === 'error') {
    m.innerHTML = box(`<h2>No se ha podido conectar</h2><p class="err">${esc(V.gateMsg)}</p><button class="btn pri full" id="retry">Volver a intentarlo</button>`);
    $('#retry').onclick = () => { Auth.clear(); V.screen = 'welcome'; V.gateMsg = ''; render(); };
  } else if (s === 'config') m.innerHTML = box(`<h2>Falta configurar Google</h2><p>Falta el identificador de Google en el archivo <b>config.js</b>.</p>`);
}

/* ======= arranque ======= */
function migrate(d) {
  d = Object.assign(emptyData(), d);
  if (!d.legend.length) d.legend = LEGEND0.map(l => ({ ...l }));
  if (d.tarifas && d.tarifas.domicilio === undefined) d.tarifas = { ...d.tarifas, domicilio: 35 };
  return fixMarks(d);
}
function enterApp() { V.screen = 'app'; V.tab = 'age'; if (unlockedToday()) V.unlocked = true; render(); paintSync(); }
async function boot() {
  render();
  if ((!CFG.googleClientId || CFG.googleClientId.includes('PEGAR')) && !DEV) { V.screen = 'config'; return render(); }
  const red = Auth.takeRedirect();
  let local = null;
  try { local = await Store.loadLocal(); } catch (e) { console.warn(e); }
  if (red && red.purpose === 'silent') {
    if (red.error) localStorage.setItem('needLogin', '1');      // Google pide entrar de nuevo: se avisa con "⚠ Conectar"
  } else if (red && !red.error) localStorage.removeItem('needLogin');
  if (red && red.purpose === 'silent' && !red.error) localStorage.removeItem('needLogin');
  if (red && red.error && red.purpose !== 'silent') { V.gateMsg = red.error === 'access_denied' ? 'Has cancelado la entrada con Google.' : 'Google no ha dejado entrar (' + red.error + ').'; }
  if (local) {
    D = migrate(local); snapshot(D); enterApp(); restoreUI();
    if (red && !red.error && Store.email) {
      try {
        const e = await Drive.email();
        if (e.toLowerCase() !== Store.email.toLowerCase()) { Auth.clear(); paintSync(); infoDlg(`<h2>Otra cuenta</h2><p>Has entrado con <b>${esc(e)}</b>, pero esta app guarda los datos en <b>${esc(Store.email)}</b>. Vuelve a conectar con esa cuenta.</p>`); return; }
        if (red.purpose === 'resetpin') setPinDlg(null, 'Nuevo PIN');
      } catch (e) { console.warn(e); }
    }
    doSync(); maybeRenew(1200);
    return;
  }
  if (!Auth.get()) { V.screen = 'welcome'; return render(); }
  V.screen = 'connecting'; render();
  try {
    await Store.connect();
    D = migrate(emptyData()); snapshot(D);
    const r = await Store.sync(JSON.parse(JSON.stringify(D)));
    if (!r) throw new Error(Store.err || 'Error de conexión');
    D = migrate(r.data);
    snapshot(r.data); stampChanges(D);
    await Store.saveLocal(D); await Store.saveMeta();
    enterApp();
    if (!D.pin) setPinDlg(null, 'Crea tu PIN');
    if (Store.dirty) doSync();
  } catch (e) {
    console.warn(e); await IDB.del('key').catch(() => { });
    V.screen = 'error'; V.gateMsg = e.message; render();
  }
}
/* ======= renovación automática de la conexión con Google =======
   Google da permisos de una hora. Al abrir la app o volver a ella, si el permiso caduca pronto,
   la app da un salto rápido a Google y vuelve sola (sin pantallas si tu sesión de Google sigue abierta).
   Nunca lo hace con una ventana abierta ni mientras escribes. Todo se guarda antes en el dispositivo. */
const busy = () => editing() || !!document.querySelector('dialog[open]') || !!(document.activeElement && document.activeElement.matches('input,textarea'));
function saveUI() { try { sessionStorage.setItem('ui', JSON.stringify({ tab: V.tab, view: V.view === 'edit' ? (V.pid ? 'ficha' : 'list') : V.view, pid: V.pid, day: V.day, q: V.q, unl: V.unlocked ? V.lastAct : 0, y: scrollY })); } catch { } }
function restoreUI() {
  try {
    const u = JSON.parse(sessionStorage.getItem('ui') || 'null'); sessionStorage.removeItem('ui'); if (!u) return;
    Object.assign(V, { tab: u.tab, view: u.view, pid: u.pid, day: u.day, q: u.q || '' });
    if (unlockedToday()) V.unlocked = true;
    if (V.view === 'ficha') { const p = pat(V.pid); if (!p || !V.unlocked) V.view = 'list'; else { const v = p.visitas.find(v => v.fecha === today()); V.visitId = v ? v.id : null; } }
    render(); scrollTo(0, u.y || 0);
  } catch (e) { console.warn(e); }
}
window.onBeforeLogin = () => { saveUI(); };
let renewT = null;
function maybeRenew(delay = 700) {
  clearTimeout(renewT);
  renewT = setTimeout(async () => {
    if (V.screen !== 'app' || document.visibilityState !== 'visible' || !Store.email) return;
    if (localStorage.getItem('needLogin')) return;                       // hace falta entrar a mano: se avisa con "⚠ Conectar"
    if (!Auth.soon(15 * 60000)) return;                                   // aún quedan más de 15 minutos
    const last = Number(sessionStorage.getItem('lastRenew') || 0);
    if (Date.now() - last < 5 * 60000) return;                            // como mucho un intento cada 5 minutos
    if (busy()) return;                                                   // nunca mientras escribes o con una ventana abierta
    sessionStorage.setItem('lastRenew', String(Date.now()));
    await flushNow();
    if (busy()) return;
    Auth.login('silent', Store.email);
  }, delay);
}
// sincroniza de vez en cuando y al volver a la app
setInterval(() => { if (V.screen === 'app' && Auth.get() && (Store.dirty || Date.now() - (Store.lastSync || 0) > 120000)) doSync(); }, 30000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && V.screen === 'app') { if (Auth.get()) doSync(); maybeRenew(); }
  else flushNow();
});
window.addEventListener('online', () => { if (V.screen === 'app') doSync(); });
window.addEventListener('pagehide', () => { flushNow(); });
$('#syncb').onclick = accountDlg;
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
if (DEV) window.__app = { doSync, paintSync, get D() { return D; } };
boot();
}
