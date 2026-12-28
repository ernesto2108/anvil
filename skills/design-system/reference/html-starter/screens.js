/*
  PANTALLAS Y FLUJOS (diseño) — única parte que se edita al agregar pantallas: MOCK y FLOWS.
  Todo lo que está bajo "Shell — NO EDITAR" es código del starter (router, barra, Mapa, paleta, hotspots, validador).
  Script clásico: requiere que components.js ya esté cargado.

  MODELO: FLOWS = journeys → steps (pantallas) → edges (next).
    { id, title, steps: [ { id, label, states, next, final, r, n } ] }
    - id      estable, kebab-case, ÚNICO en todo el archivo (no solo dentro del flujo).
    - label   `N-Pantalla` (ej. '1-Login'); N = orden dentro del flujo. El orden de los steps ES el orden del flujo.
    - states  estados navegables con el selector de la barra; el primero es el default. Ej. ['default','empty','error','loading'].
              Dark NO es un estado: es el botón Modo. r recibe el estado: r(st).
    - next    ids a los que esta pantalla puede ir (edges). Cada edge DEBE tener un elemento clicable con data-goto
              en alguno de los estados, y cada data-goto del contenido (salvo el menú, data-nav) DEBE estar en next.
    - final   true si la pantalla termina el flujo a propósito (sin next). Sin next y sin final = error del validador.
    - n       notas del panel inferior: N(cambios, supuestos, pendientes).

  Reglas:
    - La navegación del PRODUCTO es la navegación real: ítems de menú, CTAs, filas → detalle, breadcrumbs, avatar/campana
      llevan data-goto (helpers de components.js). Cada ítem de menú y cada CTA principal tiene su pantalla construida,
      o se declara inerte con motivo (data-inert="motivo").
    - Solo se compone con helpers de components.js. Prohibido markup o estilos de componente inline aquí:
      si falta un componente, se agrega primero a components.js (+ components.css) y luego se usa.
    - Contenido real del Design Spec; sin dominio inventado. Los mocks de datos viven en MOCK.
*/

/* ================== Mocks de datos ================== */
/* Reemplazar por datos reales del Design Spec. nav = menú del producto ({ label, goto }). */
const MOCK = {
  nav: [{ label: 'Elementos', goto: 'lista' }, { label: 'Cuenta', goto: 'cuenta' }],
  filters: [{ label: 'Todos', value: '*' }, { label: 'Activo', value: 'Activo' }, { label: 'Pendiente', value: 'Pendiente' }],
  items: [
    { name: 'Elemento 1', status: 'Activo', kind: 'success' },
    { name: 'Elemento 2', status: 'Pendiente', kind: 'warning' },
    { name: 'Elemento 3', status: 'Activo', kind: 'success' },
  ],
};
const shell = (active, inner) => appShell(MOCK.nav, active, inner);

/* ================== Flujos ================== */
const N = (c = [], a = [], p = []) => ({ c, a, p });
const FLOWS = [
  { id: 'auth', title: 'Acceso', steps: [
    { id: 'login', label: '1-Login', states: ['default', 'error', 'loading'], next: ['lista', 'registro', 'recuperar'],
      r: (st) => page('Iniciar sesión', card(`<div class="stack">${st === 'error' ? alertBox('danger', 'Credenciales inválidas') : ''}${field('Correo', { ph: 'nombre@dominio.com' })}${field('Contraseña')}${st === 'loading' ? btn('primary full', 'Entrando…', { disabled: true }) : btn('primary full', 'Entrar', { goto: 'lista' })}${go('Crear cuenta', 'registro')}${go('Olvidé mi contraseña', 'recuperar')}</div>`)),
      n: N(['Pantalla de ejemplo: reemplazar.'], [], ['Definir copy final.']) },
    { id: 'registro', label: '2-Registro', states: ['default', 'error'], next: ['lista', 'login'],
      r: (st) => page('Crear cuenta', card(`<div class="stack">${field('Nombre')}${field('Correo', { err: st === 'error' ? 'Correo inválido' : '' })}${btn('primary full', 'Registrarme', { goto: 'lista' })}${go('Ya tengo cuenta', 'login')}</div>`)) },
    { id: 'recuperar', label: '3-Recuperar', next: ['login'],
      r: () => page('Recuperar acceso', card(`<div class="stack">${field('Correo')}${btn('primary full', 'Enviar enlace', { goto: 'login' })}${go('Volver', 'login')}</div>`)) },
  ] },
  { id: 'items', title: 'Elementos', steps: [
    { id: 'lista', label: '1-Lista', states: ['default', 'empty'], next: ['detalle', 'nuevo'],
      r: (st) => shell('lista', page('Elementos', st === 'empty'
        ? empty('Aún no hay elementos', btn('primary', 'Crear elemento', { icon: 'plus', goto: 'nuevo' }))
        : `<div class="stack"><div class="row">${searchBox('items', 'Buscar elemento')}${dropdown('items', 'Estado', MOCK.filters)}${btn('primary', 'Nuevo', { icon: 'plus', goto: 'nuevo' })}</div>${dataTable(['Nombre', 'Estado'], MOCK.items.map(i => dataRow([i.name, badge(i.kind, i.status)], { goto: 'detalle', group: 'items', tag: i.status })).join(''))}<p data-none="items" hidden>Sin resultados para el filtro.</p></div>`)),
      n: N(['Buscador y filtro funcionan con MOCK.items.']) },
    { id: 'detalle', label: '2-Detalle', next: ['confirmar', 'lista'],
      r: () => shell('lista', page('Detalle', `<div class="stack">${bc([{ t: 'Elementos', goto: 'lista' }, { t: 'Detalle' }])}${card(`<div class="stack"><b>${MOCK.items[0].name}</b>${badge(MOCK.items[0].kind, MOCK.items[0].status)}<div class="row">${btn('outlined', 'Compartir', { inert: 'fuera de alcance de la maqueta' })}${btn('primary', 'Eliminar', { goto: 'confirmar' })}</div></div>`)}</div>`)) },
    { id: 'nuevo', label: '3-Nuevo', next: ['lista'],
      r: () => shell('lista', page('Nuevo elemento', card(`<div class="stack">${field('Nombre')}<div class="row">${btn('primary', 'Guardar', { goto: 'lista' })}${btn('outlined', 'Cancelar', { goto: 'lista' })}</div></div>`))) },
    { id: 'confirmar', label: '4-Confirmar', next: ['lista', 'detalle'],
      r: () => shell('lista', page('Confirmar', card(`<div class="stack"><p>¿Confirmar la acción sobre ${MOCK.items[0].name}?</p><div class="row">${btn('primary', 'Confirmar', { goto: 'lista' })}${btn('outlined', 'Cancelar', { goto: 'detalle' })}</div></div>`))) },
    { id: 'cuenta', label: '5-Cuenta', next: ['login'],
      r: () => shell('cuenta', page('Cuenta', card(`<div class="stack"><b>Sesión</b>${btn('outlined', 'Cerrar sesión', { goto: 'login' })}</div>`))) },
  ] },
];

/* ================== Shell — NO EDITAR ================== */
/* Requiere los elementos de index.html (#crumbs, #seg, #canvas, #notes, #map, #pal, #toast, botones de la barra). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plain = (label) => label.replace(/^\d+-/, '');
const STATE_LABEL = { default: 'Default', empty: 'Vacío', error: 'Error', loading: 'Loading' };
const stateLabel = (k) => STATE_LABEL[k] || k;

const ALL = FLOWS.flatMap(f => f.steps.map(s => ({ ...s, f, states: s.states && s.states.length ? s.states : ['default'], next: s.next || [] })));
const BY_ID = Object.fromEntries(ALL.map(s => [s.id, s]));
const INTER = 'button, a, [role="button"], [role="link"]';
const DECLARED = '[data-goto], [data-back], [data-toggle], [data-pick], [data-inert], [aria-disabled="true"]';

let current = ALL[0], curState = ALL[0].states[0];

/* ---- Edges: Siguiente/Anterior siguen los edges del flujo, no el orden de una lista ---- */
const nextOf = (s) => s.next.find(n => BY_ID[n]);
const prevOf = (s) => {
  const i = ALL.indexOf(s);
  const p = ALL.filter(x => x.next.includes(s.id) && ALL.indexOf(x) < i);
  return p.length ? p[p.length - 1] : null;
};
/* Ruta (BFS por edges) desde el primer paso del flujo hasta s, para el breadcrumb */
function pathTo(s) {
  const first = s.f.steps[0].id, prev = { [first]: null }, q = [first];
  while (q.length) {
    const id = q.shift();
    if (id === s.id) break;
    BY_ID[id].next.forEach(n => { if (!(n in prev) && BY_ID[n] && BY_ID[n].f === s.f) { prev[n] = id; q.push(n); } });
  }
  if (!(s.id in prev)) return [s];
  const out = [];
  for (let id = s.id; id; id = prev[id]) out.unshift(BY_ID[id]);
  return out;
}

/* ---- Router (hash #id o #id:estado; data-goto usa el historial del navegador = "atrás") ---- */
const parseHash = () => { const [id, st] = decodeURIComponent(location.hash.slice(1)).split(':'); return { id, st }; };
function goTo(id, st) {
  const h = st ? `${id}:${st}` : id;
  if (location.hash.slice(1) === h) return show(id, st);
  location.hash = h;
}
function show(id, st) {
  const s = BY_ID[id] || ALL[0];
  current = s;
  curState = s.states.includes(st) ? st : s.states[0];
  $('#canvas').innerHTML = s.r(curState);
  document.title = `${plain(s.label)} · ${s.f.title}`;
  renderBar(); renderNotes(s.n); applyHotspots();
  const want = s.id + (curState !== s.states[0] ? ':' + curState : '');
  if (location.hash.slice(1) !== want) history.replaceState(null, '', location.search + '#' + want);
}
function renderBar() {
  const s = current;
  const path = pathTo(s);
  $('#crumbs').innerHTML = `<button type="button" class="c" data-go="${s.f.steps[0].id}">${esc(s.f.title)}</button>` +
    path.map((p, i) => `<span class="sep" aria-hidden="true">›</span>` + (i === path.length - 1 ? `<b>${esc(plain(p.label))}</b>` : `<button type="button" class="c" data-go="${p.id}">${esc(plain(p.label))}</button>`)).join('');
  const seg = $('#seg');
  seg.hidden = s.states.length < 2;
  seg.innerHTML = s.states.map(k => `<button type="button" data-state="${k}" aria-pressed="${k === curState}">${stateLabel(k)}</button>`).join('');
  $('#prev').disabled = !prevOf(s);
  $('#next').disabled = !nextOf(s);
}
function renderNotes(n = N()) {
  const list = (a) => a.length ? `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>` : '<ul><li>—</li></ul>';
  $('#notes').innerHTML = `<summary>Notas de la pantalla</summary><div class="cols"><div><h4>Qué cambia</h4>${list(n.c)}</div><div><h4>Supuestos</h4>${list(n.a)}</div><div><h4>Pendientes</h4>${list(n.p)}</div></div>`;
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2500); }

/* ---- Controles con estado de ejemplo: buscador + dropdown filtran filas [data-item] ---- */
function applyFilter(group) {
  const c = $('#canvas');
  const input = $(`[data-search="${group}"]`, c), dd = $(`.dd[data-group="${group}"]`, c);
  const q = input ? input.value.toLowerCase() : '', v = dd ? dd.dataset.value : '*';
  let shown = 0;
  $$(`[data-item="${group}"]`, c).forEach(el => {
    const ok = el.textContent.toLowerCase().includes(q) && (v === '*' || el.dataset.tag === v);
    el.hidden = !ok; if (ok) shown++;
  });
  const none = $(`[data-none="${group}"]`, c);
  if (none) none.hidden = shown > 0;
}
function pick(b) {
  const dd = b.closest('.dd');
  dd.dataset.value = b.dataset.value;
  $$('[data-pick]', dd).forEach(o => o.classList.toggle('on', o === b));
  const out = $('[data-pick-out]', dd); if (out) out.textContent = b.textContent.trim();
  $('.pop', dd).hidden = true;
  applyFilter(b.dataset.pick);
}

/* ---- Hotspots (tecla H): marca en rojo lo interactivo sin destino ---- */
function applyHotspots() {
  $$(INTER, $('#canvas')).forEach(el => el.classList.toggle('hs-bad', !el.matches(DECLARED)));
}
function setHot(on) {
  document.body.classList.toggle('hot', on);
  $('#hotBtn').setAttribute('aria-pressed', String(on));
  $('#legend').hidden = !on;
}

/* ---- Validador: destinos, inertes, edges, alcanzabilidad y salidas ---- */
function runValidation() {
  const issues = [], add = (kind, msg) => issues.push({ kind, msg });
  const ids = new Set(), gotosOf = {}, anyGotos = {};
  ALL.forEach(s => { if (ids.has(s.id)) add('id-duplicado', s.id); ids.add(s.id); });
  ALL.forEach(s => {
    const edge = new Set(), any = new Set();
    s.states.forEach(st => {
      const root = document.createElement('div');
      try { root.innerHTML = s.r(st); } catch (e) { add('render', `${s.id}:${st} lanza «${e.message}»`); return; }
      $$(INTER, root).forEach(el => {
        const name = (el.textContent || '').trim().slice(0, 30) || el.className || el.tagName;
        if (!el.matches(DECLARED)) add('sin-destino', `${s.id}:${st} → «${name}» no tiene data-goto ni data-inert`);
        else if (el.matches('[data-inert=""]')) add('inerte-sin-motivo', `${s.id}:${st} → «${name}» declara data-inert sin motivo`);
      });
      $$('[data-goto]', root).forEach(el => {
        const to = el.dataset.goto;
        if (!BY_ID[to]) return add('destino-inexistente', `${s.id}:${st} → ${to}`);
        any.add(to);
        if (!el.hasAttribute('data-nav')) edge.add(to);
      });
    });
    gotosOf[s.id] = edge; anyGotos[s.id] = any;
    s.next.forEach(n => {
      if (!BY_ID[n]) add('edge-inexistente', `${s.id}.next → ${n}`);
      else if (!edge.has(n)) add('edge-sin-elemento', `${s.id} declara next «${n}» pero ninguna pantalla/estado tiene un data-goto="${n}"`);
    });
    edge.forEach(to => { if (!s.next.includes(to)) add('clic-sin-edge', `${s.id} tiene data-goto="${to}" que no está en su next`); });
    if (!s.next.length && !s.final) add('sin-salida', `${s.id} no tiene next y no está marcada final: true`);
  });
  /* Alcanzabilidad desde la primera pantalla de cada flujo (edges declarados + data-goto del DOM, incl. menú) */
  const seen = new Set(), q = FLOWS.filter(f => f.steps.length).map(f => f.steps[0].id);
  q.forEach(id => seen.add(id));
  while (q.length) {
    const s = BY_ID[q.shift()]; if (!s) continue;
    [...s.next, ...(anyGotos[s.id] || [])].forEach(n => { if (BY_ID[n] && !seen.has(n)) { seen.add(n); q.push(n); } });
  }
  ALL.forEach(s => { if (!seen.has(s.id)) add('inalcanzable', `${s.id} no se alcanza desde ningún flujo`); });
  return issues;
}
let ISSUES = [];
function refreshValidation() {
  ISSUES = runValidation();
  const b = $('#mapBadge'); b.hidden = !ISSUES.length; b.textContent = ISSUES.length;
}
window.validate = () => { refreshValidation(); ISSUES.forEach(i => console.warn(`[${i.kind}] ${i.msg}`)); if (!ISSUES.length) console.info('validate(): sin hallazgos'); return ISSUES; };

/* ---- Mapa: una fila por journey, miniaturas conectadas por flechas ---- */
function thumb(s) { try { return s.r(s.states[0]); } catch (e) { return ''; } }
function mapNode(s, nxt) {
  const adj = nxt && s.next.includes(nxt.id);
  const extra = s.next.filter(n => BY_ID[n] && !(adj && n === nxt.id));
  return `<div class="mnode"><div class="mthumb" role="button" tabindex="0" data-go="${s.id}" aria-label="${esc(s.label)}"><div class="mthumb-in" aria-hidden="true" inert>${thumb(s)}</div></div>` +
    `<div class="mlabel">${esc(s.label)}${s.states.length > 1 ? `<small>${s.states.map(stateLabel).join(' · ')}</small>` : ''}</div>` +
    (extra.length ? `<div class="medges">${extra.map(n => `<button type="button" class="chip" data-go="${n}">→ ${esc(plain(BY_ID[n].label))}</button>`).join('')}</div>` : '') +
    `</div>${adj ? '<span class="marrow" aria-hidden="true">→</span>' : ''}`;
}
function renderMap() {
  refreshValidation();
  const box = $('#mapIssues');
  box.className = 'issues' + (ISSUES.length ? ' bad' : '');
  box.innerHTML = ISSUES.length
    ? `<h3>Validador · ${ISSUES.length} hallazgo(s)</h3><ul>${ISSUES.map(i => `<li><b>${i.kind}</b> ${esc(i.msg)}</li>`).join('')}</ul>`
    : '<p class="ok">Validador: sin hallazgos (todo elemento interactivo tiene destino o inercia declarada; flujos alcanzables y con salida).</p>';
  $('#mapRows').innerHTML = FLOWS.map(f => `<section class="mrow"><h3>${esc(f.title)}</h3><div class="mflow">${f.steps.map((s, i) => mapNode(BY_ID[s.id], BY_ID[(f.steps[i + 1] || {}).id])).join('')}</div></section>`).join('');
}
function setMap(on) {
  if (on) renderMap();
  $('#map').hidden = !on;
  $('#mapBtn').setAttribute('aria-pressed', String(on));
}

/* ---- Paleta Cmd/Ctrl+K ---- */
let palList = [], palIdx = 0;
function renderPal() {
  $('#palList').innerHTML = palList.length
    ? palList.map((s, i) => `<button type="button" class="pal-item" role="option" data-go="${s.id}" aria-selected="${i === palIdx}"><span>${esc(s.label)}</span><small>${esc(s.f.title)} · ${s.id}</small></button>`).join('')
    : '<p class="pal-empty">Sin resultados</p>';
  const a = $('[aria-selected="true"]', $('#palList')); if (a) a.scrollIntoView({ block: 'nearest' });
}
function filterPal(q) {
  q = q.trim().toLowerCase();
  palList = ALL.filter(s => !q || `${s.label} ${s.id} ${s.f.title}`.toLowerCase().includes(q));
  palIdx = 0; renderPal();
}
function openPal() { $('#pal').hidden = false; $('#palIn').value = ''; filterPal(''); $('#palIn').focus(); }
function closePal() { $('#pal').hidden = true; }

/* ---- Eventos ---- */
document.addEventListener('click', (e) => {
  const t = e.target;
  const g = t.closest('[data-go]');
  if (g) { closePal(); setMap(false); return goTo(g.dataset.go); }
  if (t.closest('#pal') && !t.closest('.pal-box')) return closePal();
  const stBtn = t.closest('[data-state]'); if (stBtn) return show(current.id, stBtn.dataset.state);
  const cv = t.closest('#canvas'); if (!cv) return;
  if (t.closest('[data-back]')) return history.back();
  const to = t.closest('[data-goto]');
  if (to) { const id = to.dataset.goto; return BY_ID[id] ? goTo(id) : toast(`Destino inexistente: ${id}`); }
  const tg = t.closest('[data-toggle]');
  if (tg) { const p = $('.pop', tg.closest('.dd')); p.hidden = !p.hidden; return; }
  const pk = t.closest('[data-pick]'); if (pk) return pick(pk);
  if (!t.closest('.dd')) $$('.pop', cv).forEach(p => { p.hidden = true; });
});
document.addEventListener('input', (e) => { if (e.target.matches('[data-search]')) applyFilter(e.target.dataset.search); if (e.target.id === 'palIn') filterPal(e.target.value); });
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return $('#pal').hidden ? openPal() : closePal(); }
  if (!$('#pal').hidden) {
    if (e.key === 'Escape') closePal();
    else if (e.key === 'ArrowDown') { e.preventDefault(); palIdx = Math.min(palIdx + 1, palList.length - 1); renderPal(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); palIdx = Math.max(palIdx - 1, 0); renderPal(); }
    else if (e.key === 'Enter' && palList[palIdx]) { const id = palList[palIdx].id; closePal(); goTo(id); }
    return;
  }
  if (e.key === 'Escape') return setMap(false);
  if (e.key === 'Enter' && e.target.matches('[data-goto]:not(button):not(a), .mthumb')) return e.target.click();
  if (e.target.matches('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'h') setHot(!document.body.classList.contains('hot'));
  else if (k === 'm') setMap($('#map').hidden);
  else if (e.key === 'ArrowLeft') $('#prev').click();
  else if (e.key === 'ArrowRight') $('#next').click();
});
$('#prev').addEventListener('click', () => { const p = prevOf(current); if (p) goTo(p.id); });
$('#next').addEventListener('click', () => { const n = nextOf(current); if (n) goTo(n); });
$('#mapBtn').addEventListener('click', () => setMap($('#map').hidden));
$('#kBtn').addEventListener('click', openPal);
$('#hotBtn').addEventListener('click', () => setHot(!document.body.classList.contains('hot')));
window.addEventListener('hashchange', () => { const h = parseHash(); show(h.id, h.st); window.scrollTo(0, 0); });

/* Tema (color primario alterno) y modo claro/oscuro */
(function () {
  const t = $('#themeBtn'), m = $('#modeBtn');
  t.addEventListener('click', () => { const alt = document.body.dataset.theme === 'alt'; document.body.dataset.theme = alt ? '' : 'alt'; t.textContent = 'Tema: ' + (alt ? 'A' : 'B'); });
  m.addEventListener('click', () => { const dark = document.body.dataset.mode === 'dark'; document.body.dataset.mode = dark ? '' : 'dark'; m.textContent = 'Modo: ' + (dark ? 'claro' : 'oscuro'); });
})();

const h0 = parseHash();
show(h0.id, h0.st);
refreshValidation();
if (ISSUES.length) console.warn(`Maqueta: ${ISSUES.length} hallazgo(s) del validador. Ejecuta validate() o abre el Mapa.`);
