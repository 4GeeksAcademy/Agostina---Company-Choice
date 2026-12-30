# Especificación funcional — Incident File Analysis: backend

## 1. Visión general

### Objetivo y contexto

TrackFlow gestiona incidencias de clientes de sus operaciones en Estados Unidos y España. El equipo de atención al cliente, dirigido por Valentina Cruz, necesita conocer el volumen, los problemas de calidad de los datos y la satisfacción antes de desarrollar un futuro agente de soporte.

El ejercicio propone analizar un CSV sensible localmente, obtener métricas agregadas y permitir su exportación. La solución se desarrolla en dos etapas consecutivas:

1. **Script Python:** validar el archivo y comprobar sus resultados frente al briefing.
2. **API FastAPI:** extraer y reutilizar la lógica validada del script. Esta etapa no se implementará hasta verificar la primera y confirmar que las métricas coinciden con el briefing.

Esta especificación describe funcionalidades propuestas, no implementadas.

### Fuentes

- [Consigna general de la academia](../../../utils/requirements/05-incidents-file-analysis/requirements.md).
- [Briefing específico de TrackFlow](../../../utils/requirements/05-incidents-file-analysis/trackflow-BRIEFING.es.md).
- [Contexto empresarial](../../../CONTEXT.es.md).
- [Propuesta de arquitectura](../../../docs/ARQUITECTURE_PROPOSAL.md), como referencia general y sin incorporar funcionalidades ajenas al ejercicio.

## 2. Alcance y requisitos funcionales

### 2.1 Requisitos académicos obligatorios

- **RF01 — Entrada:** el script acepta como argumento la ruta del CSV, sin exigir un nombre de archivo específico.
- **RF02 — Validación:** identifica registros inválidos o incompletos y contabiliza sus causas, sin ignorarlos silenciosamente.
- **RF03 — Métricas:** cuenta registros totales, válidos e inválidos y, exclusivamente sobre los válidos, calcula categorías, estados y satisfacción de los incidentes cerrados puntuados.
- **RF04 — Consola:** presenta un resumen legible con las métricas y las causas de invalidez.
- **RF05 — Exportación interactiva:** pregunta si se desea exportar y, si se acepta, genera `results.csv` con una fila por métrica agregada.
- **RF06 — Referencia:** verifica el resultado frente a los valores del briefing, sin convertir esos valores en resultados fijos.
- **RF07 — Análisis HTTP:** `POST /api/incidents/analyze` recibe un CSV multipart y devuelve el resumen JSON usando la misma lógica del script.
- **RF08 — Descarga HTTP:** `GET /api/incidents/results/export` devuelve el último análisis como CSV descargable.
- **RF09 — Errores HTTP:** comunica con códigos y mensajes apropiados los archivos vacíos, formatos incorrectos y la ausencia de resultados previos.

### 2.2 Requisito recomendado incorporado

- **RF10 — País:** incluir el desglose de registros válidos por país en consola, JSON y CSV. Es una recomendación del briefing adoptada para esta entrega, no un requisito académico de aprobación.

### 2.3 Decisiones técnicas aprobadas

- Python y biblioteca estándar `csv`, sin pandas; lectura fila por fila, sin cargar todos los registros en memoria. El diseño debe contemplar archivos de hasta un millón de registros sin imponer ese límite como número esperado.
- Antes de validar se eliminan los espacios exteriores de cada valor. Todos los encabezados del briefing son obligatorios, incluido `satisfaction_score`.
- Cada fila inválida suma una vez al total de inválidas y una vez por cada regla distinta incumplida; puede haber más causas que filas inválidas.
- El email se valida como no vacío y con presencia de `@`. La primera aparición de un ID es la original; las posteriores son inválidas, aunque la primera haya incumplido otras reglas.
- La confirmación de exportación se muestra en español y acepta `s/n` e `y/n`.
- `results.csv` utiliza las columnas `metric,dimension,value`, con una fila por métrica agregada.
- FastAPI conserva exclusivamente el último resultado agregado exitoso en memoria de un único proceso. Se pierde al reiniciar y no se comparte entre procesos; un fallo no lo reemplaza.
- El servicio se limita a un entorno de desarrollo privado para una sola persona por proceso, sin exposición pública ni autenticación completa. El resultado global no proporciona aislamiento entre usuarios que accedan al mismo proceso; su uso multiusuario queda fuera de alcance.
- En consola solo puede mostrarse el nombre fijo conocido `incidents-trackflow.csv` cuando corresponda; no se muestran rutas completas ni nombres arbitrarios.

## 3. Entrada y reglas de validación

### 3.1 Formato del archivo

CSV UTF-8, separado por comas y con fila de encabezado. Deben existir los once encabezados siguientes. Un archivo vacío, sin filas de datos, con codificación o estructura CSV incorrectas, encabezados requeridos ausentes o encabezados duplicados se considera error de archivo, no análisis exitoso.

### 3.2 Campos

| Campo                | Obligatorio | Regla                                                                                                                                     |
| -------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `incident_id`        | Sí          | Cadena única con prefijo `TRF-` seguido de exactamente seis dígitos. La primera aparición es la original y las posteriores son inválidas. |
| `date`               | Sí          | Fecha real con formato `YYYY-MM-DD`.                                                                                                      |
| `country`            | Sí          | `US` o `ES`.                                                                                                                              |
| `customer_type`      | Sí          | `B2B` o `B2C`.                                                                                                                            |
| `tracking_number`    | Sí          | Cadena no vacía de al menos ocho caracteres.                                                                                              |
| `carrier`            | Sí          | Para `US`: `UPS`, `FEDEX` o `DHL_US`; para `ES`: `MRW`, `SEUR`, `DHL_ES` o `LOCAL_ES`.                                                    |
| `category`           | Sí          | `LOST_PARCEL`, `DELAYED_DELIVERY`, `WRONG_ADDRESS`, `RETURN_REQUEST` o `DAMAGE`.                                                          |
| `description`        | Sí          | Texto no vacío de al menos cinco caracteres.                                                                                              |
| `status`             | Sí          | `OPEN`, `CLOSED` o `DISCARDED`.                                                                                                           |
| `customer_email`     | Sí          | Valor no vacío que contiene `@`.                                                                                                          |
| `satisfaction_score` | Condicional | Entero entre 1 y 5 cuando exista; obligatorio para `CLOSED`. Su encabezado siempre es obligatorio.                                        |

Las causas de invalidez identifican campo y tipo de problema, incluyendo ID ausente, mal formado o duplicado; fecha ausente o inválida; valores obligatorios ausentes o no permitidos; carrier incompatible con país; puntuación obligatoria ausente; y puntuación no entera o fuera de rango. Cuando el país no es válido, no se atribuye adicionalmente una incompatibilidad carrier-país que no pueda evaluarse, aunque sí se informa un carrier ausente o desconocido.

Para verificar la unicidad sin guardar filas ni identificadores en texto, puede utilizarse una representación compacta de presencia para el espacio definido de IDs, descartada al terminar el análisis.

## 4. Métricas y resultados de referencia

Las métricas se calculan dinámicamente a partir de cada archivo. El briefing describe un archivo de referencia de 100 registros; ese tamaño no limita el procesamiento.

| Resultado                     | Valor esperado para la referencia |
| ----------------------------- | --------------------------------- |
| Total                         | 100                               |
| Válidos                       | 95                                |
| Inválidos o incompletos       | 5                                 |
| Tracking faltante o inválido  | 1                                 |
| Carrier incompatible con país | 1                                 |
| Categoría faltante o inválida | 1                                 |
| Email faltante o inválido     | 1                                 |
| Cerrado sin puntuación        | 1                                 |

| Categoría válida   | Cantidad | Porcentaje sobre válidos |
| ------------------ | -------: | -----------------------: |
| `LOST_PARCEL`      |       14 |                   14,7 % |
| `DELAYED_DELIVERY` |       38 |                   40,0 % |
| `WRONG_ADDRESS`    |       19 |                   20,0 % |
| `RETURN_REQUEST`   |       17 |                   17,9 % |
| `DAMAGE`           |        7 |                    7,4 % |

| Estado válido | Cantidad | Porcentaje sobre válidos |
| ------------- | -------: | -----------------------: |
| `OPEN`        |       29 |                   30,5 % |
| `CLOSED`      |       52 |                   54,7 % |
| `DISCARDED`   |       14 |                   14,7 % |

| País válido | Cantidad | Porcentaje sobre válidos |
| ----------- | -------: | -----------------------: |
| `US`        |       50 |                   52,6 % |
| `ES`        |       45 |                   47,4 % |

| Satisfacción de cerrados válidos   | Valor esperado |
| ---------------------------------- | -------------: |
| Cerrados con puntuación / cerrados |        52 / 52 |
| Media                              |       3,06 / 5 |
| Puntuación 1                       |              6 |
| Puntuación 2                       |             11 |
| Puntuación 3                       |             15 |
| Puntuación 4                       |             14 |
| Puntuación 5                       |              6 |

Los porcentajes se calculan sobre registros válidos y se presentan con un decimal. La media se presenta con dos decimales. Si el archivo contiene registros pero todos son inválidos, `total` refleja los registros procesados, `valid` es cero, `invalid` coincide con `total` e `invalid_by_rule` conserva las causas reales. Los conteos y porcentajes por categoría, estado y país son cero, sin dividir por cero; los cerrados válidos y puntuados y la distribución de puntuaciones son cero, y la media es `null`. Si hay válidos pero ningún cerrado puntuado, la media también es `null`. Un archivo vacío o sin registros produce un error de archivo, no este resultado.

## 5. Arquitectura y contratos

### 5.1 Separación de responsabilidades

La primera etapa se ubica en `scripts/` y la segunda en `services/api/`. La lógica de lectura, validación, agregación y exportación se extraerá a módulos reutilizables tras verificar el script; la CLI se encargará de argumentos, consola y confirmación, y la API de HTTP y carga de archivos. No se duplican reglas de negocio entre ambas interfaces.

No se introducen bases de datos, servicios externos ni versiones de rutas adicionales. El resultado compartido es únicamente el agregado en memoria del proceso privado.

### 5.2 `POST /api/incidents/analyze`

- Recibe un archivo mediante `multipart/form-data`, campo `file`.
- Analiza el contenido usando el mismo núcleo validado por el script. Las filas inválidas se cuentan y no impiden el éxito de un archivo estructuralmente correcto.
- Devuelve `200` y el objeto JSON agregado definido a continuación. Siempre se incluyen todas las claves y dimensiones, incluso si su conteo es cero.
- `400` para archivo vacío, sin registros, codificación o formato incorrectos, o encabezados requeridos ausentes o duplicados; `422` para una solicitud multipart sin el campo de archivo requerido.
- Solo un análisis exitoso reemplaza el último resultado. Los fallos conservan el resultado anterior.

**Contrato JSON de éxito:**

| Clave             | Tipo y contenido                                                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `total`           | Entero: número de registros procesados.                                                                                                                    |
| `valid`           | Entero: número de registros válidos.                                                                                                                       |
| `invalid`         | Entero: número de registros inválidos, contados una vez por fila.                                                                                          |
| `invalid_by_rule` | Objeto de enteros no negativos con todas las claves de causas enumeradas más abajo. Cada valor cuenta filas que incumplen esa regla.                       |
| `by_category`     | Objeto con las cinco categorías de la sección 3.2; cada categoría contiene `count` entero y `percentage` numérico.                                         |
| `by_status`       | Objeto con `OPEN`, `CLOSED` y `DISCARDED`; cada estado contiene `count` entero y `percentage` numérico.                                                    |
| `by_country`      | Objeto con `US` y `ES`; cada país contiene `count` entero y `percentage` numérico.                                                                         |
| `satisfaction`    | Objeto con `closed` y `scored` enteros; `average` numérico o `null`; y `distribution`, objeto de enteros con las claves de texto `1`, `2`, `3`, `4` y `5`. |

`satisfaction.closed` cuenta incidentes cerrados válidos y `satisfaction.scored` cuenta los cerrados válidos puntuados. Los conteos y porcentajes sin datos son cero; si no hay cerrados válidos puntuados, `average` es `null` y la distribución contiene ceros. Los porcentajes se redondean a un decimal y la media a dos.

Las claves exactas de `invalid_by_rule` son:

| Campo                | Claves y causas                                                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `incident_id`        | `incident_id_missing`: vacío; `incident_id_invalid`: formato incorrecto; `incident_id_duplicate`: aparición posterior.                                                                        |
| `date`               | `date_missing`: vacía; `date_invalid`: formato o fecha incorrectos.                                                                                                                           |
| `country`            | `country_missing`: vacío; `country_invalid`: valor no permitido.                                                                                                                              |
| `customer_type`      | `customer_type_missing`: vacío; `customer_type_invalid`: valor no permitido.                                                                                                                  |
| `tracking_number`    | `tracking_number_missing`: vacío; `tracking_number_invalid`: longitud inferior a ocho caracteres.                                                                                             |
| `carrier`            | `carrier_missing`: vacío; `carrier_unknown`: no figura entre los carriers permitidos; `carrier_country_mismatch`: carrier conocido incompatible con un país válido.                           |
| `category`           | `category_missing`: vacía; `category_invalid`: valor no permitido.                                                                                                                            |
| `description`        | `description_missing`: vacía; `description_too_short`: longitud inferior a cinco caracteres.                                                                                                  |
| `status`             | `status_missing`: vacío; `status_invalid`: valor no permitido.                                                                                                                                |
| `customer_email`     | `customer_email_missing`: vacío; `customer_email_invalid`: no contiene `@`.                                                                                                                   |
| `satisfaction_score` | `satisfaction_score_missing_closed`: vacío en un registro `CLOSED`; `satisfaction_score_invalid_integer`: valor presente no entero; `satisfaction_score_out_of_range`: entero fuera de 1 a 5. |

Las causas alternativas de valor vacío y valor inválido de un mismo campo no se acumulan entre sí; una fila puede incumplir otras reglas distintas y contarse en cada una.

### 5.3 `GET /api/incidents/results/export`

- Devuelve `200`, `Content-Type: text/csv` y `Content-Disposition: attachment` para descargar el último resultado agregado, con columnas `metric,dimension,value` y una fila por métrica.
- Devuelve `404` con mensaje genérico si todavía no existe un análisis exitoso en el proceso.
- La exportación utiliza la misma lógica que la CLI y no contiene registros individuales.

**Contrato CSV compartido por CLI y API:**

La primera fila es `metric,dimension,value`. Se emite una fila por cada combinación de métrica y dimensión de la siguiente tabla, incluidas las de valor cero. Una dimensión vacía se representa con un campo CSV vacío.

| `metric`                                     | `dimension`                                     | `value`                                                        |
| -------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------- |
| `total`, `valid`, `invalid`                  | Vacía                                           | Entero correspondiente.                                        |
| `invalid_by_rule`                            | Cada clave de causa definida en la sección 5.2. | Entero de esa causa.                                           |
| `category_count`, `category_percentage`      | Cada categoría de la sección 3.2.               | Conteo entero o porcentaje numérico, respectivamente.          |
| `status_count`, `status_percentage`          | `OPEN`, `CLOSED`, `DISCARDED`.                  | Conteo entero o porcentaje numérico, respectivamente.          |
| `country_count`, `country_percentage`        | `US`, `ES`.                                     | Conteo entero o porcentaje numérico, respectivamente.          |
| `satisfaction_closed`, `satisfaction_scored` | Vacía                                           | Entero correspondiente.                                        |
| `satisfaction_average`                       | Vacía                                           | Media numérica; campo `value` vacío cuando la media es `null`. |
| `satisfaction_distribution`                  | `1`, `2`, `3`, `4`, `5`.                        | Entero correspondiente a cada puntuación.                      |

Los valores decimales se escriben con punto decimal, con un decimal para porcentajes y dos para la media. El CSV solo contiene métricas agregadas y etiquetas controladas, nunca datos individuales.

### 5.4 Integración futura

Configurar CORS para los orígenes explícitamente autorizados del futuro frontend, sin comodines ni credenciales innecesarias. CORS no sustituye la protección de acceso; en esta entrega la API permanece en un entorno de desarrollo privado.

## 6. Requisitos no funcionales, privacidad y errores

- El CSV contiene información sensible y no se asumirá que sus datos son ficticios. El agente de IA no debe abrirlo, leerlo, inspeccionarlo ni recibir sus registros. Su procesamiento se realizará mediante código Python en el entorno de trabajo, sin transmitir registros a herramientas externas de IA.
- No se mostrarán ni exportarán correos, identificadores, descripciones originales, datos individuales de clientes, rutas completas ni nombres arbitrarios de archivos en consola, logs, errores, JSON o CSV. La única excepción de nombre es el nombre fijo conocido indicado en la sección 2.3.
- No almacenar innecesariamente el archivo ni sus filas. Los recursos y posibles archivos temporales de la carga multipart deben cerrarse y eliminarse al terminar o ante errores. Solo se conserva el último resumen agregado exitoso, en memoria.
- No incorporar el CSV a Git hasta confirmar que sus datos son académicos ficticios o que su publicación está autorizada; utilizar exclusiones y revisar los archivos preparados antes de un eventual commit.
- Los mensajes de error serán descriptivos pero genéricos, sin incluir valores de entrada ni trazas sensibles. Los errores de lectura, permisos o escritura en la CLI producen un mensaje seguro y salida no exitosa.
- La salida CSV contiene solo etiquetas de métricas controladas y valores agregados; nunca contenido libre procedente de filas.

## 7. Casos límite

- Una fila con varias infracciones cuenta una sola vez como inválida y una vez por cada regla incumplida.
- Un ID repetido invalida sus apariciones posteriores incluso si la primera fila presentaba otros errores.
- Un campo de puntuación vacío es válido para estados distintos de `CLOSED`; cualquier puntuación presente debe ser un entero entre 1 y 5.
- Un archivo estructuralmente correcto con todas sus filas inválidas produce un análisis exitoso con métricas de válidos y porcentajes en cero y media `null`.
- Si el usuario rechaza la exportación, no se genera `results.csv`. Si la exportación falla, se informa sin mostrar datos sensibles.
- Una solicitud fallida a la API no reemplaza el último análisis exitoso. Al reiniciar el proceso, el resultado deja de estar disponible.
- El nombre `incidents.csv` del esquema y el nombre del archivo de referencia no restringen la ruta aceptada por el script. La confirmación es en español y admite tanto `s/n` como `y/n`.

## 8. Criterios de aceptación

1. La CLI acepta cualquier ruta válida como argumento y procesa UTF-8 con `csv`, fila por fila, sin pandas ni carga completa de registros.
2. Se validan los once campos y encabezados según la sección 3; las filas con varias infracciones cuentan una vez como inválidas y una vez por cada causa, incluyendo la política aprobada de duplicados.
3. Las métricas se calculan dinámicamente solo con filas válidas y el archivo de referencia reproduce todos los valores de la sección 4, incluido el desglose por país; si todas las filas son inválidas, se conservan el total y las causas reales, `valid` es cero, `invalid` coincide con `total`, los desgloses y porcentajes son cero y la media es `null`.
4. La CLI presenta un resumen legible, pregunta en español aceptando `s/n` e `y/n` y exporta, solo si se acepta, `results.csv` con una fila por métrica y columnas `metric,dimension,value`.
5. Tras validar la etapa 1, el `POST` multipart devuelve los mismos resultados agregados que la CLI para la misma entrada, sin duplicar la lógica de validación y análisis.
6. El `GET` descarga el último resultado exitoso como CSV y responde `404` si no existe; un análisis fallido no lo reemplaza y reiniciar el proceso lo elimina.
7. Los archivos vacíos, sin registros o malformados y las solicitudes sin archivo reciben los errores definidos y mensajes genéricos; las filas inválidas se comunican mediante contadores.
8. Ninguna salida ni almacenamiento persistente contiene datos individuales; las cargas y recursos temporales se liberan, y únicamente se mantiene en memoria el último resumen agregado exitoso.

## 9. Fuera de alcance

- Desarrollo o especificación del frontend, aunque se prepare CORS para su integración futura.
- Pandas, bases de datos, autenticación completa, Docker adicional y servicios externos.
- Funcionalidades de la propuesta general de arquitectura que no sean necesarias para este ejercicio.
- Acceso del agente al CSV, publicación de datos no autorizados y desarrollo de agentes de soporte o IA.
