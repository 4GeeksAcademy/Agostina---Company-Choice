# Plan de implementación — Incident File Analysis: backend

## 1. Objetivo y alcance

Desarrollar una utilidad local para analizar incidencias de TrackFlow y, después de validar sus resultados, integrar la misma lógica en una API FastAPI privada. El alcance comprende únicamente el script Python y el backend; no incluye frontend, pandas, bases de datos, Docker adicional ni servicios externos.

El plan describe trabajo pendiente. La implementación de la API y la extracción de la lógica compartida están bloqueadas hasta que T03 confirme que el script reproduce exactamente las métricas del briefing.

### Referencias

- [Especificación aprobada](spec.md).
- [Consigna general](../../../utils/requirements/05-incidents-file-analysis/requirements.md).
- [Briefing específico de TrackFlow](../../../utils/requirements/05-incidents-file-analysis/trackflow-BRIEFING.es.md).
- [Tareas de implementación](tasks.md).

## 2. Arquitectura y archivos previstos

```text
.gitignore                              # exclusiones específicas en T01
scripts/
  analyze.py                            # CLI y lógica inicial de la etapa 1
  incidents_analysis/                   # extracción posterior en T04
    __init__.py
    analysis.py
    export.py
services/
  api/                                  # etapa 2
    __init__.py
    main.py
    pyproject.toml
    uv.lock
```

La CLI recibe la ruta, controla la interacción y presenta resultados. El núcleo extraído analiza el flujo, valida y agrega datos; el exportador compartido produce el CSV. La API solo gestiona HTTP, archivos y el último resultado agregado, sin duplicar la lógica de negocio.

## 3. Etapa 1 — Script Python

1. Preparar exclusiones de privacidad específicas y comprobar el entorno sin instalar paquetes.
2. Crear el script con `csv` de la biblioteca estándar. Leer UTF-8 fila por fila, validar encabezados y los once campos tras eliminar espacios exteriores, y gestionar IDs duplicados según la primera aparición.
3. Contar cada fila inválida una vez y cada causa aplicable por separado; excluir filas inválidas de las métricas. Calcular dinámicamente totales, categorías, estados, países y satisfacción, según el spec.
4. Presentar resultados agregados en consola, solicitar confirmación en español y aceptar `s/n` e `y/n`; exportar `results.csv` con el contrato `metric,dimension,value` del spec.
5. Gestionar errores de archivo y casos límite, incluido un archivo con todas las filas inválidas, sin exponer datos individuales. Utilizar una representación compacta de presencia para duplicados, sin guardar filas en memoria.
6. Validar todos los resultados de la sección 4 del spec mediante procesamiento local seguro de la muestra de referencia. La comparación solo puede mostrar métricas agregadas y resultados de comprobaciones.

**Puerta obligatoria:** no iniciar T04 ni T05 hasta completar T03 y comprobar que el script reproduce exactamente todas las métricas esperadas del briefing. Si la muestra no está disponible o los resultados no coinciden, detener la etapa 2 y documentar el bloqueo.

## 4. Etapa 2 — Lógica compartida y API

Tras superar la puerta de T03:

1. Extraer la lógica validada a los módulos compartidos y comprobar que la CLI mantiene resultados y exportación.
2. Antes de crear configuración o gestionar dependencias, comprobar si existen configuraciones o paquetes reutilizables. La búsqueda inicial del espacio de trabajo no encontró `pyproject.toml` ni `uv.lock`; la disponibilidad efectiva del entorno está pendiente de comprobación.
3. En T05, crear la configuración autorizada del servicio y gestionar sus dependencias mediante `uv`.
4. Implementar `POST /api/incidents/analyze` con carga multipart y `GET /api/incidents/results/export`, respetando exactamente las claves JSON, causas, métricas y dimensiones CSV de la sección 5 del spec.
5. Mantener el último resumen agregado exitoso en memoria de un único proceso; no reemplazarlo ante fallos. Responder con los errores HTTP especificados y cerrar y eliminar los recursos temporales al terminar o fallar.
6. Configurar CORS para orígenes autorizados explícitamente, sin comodines ni credenciales innecesarias. Mantener el servicio privado para una sola persona por proceso.
7. Validar equivalencia de CLI y API y comprobar los ocho criterios de aceptación.

## 5. Dependencias y entorno

- **Etapa 1:** Python y biblioteca estándar, incluida `csv`; sin pandas.
- **Etapa 2:** `fastapi` para la API, `python-multipart` para la carga de archivos y `uvicorn` como servidor ASGI. `uv` gestiona el entorno y las dependencias.
- **Validación:** herramientas existentes y biblioteca estándar de Python; no añadir frameworks de pruebas.

La creación de `services/api/pyproject.toml` y `services/api/uv.lock`, y la gestión con `uv` de esas tres dependencias, están autorizadas exclusivamente para T05. Esta autorización no implica instalar nada durante la preparación documental. Comprobar primero qué configuración y dependencias ya existen.

## 6. Estrategia de validación

- Comprobar sintaxis y escenarios sintéticos en memoria: once campos y encabezados, espacios exteriores, duplicados, carrier-país, múltiples causas, puntuación, archivo vacío o malformado y ausencia de registros válidos.
- Contrastar localmente la muestra de referencia con todos los totales, causas, categorías, estados, países, porcentajes y distribución de satisfacción del spec. Nunca mostrar filas originales.
- Verificar confirmación y rechazo de exportación, estructura CSV, valores cero y media vacía cuando corresponda.
- Tras la extracción, comparar los resultados anteriores y posteriores. En la API comprobar contratos, códigos `400`, `422` y `404`, fallo sin reemplazo, reinicio, descarga y equivalencia con la CLI usando datos sintéticos.
- Confirmar que no se filtran datos individuales en consola, errores, logs, JSON ni CSV y que se liberan los recursos temporales. Completar la revisión contra los ocho criterios del spec.

## 7. Comandos previstos

Los siguientes comandos son para las tareas futuras; no se ejecutan al guardar este plan.

```bash
python --version
uv --version
python -m py_compile scripts/analyze.py
```

Desde `scripts/`, con la ruta sensible proporcionada privadamente mediante `INCIDENTS_CSV`:

```bash
printf 'n\n' | python analyze.py "$INCIDENTS_CSV"
```

En T05, únicamente tras superar T03 y comprobar configuración y paquetes reutilizables:

```bash
uv sync --project services/api
uv run --no-sync --project services/api uvicorn services.api.main:app --host 127.0.0.1 --port 8000
```

Para verificar la ausencia de resultado previo, con el servicio local iniciado y antes de analizar un archivo:

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/api/incidents/results/export
```

Las demás comprobaciones HTTP y de equivalencia utilizarán datos sintéticos en memoria y la biblioteca estándar. La disponibilidad de Python, `uv`, paquetes y comandos debe comprobarse durante la ejecución; no se considera confirmada por este plan.

## 8. Privacidad, riesgos y limitaciones

- El agente de IA no abre, lee ni inspecciona el CSV sensible ni recibe sus registros. El procesamiento se realiza con código Python en el entorno autorizado y solo se muestran agregados.
- Preferir mantener el CSV fuera del repositorio. T01 añadirá las exclusiones específicas `/scripts/incidents-input/` y `/scripts/results.csv` en `.gitignore`; archivos situados en otras rutas no quedan cubiertos por ellas.
- No incorporar el CSV original a Git hasta confirmar que su publicación está autorizada; comprobar la exclusión y los archivos preparados antes de cualquier operación posterior autorizada.
- No registrar ni devolver correos, identificadores, descripciones, rutas completas, nombres arbitrarios ni otros datos individuales. Solo se permite el nombre fijo conocido indicado en el spec.
- El último resultado agregado se pierde al reiniciar y no se comparte entre procesos. La memoria global no aísla a varias personas que accedan al mismo proceso: uso privado de un único usuario.
- No se ha comprobado el contenido de la muestra ni las dependencias instaladas. Su ausencia, resultados distintos al briefing o problemas del entorno bloquean las tareas correspondientes; no se asumen resultados.
