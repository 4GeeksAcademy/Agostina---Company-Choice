# Carpeta `specs` — Especificaciones de Ejercicios

Esta carpeta contiene las **especificaciones de desarrollo** para cada ejercicio del programa AI Engineering de 4Geeks Academy, aplicado a TrackFlow.

---

## Propósito

Centralizar la documentación formal de requisitos, especificaciones técnicas, planes de trabajo y tareas verificables por cada hito del proyecto.

## Estructura

Cada ejercicio tiene su propia subcarpeta con:

| Archivo | Propósito |
|---------|-----------|
| `spec.md` | Especificación técnica: requisitos funcionales, reglas de negocio, arquitectura, criterios de aceptación |
| `plan.md` | Plan de implementación: pasos ordenados, decisiones técnicas, archivos afectados, verificaciones |
| `tasks.md` | Tareas pequeñas y verificables con checkboxes de progreso |

Consulta también `utils/requirements/<exercise>/requirements.md` para los requisitos completos.

---

## Ejercicios Documentados

### Hito 1: Ingeniería de Agentes (Completado)
Ubicación: `specs/01-agent-infrastructure/`
Estado: ✅ Implementado y mergeado a main
Merge: `17a8320`

**Documentos:**
- `spec.md` — Especificación técnica y arquitectura
- `plan.md` — Pasos de implementación
- `tasks.md` — Tareas completadas

---

### Hito 2: Sitio Web Corporativo (Completado)
Ubicación: `specs/02-website/`
Estado: ✅ Implementado y mergeado a main
Merge: `4b790b1`

**Documentos:**
- `spec.md` — Especificación técnica y diseño
- `plan.md` — Pasos de implementación
- `tasks.md` — Tareas completadas

---

## Plantilla para Nuevos Ejercicios

Ubicación: `specs/_template/`

Cuando comiences un nuevo ejercicio:

1. Copia la carpeta `_template/` → `specs/<exercise-name>/`
2. Lee `utils/requirements/<exercise-name>/requirements.md`
3. Completa `spec.md` con arquitectura y decisiones
4. Completa `plan.md` con pasos y verificaciones
5. Completa `tasks.md` con tareas pequeñas
6. Implementa según el plan
7. Marca tareas como completadas conforme avanzas

---

## Metodología Spec-Driven Development

Consulta `docs/SPEC_DRIVEN_DEVELOPMENT.md` para el flujo obligatorio:

```
Requirements → Aclaraciones → Spec → Plan → Tasks → Implementación → Validación → Commit → PR → Merge
```

---

## Referencias

- `memory-bank/progress.md`: Seguimiento general del proyecto
- `memory-bank/projectbrief.md`: Contexto empresarial
- `memory-bank/techContext.md`: Contexto tecnológico
- `utils/requirements/`: Requisitos completos por ejercicio
- `docs/SPEC_DRIVEN_DEVELOPMENT.md`: Metodología permanente
