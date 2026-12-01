# Spec-Driven Development — Metodología Permanente

**Versión:** 1.0  
**Fecha de creación:** 2026-12-01  
**Aplicable a:** Todos los hitos y ejercicios del programa AI Engineering en TrackFlow

---

## 1. Propósito

Este documento establece la metodología permanente **Spec-Driven Development** para el desarrollo de todos los ejercicios futuros del proyecto TrackFlow.

El objetivo es garantizar que cada hito se desarrolle de forma ordenada, documentada, verificable y coherente con el contexto empresarial.

---

## 2. Principios Fundamentales

1. **Requisitos antes que código** — La especificación se escribe antes de implementar
2. **Documentación clara** — Cada decisión se documenta y es verificable
3. **Validación incremental** — Tareas pequeñas, verificables, completadas en orden
4. **Restricción de intentos** — Máximo 10 intentos por tarea; si falla, se detiene y reporta
5. **Trazabilidad completa** — Todo cambio es visible en Git y documentación
6. **Sin supuestos** — No se inventan requisitos, decisiones ni resultados

---

## 3. Flujo Obligatorio para Todos los Ejercicios

```
   START
      ↓
   [1] Verificar main y crear rama
      ↓
   [2] Leer requisitos completos
      ↓
   [3] Modo ASK — Aclaraciones
      ↓
   [4] Resolver ambigüedades
      ↓
   [5] Generar spec.md
      ↓
   [6] Generar plan.md
      ↓
   [7] Generar tasks.md
      ↓
   [8] Implementar tarea 1
      ↓
   [9] Verificar tarea 1 completa
      ↓
  [10] ¿Más tareas? 
       └─ SÍ → Ir a [8]
       └─ NO → Ir a [11]
      ↓
  [11] Validación final
      ↓
  [12] Actualizar memoria-banco/progress.md
      ↓
  [13] Commit + Push + Pull Request
      ↓
  [14] Merge tras aprobación
      ↓
     END
```

---

## 4. Fases Detalladas

### Pasos Obligatorios por Fase

**Fase 1: Preparación**
- Verificar `main` actualizado (`git pull origin main`)
- Crear rama: `git switch -c feature/<exercise-name>`
- Criterios: Rama a partir de main actualizado, sin cambios sin guardar

**Fase 2: Requisitos**
- Leer `utils/requirements/<exercise>/requirements.md` completamente
- Consultar `CONTEXT.es.md`, `memory-bank/`, `AGENTS.md`
- Criterios: Requisitos comprendidos, supuestos identificados, preguntas documentadas

**Fase 3: Aclaraciones**
- Resolver ambigüedades antes de especificar
- Máximo 3 rondas de preguntas
- Criterios: Ambigüedades resueltas, scope claro, usuario aprueba

**Fase 4: Especificación (spec.md)**
- Archivo: `specs/<exercise-name>/spec.md`
- Contenido: Visión general, RF, RNF, arquitectura, criterios de aceptación, restricciones
- Criterios: Especificación completa y verificable

**Fase 5: Plan (plan.md)**
- Archivo: `specs/<exercise-name>/plan.md`
- Contenido: Visión general, decisiones técnicas, pasos ordenados, archivos afectados, riesgos
- Criterios: Plan ordenado, dependencias claras

**Fase 6: Tasks (tasks.md)**
- Archivo: `specs/<exercise-name>/tasks.md`
- Contenido: Criterios globales, 10-20 tareas pequeñas y verificables
- Criterios: Tareas en orden lógico, independientes, verificables

**Fase 7: Implementación**
- Ejecutar tareas en orden
- Verificar CADA criterio antes de avanzar
- Restricción: MÁXIMO 10 intentos por tarea
- Si falla: Detenerse, documentar, reportar

**Fase 8: Validación**
- Verificar todos los requisitos (RF y RNF)
- Revisar coherencia con plan.md
- Criterios: Requisitos implementados, código limpio, sin credenciales

**Fase 9: Actualizar progress.md**
- Archivo: `memory-bank/progress.md`
- Contenido: Hito completado, decisiones técnicas, problemas, próximos pasos
- Criterios: Documento refleja estado real del proyecto

**Fase 10: Git — Commit, Push, PR**
- Revisar `git status` y `git diff`
- Commits descriptivos en español: `feat: descripción (specs/<exercise>/)`
- Push: `git push -u origin feature/<exercise-name>`
- Pull Request con descripción y referencias a specs/

**Fase 11: Merge**
- Esperar aprobación manual
- Merge a main
- Eliminar rama remota y local

---

## 5. Convenciones de Carpetas

```
Requisitos:
  utils/requirements/
  ├── 01-exercise-name/requirements.md
  └── 02-exercise-name/requirements.md

Especificaciones:
  specs/
  ├── _template/ (referencia)
  ├── 01-exercise-name/ (spec.md, plan.md, tasks.md)
  └── 02-exercise-name/

Memoria del Proyecto:
  memory-bank/
  ├── projectbrief.md
  ├── techContext.md
  └── progress.md
```

---



## 6. Referencia en AGENTS.md

Cuando trabajes con agentes de IA, deben seguir esta metodología. Referencia en AGENTS.md:

```markdown
## Documentación Obligatoria

También debe consultar:
- `docs/SPEC_DRIVEN_DEVELOPMENT.md`: Metodología Spec-Driven para todos los ejercicios
- `specs/`: Especificaciones de cada hito (spec.md, plan.md, tasks.md)
- `utils/requirements/`: Requisitos completos por ejercicio (requirements.md)

Requisito: Todo nuevo ejercicio debe tener requirements.md, spec.md, plan.md y tasks.md 
ANTES de implementar código.
```

---

## 7. Reglas Críticas — Nunca Violarás Esto

1. ⛔ **NO inventar requisitos** — Solo usar lo que está en requirements.md
2. ⛔ **NO superar 10 intentos** por tarea — Detenerse y reportar después de 10
3. ⛔ **NO saltarse tareas** — Completar en orden, sin dependencias circulares
4. ⛔ **NO sin verificación** — Cada criterio debe estar confirmado manualmente
5. ⛔ **NO push sin autorización** — Aguardar aprobación antes de merge a main
6. ⛔ **NO sin documentación** — Especificación antes de código (specs/ antes de impl)

---

## 8. Checklist Mínimo para Usuario (antes de nuevo hito)

- [ ] Requisitos están en `utils/requirements/<exercise>/requirements.md`
- [ ] Raíz `main` está actualizado (`git pull origin main`)
- [ ] Criterios de aceptación claros
- [ ] Documentación existente disponible (CONTEXT.es.md, memory-bank/)
