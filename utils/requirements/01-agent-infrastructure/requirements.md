# Requisitos — Ingeniería de Agentes para TrackFlow

## ⚠️ NOTA RETROSPECTIVA

Este documento fue **reconstruido a posteriori** (después de la implementación) basado en evidencia existente:

- Commits en Git: merge 17a8320
- Documentación: `AGENTS.md`, `memory-bank/progress.md`, `memory-bank/projectbrief.md`
- Código creado: `.agents/`, `memory-bank/`
- Fecha de reconstrucción: 2026-12-01

**Este NO es el briefing original**, sino una aproximación a los requisitos que se implementaron.

---

## 1. Contexto Empresarial

**Empresa:** TrackFlow — Logística de última milla y almacenamiento (2 países, 130 empleados, ~9M€ anuales)

**Problema empresarial:**
- Falta de coordinación entre equipos de Tecnología y Dirección Ejecutiva
- Ausencia de infraestructura para trabajar con agentes de IA
- Necesidad de documentación y convenciones para desarrollo asistido por IA

**Solución propuesta:** Preparar el repositorio como base para futuros agentes de IA autónomos.

---

## 2. Requisitos Funcionales

### 2.1 Banco de Memoria del Proyecto

**RF1.1:** Crear estructura `memory-bank/` que centralice la información del proyecto
- Proyecto: TrackFlow — AI Engineering
- Académia: 4Geeks Academy
- Contenido: Decisiones técnicas, avances, contexto empresarial

**RF1.2:** Documento `projectbrief.md`
- Descripción de la empresa TrackFlow
- Problemas empresariales identificados
- Departamentos prioritarios: Tecnología y Dirección Ejecutiva
- Solución de IA propuesta: Asistente Ejecutivo
- Datos necesarios y resultados esperados
- Alcance del proyecto

**RF1.3:** Documento `techContext.md`
- Contexto general del proyecto
- Infraestructura tecnológica actual (SGA, ERP, scripts)
- Problemas identificados (integración, telemetría, monitorización)
- Arquitectura tecnológica propuesta (conceptual)
- Componentes previstos (integración, pipelines, monitorización, IA, visualización)
- Tecnologías existentes vs pendientes de definir
- Organización del repositorio (monorepositorio)
- Principios de desarrollo

**RF1.4:** Documento `progress.md`
- Seguimiento de avances del proyecto
- Tareas completadas y pendientes
- Decisiones del proyecto
- Problemas y bloqueos
- Próximos pasos

---

### 2.2 Instrucciones para Agentes de IA

**RF2.1:** Archivo `AGENTS.md` en raíz
- Propósito y contexto del proyecto
- Documentación obligatoria que deben consultar los agentes
- Flujo de trabajo para cada tarea
- Convenciones de desarrollo
- Organización del repositorio
- Políticas de seguridad
- Reglas de Git y GitHub
- Flujo obligatorio antes de cada commit
- Archivos y carpetas protegidas

**RF2.2:** Aclaraciones específicas sobre el scope
- Validación de cambios antes de implementar
- Lectura obligatoria de documentación antes de modificar
- Prohibición de crear estructuras paralelas innecesarias
- Restricción de modificaciones en archivos protegidos

---

### 2.3 Reglas Específicas de TrackFlow

**RF3.1:** Crear `.agents/rules/trackflow-development.md`
- Aplicación: Todo el repositorio de TrackFlow
- Contenido obligatorio:
  - Lectura de contexto empresarial antes de cambios
  - Consulta del banco de memoria
  - Validación de supuestos vs infraestructura existente
  - Integración de sistemas (2 países, múltiples plataformas)
  - Calidad y trazabilidad de datos
  - Desarrollo de soluciones de IA con verificabilidad
  - Restricciones de seguridad
  - Estructura del monorepositorio

---

### 2.4 Habilidades Reutilizables

**RF4.1:** Crear `.agents/skills/executive-report/SKILL.md`
- Objetivo: Generar informes ejecutivos verificables a partir de KPIs operativos
- Contexto: Departamento de Dirección Ejecutiva (CEO Thomas Harry)
- Entrada: Período, país/almacén, KPIs con nombre/valor/unidad, fuente de datos
- Procedimiento: Consultar contexto → Validar datos → Analizar indicadores → Identificar hallazgos → Generar informe
- Salida: Informe estructurado, verificable, sin datos inventados
- Criterios de aceptación:
  - Informe completo y legible
  - Datos validados (no inventados)
  - Anomalías identificadas
  - Conclusiones respaldadas por datos
  - Recomendaciones verificables

---

## 3. Requisitos No Funcionales

**RNF1:** Documentación en español
- Todos los archivos en castellano para coherencia del proyecto

**RNF2:** Coherencia con estructura del monorepositorio
- No crear carpetas paralelas
- Respetar convenciones existentes
- Mantener el README.md guía de referencia

**RNF3:** Control de versiones
- Usar Git para trazabilidad
- Crear rama `feature/agent-memory-bank`
- Commits descriptivos
- Pull Request hacia main

**RNF4:** Seguridad
- No incluir credenciales, tokens ni claves API
- Usar variables de entorno
- No exponer datos sensibles

**RNF5:** Reutilización
- Habilidades reutilizables para múltiples agentes
- Reglas aplicables a todo el proyecto
- Documentación centralizada

---

## 4. Criterios de Aceptación

- [x] `memory-bank/projectbrief.md` creado y completo
- [x] `memory-bank/techContext.md` creado y completo
- [x] `memory-bank/progress.md` creado y actualizado
- [x] `AGENTS.md` creado con instrucciones generales
- [x] `.agents/rules/trackflow-development.md` creado
- [x] `.agents/skills/executive-report/SKILL.md` creado
- [x] Todos los archivos en español
- [x] Rama `feature/agent-memory-bank` creada y trabajada
- [x] Commits descriptivos realizados
- [x] Pull Request abierta hacia main
- [x] No hay credenciales en el código

---

## 5. Información Faltante o Limitada

### Información disponible:
✅ Contexto empresarial de TrackFlow (CONTEXT.es.md, company-choice.md)
✅ Departamentos prioritarios y problemas identificados
✅ Propuesta de Asistente Ejecutivo
✅ Decisiones técnicas tomadas
✅ Lista de tareas completadas (progress.md)

### Información parcialmente disponible:
⚠️ Requisitos exactos del Hito 1 (inferidos de commits y documentación)
⚠️ Criterios de aceptación originales (reconstruidos de AGENTS.md)
⚠️ Timeline y recursos utilizados (no documentado)

### Información NO disponible:
❌ Brief original exacto entregado por la academia
❌ Criterios de aprobación específicos
❌ Número de iteraciones o cambios solicitados
❌ Duración del hito
❌ Decisiones rechazadas (solo las implementadas constan en Git)

---

## 6. Dependencias y Prerequisitos

**Dependencias externas:**
- Git configurado
- Acceso a repositorio GitHub
- GitHub Codespaces como entorno de desarrollo
- Editor de código (VS Code)

**Requisitos previos:**
- Experiencia en Markdown
- Comprensión de conceptos de IA y agentes
- Familiaridad con arquitectura de monorepositorio

---

## 7. Referencias

- `AGENTS.md`: Instrucciones generales (punto de partida de este requisito)
- `memory-bank/projectbrief.md`: Contexto empresarial
- `memory-bank/techContext.md`: Decisiones arquitectónicas
- `CONTEXT.es.md`: Briefing detallado de TrackFlow
- Merge commit `17a8320`: Código implementado
