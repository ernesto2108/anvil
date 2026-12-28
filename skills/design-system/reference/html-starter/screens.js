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
/* Requiere los elementos de index.html (#crumbs, #seg, #canvas, #notes, #map, #pal, #toast, #cmtLayer, #cmtPop, #cmtOut, #cmtPanel, #cmtFile, botones de la barra). */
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
  renderBar(); renderNotes(s.n); applyHotspots(); closePop(); renderPins();
  /* Salto desde el panel de comentarios: se revela después de que el router termine (hashchange hace scrollTo(0,0)) */
  if (cmtFocus) { const fid = cmtFocus; cmtFocus = null; setTimeout(() => cmtReveal(fid), 0); }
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
function toast(msg, ok) { const t = $('#toast'); t.textContent = msg; t.classList.toggle('ok', !!ok); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2500); }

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
window.validate = () => { refreshValidation(); ISSUES.forEach(i => console.warn(`[${i.kind}] ${i.msg}`)); if (!ISSUES.length) console.info('validate(): sin hallazgos'); const n = cmtOpen().length, r = cmtApplied().length; if (n || r) console.info(`info: ${n} comentario(s) abierto(s), ${r} por revisar`); return ISSUES; };

/* ---- Mapa: una fila por journey, miniaturas conectadas por flechas ---- */
function thumb(s) { try { return s.r(s.states[0]); } catch (e) { return ''; } }
function mapNode(s, nxt) {
  const adj = nxt && s.next.includes(nxt.id);
  const extra = s.next.filter(n => BY_ID[n] && !(adj && n === nxt.id));
  return `<div class="mnode"><div class="mthumb" role="button" tabindex="0" data-go="${s.id}" aria-label="${esc(s.label)}"><div class="mthumb-in" aria-hidden="true" inert>${thumb(s)}</div></div>` +
    `<div class="mlabel">${esc(s.label)}${cmtOpen(s.id).length ? `<span class="cn" title="Comentarios abiertos">${cmtOpen(s.id).length}</span>` : ''}${cmtApplied(s.id).length ? `<span class="cn rev" title="Comentarios por revisar">${cmtApplied(s.id).length}</span>` : ''}${s.states.length > 1 ? `<small>${s.states.map(stateLabel).join(' · ')}</small>` : ''}</div>` +
    (extra.length ? `<div class="medges">${extra.map(n => `<button type="button" class="chip" data-go="${n}">→ ${esc(plain(BY_ID[n].label))}</button>`).join('')}</div>` : '') +
    `</div>${adj ? '<span class="marrow" aria-hidden="true">→</span>' : ''}`;
}
function renderMap() {
  refreshValidation();
  const box = $('#mapIssues');
  box.className = 'issues' + (ISSUES.length ? ' bad' : '');
  const nOpen = cmtOpen().length, nRev = cmtApplied().length;
  box.innerHTML = (ISSUES.length
    ? `<h3>Validador · ${ISSUES.length} hallazgo(s)</h3><ul>${ISSUES.map(i => `<li><b>${i.kind}</b> ${esc(i.msg)}</li>`).join('')}</ul>`
    : '<p class="ok">Validador: sin hallazgos (todo elemento interactivo tiene destino o inercia declarada; flujos alcanzables y con salida).</p>')
    + (nOpen || nRev ? `<p class="info">Info: ${nOpen} comentario(s) abierto(s) y ${nRev} por revisar del humano (no cuentan como hallazgo).</p>` : '');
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

/* ---- Comentarios (tecla C): el humano marca en la maqueta qué cambiar; se exporta para el agente ----
   Datos en localStorage (clave por ruta). Pins/popover viven FUERA de #canvas (#cmtLayer, #cmtPop) y body.clean los oculta.
   Formato de cada comentario: id, flow, screen, state, selector, elementText, goto, viewport{bp,px}, theme, mode,
   text, priority (ajuste|bug|falta), status (open|applied|resolved), createdAt y, opcional, reply (respuesta del agente).
   Ciclo de estados: open → applied (el agente aplicó y dejó reply = "Por revisar") → resolved (SOLO el humano). Reabrir vuelve a open.
   Panel de comentarios (tecla L): capa flotante con todos los comentarios, filtros, navegación al elemento y acciones. */
const CMT_KEY = 'anvil-feedback:' + location.pathname;
const CMT_PRIO = { ajuste: 'Ajuste', bug: 'Bug', falta: 'Falta algo' };
const CMT_ST = { open: 'Abierto', applied: 'Por revisar', resolved: 'Resuelto' };
let cmtOn = false, cmtEdit = null, comments = [];
let cmtPanelOn = false, cmtFilter = 'open', cmtPrioF = '', cmtAsk = null, cmtFocus = null;
try { comments = JSON.parse(localStorage.getItem(CMT_KEY) || '[]'); } catch (e) { comments = []; }
const cmtOpen = (screenId) => comments.filter(c => c.status === 'open' && (!screenId || c.screen === screenId));
const cmtApplied = (screenId) => comments.filter(c => c.status === 'applied' && (!screenId || c.screen === screenId));
const isClean = () => document.body.classList.contains('clean');
function cmtRefresh() {
  const n = cmtOpen().length, r = cmtApplied().length, b = $('#cmtBadge'), b2 = $('#cmtBadgeR');
  b.hidden = !n; b.textContent = n;
  b2.hidden = !r; b2.textContent = r;
}
function cmtSave() {
  try { localStorage.setItem(CMT_KEY, JSON.stringify(comments)); } catch (e) { toast('No se pudo guardar en localStorage; exporta el feedback'); }
  cmtRefresh(); cmtPanelRender();
}
/* Selector corto y estable: el sufijo más corto (id / data-goto / clase + nth-of-type) que identifica el elemento */
function cssPath(el) {
  const cv = $('#canvas'), parts = [];
  for (let n = el; n && n !== cv; n = n.parentElement) {
    let p = n.tagName.toLowerCase();
    const g = n.getAttribute('data-goto'), cls = Array.from(n.classList).find(c => !/^(hs-bad|cmt-)/.test(c));
    if (n.id) p = '#' + CSS.escape(n.id);
    else {
      if (g) p += `[data-goto="${g.replace(/"/g, '\\"')}"]`; else if (cls) p += '.' + CSS.escape(cls);
      const same = n.parentElement ? Array.from(n.parentElement.children).filter(x => x.tagName === n.tagName) : [];
      if (same.length > 1) p += `:nth-of-type(${same.indexOf(n) + 1})`;
    }
    parts.unshift(p);
    const sel = parts.join(' > ');
    try { const f = cv.querySelectorAll(sel); if (f.length === 1 && f[0] === el) return sel; } catch (e) { /* selector inválido: sigue subiendo */ }
  }
  return parts.join(' > ');
}
function cmtDraft(el) {
  const px = window.innerWidth, bp = [375, 768, 1280].reduce((a, b) => Math.abs(b - px) < Math.abs(a - px) ? b : a);
  const g = el.closest('[data-goto]');
  return {
    id: '', flow: current.f.id, screen: current.id, state: curState, selector: cssPath(el),
    elementText: ((el.textContent || '').replace(/\s+/g, ' ').trim() || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '').slice(0, 80),
    goto: g ? g.dataset.goto : '', viewport: { bp, px },
    theme: document.body.dataset.theme === 'alt' ? 'B' : 'A', mode: document.body.dataset.mode === 'dark' ? 'dark' : 'light',
    text: '', priority: 'ajuste', status: 'open', createdAt: new Date().toISOString(),
  };
}
function openPop(c, x, y) {
  cmtEdit = c;
  const isNew = !comments.includes(c), pop = $('#cmtPop');
  pop.innerHTML = `<h4>${isNew ? 'Nuevo comentario' : `#${esc(c.id.slice(1))}${c.status === 'open' ? '' : ` · ${CMT_ST[c.status] ? CMT_ST[c.status].toLowerCase() : esc(c.status)}`}`}</h4>` +
    `<p class="cmt-el">${esc(c.screen)}:${esc(c.state)} · ${esc(c.selector)}${c.elementText ? ` · «${esc(c.elementText)}»` : ''}</p>` +
    `<textarea id="cmtText" rows="4" placeholder="¿Qué hay que cambiar?">${esc(c.text)}</textarea>` +
    `<label>Prioridad <select id="cmtPrio">${Object.entries(CMT_PRIO).map(([k, v]) => `<option value="${k}"${k === c.priority ? ' selected' : ''}>${v}</option>`).join('')}</select></label>` +
    (c.reply ? `<p class="cmt-reply"><b>Respuesta:</b> ${esc(c.reply)}</p>` : '') +
    `<div class="cmt-acts"><button type="button" class="tb" data-cmt="save">Guardar</button><button type="button" class="tb" data-cmt="cancel">Cancelar</button>` +
    (isNew ? '' : (c.status === 'resolved' ? '' : '<button type="button" class="tb" data-cmt="toggle">Marcar resuelto</button>') +
      (c.status === 'open' ? '' : '<button type="button" class="tb" data-cmt="reopen">Reabrir</button>') +
      '<button type="button" class="tb" data-cmt="del">Borrar</button>') + '</div>';
  pop.hidden = false;
  pop.style.left = Math.max(8, Math.min(x, window.innerWidth - pop.offsetWidth - 8)) + 'px';
  pop.style.top = Math.max(8, Math.min(y, window.innerHeight - pop.offsetHeight - 8)) + 'px';
  $('#cmtText').focus();
}
function closePop() { $('#cmtPop').hidden = true; $('#cmtOut').hidden = true; cmtEdit = null; }
function cmtCommit() {
  const c = cmtEdit, text = $('#cmtText').value.trim();
  if (!text) return $('#cmtText').focus();
  c.text = text; c.priority = $('#cmtPrio').value;
  if (!comments.includes(c)) { c.id = 'c' + (1 + Math.max(0, ...comments.map(x => parseInt(x.id.slice(1), 10) || 0))); comments.push(c); }
  closePop(); cmtSave(); renderPins();
}
/* Pins numerados anclados al elemento; se recalculan al re-renderizar, redimensionar y guardar */
function renderPins() {
  const L = $('#cmtLayer'); L.innerHTML = '';
  if (!cmtOn) return;
  let lost = 0;
  comments.filter(c => c.screen === current.id && c.state === curState).forEach(c => {
    let el = null; try { el = $(c.selector, $('#canvas')); } catch (e) { /* selector inválido */ }
    const r = el ? el.getBoundingClientRect() : null, b = document.createElement('button');
    b.type = 'button'; b.dataset.cmt = 'pin'; b.dataset.id = c.id; b.textContent = c.id.slice(1);
    b.className = `cmt-pin p-${c.priority}${c.status === 'resolved' ? ' done' : ''}${c.status === 'applied' ? ' rev' : ''}${el ? '' : ' lost'}`;
    b.title = `${CMT_PRIO[c.priority] || c.priority} · ${CMT_ST[c.status] || c.status}: ${c.text}${el ? '' : ' (elemento no encontrado en este estado)'}`;
    b.style.left = (r ? Math.max(0, Math.min(r.right + window.scrollX - 12, document.documentElement.clientWidth - 28)) : 8) + 'px';
    b.style.top = (r ? Math.max(0, r.top + window.scrollY - 12) : $('#bar').offsetHeight + 8 + 28 * lost++) + 'px';
    L.appendChild(b);
  });
}
function setCmt(on) {
  if (on && isClean()) return;
  cmtOn = on;
  document.body.classList.toggle('cmt', on);
  $('#cmtBtn').setAttribute('aria-pressed', String(on));
  $('#cmtTools').hidden = !on;
  if (!on) { closePop(); $$('.cmt-hov').forEach(x => x.classList.remove('cmt-hov')); }
  renderPins();
}
/* Exportar: Markdown para pegar en Claude (solo abiertos) y feedback.json (todos) */
function cmtMarkdown() {
  const open = cmtOpen(), by = {};
  open.forEach(c => (by[c.screen] = by[c.screen] || []).push(c));
  const out = [`# Feedback de maqueta · ${open.length} comentario(s) abierto(s)`, '', `Maqueta: ${location.pathname}`, `Fecha: ${new Date().toISOString().slice(0, 10)}`, '',
    'Responde comentario por comentario (aplicado / no aplicado + motivo). En feedback.json marca los aplicados con `"status": "applied"` + `reply`; NO uses `resolved`: solo el humano cierra los comentarios.', ''];
  const block = (c) => [`### ${c.id} · ${CMT_PRIO[c.priority] || c.priority} · \`${c.screen}:${c.state}\``, `- Elemento: \`${c.selector}\``,
    ...(c.elementText ? [`- Texto del elemento: «${c.elementText}»`] : []), ...(c.goto ? [`- Navega a: \`${c.goto}\``] : []),
    `- Contexto: ${c.viewport.px}px (breakpoint ${c.viewport.bp}) · tema ${c.theme} · modo ${c.mode}`, `- Comentario: ${c.text.replace(/\n/g, '\n  ')}`,
    ...(c.reply ? [`- Respuesta previa del agente: ${c.reply.replace(/\n/g, '\n  ')}`] : []), ''];
  ALL.filter(s => by[s.id]).forEach(s => { out.push(`## ${s.f.title} › ${s.label} (\`${s.id}\`)`, ''); by[s.id].forEach(c => out.push(...block(c))); });
  const gone = Object.keys(by).filter(id => !BY_ID[id]);
  if (gone.length) { out.push('## Pantallas que ya no existen', ''); gone.forEach(id => by[id].forEach(c => out.push(...block(c)))); }
  return out.join('\n');
}
function cmtOut(text) {
  const box = $('#cmtOut'), ta = $('textarea', box);
  ta.value = text; box.hidden = false; ta.focus(); ta.select();
}
function cmtCopy() {
  if (!cmtOpen().length) return toast('No hay comentarios abiertos');
  const md = cmtMarkdown();
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(md).then(() => toast('Copiado: pégalo en Claude', true), () => cmtOut(md));
  else cmtOut(md);
}
function cmtDownload() {
  if (!comments.length) return toast('No hay comentarios');
  const blob = new Blob([JSON.stringify({ version: 1, mockup: location.pathname, exportedAt: new Date().toISOString(), comments }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'feedback.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/* Importar feedback.json (status open|applied|resolved y reply del agente): actualiza por id; agrega los desconocidos */
function cmtImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      let upd = 0, add = 0;
      (JSON.parse(r.result).comments || []).forEach(i => {
        if (!i || typeof i.id !== 'string') return;
        const st = CMT_ST[i.status] ? i.status : '';
        const c = comments.find(x => x.id === i.id);
        if (c) { if ((st && c.status !== st) || (i.reply && c.reply !== i.reply)) upd++; if (st) c.status = st; if (i.reply) c.reply = i.reply; }
        else if (i.screen && i.selector && i.viewport) { comments.push({ ...i, status: st || 'open' }); add++; }
      });
      cmtSave(); renderPins(); toast(`Importado: ${upd} actualizado(s), ${add} nuevo(s)`, true);
    } catch (e) { toast('feedback.json inválido'); }
  };
  r.readAsText(file);
}
/* ---- Panel de comentarios (tecla L): capa flotante (no empuja el canvas), agrupada por flujo › pantalla ---- */
const CMT_FILTERS = [['open', 'Abiertos'], ['applied', 'Por revisar'], ['resolved', 'Resueltos'], ['all', 'Todos']];
/* ¿El elemento del comentario ya no existe? Se renderiza la pantalla/estado fuera del DOM visible (cache por render del panel) */
function cmtGone(c, cache) {
  const s = BY_ID[c.screen];
  if (!s || !s.states.includes(c.state)) return true;
  const k = c.screen + ':' + c.state;
  if (!(k in cache)) { const root = document.createElement('div'); try { root.innerHTML = s.r(c.state); } catch (e) { root.innerHTML = ''; } cache[k] = root; }
  try { return !cache[k].querySelector(c.selector); } catch (e) { return true; }
}
/* Lote: pendientes (abiertos + por revisar) de UNA pantalla, tal como los muestran el filtro y la prioridad activos */
const cmtPending = (screen) => comments.filter(c => c.screen === screen && (c.status === 'open' || c.status === 'applied') &&
  (cmtFilter === 'all' || c.status === cmtFilter) && (!cmtPrioF || c.priority === cmtPrioF));
function cmtItem(c, cache) {
  const ask = cmtAsk && cmtAsk.kind === 'reopen' && cmtAsk.id === c.id;
  const btnA = (d, t) => `<button type="button" class="tb" data-cmt="pa" data-do="${d}" data-id="${c.id}">${t}</button>`;
  const acts = ask
    ? `<input id="cmtNote" class="cp-note" type="text" placeholder="Nota para el agente (opcional)" aria-label="Nota al reabrir">${btnA('reopen-ok', 'Reabrir')}${btnA('ask-no', 'Cancelar')}`
    : c.status === 'open' ? btnA('resolve', 'Resolver') + btnA('del', 'Borrar')
      : c.status === 'applied' ? btnA('resolve', 'Resolver') + btnA('reopen', 'Reabrir')
        : btnA('reopen', 'Reabrir') + btnA('del', 'Borrar');
  return `<li class="cp-item s-${esc(c.status)}"><button type="button" class="cp-main" data-cmt="goto" data-id="${c.id}">` +
    `<span class="cp-meta"><b>#${esc(c.id)}</b><span class="cp-chip p-${esc(c.priority)}">${esc(CMT_PRIO[c.priority] || c.priority)}</span><span class="cp-chip st s-${esc(c.status)}">${esc(CMT_ST[c.status] || c.status)}</span>${cmtGone(c, cache) ? '<span class="cp-chip lost" title="El elemento ya no existe en esa pantalla/estado">elemento no encontrado</span>' : ''}</span>` +
    `<span class="cp-text">${esc(c.text)}</span><span class="cp-el">${esc(c.state)}${c.elementText ? ` · «${esc(c.elementText)}»` : ''}</span></button>` +
    (c.reply ? `<p class="cmt-reply"><b>Respuesta:</b> ${esc(c.reply)}</p>` : '') + `<div class="cmt-acts">${acts}</div></li>`;
}
function cmtPanelRender() {
  const P = $('#cmtPanel'); if (P.hidden) return;
  const cnt = (st) => comments.filter(c => c.status === st).length;
  const list = comments.filter(c => (cmtFilter === 'all' || c.status === cmtFilter) && (!cmtPrioF || c.priority === cmtPrioF));
  const by = {}, cache = {};
  list.forEach(c => (by[c.screen] = by[c.screen] || []).push(c));
  const ids = [...ALL.filter(s => by[s.id]).map(s => s.id), ...Object.keys(by).filter(id => !BY_ID[id])];
  const group = (id) => {
    const s = BY_ID[id], n = cmtPending(id).length, asking = cmtAsk && cmtAsk.kind === 'batch' && cmtAsk.screen === id;
    const head = s ? `${esc(s.f.title)} › ${esc(s.label)}` : `Pantalla que ya no existe (${esc(id)})`;
    const batch = !n ? '' : asking
      ? `<span class="cp-ask">¿Resolver ${n}?</span><button type="button" class="tb" data-cmt="pa" data-do="batch-ok" data-screen="${esc(id)}">Sí, resolver</button><button type="button" class="tb" data-cmt="pa" data-do="ask-no">Cancelar</button>`
      : `<button type="button" class="tb" data-cmt="pa" data-do="batch" data-screen="${esc(id)}">Resolver pendientes (${n})</button>`;
    return `<section class="cp-group"><h5><span>${head}</span><span class="cp-batch">${batch}</span></h5><ul class="cp-list">${by[id].map(c => cmtItem(c, cache)).join('')}</ul></section>`;
  };
  const nRes = cnt('resolved'), clearing = cmtAsk && cmtAsk.kind === 'clear';
  P.innerHTML = `<div class="cp-top"><div class="cp-row"><h4>Comentarios · ${comments.length}</h4><button type="button" class="tb" data-cmt="panel-close" title="Cerrar (Esc)">Cerrar</button></div>` +
    `<div class="cp-row"><div class="seg" role="group" aria-label="Filtrar por estado">${CMT_FILTERS.map(([v, l]) => `<button type="button" data-cmt="filter" data-v="${v}" aria-pressed="${v === cmtFilter}">${l} ${v === 'all' ? comments.length : cnt(v)}</button>`).join('')}</div>` +
    `<select id="cmtPrioF" aria-label="Filtrar por prioridad"><option value="">Toda prioridad</option>${Object.entries(CMT_PRIO).map(([k, v]) => `<option value="${k}"${k === cmtPrioF ? ' selected' : ''}>${v}</option>`).join('')}</select></div></div>` +
    `<div class="cp-body">${ids.length ? ids.map(group).join('') : '<p class="cp-empty">No hay comentarios con este filtro.</p>'}</div>` +
    (nRes ? `<div class="cp-foot">${clearing ? `<span class="cp-ask">¿Borrar ${nRes} resuelto(s)?</span><button type="button" class="tb" data-cmt="pa" data-do="clear-ok">Sí, borrar</button><button type="button" class="tb" data-cmt="pa" data-do="ask-no">Cancelar</button>` : `<button type="button" class="tb" data-cmt="pa" data-do="clear">Limpiar resueltos (${nRes})</button>`}</div>` : '');
  if (cmtAsk && cmtAsk.kind === 'reopen') { const n = $('#cmtNote', P); if (n) n.focus(); }
}
function setPanel(on) {
  if (on && isClean()) return;
  cmtPanelOn = on;
  $('#cmtPanel').hidden = !on;
  $('#cmtListBtn').setAttribute('aria-pressed', String(on));
  if (on) { cmtAsk = null; cmtFilter = cmtOpen().length || !cmtApplied().length ? 'open' : 'applied'; cmtPanelRender(); }
}
/* Acciones del panel. Reabrir: la nota opcional se anexa a `text` como «[Reabierto AAAA-MM-DD] nota» (el agente la ve en el comentario). */
function cmtAct(a, id, screen) {
  const c = comments.find(x => x.id === id);
  if (a === 'reopen') cmtAsk = { kind: 'reopen', id };
  else if (a === 'batch') cmtAsk = { kind: 'batch', screen };
  else if (a === 'clear') cmtAsk = { kind: 'clear' };
  else if (a === 'ask-no') cmtAsk = null;
  else {
    if (a === 'resolve' && c) c.status = 'resolved';
    else if (a === 'del' && c) comments = comments.filter(x => x !== c);
    else if (a === 'reopen-ok' && c) {
      const note = ($('#cmtNote') || { value: '' }).value.trim();
      c.status = 'open';
      if (note) c.text += `\n\n[Reabierto ${new Date().toISOString().slice(0, 10)}] ${note}`;
    }
    else if (a === 'batch-ok') cmtPending(screen).forEach(x => { x.status = 'resolved'; });
    else if (a === 'clear-ok') comments = comments.filter(x => x.status !== 'resolved');
    cmtAsk = null; closePop(); cmtSave(); return renderPins();
  }
  cmtPanelRender();
}
/* Clic en un ítem: navega (hash del router), activa el modo comentarios, centra y resalta el elemento y abre su popover */
function cmtJump(id) {
  const c = comments.find(x => x.id === id); if (!c) return;
  if (!BY_ID[c.screen]) return toast('La pantalla de este comentario ya no existe');
  setMap(false);
  if (!cmtOn) setCmt(true);
  cmtFocus = id;
  const s = BY_ID[c.screen];
  goTo(c.screen, c.state !== s.states[0] ? c.state : undefined);
}
function cmtReveal(id) {
  const c = comments.find(x => x.id === id); if (!c || c.screen !== current.id) return;
  let el = null; try { el = $(c.selector, $('#canvas')); } catch (e) { /* selector inválido */ }
  if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('cmt-flash'); setTimeout(() => el.classList.remove('cmt-flash'), 1800); }
  else toast('El elemento ya no existe en esta pantalla/estado');
  renderPins();
  const pin = $(`#cmtLayer [data-id="${id}"]`);
  if (pin) { const r = pin.getBoundingClientRect(); openPop(c, r.right + 8, r.top); }
}
/* Captura en fase de captura: en modo comentarios un clic en #canvas NO navega, abre el popover */
document.addEventListener('click', (e) => {
  if (!cmtOn || isClean()) return;
  const t = e.target.closest('#canvas *');
  if (!t) return;
  e.preventDefault(); e.stopPropagation();
  const a = t.closest(`${INTER}, [data-goto]`), el = a && $('#canvas').contains(a) ? a : t;
  openPop(cmtDraft(el), e.clientX + 8, e.clientY + 8);
}, true);
document.addEventListener('mouseover', (e) => {
  if (!cmtOn) return;
  $$('.cmt-hov').forEach(x => x.classList.remove('cmt-hov'));
  /* Los contenedores de layout (.app, .app-main) ocupan toda la altura y su borde punteado se confunde con ruido. */
  const t = e.target.closest('#canvas *'); if (t && !t.matches('.app, .app-main')) t.classList.add('cmt-hov');
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cmt]'); if (!b) return;
  const act = b.dataset.cmt;
  if (act === 'pin') { const c = comments.find(x => x.id === b.dataset.id), r = b.getBoundingClientRect(); if (c) openPop(c, r.right + 8, r.top); }
  else if (act === 'save') cmtCommit();
  else if (act === 'cancel' || act === 'close') closePop();
  else if (act === 'toggle') { cmtEdit.status = 'resolved'; closePop(); cmtSave(); renderPins(); }
  else if (act === 'reopen') { cmtEdit.status = 'open'; closePop(); cmtSave(); renderPins(); }
  else if (act === 'del') { comments = comments.filter(x => x !== cmtEdit); closePop(); cmtSave(); renderPins(); }
  else if (act === 'copy') cmtCopy();
  else if (act === 'download') cmtDownload();
  else if (act === 'import') $('#cmtFile').click();
  else if (act === 'goto') cmtJump(b.dataset.id);
  else if (act === 'pa') cmtAct(b.dataset.do, b.dataset.id, b.dataset.screen);
  else if (act === 'filter') { cmtFilter = b.dataset.v; cmtAsk = null; cmtPanelRender(); }
  else if (act === 'panel-close') setPanel(false);
});
document.addEventListener('change', (e) => { if (e.target.id === 'cmtPrioF') { cmtPrioF = e.target.value; cmtAsk = null; cmtPanelRender(); } });
$('#cmtPanel').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'cmtNote' && cmtAsk) cmtAct('reopen-ok', cmtAsk.id); });
$('#cmtListBtn').addEventListener('click', () => setPanel(!cmtPanelOn));
$('#cmtPop').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) cmtCommit(); });
$('#cmtFile').addEventListener('change', (e) => { if (e.target.files[0]) cmtImport(e.target.files[0]); e.target.value = ''; });
window.addEventListener('resize', renderPins);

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
  if (e.key === 'Escape') {
    if (!$('#cmtPop').hidden || !$('#cmtOut').hidden) return closePop();
    if (cmtPanelOn && cmtAsk) { cmtAsk = null; return cmtPanelRender(); }
    return cmtPanelOn ? setPanel(false) : setMap(false);
  }
  if (e.key === 'Enter' && e.target.matches('[data-goto]:not(button):not(a), .mthumb')) return e.target.click();
  if (e.target.matches('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'h') setHot(!document.body.classList.contains('hot'));
  else if (k === 'c') setCmt(!cmtOn);
  else if (k === 'l') setPanel(!cmtPanelOn);
  else if (k === 'm') setMap($('#map').hidden);
  else if (e.key === 'ArrowLeft') $('#prev').click();
  else if (e.key === 'ArrowRight') $('#next').click();
});
$('#prev').addEventListener('click', () => { const p = prevOf(current); if (p) goTo(p.id); });
$('#next').addEventListener('click', () => { const n = nextOf(current); if (n) goTo(n); });
$('#mapBtn').addEventListener('click', () => setMap($('#map').hidden));
$('#kBtn').addEventListener('click', openPal);
$('#hotBtn').addEventListener('click', () => setHot(!document.body.classList.contains('hot')));
$('#cmtBtn').addEventListener('click', () => setCmt(!cmtOn));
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
cmtRefresh();
if (ISSUES.length) console.warn(`Maqueta: ${ISSUES.length} hallazgo(s) del validador. Ejecuta validate() o abre el Mapa.`);
