# plan.md — Ingeniería de Agentes para TrackFlow

## ⚠️ NOTA RETROSPECTIVA

Este documento fue **reconstruido a posteriori** basado en:
- Commits en Git: merge `17a8320`
- Documentación: `progress.md`, estructura final
- Código: Ubicación de archivos creados

**Este NO es el plan original**, sino una reconstrucción del orden de implementación que se siguió.

---

## 1. Visión General del Plan

### Objetivo
Preparar infraestructura de ingeniería asistida por IA: documentación, instrucciones, reglas y habilidades.

### Duración estimada
Aproximadamente 2-3 sesiones de desarrollo (basado en commits observados)

### Hitos internos
1. Creación de banco de memoria
2. Instrucciones para agentes (AGENTS.md)
3. Reglas específicas de TrackFlow
4. Skills reutilizables
5. Validación y documentación final

---

## 2. Decisiones Técnicas

### Tecnologías Utilizadas
- **Markdown** — Formato de documentación (portable, versionable)
- **Git/GitHub** — Control de versiones y colaboración
- **GitHub Codespaces** — Entorno de desarrollo
- **YAML frontmatter** — Metadatos en archivos (opcional, en algunas skills)

### Componentes Creados/Modificados
- Creado: `memory-bank/` (3 archivos)
- Creado: `AGENTS.md` (instrucciones)
- Creado: `.agents/rules/trackflow-development.md` (reglas)
- Creado: `.agents/skills/executive-report/SKILL.md` (skill)
- Modificado: (ninguno — solo agregaciones)
- Eliminado: (ninguno)

### Dependencias y Prerequisitos
- Git instalado y configurado
- Acceso a GitHub
- Editor de Markdown (VS Code con Copilot)
- Comprensión de contexto empresarial TrackFlow

---

## 3. Pasos de Implementación

### Fase 1: Análisis y Preparación
**Objetivo:** Recopilar información y definir estructura

1. **Leer documentación existente**
   - CONTEXT.es.md (briefing empresarial)
   - company-choice.md (propuesta inicial)
   - Duración: ~30 min
   - Verificación: Comprensión clara del contexto

2. **Definir estructura de memoria-banco/**
   - Decidir qué información va en cada archivo
   - Duración: ~15 min
   - Verificación: Estructura documentada

3. **Crear rama de trabajo**
   - `git switch -c feature/agent-memory-bank`
   - Duración: ~5 min
   - Verificación: `git branch` muestra rama activa

---

### Fase 2: Crear Banco de Memoria
**Objetivo:** Documentar contexto empresarial y técnico del proyecto

4. **Crear memory-bank/projectbrief.md**
   - Empresa, problemas, departamentos, soluciones, alcance
   - Duración: ~45 min
   - Verificación: Documento completo y coherente

5. **Crear memory-bank/techContext.md**
   - Infraestructura, arquitectura, componentes, tecnologías
   - Duración: ~40 min
   - Verificación: Decisiones técnicas claras

6. **Crear memory-bank/progress.md**
   - Seguimiento, decisiones, problemas, próximos pasos
   - Duración: ~30 min
   - Verificación: Documento actualizado regularmente

---

### Fase 3: Crear Instrucciones Generales
**Objetivo:** Documentar flujo de trabajo para agentes

7. **Crear AGENTS.md**
   - 8 secciones: propósito, contexto, documentación, flujo, convenciones, organización, seguridad, Git
   - Duración: ~60 min
   - Verificación: Instrucciones claras y aplicables

8. **Validar referencias en AGENTS.md**
   - Confirmar que todos los archivos referenciados existen
   - Duración: ~15 min
   - Verificación: Sin broken links

---

### Fase 4: Crear Reglas Específicas
**Objetivo:** Definir reglas TrackFlow para agentes

9. **Crear .agents/rules/trackflow-development.md**
   - 7 reglas: contexto, integración, calidad de datos, IA, seguridad, monorepositorio
   - Duración: ~40 min
   - Verificación: Reglas aplicables y específicas

10. **Integrar reglas con AGENTS.md**
    - Agregar referencia en AGENTS.md sección 3
    - Duración: ~10 min
    - Verificación: Cross-reference confirmado

---

### Fase 5: Crear Skills Reutilizables
**Objetivo:** Documentar habilidades reutilizables para agentes

11. **Crear .agents/skills/executive-report/SKILL.md**
    - Objetivo, entrada, procedimiento, salida, criterios de aceptación
    - Duración: ~50 min
    - Verificación: Skill verificable y aplicable

12. **Validar skill contra contexto**
    - Confirmar que skill está alineada con necesidades de Dirección Ejecutiva
    - Duración: ~15 min
    - Verificación: Skill coherente con CONTEXT.es.md

---

### Fase 6: Validación y Documentación Final
**Objetivo:** Verificar coherencia y completitud

13. **Revisar coherencia general**
    - Verificar que todos los archivos se referencian mutuamente
    - Duración: ~20 min
    - Verificación: No hay broken links, referencias circulares son intencionales

14. **Revisar seguridad**
    - Confirmar que no hay credenciales ni datos sensibles
    - Duración: ~10 min
    - Verificación: `git diff` no contiene secretos

15. **Validar estructura del repositorio**
    - Confirmar que se respeta estructura del monorepositorio
    - Duración: ~15 min
    - Verificación: Nuevas carpetas están en lugar correcto

---

### Fase 7: Git y GitHub
**Objetivo:** Versionar cambios y crear PR

16. **Revisar git status**
    - Listar todos los archivos nuevos/modificados
    - Duración: ~5 min
    - Verificación: Solo cambios esperados en git status

17. **Crear commits descriptivos**
    - Commits separados por tema (memory-bank, AGENTS.md, rules, skills)
    - Duración: ~20 min
    - Verificación: Mensajes de commit en español, descriptivos

18. **Subir rama a GitHub**
    - `git push -u origin feature/agent-memory-bank`
    - Duración: ~5 min
    - Verificación: Rama visible en GitHub

19. **Abrir Pull Request**
    - PR hacia main con descripción en español
    - Duración: ~15 min
    - Verificación: PR abierta, incluye link a AGENTS.md

---

## 4. Archivos Afectados

### Nuevos archivos creados
```
memory-bank/
├── projectbrief.md                      ← Nuevo
├── techContext.md                       ← Nuevo
└── progress.md                          ← Nuevo

AGENTS.md                                ← Nuevo (raíz)

.agents/
├── rules/
│   └── trackflow-development.md         ← Nuevo
└── skills/
    └── executive-report/
        └── SKILL.md                     ← Nuevo
```

### Archivos NO modificados
- CONTEXT.es.md (protegido)
- company-choice.md (protegido)
- README.md / README.es.md (intactos)
- Código de ejercicios anteriores (intacto)

---

## 5. Verificaciones y Validaciones

### Durante implementación

- [ ] Archivo Markdown tiene estructura válida
- [ ] No hay caracteres corruptos (UTF-8 correcto)
- [ ] Referencias a otros archivos existen
- [ ] Español correcto (sin acentos faltantes)
- [ ] `git status` muestra solo cambios esperados

### Al finalizar

- [ ] Todos los archivos creados están en su lugar correcto
- [ ] No hay credenciales, tokens ni claves en el código
- [ ] Documentación es coherente (sin contradicciones)
- [ ] Cross-references funcionan (no hay broken links)
- [ ] Rama `feature/agent-memory-bank` está actualizada
- [ ] Pull Request abierta y descripta
- [ ] `memory-bank/progress.md` actualizado con estado actual

---

## 6. Riesgos y Mitigación

### Riesgo 1: Información incompleta o inexacta
- **Probabilidad:** Media
- **Impacto:** Instrucciones incorrectas para futuros agentes
- **Mitigación:** Leer toda documentación existente, validar supuestos contra código

### Riesgo 2: Broken links o referencias circulares
- **Probabilidad:** Media
- **Impacto:** Dificultad para seguir documentación
- **Mitigación:** Revisar todas las referencias antes de finalizar

### Riesgo 3: Inconsistencia con estructura existente
- **Probabilidad:** Baja
- **Impacto:** Futuras carpetas en lugares incorrectos
- **Mitigación:** Consultar README.md plantilla antes de crear nuevas carpetas

---

## 7. Orden de Implementación

La implementación debe seguir este orden (ya que presenta dependencias):

1. **memory-bank/** — Información base, necesaria para AGENTS.md
   - Requisito previo: Leer CONTEXT.es.md, company-choice.md
   - Duración: ~2h
   
2. **AGENTS.md** — Instrucciones generales, referencia para todo lo demás
   - Requisito previo: memory-bank/ completado
   - Duración: ~1h

3. **.agents/rules/** — Reglas específicas que complementan AGENTS.md
   - Requisito previo: AGENTS.md completado
   - Duración: ~40 min

4. **.agents/skills/** — Skills que se basan en reglas e instrucciones
   - Requisito previo: .agents/rules/ completado
   - Duración: ~50 min

5. **Validación y PR** — Verificación final
   - Requisito previo: Todos los anteriores
   - Duración: ~1h

**Razón:** Cada nivel de documentación construye sobre el anterior. No es posible escribir reglas sin entender el contexto, ni skills sin entender las reglas.

---

## 8. Referencias

- `specs/01-agent-infrastructure/spec.md` — Especificación técnica
- `specs/01-agent-infrastructure/tasks.md` — Tareas detalladas
- `utils/requirements/01-agent-infrastructure/requirements.md` — Requisitos completos
- `memory-bank/progress.md` — Seguimiento actual
