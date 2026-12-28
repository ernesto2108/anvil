# Recetas — HTML (maqueta navegable)

Implementación de las recetas de `SKILL.md` para la herramienta HTML (default). Estructura de archivos, tokens y router: `reference/html-workflow.md` y carpeta `reference/html-starter/` de `/design-system`. Aquí solo lo específico de construir pantallas.

## Principios

- **Archivos separados** — tokens en `tokens.css`; componentes en `components.js` + `components.css`; pantallas solo en `screens.js` (rutas en `design_dir` / `components_path` / `tokens_path`, resueltas por el Gate de Ubicación de Artefactos).
- **Helpers, no markup repetido** — todo patrón que aparece 2+ veces es un helper JS en `components.js` (`btn`, `card`, `field`, `badge`, `tableRow`…). Equivale a "componente + instancias". Un componente nuevo se agrega a `components.js`/`components.css`, nunca inline en `screens.js`.
- **Tokens siempre** — `var(--token)`; nunca hex ni px sueltos fuera de `tokens.css`.
- **Mobile-first** — escribir el layout mobile en el CSS base de `components.css` y ampliar con `@media (min-width: …)`.
- **Un `step` de `FLOWS` por pantalla** (en `screens.js`) — `id` kebab-case estable y único; `label` con convención `"N-Pantalla"`; el flow es el Journey. Los estados (vacío/error/loading) son `states` del mismo step, no pantallas aparte.
- **La navegación del producto es la navegación real** — menú, CTAs, filas → detalle, breadcrumbs, campana/avatar llevan `data-goto`; edges declarados en `next`.

## Construir una pantalla

1. Verifica que los helpers que necesitas existen en `components.js`; si falta uno, créalo primero en `components.js` (+ `components.css`) (tokens → componentes → pantallas).
2. En `screens.js`, agrega el step a su flow: `{ id, label, states, next, r: (st) => page(titulo, contenido) }` usando solo helpers y clases del sistema. Pantallas dentro de la app envueltas en `shell(activo, …)` (menú del producto con `data-goto`).
3. CTAs con `data-goto="<id destino>"` (helper `btn(..., { goto })`, `go(texto, id)`, `dataRow(..., { goto })`, `bc([...])`). Cada destino aparece en `next`. Lo que no lleva a ningún lado: `{ inert: 'motivo' }`.
4. Estados declarados en `states` y renderizados por `r(st)`; dropdown de filtro y buscador con `dropdown`/`searchBox`/`dataRow({ group, tag })` funcionando con `MOCK`.
5. Completa `n: N(cambios, supuestos, pendientes)`.
6. Navega a `?clean#<id>` (y `#<id>:<estado>`) y captura en 375 / 768 / 1280 (Chrome MCP). Corrige antes de pasar a la siguiente.
7. Al terminar el flujo: abre SIN `?clean`, revisa barra y Mapa, ejecuta `validate()` y recorre el flujo con clics.
8. Copia, no reconstruyas: variantes (estados) = valor de `states` que reutiliza el mismo helper con otros parámetros; dark = botón Modo.

## Layouts responsive por receta

| Receta (SKILL.md) | Mobile (base) | Tablet `>= 600px` | Desktop `>= 1024px` |
|---|---|---|---|
| Auth (1) | Una columna: header de marca compacto + formulario | Formulario centrado, `max-width` | Dividido: panel de marca + panel de formulario (`grid-template-columns`) |
| App shell (2) | Barra superior + menú colapsable; contenido con padding `--sp-4` | Barra superior; padding `--sp-6` | Sidebar fija + contenido (`grid`) |
| Tabla de datos (3) | Lista de tarjetas (Receta 6) o tabla en `.twrap` con scroll horizontal | Tabla en `.twrap` | Tabla completa |
| Detalle (4) | Una columna apilada | Una columna ancha | Dos columnas (`grid`) |
| Wizard (5) | Stepper compacto (solo paso actual + n/N), botones a ancho completo | Stepper completo | Stepper completo + tarjeta centrada |
| Cards (6) | `grid` 1 col | 2 cols | 3 cols (`repeat(auto-fit, minmax(…))`) |

Para app nativa (iOS/Android), el HTML solo sirve como maqueta del flujo: usar las recetas M1–M4 y `mobile-patterns.md`; el frame de captura es 390 de ancho.

## Estados interactivos

- Dropdown/menú/modal/acordeón: construir el estado abierto como estado del step (`states`, parámetro del `r()`), no solo el cerrado. Dropdown de filtro y buscador con estado real (`dropdown`, `searchBox`).
- Loading = `skeleton()`; empty = `empty()`; error = `alertBox()` (helpers del starter; si el proyecto ya tiene equivalentes, mapearlos).

## Modo oscuro

Redefinir tokens semánticos en `body[data-mode="dark"]` (en `tokens.css`); verificar contraste en badges y texto con la fórmula de `color-craft.md`.

## Anti-patrones

| Anti-patrón | Corrección |
|---|---|
| Hex/px sueltos en CSS de componentes o inline | `var(--token)` |
| Markup repetido en varias pantallas | Helper JS en `components.js` |
| Componente o estilos inline en `screens.js` | Moverlo a `components.js` + `components.css` |
| Ancho fijo en px en contenedores | `max-width` + layout fluido |
| Pantalla sin verificar en 375/768/1280 | Capturar y revisar los tres anchos |
| CTA con `data-goto` a un id inexistente | Diseñar la pantalla o inventariarla como pendiente |
| Menú o CTA sin `data-goto` ni `data-inert` (pantalla suelta) | Conectarlo a su pantalla destino, o `data-inert="motivo"` |
| Dos navegaciones (la de la herramienta y una decorativa del producto) | La del producto es la real: `data-goto` en cada ítem |
| `data-goto` que no está en `next` (o `next` sin elemento clicable) | Alinear edges y clics; revisar `validate()` |
| Revisar el shell solo con `?clean` | Revisar barra, Mapa y hotspots sin `?clean` |
| Sin `<meta viewport>` | Restaurarla |
| Tokens paralelos cuando ya existe sistema | Mapear a los tokens existentes |
