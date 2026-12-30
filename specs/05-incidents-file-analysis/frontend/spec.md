# Especificación funcional — Incident File Analysis: frontend

## 1. Objetivo y contexto

Crear en `uis/backoffice/` una página interna para que el equipo de Valentina Cruz consulte métricas agregadas de incidencias de TrackFlow y descargue el resumen en CSV, sin exponer registros individuales.

La interfaz consumirá la API existente mediante un proxy privado de Next.js. Esta especificación describe comportamiento propuesto, no implementado.

### Fuentes

- [Consigna académica](../../../utils/requirements/05-incidents-file-analysis/requirements.md).
- [Briefing de TrackFlow](../../../utils/requirements/05-incidents-file-analysis/trackflow-BRIEFING.es.md).
- [Especificación del backend](../backend/spec.md).
- [Implementación de la API](../../../services/api/main.py).
- [Identidad visual corporativa](../../../uis/website/src/input.css).

## 2. Alcance y requisitos funcionales

### 2.1 Obligatorios

- **RF01 — Navegación:** ofrecer una entrada de menú que abra la página de análisis de incidencias.
- **RF02 — Carga:** seleccionar un CSV mediante un control accesible y enviarlo como `multipart/form-data` con el campo `file`; si resulta sencillo, permitir arrastrar y soltar como complemento, sin reemplazar el selector.
- **RF03 — Estados:** mostrar estados inicial, carga, éxito y error, sin presentar registros individuales. Durante la carga impedir solicitudes simultáneas desde la misma página.
- **RF04 — Indicadores:** mostrar total, válidos, inválidos y satisfacción media; representar `null` como «No disponible», no como cero.
- **RF05 — Desgloses:** mostrar cantidades y porcentajes por categoría y estado; mostrar también cerrados válidos, puntuados y distribución de las puntuaciones de 1 a 5.
- **RF06 — Registros inválidos:** presentar las causas recibidas con etiquetas comprensibles y sus conteos, distinguiendo total de filas inválidas y conteos por causa, que pueden superarlo.
- **RF07 — Descarga:** permitir descargar el CSV agregado del último análisis exitoso mediante la API. Deshabilitar la descarga inicialmente, durante un nuevo análisis y tras un error; habilitarla tras un análisis exitoso en la página actual.
- **RF08 — Sin válidos:** cuando `valid` sea cero, mostrar los totales y las causas reales, desgloses y porcentajes en cero y la media no disponible, sin errores ni división por cero.
- **RF09 — Resultados dinámicos:** presentar exclusivamente los valores recibidos de la API, sin fijar las métricas de referencia en la aplicación.

### 2.2 Recomendado incorporado

- **RF10 — País:** mostrar el desglose de `US` y `ES` con cantidades y porcentajes. Es una recomendación del briefing adoptada para el dashboard.

## 3. UX, diseño y accesibilidad

- Interfaz corporativa en español, con navegación compacta, área de carga, cuatro indicadores y secciones ordenadas de categorías, estados, países, satisfacción y calidad de datos.
- Mantener la identidad existente: grafito `#202a2e`, verde petróleo `#176b65`, coral `#f07862`, bordes discretos y superficies claras. Usar coral y otros colores sin depender de ellos para comunicar estados.
- Representar distribuciones con barras sencillas mediante CSS o SVG y mostrar siempre los valores en texto. No incorporar una librería de gráficos.
- Adaptar la disposición a escritorio y móvil sin superposiciones ni desbordamientos; priorizar legibilidad y uso repetido del dashboard.
- Mantener etiquetas asociadas al selector, navegación y acciones por teclado, foco visible, contraste suficiente y avisos de carga, éxito y error accesibles a tecnologías de asistencia.
- No mostrar nombre arbitrario del archivo, rutas, correos, identificadores, descripciones originales ni datos individuales en la interfaz o mensajes.

## 4. Integración y contrato

### 4.1 Arquitectura

Una aplicación Next.js, React y TypeScript independiente en `uis/backoffice/` expondrá una página de incidencias y rutas internas de proxy. El navegador solo enviará solicitudes al mismo origen de Next.js; el servidor Next.js se comunicará con FastAPI mediante una URL configurada en una variable de entorno privada, sin prefijo `NEXT_PUBLIC_`.

El proxy transmitirá la carga sin almacenamiento persistente ni acumulación innecesaria en memoria, preservando el cuerpo multipart y su cabecera con límite. El CSV de respuesta se reenviará como descarga. Las respuestas y solicitudes no se almacenarán en caché.

### 4.2 API existente

- `POST /api/incidents/analyze`: recibe `multipart/form-data` con `file` y devuelve el resumen agregado JSON. Una fila inválida no impide un resultado exitoso.
- `GET /api/incidents/results/export`: devuelve el último resultado como `text/csv` con `Content-Disposition: attachment; filename="results.csv"`.
- `400`: archivo vacío o formato incorrecto; `422`: solicitud inválida; `404`: resultado no disponible; `500`: error interno. Si el proxy no puede conectar con el backend, presentará un error genérico, por ejemplo `502`.
- Los mensajes mostrados no incluirán cuerpos recibidos, rutas ni valores originales. El frontend no modificará el backend ni duplicará sus reglas de análisis.

### 4.3 Tipos del resumen

Definir tipos TypeScript que representen fielmente el contrato de la sección 5.2 del backend:

| Clave                       | Tipo y contenido                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `total`, `valid`, `invalid` | Números enteros de registros.                                                                                      |
| `invalid_by_rule`           | Mapa de las 25 claves de causa definidas por el backend a sus conteos enteros, incluidos ceros.                    |
| `by_category`               | Mapa de `LOST_PARCEL`, `DELAYED_DELIVERY`, `WRONG_ADDRESS`, `RETURN_REQUEST` y `DAMAGE` a `{ count, percentage }`. |
| `by_status`                 | Mapa de `OPEN`, `CLOSED` y `DISCARDED` a `{ count, percentage }`.                                                  |
| `by_country`                | Mapa de `US` y `ES` a `{ count, percentage }`.                                                                     |
| `satisfaction`              | Objeto con `closed`, `scored`, `average: number \| null` y `distribution`, mapa de las claves `1` a `5` a conteos. |

Las etiquetas en español se mapearán a las claves reales sin cambiar los valores o porcentajes recibidos. Los totales y porcentajes se formatearán para su lectura en español.

### 4.4 Estado y coherencia de descarga

Al iniciar un nuevo análisis se limpia el resultado visible y se deshabilita la descarga. Ante un fallo permanece deshabilitada, aunque el backend conserve el resultado exitoso anterior. Tras un éxito se muestra el nuevo resumen y se habilita la descarga; tras recargar la página, el estado inicial no presupone que el resumen en memoria siga correspondiendo a la página.

El backend mantiene un resultado global por proceso y no ofrece identificadores de análisis: otra pestaña o cliente podría reemplazarlo entre visualización y descarga. La entrega se limita a una persona y un proceso privados; no promete aislamiento entre pestañas ni multiusuario.

## 5. Privacidad y requisitos no funcionales

- No acceder al CSV original mediante el agente de IA ni enviar sus registros a servicios externos.
- No conservar el archivo en almacenamiento persistente del navegador o del proxy; liberar las referencias cuando termine la operación. El backend puede utilizar recursos temporales multipart, que debe cerrar y eliminar según su contrato.
- No registrar cuerpos, nombres arbitrarios, rutas ni datos personales en navegador, servidor, errores o telemetría.
- Desplegar y comprobar frontend y backend solo en un entorno privado. En Codespaces, mantener privado el puerto del frontend y no exponer públicamente el puerto del backend, que escucha en `127.0.0.1`.
- CORS del backend no es necesario para la ruta navegador → proxy del mismo origen. La privacidad del puerto no proporciona autenticación ni aislamiento multiusuario.
- Reutilizar las convenciones y versiones compatibles de Next.js, React y TypeScript del tracker existente sin modificarlo. No instalar librerías de gráficos, clientes HTTP adicionales ni funcionalidades fuera de alcance.

## 6. Criterios de aceptación

1. La página es accesible desde el menú y permite seleccionar un CSV por teclado en escritorio y móvil.
2. La carga muestra su estado y envía el archivo como multipart al backend mediante el proxy privado, sin almacenamiento persistente ni acumulación innecesaria.
3. Los totales y la satisfacción coinciden con la respuesta de la API; una media `null` se muestra como «No disponible».
4. Categorías, estados y países muestran las cantidades y porcentajes recibidos, incluso cuando son cero.
5. La distribución de puntuaciones y las 25 causas de invalidez se presentan con etiquetas comprensibles y conteos, sin mostrar registros individuales.
6. La descarga devuelve el CSV agregado del último análisis exitoso; está deshabilitada inicialmente, durante una nueva carga y tras un error, y comunica la ausencia de resultado.
7. Los estados de error, sin registros válidos y backend inaccesible funcionan de forma accesible y responsive, sin divisiones por cero.
8. No se muestran, registran ni persisten datos individuales; la comunicación usa puertos privados y respeta el límite de un usuario y proceso del backend.

## 7. Fuera de alcance

Autenticación, bases de datos, servicios externos, cambios en FastAPI, análisis en el navegador, persistencia de archivos, funcionalidades multiusuario y librerías adicionales de gráficos.
