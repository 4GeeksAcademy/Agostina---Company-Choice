# Especificación funcional — Talent Pipeline Tracker

## 1. Visión general

### Objetivo
Construir una aplicación frontend interna para que People & Talent de TrackFlow gestione el proceso de selección de Asistente de Dirección en la sede de Zaragoza mediante la API compartida Talent Tracker.

### Alcance

Incluye el listado de candidaturas disponibles, filtros por estado y etapa, búsqueda por nombre o email, detalle, cambios de estado y etapa, gestión de notas, alta y edición de candidaturas, validación de formularios y estados visibles de las operaciones asíncronas.

No incluye un backend propio, autenticación nueva, eliminación de candidaturas, carga de archivos, analítica, notificaciones, funcionalidades de IA ni flujos ajenos a la consigna. Los datos se obtienen y modifican mediante la API existente.

### Contexto del dominio

- Empresa: TrackFlow.
- Equipo usuario: People & Talent, según el briefing específico de este ejercicio.
- Vacante: Asistente de Dirección.
- Ubicación: sede de Zaragoza.
- Perfil buscado: experiencia en asistencia ejecutiva, gestión de agenda y viajes, inglés profesional y manejo de herramientas ofimáticas.
- El contexto general de TrackFlow permanece en `CONTEXT.es.md`; este ejercicio no lo modifica. People & Talent y la vacante se consideran contexto específico del ejercicio, no una actualización del contexto general de la empresa.

### Resultado esperado
Una aplicación Next.js con App Router, React y TypeScript que permita al equipo consultar y mantener el pipeline sin recargas completas ni fallos silenciosos, representando de forma legible los valores de dominio de TrackFlow.

## 2. Requisitos funcionales

### Requisitos de implementación (R01–R22)

- **R01 — Listado:** la ruta `/` obtiene candidaturas desde `GET /records` y presenta el listado.
- **R02 — Detalle:** la ruta `/candidates/[id]` obtiene la candidatura correspondiente mediante `GET /records/{id}`.
- **R03 — Navegación interna:** listado y detalle se recorren mediante el App Router de Next.js, sin navegación de documento completa.
- **R04 — Contenido del listado:** cada fila presenta nombre completo, puesto, estado y etapa.
- **R05 — Filtro por estado:** permite filtrar el listado usando el parámetro de consulta de estado y `useSearchParams`.
- **R06 — Filtro por etapa:** permite filtrar el listado usando el parámetro de consulta de etapa y `useSearchParams`.
- **R07 — Búsqueda:** permite buscar por nombre completo o email sin recarga completa; el API documenta el parámetro `search` para ambos campos.
- **R08 — Carga del listado:** mientras se obtiene el listado se muestra un estado de carga.
- **R09 — Error del listado:** si falla la obtención del listado, se muestra un mensaje de error comprensible.
- **R10 — Datos del detalle:** el detalle presenta nombre, email, teléfono, puesto, LinkedIn, enlace al CV, años de experiencia, estado, etapa y fecha de aplicación.
- **R11 — Actualizar estado:** desde el detalle se puede actualizar el estado mediante `PATCH /records/{id}`.
- **R12 — Actualizar etapa:** desde el detalle se puede actualizar la etapa mediante `PATCH /records/{id}`.
- **R13 — Consultar notas:** el detalle obtiene y muestra las notas mediante `GET /records/{id}/notes`.
- **R14 — Añadir nota:** desde el detalle se puede añadir una nota mediante `POST /records/{id}/notes`.
- **R15 — Eliminar nota:** desde el detalle se puede eliminar una nota mediante `DELETE /records/{id}/notes/{note_id}`.
- **R16 — Crear candidatura:** la interfaz permite registrar una candidatura mediante `POST /records`.
- **R17 — Editar candidatura:** la interfaz permite editar los datos de una candidatura mediante `PUT /records/{id}`.
- **R18 — Validar formularios:** los formularios de alta y edición validan los campos requeridos por el contrato de API antes de enviar.
- **R19 — Feedback de formularios:** después de cada envío de alta o edición se informa claramente si tuvo éxito o falló.
- **R20 — Llamadas asíncronas:** todas las llamadas a la API se gestionan con `async/await`.
- **R21 — Estados de consulta:** cada operación de obtención de datos expone estados visibles de carga, éxito y error.
- **R22 — Actualización sin recarga:** tras `PATCH`, `PUT` o `POST`, la interfaz refleja el cambio sin una recarga completa. La estructura separa componentes, tipos y lógica de acceso a datos, y define tipos TypeScript para las estructuras recibidas de la API.

### Modelo y contrato de la API verificado

La documentación Swagger carga la especificación OpenAPI 3.1.0 desde `https://playground.4geeks.com/tracker/api/v1/openapi.json`. El servidor publicado es `/tracker/api/v1`; la URL base indicada por el ejercicio es `https://playground.4geeks.com/tracker/api/v1`.

| Operación | Solicitud y respuesta documentadas |
|---|---|
| `GET /records` | Parámetros opcionales `status`, `stage`, `search`, `page` y `limit`. Respuesta GET observada: `{ data, limit, page, total }`; `data` es una lista de registros. |
| `POST /records` | Cuerpo `RecordCreate`, requerido; respuesta `201 RecordOut`. |
| `GET /records/{id}` | `id` de ruta requerido y de tipo string; respuesta GET observada como un objeto de registro. |
| `PUT /records/{id}` | `id` requerido y cuerpo `RecordCreate` requerido; respuesta `200 RecordOut`. Es reemplazo completo, no actualización parcial. |
| `PATCH /records/{id}` | `id` requerido y cuerpo `RecordPatch` requerido; respuesta `200 RecordOut`. |
| `DELETE /records/{id}` | `id` requerido; respuesta `204`. La API lo ofrece, pero la aplicación no debe incluir eliminación de candidaturas porque no forma parte del alcance. |
| `GET /records/{id}/notes` | `id` requerido; respuesta GET observada: `{ data, meta }`, con `meta.total` y una lista `data` de notas. |
| `POST /records/{id}/notes` | Cuerpo `NoteCreate` requerido; respuesta `201`, sin esquema documentado. |
| `DELETE /records/{id}/notes/{note_id}` | `id` y `note_id` requeridos; respuesta `204`. |

**`RecordCreate`**

| Propiedad | Tipo | Obligatoria | Observaciones documentadas |
|---|---|---:|---|
| `full_name` | string | Sí | Nombre completo. |
| `email` | string | Sí | Formato `email`. |
| `phone` | string | Sí | — |
| `position` | string | Sí | — |
| `linkedin_url` | string o null | No | Puede omitirse o ser null. |
| `cv_url` | string o null | No | Puede omitirse o ser null. |
| `experience_years` | number | Sí | Sin mínimo/máximo documentado. |

**`RecordOut`** requiere todas estas propiedades: `id` (string), `full_name` (string), `email` (string con formato email), `phone` (string), `position` (string), `linkedin_url` (string o null), `cv_url` (string o null), `status` (string), `stage` (string), `experience_years` (number), `notes_count` (integer), `applied_at` (string) y `updated_at` (string). La especificación no declara formato de fecha para `applied_at` ni `updated_at`.

**`RecordPatch`** admite `status` y `stage`, cada uno opcional y declarado como string o null. La API no enumera sus valores en el esquema; para la interfaz se aplican los valores oficiales del briefing TrackFlow de esta especificación.

**`NoteCreate`** requiere `content` de tipo string con longitud mínima 1. La forma de nota observada mediante GET es `id` (string), `record_id` (string), `content` (string) y `created_at` (string).

El GET de listado también incluyó `notes` en el objeto de registro observado. La UI no debe mostrar esas notas en el listado: solo se presentan en el detalle, conforme al criterio específico de TrackFlow.

### Parámetros, paginación y filtros

- `status`, `stage` y `search` son parámetros de consulta opcionales.
- `search` busca en `full_name` o `email`.
- `page` es integer, mínimo 1, predeterminado 1.
- `limit` es integer, mínimo 1, predeterminado 20; la documentación declara que no tiene límite máximo.
- Como la experiencia debe mostrar todas las candidaturas disponibles y el API pagina los resultados, la implementación debe obtener las páginas necesarias según `total` y no limitarse a la primera página predeterminada.
- Los filtros y la búsqueda deben sincronizarse con los parámetros de URL mediante `useSearchParams`. No se añade una experiencia de paginación UI fuera de lo solicitado.

### Valores de dominio y etiquetas visibles

| Campo | Valor API | Etiqueta visible |
|---|---|---|
| `status` | `received` | Recibida |
| `status` | `in_progress` | En proceso |
| `status` | `selected` | Seleccionada |
| `status` | `discarded` | Descartada |
| `stage` | `pending` | Pendiente de revisión |
| `stage` | `review` | En revisión |
| `stage` | `personal_interview` | Entrevista personal |
| `stage` | `technical_interview` | Entrevista técnica |
| `stage` | `offer_presented` | Oferta presentada |

Los códigos crudos de estado y etapa se usan en la comunicación con la API, pero nunca se muestran en la interfaz.

## 3. Requisitos no funcionales

- **RNF01 — Stack:** Next.js App Router, React, TypeScript, Tailwind CSS y ESLint, inicializados según la consigna académica. Tailwind y ESLint forman parte del comando oficial de inicialización.
- **RNF02 — Estado:** no usar Redux, Zustand, Jotai ni bibliotecas externas de gestión de estado; acotar el estado a los componentes y evitar prop drilling.
- **RNF03 — Backend:** no desarrollar ni duplicar el backend; consumir la API existente con `fetch` u otra capacidad incluida en el stack.
- **RNF04 — Usabilidad operativa:** ninguna operación asíncrona debe fallar en silencio. Las consultas y mutaciones comunican carga/progreso, éxito y error de forma visible.
- **RNF05 — Datos y contrato:** usar los nombres de propiedades de API exactamente como están definidos; presentar etiquetas localizadas de TrackFlow.
- **RNF06 — Configuración:** usar `NEXT_PUBLIC_API_URL` como URL base. `.env.local` es local y no se commitea; incluir `.env.example` en la entrega.
- **RNF07 — Organización:** separar la estructura de componentes, tipos y acceso a datos; `/hooks` es opcional, `/lib` o `/services` son alternativas indicadas por el briefing.
- **RNF08 — Navegación:** utilizar rutas del App Router para el listado y el detalle, sin recargas completas.
- **RNF09 — Alcance visual:** la interfaz debe ser usable y clara; el diseño visual no tiene evaluación formal.

## 4. Arquitectura y decisiones técnicas

### 4.1 Arquitectura general

Frontend dentro de `uis/talent-pipeline-tracker/`, con páginas App Router para `/` y `/candidates/[id]`, componentes de interfaz, tipos de dominio/API y un módulo de acceso al servicio externo. La app consume el API existente en la URL configurada por entorno. No se crea servicio backend propio.

Las operaciones que modifican datos solo corresponden a los controles requeridos por la aplicación: cambio de estado/etapa, gestión de notas, alta y edición. No hay eliminación de candidaturas.

### 4.2 Decisiones técnicas clave

- **Framework y tooling:** seguir el comando académico `npx create-next-app@latest . --typescript --app --tailwind --eslint` en la carpeta del ejercicio cuando comience la implementación; no forma parte de esta fase.
- **Filtros y búsqueda:** reflejar estado, etapa y búsqueda en query parameters, usando `useSearchParams`; el API admite `status`, `stage` y `search` en `GET /records`.
- **Carga del listado completo:** recorrer páginas conforme a `total`, pues el API usa paginación predeterminada de 20 y el encargo requiere mostrar todas las candidaturas disponibles.
- **Mutaciones:** tras confirmar una mutación, actualizar el estado local o volver a consultar el recurso pertinente sin cargar de nuevo el documento. La respuesta no debe asumirse para `POST` de nota porque el OpenAPI no define su esquema.
- **Errores:** tratar `422` según el formato documentado `HTTPValidationError`; para red, respuestas HTTP no exitosas o esquemas no documentados, mostrar feedback genérico basado en el fallo observado, sin afirmar códigos o formatos no especificados.
- **Notas:** consumir el recurso de notas y restringir su visualización al detalle del candidato, aunque el GET del listado haya incluido una propiedad `notes` en el registro observado.
- **Credenciales:** `NEXT_PUBLIC_API_URL` es configuración pública, no un secreto. No añadir credenciales ni datos de candidatos al repositorio.

### 4.3 Integración con el monorepositorio

- Aplicación: `uis/talent-pipeline-tracker/`, ubicación explícita del ejercicio.
- Requisitos: `utils/requirements/04-talent-pipeline-tracker/requirements.md` y `trackflow-BRIEFING.md`.
- Especificación: `specs/04-talent-pipeline-tracker/spec.md`.
- La guía general de `uis/README.es.md` recomienda `uis/backoffice/` para herramientas internas; se respeta la ruta específica indicada oficialmente para este ejercicio.
- `CONTEXT.md` y `CONTEXT.es.md` permanecen sin cambios. El dominio People & Talent de esta aplicación proviene del briefing específico.

## 5. Criterios de aceptación y trazabilidad

Los 39 criterios quedan identificados como 22 requisitos de implementación (R), 14 puntos de evaluación (E) y 3 criterios específicos de TrackFlow (T). Los elementos pueden verificar aspectos relacionados desde perspectivas distintas porque los requisitos de implementación y la rúbrica académica se solapan.

### Criterios agrupados

1. El listado recupera todas las páginas y muestra nombre, puesto, estado y etapa, con carga y error visibles (R01, R04, R08, R09, E01).
2. Los filtros y la búsqueda funcionan sin recarga y conservan sus parámetros de URL (R05, R06, R07, E02, E03).
3. La navegación abre el detalle correcto con todos sus campos y permite volver al listado sin recarga (R02, R03, R10, E04, E12).
4. El detalle permite actualizar estado y etapa y gestionar notas con respuestas visibles (R11, R12, R13, R14, R15, E05, E06, T02).
5. Los formularios permiten crear y editar, validan los campos requeridos y comunican el resultado (R16, R17, R18, R19, E07, E08, T03).
6. Las operaciones usan async/await, comunican carga, éxito y error y actualizan la interfaz sin recarga (R20, R21, R22, E09).
7. El código tipado separa responsabilidades y estado; la interfaz refleja TrackFlow y traduce todos los estados y etapas (E10, E11, E13, E14, T01).

### 5.1 Requisitos de implementación (22)

| ID | Criterio verificable |
|---|---|
| R01 | `/` presenta candidaturas obtenidas desde `GET /records`. |
| R02 | `/candidates/[id]` obtiene el registro correcto mediante `GET /records/{id}`. |
| R03 | La navegación entre listado y detalle usa App Router sin recarga completa. |
| R04 | El listado muestra nombre completo, puesto, estado y etapa de cada candidatura. |
| R05 | El filtro de estado usa query parameters y `useSearchParams`. |
| R06 | El filtro de etapa usa query parameters y `useSearchParams`. |
| R07 | La búsqueda por nombre o email funciona sin recarga completa. |
| R08 | El listado muestra un estado de carga mientras obtiene datos. |
| R09 | El listado muestra un error comprensible cuando falla la obtención. |
| R10 | El detalle muestra nombre, email, teléfono, puesto, LinkedIn, enlace al CV, años de experiencia, estado, etapa y fecha de aplicación. |
| R11 | El estado se actualiza desde el detalle mediante `PATCH /records/{id}`. |
| R12 | La etapa se actualiza desde el detalle mediante `PATCH /records/{id}`. |
| R13 | El detalle obtiene y lista notas mediante `GET /records/{id}/notes`. |
| R14 | Se puede añadir una nota mediante `POST /records/{id}/notes`. |
| R15 | Se puede eliminar una nota mediante `DELETE /records/{id}/notes/{note_id}`. |
| R16 | Se puede crear una candidatura mediante `POST /records`. |
| R17 | Se puede editar una candidatura mediante `PUT /records/{id}`. |
| R18 | Alta y edición validan antes del envío los campos requeridos por `RecordCreate`. |
| R19 | Alta y edición muestran feedback de éxito o error. |
| R20 | Todas las llamadas a la API se gestionan con `async/await`. |
| R21 | Toda obtención de datos expone estados visibles de carga, éxito y error. |
| R22 | Las mutaciones actualizan la UI sin recarga completa; la estructura separa componentes, tipos y lógica de API, con tipos TypeScript para los datos. |

### 5.2 Puntos generales de evaluación (14)

| ID | Criterio verificable |
|---|---|
| E01 | La página de listado renderiza correctamente datos obtenidos del API. |
| E02 | Los filtros de estado y etapa funcionan mediante query parameters sin recarga. |
| E03 | La búsqueda por nombre o email funciona sin recarga. |
| E04 | El detalle corresponde al ID seleccionado y muestra los campos requeridos. |
| E05 | Estado y etapa se actualizan desde el detalle mediante `PATCH`. |
| E06 | Las notas pueden listarse, añadirse y eliminarse desde el detalle. |
| E07 | Se pueden registrar candidaturas mediante un formulario y `POST`. |
| E08 | Se pueden editar candidaturas mediante un formulario y `PUT`. |
| E09 | Carga, éxito y error son visibles en las operaciones asíncronas, sin fallos silenciosos. |
| E10 | Los tipos TypeScript están definidos y se usan en las estructuras de API. |
| E11 | La estructura separa componentes, tipos y lógica de acceso a datos. |
| E12 | App Router gestiona correctamente navegación y ruta dinámica. |
| E13 | No hay prop drilling; el estado está acotado correctamente. |
| E14 | La interfaz refleja el contexto de la empresa asignada y del ejercicio. |

### 5.3 Criterios específicos de TrackFlow (3)

| ID | Criterio verificable |
|---|---|
| T01 | Estados y etapas se muestran con las etiquetas legibles definidas; nunca se exponen valores crudos del API. |
| T02 | Las notas internas son visibles únicamente en el detalle de una candidatura, nunca en el listado. |
| T03 | El formulario de registro incluye todos los campos requeridos por `RecordCreate`: `full_name`, `email`, `phone`, `position` y `experience_years`. |

## 6. Restricciones, riesgos y limitaciones

### Restricciones

- No modificar `CONTEXT.md` ni `CONTEXT.es.md`.
- No desarrollar backend propio ni añadir funcionalidades fuera del alcance académico.
- No incluir credenciales, `.env.local` ni datos personales en Git.
- No eliminar candidaturas; `DELETE /records/{id}` está fuera del alcance aunque exista en la API.
- No usar valores crudos de estado o etapa en elementos visibles.
- No mostrar notas fuera del detalle.

### Seguridad y privacidad

La API no declara autenticación ni esquemas de seguridad en OpenAPI (`security` está ausente/null); esto solo indica que el documento no especifica un mecanismo, no constituye una confirmación independiente de la política de acceso del servicio. La API es compartida y contiene registros del entorno del curso. Las pruebas que creen o cambien registros deberán realizarse solo con autorización y datos de prueba acordados; la presente fase no ejecutó mutaciones.

La respuesta GET consultada anuncia `Access-Control-Allow-Origin: *` para el origen de desarrollo comprobado. No se validaron otros orígenes, credenciales ni política operativa de producción.

### Limitaciones documentales verificadas

- El OpenAPI declara `422` con `HTTPValidationError` (`detail[]` con `loc`, `msg` y `type`), pero no documenta respuestas `404`, `5xx` ni errores de red.
- Los esquemas OpenAPI de respuestas para `GET /records`, `GET /records/{id}`, `GET /records/{id}/notes` y `POST /records/{id}/notes` están vacíos. Las formas de GET se contrastaron con solicitudes de solo lectura y sin conservar ni mostrar valores personales; la respuesta de creación de nota no se verificó porque requeriría mutar datos.
- El OpenAPI no declara enums para estado/etapa ni formatos de fecha para `applied_at` y `updated_at`; los valores permitidos de la UI provienen del briefing específico.
- La consulta GET del listado presentó `notes` embebidas en el elemento observado, mientras `RecordOut` no las incluye y el GET de detalle observado tampoco las devolvió. La UI debe usar el endpoint de notas y aplicar T02; no depender de notas embebidas.
- Se confirmó una instancia de registros y notas por GET únicamente para validar la forma de respuesta; no se alteraron registros.

### Rendimiento

El listado debe representar todas las candidaturas paginadas sin omitir páginas. No se establecen objetivos numéricos de latencia ni límites de volumen más allá del contexto de más de cien candidaturas.

## 7. Referencias

- `utils/requirements/04-talent-pipeline-tracker/requirements.md` — README original de la academia.
- `utils/requirements/04-talent-pipeline-tracker/trackflow-BRIEFING.md` — briefing original de TrackFlow.
- `CONTEXT.es.md` — contexto general empresarial, intacto.
- `memory-bank/projectbrief.md` y `memory-bank/techContext.md` — contexto y arquitectura del proyecto.
- `AGENTS.md` — reglas del repositorio.
- `docs/SPEC_DRIVEN_DEVELOPMENT.md` — metodología SDD.
- `specs/_template/spec.md` — plantilla de especificación.
- `https://playground.4geeks.com/tracker/api/v1/docs` — documentación Swagger consultada.
- `https://playground.4geeks.com/tracker/api/v1/openapi.json` — contrato OpenAPI consultado.
