# HTML Design Tool — Flujo de Trabajo del Design System

Cómo construir diseño como **prototipo HTML navegable por flujos** (herramienta por defecto). No requiere servidor, build ni licencia: se abre con doble clic (`file://`). El diseño se separa en capas — tokens, componentes y pantallas — en archivos distintos; las pantallas se registran como datos (`FLOWS`), así que son fáciles de revisar, versionar y capturar.

## Contenido

- Ubicación y starter
- Estructura de archivos
- Modelo de flujos (`FLOWS`)
- Mapeo desde el Design Spec
- Reglas por archivo
- Shell de la maqueta
- Responsive (obligatorio)
- Reglas de tokens
- Validación y capturas
- Validador de navegación
- Comentarios del humano
- Modo claro/oscuro y tema
- Limitaciones

## Ubicación y starter

- **Las rutas las decide el humano** vía el **Gate de Ubicación de Artefactos** de `design-project` (único lugar donde se define). No crear ni escribir nada antes de que ese gate se resuelva. Campos resultantes: `design_dir`, `components_path`, `tokens_path`.
- Default sugerido (compartir el sistema entre features): `design/<feature>/` para `index.html` + `screens.js`, y `design/_system/` para `tokens.css`, `components.css` y `components.js`. Opcional: `README.md` corto en `design_dir` (cómo verla y origen de valores).
- Punto de partida: la carpeta `reference/html-starter/` de esta skill (`index.html`, `tokens.css`, `components.css`, `components.js`, `screens.js`). Genérico: sin dominio ni framework.
  - `index.html` y `screens.js` → `design_dir`.
  - `tokens.css`, `components.css`, `components.js` → `tokens_path` / `components_path`. **Si ya existen ahí, se reutilizan y se extienden; nunca se sobrescriben** (otra feature ya depende de ellos).
  - Ajustar solo las rutas relativas de `index.html` (`<link>` y `<script src>`) si `design_dir` y el sistema no son hermanos como en el default.
- Si el proyecto ya tiene sistema de diseño (Gate de Discovery de Sistema Existente de `design-project`, `existing_design_system: yes`): `tokens.css` pasa a ser un **mapa de alias** a los tokens existentes (o se enlaza el CSS existente desde `index.html`), y `components.js`/`components.css` **referencian/mapean** la librería existente en vez de duplicarla. No inventar paralelos.

## Estructura de archivos

| Archivo | Capa | Qué contiene | Se edita al... |
|---|---|---|---|
| `tokens.css` | Tokens | Única fuente de valores visuales en `:root` (color, tipografía, espaciado, radio, sombra, touch-min); tema (`body[data-theme]`) y modo oscuro (`body[data-mode="dark"]`). Solo custom properties | definir/mapear tokens |
| `components.css` | Componentes | Base + clases de componentes mobile-first que solo consumen `var(--token)` + media queries `min-width` | agregar/variar componentes |
| `components.js` | Componentes | Helpers (`btn`, `go`, `field`, `card`, `badge`, `page`, `appShell`, `bc`, `dataTable`/`dataRow`, `searchBox`, `dropdown`, `empty`, `skeleton`, `alertBox`, `ic`/`ICONS`…): una función por componente, devuelve HTML | agregar/variar componentes |
| `screens.js` | Pantallas | `MOCK` (datos), `N` (notas), `FLOWS` (journeys → pantallas → edges). Debajo de "Shell — NO EDITAR": índices, router, barra, Mapa, paleta, hotspots, comentarios y validador | agregar pantallas y flujos |
| `index.html` | Shell | `<meta viewport>`, `<link>` a los CSS, marcado y estilos de la barra/Mapa/paleta, `<script src>` en orden | rutas relativas (casi nunca) |

**Orden de carga (obligatorio):** `tokens.css` → `components.css` → DOM → `components.js` → `screens.js`. Son scripts clásicos (no módulos ES): los módulos ES no cargan por `file://` por restricción de CORS del navegador. Las declaraciones top-level de `components.js` quedan visibles para `screens.js`.

Dentro de `screens.js` solo se tocan `MOCK` y `FLOWS`; la sección "Shell — NO EDITAR" es código del starter (ver "Shell de la maqueta").

## Modelo de flujos (`FLOWS`)

Una maqueta es un **conjunto de flujos**, no una lista de pantallas sueltas. `FLOWS` reemplaza al antiguo registro plano por grupos.

```js
const FLOWS = [
  { id: 'auth', title: 'Acceso', steps: [
    { id: 'login', label: '1-Login', states: ['default', 'error', 'loading'], next: ['lista', 'registro'],
      r: (st) => page('Iniciar sesión', card(`…${btn('primary full', 'Entrar', { goto: 'lista' })}…`)),
      n: N(['cambios'], ['supuestos'], ['pendientes']) },
    …
  ] },
];
```

| Campo | Regla |
|---|---|
| `flow.id` / `flow.title` | Journey del Design Spec. `title` es el texto de la fila en el Mapa y el primer tramo del breadcrumb |
| `step.id` | kebab-case, estable y **único en todo el archivo** (es el destino de `data-goto` y el hash `#id`) |
| `step.label` | `N-Pantalla` (ej. `1-Login`). Criterio de orden único: el orden del flujo |
| `step.states` | Estados navegables (`default` primero; `empty`, `error`, `loading` o los del Design Spec). Los estados NO son pantallas aparte: `r(st)` los renderiza y el selector de la barra los alterna. Dark no es estado (botón Modo) |
| `step.next` | Edges: ids a los que puede ir. Cada edge necesita un elemento con `data-goto` en algún estado, y cada `data-goto` del contenido (salvo el menú, `data-nav`) debe estar en `next` |
| `step.final` | `true` si el paso cierra el flujo a propósito (sin `next`) |
| `step.n` | Notas (cambios, supuestos, pendientes) |

## Mapeo desde el Design Spec

| Design Spec | En HTML |
|---|---|
| Tokens / variables (`$token`) | Custom properties en `tokens.css` (`--color-primary`) |
| Modos (light/dark) | Redefinir tokens semánticos bajo `body[data-mode="dark"]` en `tokens.css` |
| Componentes | Helper en `components.js` + clase en `components.css`; variantes = parámetro/modificador de clase |
| Journey | Una entrada de `FLOWS` (`id`, `title`) |
| Pantallas (`"Journey / N-Pantalla"`) | Un `step` dentro del flow (`label` = `N-Pantalla`; `id` estable en kebab-case) |
| Estados (loading/empty/error/expandido) | Valores de `states` del step, renderizados por parámetro de `r(st)` |
| Transiciones entre pantallas | `next` del step + `data-goto` real en el elemento (CTA, fila, menú, breadcrumb) |
| Datos de ejemplo | `MOCK` en `screens.js` (contenido real del Design Spec) |
| Notas, supuestos, pendientes | Campo `n` del step |
| Navegación del producto (menú, avatar, campana) | `appShell(MOCK.nav, activo, …)` con `data-goto` por ítem; cada ítem apunta a una pantalla construida |

## Reglas por archivo

- **Componente nuevo** → se agrega a `components.js` (+ `components.css`). **Nunca inline en `screens.js`**: ni markup repetido ni `<style>`/estilos de componente.
- **Pantalla nueva** → solo se toca `screens.js` (step en su flow + `next`). Si necesita un componente que no existe: primero el componente, luego la pantalla (tokens → componentes → pantallas).
- **Token nuevo** → solo `tokens.css`; `components.css` y `screens.js` jamás definen valores.
- Si `existing_design_system: yes`: no se crea componente ni token que ya exista; se propone la adición faltante con aprobación.
- `tokens.css` y los componentes son compartidos entre features: cambiar un token/componente existente afecta a las demás maquetas; explicar el alcance antes de tocarlos (Reglas de Iteración).

## Shell de la maqueta

La herramienta no navega por el humano: **la navegación es la del propio producto**. El shell solo aporta una barra delgada superior (~40px, sin sidebar de pantallas; el canvas ocupa todo el ancho).

| Elemento de la barra | Qué hace |
|---|---|
| Breadcrumb | Ruta del flujo actual (`Flujo › Paso › Paso`), calculada por edges; cada tramo es clicable |
| Selector de estado | Segmentado (Default / Vacío / Error / Loading…), solo si el paso declara más de un estado |
| Anterior / Siguiente | Siguen los edges (`next`), no el orden de una lista. Atajos `←` / `→` |
| Mapa (`M`) | Una fila por journey con miniaturas reales conectadas por flechas; clic abre la pantalla. Muestra el reporte del validador; el botón lleva un contador rojo si hay hallazgos |
| Buscar (`Cmd/Ctrl+K`) | Paleta para saltar a cualquier pantalla por label, id o flujo (imprescindible con 30+) |
| Hotspots (`H`) | Azul = clicable con destino · rojo = interactivo sin destino · punteado = inerte declarado |
| Comentar (`C`) | Modo comentarios: el humano marca en la maqueta qué cambiar (ver "Comentarios del humano") |
| Comentarios (`L`) | Panel flotante con todos los comentarios (filtros, navegar al elemento, resolver/reabrir). El botón lleva dos contadores: azul = abiertos, ámbar = por revisar |
| Tema / Modo | Color primario alterno y claro/oscuro |

**Navegación del producto (reglas de construcción):**

- Todo elemento con destino lleva `data-goto="<id>"`: ítems del menú del producto, CTAs, filas de tabla → detalle, breadcrumbs, campana/avatar → panel/menú. El historial del navegador (hash `#id` o `#id:estado`) da el "atrás"; `data-back` lo invoca explícitamente.
- Controles con estado (dropdown de filtro, buscador) funcionan con `MOCK` (`dropdown`, `searchBox`, `dataRow({ group, tag })`), no son decoración.
- Cada ítem de menú y cada CTA principal tiene su pantalla construida, o se declara inerte con motivo: `data-inert="<motivo>"` (`btn(..., { inert: 'motivo' })`). `aria-disabled="true"` también es válido para deshabilitados.
- El menú del producto (`data-nav`) cuenta para alcanzabilidad pero no exige edge en `next`.

**Código del starter (no se reescribe):** el shell de `screens.js` ("Shell — NO EDITAR") y el marcado/estilos de `index.html` son del starter. El agente no los modifica al construir pantallas; un cambio al shell se propaga a las maquetas existentes (cada feature lleva su copia) y se declara como cambio de starter.

**Tokens del shell:** usa solo tokens del sistema (`--color-*`, `--sp-*`, `--fs-*`, `--radius-*`, `--shadow-card`), de modo que respeta tema y modo oscuro. Sin hex sueltos. El prefijo `--shell-*` se reserva para medidas propias de la herramienta (alto de barra, miniatura), nunca para color.

## Responsive (obligatorio)

Todo diseño es responsive, sin excepción.

- **Breakpoints estándar** (si el sistema existente declara otros, usar esos y declararlos en el README): mobile `< 600px`, tablet `600–1023px`, desktop `>= 1024px`. Anchos de verificación: **375 / 768 / 1280**.
- **Mobile-first:** el CSS base es el layout mobile; las media queries solo usan `min-width` para ampliar.
- **Viewport meta** siempre presente (en `index.html`).
- **Layout fluido:** `grid`/`flex` con `minmax`, `auto-fit`, `max-width`; sin anchos fijos en px para contenedores. Tablas anchas en contenedor con `overflow-x: auto`.
- **Touch targets** `>= 44px` (`--touch-min`) en controles interactivos del producto.
- Una pantalla no está terminada hasta verificarla en los tres anchos. Si el comportamiento cambia por breakpoint (p. ej. sidebar → menú, tabla → tarjetas), documentarlo en el campo `n` del step.
- Los CSS variables no funcionan dentro de `@media`: los valores de breakpoint se repiten literalmente en las media queries de `components.css`, declarados en un comentario junto a ellas (única excepción permitida a "sin valores sueltos"). Si cambian, cambiarlos en ambos sitios.

## Reglas de tokens

- Cada propiedad visual usa `var(--token)`. El equivalente de la regla "`$variable` en Pencil".
- Nombrar semánticamente (`--color-primary`), no por valor.
- Prohibido: hex, `px` de color/tipografía/espaciado/radio fuera de `tokens.css`. Única excepción: las medidas `--shell-*` de la herramienta (`index.html`), que no son parte del diseño.
- Sin dominio inventado: usar contenido real del Design Spec; si falta, pedirlo.

## Validación y capturas

Con Chrome MCP (o el navegador disponible), dos pasadas:

**A. Pantallas (modo captura)**

1. Abrir `file://<ruta>/index.html?clean#<id>` (o `#<id>:<estado>`) — `?clean` oculta barra, Mapa, paleta y notas; deja solo la pantalla.
2. Redimensionar la ventana a 375, 768 y 1280 de ancho y capturar cada pantalla y cada estado declarado.
3. Revisar: nada desbordado, sin scroll horizontal no intencional, jerarquía legible, contraste, estados. Comprobar que no hay 404 de `tokens.css`/`components.*` (rutas relativas correctas).

**B. Shell y flujos (SIN `?clean`)** — `?clean` esconde el shell y nadie lo revisaría:

1. Abrir `index.html#<id>` sin `?clean` y revisar la barra: breadcrumb correcto, selector de estados, Anterior/Siguiente siguiendo los edges, ancho completo del canvas.
2. Abrir el Mapa: cada journey en su fila, miniaturas legibles, flechas coherentes, validador sin hallazgos (o hallazgos inventariados).
3. Activar Hotspots (`H`) en las pantallas principales: nada en rojo salvo lo inventariado.
4. Recorrer al menos un flujo completo con clics reales del producto (sin la barra): menú, CTA, fila → detalle, breadcrumb, atrás.
5. Si hay `feedback.json` en la carpeta: tras iterar, comprobar con el modo comentarios (`C`) que los pins de los comentarios aplicados siguen anclados (los `applied` quedan "Por revisar": el agente no los cierra).

Si no hay navegador disponible: reportarlo explícitamente como validación pendiente; no declarar la pantalla ni el flujo verificados.

## Validador de navegación

El shell incluye un validador que renderiza todas las pantallas en todos sus estados. Se ejecuta con `validate()` en consola y alimenta el reporte del Mapa. Reporta:

| Hallazgo | Significa |
|---|---|
| `sin-destino` | botón/enlace sin `data-goto`, `data-back`, `data-toggle`/`data-pick` ni `data-inert` |
| `inerte-sin-motivo` | `data-inert` vacío |
| `destino-inexistente` | `data-goto` a un id que no existe (**CTA huérfano**) |
| `edge-inexistente` / `edge-sin-elemento` | `next` apunta a un id inexistente, o no hay elemento clicable que lo implemente |
| `clic-sin-edge` | `data-goto` que no está declarado en `next` (el Mapa mentiría) |
| `inalcanzable` | pantalla a la que no se llega desde ningún flujo (primer paso de cada flow, edges y `data-goto`) |
| `sin-salida` | paso sin `next` que no está marcado `final: true` |
| `id-duplicado`, `render` | ids repetidos o `r()` que lanza error |

Todo hallazgo sin resolver va al reporte de cierre (sección "CTAs huérfanos" y pendientes), salvo que el humano lo acepte como pendiente explícito.

## Comentarios del humano

El humano marca en la propia maqueta qué cambiar (sin fotos ni descripciones de memoria) y el agente lee esos comentarios al iterar.

**Activar:** botón **Comentar** de la barra o tecla `C` (no actúa con el foco en un input/textarea). En este modo un clic en cualquier elemento del canvas **no navega**: abre un popover con texto, prioridad (`ajuste` | `bug` | `falta` = falta algo), Guardar/Cancelar (`Esc` cierra, `Cmd/Ctrl+Enter` guarda). Cada comentario se ve como un pin numerado anclado al elemento (se reposiciona al cambiar de pantalla/estado y al redimensionar); clic en el pin = editar, borrar, marcar resuelto/reabrir (los "por revisar" llevan borde ámbar). Los pins solo se muestran con el modo activo; `?clean` los oculta junto con el resto del shell. Si el elemento ya no existe en el estado actual, el pin aparece con borde punteado arriba a la izquierda.

**Qué guarda** (localStorage, clave por ruta de la maqueta): por comentario `id` (`c1`, `c2`…), `flow`, `screen` (id de pantalla), `state`, `selector` (CSS corto: prefiere `id`, `data-goto`, clase + `nth-of-type`), `elementText` (≤80 chars), `goto`, `viewport` (`bp` = 375/768/1280 más cercano + `px` real), `theme` (A/B), `mode` (light/dark), `text`, `priority`, `status`, `createdAt` y, opcional, `reply` (respuesta del agente).

**Estados (`status`):** `open → applied → resolved`; reabrir vuelve a `open`.

| Estado | Significa | Quién lo pone |
|---|---|---|
| `open` | Pendiente de atender (nuevo o reabierto) | El humano |
| `applied` | El agente aplicó el cambio (o explicó por qué no) y dejó `reply`. En la UI: **Por revisar** | El agente |
| `resolved` | El humano revisó y lo da por cerrado | **Solo el humano** |

El agente NUNCA escribe `resolved`: cerrar es una decisión del humano tras ver el resultado. Los `feedback.json` antiguos con solo `open`/`resolved` siguen siendo válidos.

**Panel de comentarios (`L` o botón "Comentarios"):** capa flotante sobre la maqueta (no empuja el canvas; `Esc` cierra; `?clean` lo oculta). Con el foco en un input/textarea la tecla `L` no actúa.

- Encabezado con el total y filtros de estado (Abiertos / Por revisar / Resueltos / Todos, con conteo) y filtro por prioridad. Por defecto abre en Abiertos; si no hay abiertos pero sí por revisar, en Por revisar.
- Lista agrupada por `flujo › pantalla` (mismo orden que `FLOWS`). Cada ítem: id, prioridad, estado, texto, elemento (`elementText`) y la `reply` del agente. Si el elemento ya no existe en esa pantalla/estado, el ítem lo indica ("elemento no encontrado").
- **Clic en un ítem:** navega a la pantalla/estado (respeta el hash del router), activa el modo comentarios, centra y resalta el elemento y abre su popover.
- **Acciones por estado:** `open` → Resolver · Borrar; `applied` → Resolver · Reabrir; `resolved` → Reabrir · Borrar. **Reabrir** pide una nota opcional (confirmar con Enter): se anexa al `text` como `[Reabierto AAAA-MM-DD] nota`, así el agente la ve en el comentario; la `reply` anterior se conserva.
- **Lote:** "Resolver pendientes (N)" por grupo de pantalla: resuelve los `open` + `applied` de esa pantalla **tal como los muestran el filtro y la prioridad activos**. "Limpiar resueltos (N)" borra todos los `resolved`. Ambos piden confirmación inline (Sí / Cancelar), sin diálogos del navegador.

**Dónde más se ve:** el Mapa muestra por pantalla dos contadores (azul = abiertos, ámbar = por revisar) y el panel del validador agrega una línea informativa ("N abiertos y M por revisar"; no es hallazgo ni error). `validate()` lo imprime como `info`.

**Dos vías de exportar** (visibles con el modo activo):

| Vía | Qué hace | Cuándo |
|---|---|---|
| A. **Copiar para Claude** | Markdown agrupado por pantalla (selector, texto del elemento, contexto, comentario) de los comentarios **abiertos** al portapapeles (los `applied` y `resolved` no se reenvían). Si el portapapeles falla (`file://`), abre un textarea con el texto ya seleccionado | Iteración rápida en la sesión: pegar en el chat |
| B. **Descargar** | Baja `feedback.json` con **todos** los comentarios (`{ version, mockup, exportedAt, comments[] }`). Guardarlo en `design_dir` junto a `index.html` | Revisión que el agente leerá del repo en otra sesión |

**Ciclo completo:**

1. El humano comenta en la maqueta y exporta (A o B).
2. El agente itera sobre los `open`, responde comentario por comentario y actualiza `feedback.json`: `status: "applied"` + `reply` en los aplicados; `reply` con el motivo (y `status` sin cambiar) en los no aplicados. Nunca `resolved`.
3. El humano abre la maqueta y pulsa **Importar** con ese `feedback.json`: se actualizan `status` y `reply` por `id` (acepta los tres estados; los ids desconocidos se agregan). Los comentarios quedan en "Por revisar".
4. El humano abre el panel (`L`), revisa cada cambio en la maqueta (clic en el ítem) y **resuelve** o **reabre** (con nota). Lo reabierto vuelve a `open` y entra en la siguiente iteración.

Importar pisa `status`/`reply` locales con los del archivo: si el humano ya resolvió o reabrió algo en la maqueta, no importar un `feedback.json` anterior a esos cambios.

Reglas de construcción: los pins y el popover viven fuera de `#canvas` (no se pierden al re-renderizar y no entran en la maqueta exportada ni en capturas `?clean`); solo usan tokens del sistema. Limitación: el selector puede dejar de coincidir si se reestructura el markup; entonces el agente usa `screen`, `state`, `elementText` y `text` para ubicar el cambio.

## Modo claro/oscuro y tema

- Modo oscuro: redefinir solo tokens semánticos bajo `body[data-mode="dark"]` en `tokens.css` (superficies elevadas más claras, no inversión).
- Tema (color primario alterno): `body[data-theme="..."]` sobreescribiendo `--color-primary*` en `tokens.css`.
- Ambos se alternan con los botones de la barra (shell de `screens.js`).

## Limitaciones

- No hay componentes "madre/instancia" nativos: la disciplina es un helper por componente; duplicar markup en pantallas es el anti-patrón equivalente.
- Los íconos del starter son un set mínimo en `ICONS` (`components.js`); ampliar con el set del proyecto (documentar su nombre para los devs).
- El shell vive en `screens.js`/`index.html`: cada feature lleva su copia (no editable). Si cambia el shell del starter, hay que propagarlo a las features existentes.
- Las miniaturas del Mapa renderizan las pantallas reales: con muchas pantallas pesadas el Mapa tarda en abrir.
- El HTML es referencia de diseño, no código de producto.
