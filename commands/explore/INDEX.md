---
# NOTE: This file is documentation/index only — NOT an invocable slash command.
# It intentionally omits the `name:` field so the CLI does not register it.
description: Comandos de exploración con verificación cruzada
invocable: false
---

# Comandos de exploración

## Comandos

### `/explore:dual`
Exploración dual: dos `explorer` en paralelo (top-down y bottom-up), reconciliación de resultados y un tercer `explorer` que intenta refutar divergencias y hallazgos únicos.

**Uso:**
```
/explore:dual <pregunta>
```

**Qué hace:**
1. Verifica que la pregunta tenga objetivo claro (pregunta al humano si no)
2. Lanza explorer-A (top-down) y explorer-B (bottom-up) en paralelo
3. Reconcilia: acuerdos, divergencias, únicos
4. Verifica divergencias y únicos con un tercer `explorer` (una sola ronda)
5. Reporta confirmado / refutado / no concluyente

**Cuándo NO usarlo:** búsquedas puntuales ("¿dónde está X?") — basta un `explorer` individual.

**Artefactos:** `.project-context/runs/<run>/explorer-<topic>-a.md`, `-b.md` y `-verify.md`.
