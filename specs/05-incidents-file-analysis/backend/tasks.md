# Tareas — Incident File Analysis: backend

Los criterios de aceptación (CA) corresponden a la sección 8 de la [especificación](spec.md). El [plan](plan.md) describe la arquitectura, los contratos y la privacidad.

**Bloqueo obligatorio:** no comenzar T04 ni T05 hasta cerrar T03 y comprobar que el script reproduce exactamente todos los valores esperados del briefing.

## [x] T01 — Preparar privacidad y comprobar entorno

- **Objetivo:** proteger las rutas locales previstas y conocer las herramientas disponibles.
- **Archivos afectados:** `.gitignore`.
- **Dependencias:** autorización para comenzar la implementación.
- **Pasos:** añadir exclusiones específicas para `/scripts/incidents-input/` y `/scripts/results.csv`; comprobar Python, `uv` y dependencias disponibles sin instalar nada. Mantener el CSV preferentemente fuera del repositorio.
- **Comprobaciones:** verificar que las exclusiones coinciden con las rutas previstas sin leer el CSV; documentar que no cubren otras rutas y comunicar cualquier herramienta ausente.
- **CA asociados:** 1 y 8.
- **Condición de cierre:** exclusiones verificadas y disponibilidad del entorno comprobada o bloqueo comunicado.

## [x] T02 — Implementar el script Python

- **Objetivo:** procesar y exportar métricas agregadas mediante la CLI.
- **Archivos afectados:** `scripts/analyze.py`.
- **Dependencias:** T01.
- **Pasos:** leer UTF-8 fila por fila con `csv`; validar once encabezados y campos, espacios exteriores, duplicados, carrier-país y puntuación; clasificar causas y agregar solo filas válidas; presentar el resumen y ofrecer exportación interactiva según el spec.
- **Comprobaciones:** comprobar sintaxis y ejecutar escenarios sintéticos en memoria para reglas, múltiples causas, duplicados, errores y datos sensibles; verificar el CSV agregado.
- **CA asociados:** 1, 2, 3, 4, 7 y 8.
- **Condición de cierre:** script funcional en escenarios sintéticos, sin pandas, carga completa de registros ni exposición de datos individuales.

## [x] T03 — Validar completamente el script contra el briefing

- **Objetivo:** verificar la primera etapa antes de cualquier extracción o API.
- **Archivos afectados:** sin archivos de implementación nuevos; `results.csv` solo cuando se pruebe la exportación en una ubicación local protegida.
- **Dependencias:** T02.
- **Pasos:** procesar la muestra únicamente mediante Python en el entorno autorizado; comparar todos los totales, causas, categorías, estados, países, porcentajes y puntuaciones con la sección 4 del spec; comprobar confirmación, rechazo, errores y casos límite con datos sintéticos.
- **Comprobaciones:** mostrar exclusivamente métricas agregadas y resultados de comprobaciones; verificar los valores de referencia exactos y la ausencia de datos individuales en consola y exportación.
- **CA asociados:** 1, 2, 3, 4, 7 y 8.
- **Condición de cierre:** todos los valores del briefing coinciden y las comprobaciones pasan. Si no se dispone de la muestra o hay diferencias, detenerse; T04 y T05 permanecen bloqueadas.
- **Evidencia:** ejecución manual del desarrollador con los valores agregados del briefing y exportación aceptada; verificación de las 56 métricas y sus valores en el CSV agregado, sin leer el archivo original mediante el agente.

## [x] T04 — Extraer la lógica compartida

- **Objetivo:** reutilizar el análisis y la exportación sin cambiar el comportamiento validado.
- **Archivos afectados:** `scripts/analyze.py`, `scripts/incidents_analysis/__init__.py`, `scripts/incidents_analysis/analysis.py`, `scripts/incidents_analysis/export.py`.
- **Dependencias:** T03 cerrada satisfactoriamente.
- **Pasos:** extraer lectura, validación y agregación al núcleo compartido; extraer el exportador; conservar argumentos, consola y confirmación en la CLI.
- **Comprobaciones:** repetir las comprobaciones relevantes de T03 y comparar agregados y CSV anteriores y posteriores usando datos sintéticos y, cuando corresponda, la muestra procesada localmente.
- **CA asociados:** 1, 2, 3, 4, 5 y 8.
- **Condición de cierre:** la CLI conserva los resultados validados y la lógica reutilizable no está duplicada.
- **Evidencia:** la CLI procesó la muestra localmente y las 56 métricas exportadas coinciden con la exportación manual, que se conservó intacta.

## [x] T05 — Implementar la API FastAPI

- **Objetivo:** exponer análisis y descarga en un servicio privado.
- **Archivos afectados:** `services/api/__init__.py`, `services/api/main.py`, `services/api/pyproject.toml`, `services/api/uv.lock`.
- **Dependencias:** T03 y T04 cerradas satisfactoriamente.
- **Pasos:** comprobar primero configuración y dependencias reutilizables; gestionar con `uv` solo `fastapi`, `python-multipart` y `uvicorn`; implementar los dos endpoints exactos, contratos del spec, estado agregado en memoria, errores, limpieza de recursos y CORS restringido.
- **Comprobaciones:** verificar rutas, multipart, estructura JSON y CSV, configuración de un proceso privado y ausencia de datos individuales en respuestas y errores.
- **CA asociados:** 5, 6, 7 y 8.
- **Condición de cierre:** API operativa en entorno privado de una sola persona y contratos implementados usando el núcleo compartido.
- **Evidencia:** entorno `uv` con las dependencias autorizadas; prueba HTTP local de ambas rutas, carga multipart, JSON y descarga CSV agregados.

## [x] T06 — Validar la API y su equivalencia con la CLI

- **Objetivo:** verificar contratos, errores y resultados equivalentes.
- **Archivos afectados:** sin archivos de implementación nuevos previstos.
- **Dependencias:** T05.
- **Pasos:** usar datos sintéticos en memoria para comparar CLI y API; comprobar descarga, CORS y manejo del resultado previo.
- **Comprobaciones:** verificar `400`, `422`, `404`, carga exitosa, equivalencia de JSON y CSV, persistencia del último éxito ante fallo, pérdida al reiniciar y limpieza de recursos; no mostrar datos individuales.
- **CA asociados:** 5, 6, 7 y 8.
- **Condición de cierre:** verificaciones exitosas y resultados equivalentes conforme al spec.
- **Evidencia:** comprobaciones HTTP locales con datos sintéticos de contratos, equivalencia CLI/CSV, errores, estado, reinicio y CORS; archivos temporales multipart grandes cerrados en éxito y error.

## [x] T07 — Verificar el cumplimiento completo del backend

- **Objetivo:** contrastar el resultado final con los ocho criterios de aceptación.
- **Archivos afectados:** sin archivos de implementación nuevos previstos.
- **Dependencias:** T06.
- **Pasos:** revisar evidencias de T03 y T06; comprobar cada criterio, privacidad, exclusiones y limitaciones del proceso único.
- **Comprobaciones:** confirmar los ocho criterios o informar específicamente cualquier fallo o validación no realizada, sin copiar datos sensibles.
- **CA asociados:** 1, 2, 3, 4, 5, 6, 7 y 8.
- **Condición de cierre:** los ocho criterios están verificados o los bloqueos quedan comunicados; no declarar completado lo no comprobado.
- **Evidencia:** comparación de las 56 métricas con la exportación manual; validaciones sintéticas de campos, CLI, exportación, HTTP, reinicio, privacidad, CORS y limpieza temporal; sintaxis y lock comprobados.
