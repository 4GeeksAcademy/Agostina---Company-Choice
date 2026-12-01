# spec.md — Ingeniería de Agentes para TrackFlow

## ⚠️ NOTA RETROSPECTIVA

Este documento fue **reconstruido a posteriori** basado en:
- Commits en Git: merge `17a8320`
- Documentación: `AGENTS.md`, `memory-bank/`
- Código creado: `.agents/`, `memory-bank/`

**Este NO es el documento original de especificación**, sino una reconstrucción de lo que fue implementado.

---

## 1. Visión General

### Objetivo
Preparar la infraestructura del repositorio de TrackFlow para trabajar con agentes de programación autónomos asistidos por Inteligencia Artificial. Esto incluye documentación, instrucciones, reglas de desarrollo y habilidades reutilizables.

### Scope
**Incluye:**
- ✅ Banco de memoria centralizado del proyecto
- ✅ Instrucciones generales para agentes de IA (AGENTS.md)
- ✅ Reglas específicas de TrackFlow
- ✅ Habilidades reutilizables para agentes

**Excluye:**
- ❌ Implementación de agentes concretos (futuro)
- ❌ APIs o servicios backend
- ❌ Dashboards o interfaces de usuario
- ❌ Integración con sistemas reales de TrackFlow

### Resultados esperados
Un repositorio bien documentado, con instrucciones claras para que agentes de IA futuro puedan trabajar de forma consistente, segura y alineada con el contexto empresarial de TrackFlow.

---

## 2. Requisitos Funcionales Implementados

### RF1: Banco de Memoria Centralizado

**Componentes:**
1. `memory-bank/projectbrief.md` — Descripción de empresa, problemas, departamentos, soluciones, alcance
2. `memory-bank/techContext.md` — Infraestructura actual, arquitectura propuesta, componentes, tecnologías
3. `memory-bank/progress.md` — Seguimiento de tareas, decisiones, problemas, próximos pasos

**Funcionalidad:**
- Punto único de verdad para contexto empresarial
- Punto único de verdad para decisiones técnicas
- Seguimiento claro de avances y estado

---

### RF2: Instrucciones Generales para Agentes (AGENTS.md)

**Contenido obligatorio:**
- Propósito y contexto del proyecto
- Documentación que debe consultar antes de modificar (5 archivos clave)
- Flujo de trabajo para cada tarea (9 pasos)
- Convenciones de desarrollo (10 principios)
- Organización del repositorio (estructura clara)
- Políticas de seguridad (restricciones de credenciales, etc.)
- Reglas de Git y GitHub (ramas, commits, PRs)
- Flujo obligatorio pre-commit (6 pasos)
- Archivos y carpetas protegidas (5 elementos + restricciones adicionales)

**Funcionalidad:**
- Garantiza consistencia en desarrollo
- Protege documentación crítica
- Asegura buenas prácticas de Git
- Aplica restricciones de seguridad

---

### RF3: Reglas Específicas de TrackFlow

**Archivo:** `.agents/rules/trackflow-development.md`

**Reglas implementadas:**
1. Lectura obligatoria de contexto empresarial (CONTEXT.es.md, company-choice.md, memoria-banco)
2. Consulta de banco de memoria antes de cambios
3. Validación de supuestos vs infraestructura existente
4. Integración de sistemas (2 países, múltiples plataformas)
5. Calidad y trazabilidad de datos (sin datos inventados)
6. Desarrollo seguro de soluciones de IA (verificabilidad)
7. Restricciones de seguridad (credenciales, secretos)
8. Estructura del monorepositorio (sin paralelas)

---

### RF4: Habilidades Reutilizables para Agentes

**Archivo:** `.agents/skills/executive-report/SKILL.md`

**Habilidad: Executive Report**
- Objetivo: Generar informes ejecutivos verificables
- Entrada: Período, país/almacén, KPIs, fuente de datos
- Procedimiento: 4 pasos (consultar contexto → validar datos → analizar → generar informe)
- Salida: Informe ejecutivo estructurado
- Criterios de aceptación verificables

**Funcionalidad:**
- Reutilizable por múltiples agentes
- Garantiza informes verificables (sin datos inventados)
- Alineado con necesidades de Dirección Ejecutiva

---

## 3. Requisitos No Funcionales Implementados

| RNF | Implementación |
|-----|-----------------|
| **Lenguaje** | Español (todos los archivos) |
| **Control de versiones** | Git + rama feature/agent-memory-bank |
| **Documentación** | Markdown con estructura clara |
| **Seguridad** | No incluye credenciales, tokens ni claves |
| **Reutilización** | Skills y reglas generalizables |
| **Coherencia** | Consistente con README.md plantilla |

---

## 4. Arquitectura y Decisiones Técnicas

### 4.1 Organización del Código

**Decisión 1: Uso de `.agents/` para configuración TrackFlow**
- `.agents/rules/` para reglas específicas del proyecto
- `.agents/skills/` para skills específicas del proyecto
- Separado de `agents/` (que será para agentes concretos implementados)

**Justificación:**
- Distingue configuración de proyecto vs implementaciones
- Permite que `agents/` sea un catálogo de agentes reales

**Decisión 2: Banco de memoria como punto central**
- `memory-bank/` como "source of truth" del proyecto
- Evita duplicación de información
- Facilita actualización de documentación

**Justificación:**
- Una sola fuente de verdad reduce inconsistencias
- Facilita mantenimiento a largo plazo
- Escalable para futuros agentes

### 4.2 Decisiones sobre Contenido

**Decisión 3: AGENTS.md como instrucciones de trabajo para agentes, NO como guía general del repo**
- Propósito específico: instruir a agentes de IA
- Complementa pero no reemplaza README.md

**Decisión 4: Skill "executive-report" como ejemplo**
- Demostraba capacidades reutilizables
- Alineada con necesidades de Dirección Ejecutiva
- Verificable y sin datos inventados

---

## 5. Criterios de Aceptación (Implementados)

### Banco de Memoria
- ✅ `memory-bank/projectbrief.md` creado y completo
- ✅ `memory-bank/techContext.md` creado y completo  
- ✅ `memory-bank/progress.md` creado y actualizado
- ✅ Información coherente y bien referenciada

### Instrucciones y Reglas
- ✅ `AGENTS.md` creado con 8 secciones
- ✅ `.agents/rules/trackflow-development.md` creado con 7 reglas
- ✅ Instrucciones claras y verificables
- ✅ Protección de archivos críticos definida

### Skills Reutilizables
- ✅ `.agents/skills/executive-report/SKILL.md` creado
- ✅ Objetivo, entradas, procedimiento y salida definidos
- ✅ Criterios de aceptación verificables

### Calidad General
- ✅ Todos los archivos en español
- ✅ Sin credenciales ni datos sensibles
- ✅ Rama feature/agent-memory-bank utilizada
- ✅ Commits descriptivos realizados
- ✅ Código coherente con plantilla del repositorio

---

## 6. Restricciones Técnicas

### Restricciones de Contenido
- Basado en contexto empresarial existente (CONTEXT.es.md)
- No inventar nuevos departamentos ni problemas
- Validar supuestos contra información de TrackFlow

### Restricciones de Acceso
- CONTEXT.es.md: protegido (no modificar sin autorización)
- company-choice.md: protegido (decisiones iniciales)
- `.github/`: protegido (configuración de workflows)
- `.devcontainer/`: protegido (entorno de desarrollo)
- `infra/`: protegido (despliegue)

### Restricciones de Seguridad
- No almacenar credenciales en código
- Usar variables de entorno
- No exponer datos sensibles
- Validar entradas externas

---

## 7. Integración con Existente

### Respeto a Estructura del Monorepositorio
- No crear carpetas paralelas a `agents/`, `skills/`, etc.
- Usar `.agents/` para configuración TrackFlow
- Mantener `agents/`, `skills/` para implementaciones generales

### Coherencia con Documentación Existente
- README.md guía de referencia se mantiene intacto
- AGENTS.md complementa (no reemplaza) README.md
- memory-bank/ se alinea con techContext.md existente

### Decisiones Futuras
- Próximos agentes se crearán en `agents/<agent-name>/`
- Próximas skills se crearán en `skills/<skill-name>/` o `.agents/skills/` según contexto
- Futuros servicios/APIs en `services/`
- Dashboards/UIs en `uis/`

---

## 8. Referencias

- `utils/requirements/01-agent-infrastructure/requirements.md` — Requisitos completos
- `memory-bank/projectbrief.md` — Contexto empresarial
- `memory-bank/techContext.md` — Contexto tecnológico
- `CONTEXT.es.md` — Briefing de TrackFlow
- Merge commit `17a8320` — Código implementado
