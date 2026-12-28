/*
  COMPONENTES (helpers JS) — único lugar de componentes reutilizables de la maqueta.
  Script clásico (sin módulos ES, para que funcione abriendo file:// sin servidor ni build):
  las declaraciones top-level quedan disponibles para screens.js, que se carga DESPUÉS.

  Reglas:
    - Una función por componente; devuelve HTML. Variantes = parámetros. Estilos en components.css.
    - Componente nuevo (shell, tabla, stepper, modal, íconos nuevos…) = se agrega AQUÍ, nunca inline en screens.js.
    - Sin pantallas, sin datos de dominio, sin router (eso es screens.js).
    - Si el proyecto ya tiene librería de componentes (existing_design_system: yes): cada helper se
      mapea a la librería existente (mismos nombres/props/clases) en vez de duplicar markup propio.

  Contrato de interacción (lo lee el shell de screens.js; todo elemento interactivo declara UNA de estas):
    data-goto="<id>"       navega a la pantalla <id> (menú, CTA, fila, breadcrumb, avatar…)
    data-back              vuelve atrás (historial del navegador)
    data-toggle / data-pick / data-search   controles con estado que funcionan con datos de ejemplo (dropdown, buscador)
    data-inert="<motivo>"  inerte a propósito; el motivo es obligatorio (p. ej. "fuera de alcance de la maqueta")
    aria-disabled="true"   deshabilitado
  Un botón/enlace sin ninguna de estas se marca en rojo en el modo Hotspots y el validador lo reporta.
*/

/* Íconos: set mínimo. Ampliar con el set del proyecto (documentar su nombre para los devs). */
const ICONS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
};
const ic = (n, s) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${s ? ` style="font-size:${s}px"` : ''}>${ICONS[n] || ''}</svg>`;

/* goto: id de la pantalla destino · back: vuelve atrás · inert: motivo de inercia (string) */
const btn = (cls, text, { icon, goto, back, inert, disabled } = {}) =>
  `<button type="button" class="btn ${cls}"${goto ? ` data-goto="${goto}"` : ''}${back ? ' data-back' : ''}${inert ? ` data-inert="${inert}"` : ''}${disabled ? ' aria-disabled="true"' : ''}>${icon ? ic(icon, 18) : ''}${text}</button>`;
const go = (text, goto) => `<button type="button" class="link" data-goto="${goto}">${text}</button>`;
const badge = (kind, text) => `<span class="badge ${kind}">${text}</span>`;
const field = (label, { value = '', err = '', ph = '' } = {}) =>
  `<div class="field"><label>${label}</label><input class="input${err ? ' err' : ''}" value="${value}" placeholder="${ph}">${err ? `<span class="help err">${err}</span>` : ''}</div>`;
const card = (inner) => `<section class="card">${inner}</section>`;
const page = (title, inner) => `<div class="page"><h1 class="pg">${title}</h1>${inner}</div>`;

/* Shell del PRODUCTO (menú real de navegación). items: [{ label, goto }]; active: goto del ítem activo.
   Cada ítem lleva data-goto + data-nav (el validador no lo trata como edge del flujo, pero cuenta para alcanzabilidad). */
const appShell = (items, active, inner) =>
  `<div class="app"><nav class="app-nav" aria-label="Principal">${items.map(i => `<button type="button" class="nav-i" data-goto="${i.goto}" data-nav${i.goto === active ? ' aria-current="page"' : ''}>${i.label}</button>`).join('')}</nav><div class="app-main">${inner}</div></div>`;

/* Breadcrumb del producto. items: [{ t, goto }]; el último (sin goto) es la ubicación actual. */
const bc = (items) =>
  `<nav class="bc" aria-label="Ruta">${items.map(i => i.goto ? `<button type="button" class="link" data-goto="${i.goto}">${i.t}</button>` : `<span aria-current="page">${i.t}</span>`).join('<span aria-hidden="true">›</span>')}</nav>`;

/* Tabla de datos. Fila con goto = clicable (fila → detalle). group/tag = participa en buscador/dropdown de ejemplo. */
const dataTable = (heads, rows) =>
  `<div class="twrap"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
const dataRow = (cells, { goto, group, tag } = {}) =>
  `<tr${goto ? ` data-goto="${goto}" tabindex="0" role="link"` : ''}${group ? ` data-item="${group}"` : ''}${tag ? ` data-tag="${tag}"` : ''}>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;

/* Controles con estado (funcionan con los datos de ejemplo; el shell los conecta por data-*).
   searchBox filtra las filas [data-item="<group>"] por texto; dropdown filtra por data-tag (value '*' = todos). */
const searchBox = (group, ph = 'Buscar') =>
  `<input class="input" type="search" data-search="${group}" placeholder="${ph}" aria-label="${ph}">`;
const dropdown = (group, label, options) =>
  `<div class="dd" data-group="${group}" data-value="*"><button type="button" class="btn outlined" data-toggle aria-haspopup="true">${label}: <span data-pick-out>${options[0].label}</span>${ic('chev', 14)}</button><div class="pop" hidden>${options.map((o, i) => `<button type="button" class="pop-i${i === 0 ? ' on' : ''}" data-pick="${group}" data-value="${o.value}">${o.label}</button>`).join('')}</div></div>`;

/* Estados de pantalla */
const empty = (title, action = '') => `<div class="empty"><b>${title}</b>${action}</div>`;
const skeleton = (n = 3) => `<div class="stack" aria-busy="true">${Array.from({ length: n }, () => '<div class="skel"></div>').join('')}</div>`;
const alertBox = (kind, text) => `<div class="alert ${kind}" role="alert">${text}</div>`;
