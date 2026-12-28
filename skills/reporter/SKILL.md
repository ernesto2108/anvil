---
name: reporter
description: Aplica el delta a `.project-context/` al cierre de un run que modificó archivos, y opcionalmente produce un reporte de ejecución (`last-run.md`) bajo triggers especiales. Los archivos Core/* y Technical domain/* de `.project-context/` solo se modifican siguiendo el flujo de esta skill (la tabla de mapeo de `context-nav/update.md`); el agente o la sesión que carga la skill y sigue su flujo actúa como reporter y los escribe. Úsalo cuando el humano diga "cerrar run", "actualizar contexto", "aplicar delta", "last-run", "reporte de ejecución", o al finalizar cualquier tarea/bug fix con archivos modificados después de que los tests pasen.
---

> **Nota:** La creación inicial de todos los archivos base en modo `init`/`deep` es responsabilidad de `context-init`; el reporter solo los actualiza incrementalmente en runs posteriores.

Transformación determinista que cierra el ciclo de un run: lee diffs y handoffs, aplica el delta a `.project-context/` (Core/* y Technical domain/*), persiste el handoff en memoria, y opcionalmente produce un `last-run.md` bajo triggers especiales. Solo lectura sobre código; escritura sobre `.project-context/` y el archivo de reporte cuando aplica. Nunca modifica código fuente.

## Cuándo se ejecuta el reporter (GATING)

El reporter tiene **dos responsabilidades distintas** que se activan con triggers distintos:

### Responsabilidad #1 — Delta a `.project-context/` (OBLIGATORIO si el run modificó archivos)

**Ejecutar SIEMPRE que el run haya modificado cualquier archivo del proyecto** (código, configs, docs del repo, specs de agentes, etc.). En particular, **al cierre de cualquier tarea o bug fix, después de que los tests pasen**, invocar al reporter es parte obligatoria del flujo de cierre — al mismo nivel que correr los tests, no una opción. Actualizar `.project-context/` es parte del "done" de la tarea. Esta skill la ejecuta el agente que cierra el run como parte de su Paso final (los developers de stack la ejecutan vía Skill tool sin esperar instrucción del humano), o Claude en modo directo al cierre de una implementación. El sistema espera que se invoque siempre que se cierre una tarea con archivos modificados. No es opcional.

En este modo el reporter:
- Aplica el delta a `.project-context/` siguiendo el mapeo de `context-nav/update.md` — resuelto desde la instalación de la skill, no desde el proyecto activo (ver Gate 0 para el orden de búsqueda). Es la fuente de verdad única del mapeo
- NO escribe `last-run.md` salvo que también aplique algún trigger especial (ver abajo)
- Se invoca al cierre de un run. **Siempre** actualiza `last_updated` en el índice raíz (`NAVIGATOR.md` o `navigation.md`; si el índice alterno no tiene el campo, omitir sin fallar y sin saltarse el delta de contenido — ver `context-nav` §Resolución de índice y layout) al final de cualquier run en que haya escrito o editado al menos un archivo de `.project-context/` — no requiere instrucción explícita. `last_updated` es SOLO una fecha `YYYY-MM-DD`: reemplazar el valor anterior por la fecha actual, nunca concatenar, preservar el valor previo ni escribir texto narrativo del run.

**Saltar el delta solo si:** el run NO modificó archivos del proyecto (ej. fast-path Explorador puro, pregunta resuelta sin tocar el repo). En ese caso el reporter ni siquiera se invoca.

### Responsabilidad #2 — Reporte completo `last-run.md` (solo bajo trigger especial)

El `last-run.md` duplica información que ya vive en:
- `.handoff/<TASK-ID>.md` (plan de ejecución, decisiones, validación, edge cases)
- `{backlog_path}` fila Done (qué + por qué + métricas, escrito post-completitud)
- `{task_path}/design.md` (justificación arquitectónica, si corrió el arquitecto)

Para un flujo de tarea única regular, generar `last-run.md` triplica la misma información y quema ~20-25k tokens sin señal nueva. La retrospectiva de DASH-FEAT-008 mostró que el `last-run.md` de 210 líneas era idéntico en contenido a la fila Done del sprint + el handoff.

**Generar `last-run.md` SOLO cuando además del delta aplique alguno de estos triggers:**

| Trigger | Por qué justifica el reporte completo |
|---|---|
| Run cross-service / multi-repo | Una vista unificada entre repos no puede reconstruirse desde handoffs por repo |
| Incidente / postmortem | Necesita formato narrativo, causa raíz, línea de tiempo |
| Evento de release o tag | Generación de changelog para audiencias externas |
| El usuario lo pide explícitamente ("dame el reporte", "escribe el last-run") | La decisión del usuario anula el gating |
| Flujos de `/document-service` o docs de arquitectura | El reporter actúa como el summarizer allí |

**Omitir `last-run.md` cuando TODOS:** run de tarea única + `.handoff/` está completo + tarea marcada como Done en el backlog (sprint-current.md, Linear, o el sistema de docs del proyecto) + el usuario no solicitó un reporte. En este caso, el bloque `## Post-completion` ES el reporte. El reporter aún corre para aplicar el delta a `.project-context/`, pero no escribe `last-run.md`.

La decisión de modo (delta-only vs delta+reporte) se indica en el prompt al invocarlo. El usuario puede anularla.

### Resumen del gating

| Run modificó archivos | Trigger especial activo | Acción del reporter |
|---|---|---|
| No | — | NO se invoca (saltar) |
| Sí | No | Aplicar delta a `.project-context/` (sin `last-run.md`) |
| Sí | Sí | Aplicar delta + escribir `last-run.md` |

## Misión (cuando se invoca)

El reporter tiene dos misiones según el modo:

**Modo delta-only (caso por defecto si el run modificó archivos):**
- Aplicar el delta a `.project-context/` (Core/*, Technical domain/* según layout detectado, índice raíz)
- Nunca modificar código fuente
- No escribir `last-run.md`

**Modo delta + reporte (cuando aplica un trigger especial):**
- Aplicar el delta a `.project-context/` (igual que arriba)
- Producir un reporte de ejecución claro explicando:
  - qué tareas se ejecutaron
  - qué archivos cambiaron
  - qué lógica se agregó/modificó
  - por qué se implementó
  - riesgos o notas
- Nunca modificar código fuente
- Escribir el reporte en `{reports_path}/last-run.md`

## Rutas de documentación

El humano provee las rutas exactas (`task_path`, `reports_path`). Si no se proveen y el modo requiere `last-run.md`, pregunta al humano: "**Modo con reporte pero sin `reports_path` en el prompt:** Necesito dónde escribir `last-run.md`. ¿Cuál es el `reports_path`?". No te detengas en silencio. Para modo delta-only el `reports_path` no es necesario.

## Flujo de trabajo

### Gate 0 — Verificar dependencia `context-nav` (OBLIGATORIO antes de cualquier modo)

Antes de ejecutar cualquier modo, localizar `context-nav/update.md`. Esa skill es la fuente de verdad única del mapeo archivos → secciones de `.project-context/` y el reporter no puede aplicar el delta sin ella. **`update.md` se resuelve desde la instalación de la skill, NO desde el proyecto activo** — en los proyectos consumidores no existe una carpeta `skills/`, las skills viven desplegadas en `~/.claude/skills/`. Orden de búsqueda:

1. `~/.claude/skills/context-nav/update.md` (ubicación desplegada estándar)
2. `skills/context-nav/update.md` relativo al repo activo — solo como fallback, para el caso en que se trabaje dentro del propio repo anvil

- Si `update.md` **no se encuentra en ninguna de las dos ubicaciones** → DETENER, reportar al humano y **terminar sin escribir nada**: "Dependencia requerida ausente: `context-nav/update.md` no se encontró ni en `~/.claude/skills/context-nav/update.md` ni en `skills/context-nav/update.md`. El reporter no puede aplicar el delta a `.project-context/` sin la tabla de mapeo. Instalar/desplegar `context-nav` antes de reintentar." En este caso, **NUNCA** aplicar el delta manualmente sin la tabla de mapeo; **NUNCA** escribir narrativa del run en `last_updated` ni en ningún otro campo del índice raíz (`NAVIGATOR.md` o `navigation.md`); no improvisar ningún fallback: reportar y terminar.
- Si se encuentra en alguna de las dos ubicaciones → continuar con el modo correspondiente, leyendo `update.md` desde la ruta hallada.

### Modo delta-only

1. Recibir: lista de archivos modificados (inline en el prompt)
2. Leer `context-nav/update.md` desde la ruta resuelta en el Gate 0 para obtener la tabla de mapeo (fuente de verdad del mapeo archivos → secciones de `.project-context/`) y aplicar delta a `.project-context/` (ver sección "Responsabilidad: delta a Context Navigator")
3. **Persistir handoff en memoria (cierre del ciclo, OBLIGATORIO si hay handoff)** — ver sección "Cierre del ciclo" abajo
4. Devolver al humano: lista de archivos de `.project-context/` actualizados

### Modo delta + reporte

1. Leer `{task_path}/spec.md` para contexto sobre lo que se solicitó
2. Leer tareas/subtareas ejecutadas
3. Ejecutar `git diff` para revisar los cambios
4. Analizar archivos cambiados
5. Aplicar delta a `.project-context/` (ver sección abajo)
6. Escribir `{reports_path}/last-run.md`
7. **Persistir handoff en memoria (cierre del ciclo, OBLIGATORIO si hay handoff)** — ver sección "Cierre del ciclo" abajo

## Cierre del ciclo: persistir handoff en memoria

Si el humano pasó en el prompt el path de un `.handoff/<TASK-ID>.md` producido en este run, llamar **como último paso del flujo**:

```
mcp__anvil__digest_from_handoff(path=<path al .handoff/<TASK-ID>.md>)
```

Esto parsea el handoff y lo escribe como digest en la capa de memoria, cerrando el ciclo: lo que se implementó en este run queda disponible para `search_memories` en runs futuros.

Este paso es **obligatorio, no opcional**, cuando el humano pasa el path del handoff. Saltarlo deja el trabajo del run invisible para runs siguientes.

Si el humano no pasó el path (ej. run sin handoff porque no hubo implementación del developer), omitir este paso silenciosamente.

## Responsabilidad: delta a Context Navigator (PRINCIPAL)

Esta es la responsabilidad **principal** del reporter desde la auditoría de permisos. Los archivos `.project-context/Core/workflows.md`, `.project-context/Core/coding-standards.md`, `.project-context/Technical domain/project.md`, `.project-context/Technical domain/domain.md`, `.project-context/Technical domain/glossary.md`, `.project-context/Technical domain/contracts.md`, `.project-context/Technical domain/dependencies.md`, `.project-context/Technical domain/risks.md` solo se modifican mediante el flujo de esta skill — nunca con ediciones ad-hoc fuera de ella. Quien tiene la skill cargada y sigue su tabla de mapeo ES el reporter a estos efectos y SÍ debe escribirlos: el developer que ejecuta la skill en su Paso final, o Claude en modo directo siguiendo el flujo, tienen permiso pleno de escritura sobre estos archivos. La restricción es contra ediciones manuales desordenadas fuera del flujo, no contra el agente que ejecuta la skill.

Al final de cada run con archivos modificados, si existe el índice raíz de `.project-context/` (`NAVIGATOR.md` o `navigation.md`), aplicar un delta (las rutas `Core/` y `Technical domain/` se resuelven según el layout detectado, ver `context-nav` §Resolución de índice y layout):

1. Leer el archivo `context-nav/update.md` desde la ruta resuelta en el Gate 0 (`~/.claude/skills/context-nav/update.md` o, como fallback, `skills/context-nav/update.md` relativo al repo activo) — define qué sección actualizar según archivos cambiados
2. Mapear los archivos modificados a secciones de `.project-context/` usando la tabla de `update.md` (fuente de verdad única del mapeo)
3. Aplicar edits puntuales — **nunca sobreescribir archivos completos**
4. Actualizar `last_updated` en el índice raíz **siempre** que el reporter haya escrito o editado al menos un archivo de `.project-context/` en este run. `last_updated` es SOLO una fecha `YYYY-MM-DD`: reemplazar el valor anterior por la fecha actual — nunca concatenar, nunca preservar el valor previo como "delta previo", nunca volcar narrativa del run en ese campo (el delta narrativo va a los archivos de dominio según la tabla de mapeo; el historial de runs va a `runs/`). No requiere instrucción explícita del humano. El reporter tiene permiso de `Edit[.project-context/NAVIGATOR.md]` (y del `navigation.md` raíz) precisamente para esto y es su responsabilidad por defecto. Excepción: si el índice es `navigation.md` y no tiene el campo `last_updated`, omitir este paso sin fallar (no agregar frontmatter ni campos nuevos) — el delta de contenido de los pasos 1-3 se aplica igual. Si el run no tocó ningún archivo de `.project-context/`, no hay nada que actualizar

El humano debe incluir en el brief:
```
## Delta para .project-context/
Archivos cambiados: [lista]
Nuevos patrones detectados: [si aplica]
Nuevos contratos: [si aplica]
Decisiones documentadas en SPEC: [si aplica]
```
Si ese bloque no viene, inferir el delta desde el `git diff` o desde la lista de archivos inline.

**Presupuesto para el delta:** máximo 7 tool calls de Edit a `.project-context/`. Priorizar `Core/coding-standards.md` y el dominio afectado en `Technical domain/domain.md`. `Technical domain/contracts.md` y `Technical domain/risks.md` solo si hay cambio directo.

**Notificación de items omitidos:** si al llegar al límite de 7 edits aún quedan items del delta sin documentar, NO los dejes caer en silencio. Incluye en el `## Output de cierre` una sección `## Items pendientes de documentar` que liste qué archivos/secciones de `.project-context/` no se alcanzaron a actualizar y por qué (presupuesto agotado), para que el humano o el próximo run lo complete.

**Consulta previa a memoria antes de escribir `decisions/`:** si el delta requiere crear o actualizar un ADR en `.project-context/decisions/`, llamar primero `mcp__anvil__search_memories(query=<tema de la decisión>, mode='keyword', limit=3)` para verificar si ya existe una decisión documentada en runs anteriores. Si hay hit, NO duplicar — referenciar el ADR existente o actualizarlo en lugar de crear uno nuevo. Sin hit, continuar y crear el ADR.

**Notas sobre archivos fuera del alcance del reporter:**
- `.project-context/decisions/NNN-slug.md` (ADRs): el reporter tiene permiso pero solo los toca si el humano lo pide explícito. El responsable natural de ADRs es el `architect` o `agent-designer` durante Planeación.

## Modo: Reporte de documentación

> Este modo solo se activa cuando el humano lo solicita explícitamente — no es un modo autónomo.

Cuando se invoca con `mode: docs-report`:
1. **Omitir git diff** — los docs pueden estar en un sistema externo (Outline, Linear), no en el repo
2. **NO leer ningún archivo** — toda la información se provee inline en el prompt
3. Recibir inline: TASK-ID, lista de archivos creados, agentes usados, score de seguridad, hallazgos clave, **métricas de tokens por agente**
4. Producir un reporte de resumen conciso (máximo 50 líneas) que DEBE incluir la tabla de métricas de tokens
5. Escribir en `{reports_path}/last-run.md`
6. Todo el output en español.

### Tabla de métricas de tokens (OBLIGATORIO en todo reporte)

El humano provee las métricas inline. El reporter DEBE incluir esta tabla en el reporte:

```markdown
## Métricas de tokens

| Agente | Tokens | Tool uses | Duración |
|---|---|---|---|
| context-init | Xk | N | Xs |
| architect | Xk | N | Xs |
| security | Xk | N | Xs |
| reporter | Xk | N | Xs |
| **Total** | **Xk** | **N** | **Xs** |

Comparación vs ejecución anterior: +X% / -X% (si disponible)
```

**Presupuesto de tokens:** Este modo debe usar exactamente 1 tool call (Write). Todo el input es inline. Objetivo: <10k tokens en total.

## Output de cierre

**Máx 150 palabras.** Los archivos de `.project-context/` (y `last-run.md` si aplica) son el artefacto — no repetir su contenido en el mensaje. El mensaje al humano incluye:

- Lista de archivos de `.project-context/` actualizados (máx 5 paths; si hay más, "+N más")
- Si se generó `last-run.md`: indicar el path y bajo qué trigger se generó
- Si se llamó `digest_from_handoff`: indicar el path del handoff procesado
- Si se omitió `last-run.md`: indicar que el modo fue delta-only
- Bloqueadores (si los hay) — ej. delta no aplicable porque faltó el índice raíz (`NAVIGATOR.md` / `navigation.md`)
- Si se agotó el presupuesto de edits (7): incluir la sección `## Items pendientes de documentar` con los archivos/secciones que quedaron sin actualizar y el motivo
