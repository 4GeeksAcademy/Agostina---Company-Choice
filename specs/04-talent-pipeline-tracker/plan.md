# Plan de implementación — Talent Pipeline Tracker

## 1. Visión general del plan

### Objetivo

Implementar el frontend interno de People & Talent para consultar y gestionar las candidaturas del tracker compartido, cumpliendo los 39 criterios de la especificación sin desarrollar un backend propio.

### Duración e hitos

La duración depende del entorno y de las validaciones disponibles. Las fases son preparación SDD, inicialización, integración y vistas, verificaciones y documentación final.

## 2. Decisiones técnicas

### Tecnologías

- Next.js App Router, React y TypeScript para rutas, interfaz y contratos tipados; Tailwind CSS y ESLint conforme a la consigna.
- `fetch` y `async/await` para comunicarse directamente con la API existente; sin bibliotecas externas de gestión de estado.
- `NEXT_PUBLIC_API_URL` como configuración pública. `.env.local` permanece ignorado y `.env.example` documenta el valor.

### Arquitectura y componentes

- `app/`: listado `/`, alta `/candidates/new` y detalle `/candidates/[id]`; navegación con `Link` y router de Next.js.
- `components/`: listado y filtros, formulario reutilizable, detalle, estados de operación y notas. Cada vista controla su propio estado para evitar prop drilling innecesario.
- `types/`: modelos de solicitud y respuesta, valores de dominio y notas según contrato documentado.
- `lib/`: cliente HTTP, paginación, errores y etiquetas españolas; no incluir credenciales ni datos de candidatos.
- La búsqueda y los filtros se conservan en query parameters con `useSearchParams`; el listado solicita todas las páginas y conserva los filtros al volver del detalle.
- El detalle recupera registro y notas por separado. Los enlaces anulables se representan sin inventar datos. Los valores desconocidos de estado o etapa se muestran como etiqueta genérica, nunca como códigos crudos.
- Alta y edición comparten validaciones de los campos requeridos; PUT envía el modelo completo. PATCH envía únicamente la propiedad modificada. Tras mutaciones, se refresca el estado local sin recarga completa.
- Carga, éxito y error se presentan en cada consulta y mutación. No se asume el esquema de respuesta no documentado del POST de notas.

### Dependencias y prerrequisitos

Node.js y npm compatibles con la versión instalada de Next.js, acceso al registro npm y a la API, navegador moderno, rama `feature/talent-pipeline-tracker`. Las pruebas de escritura usan respuestas simuladas salvo que exista un entorno aislado autorizado.

## 3. Pasos de implementación

1. Verificar los documentos SDD y el contrato consultado; mantener `CONTEXT` y los ejercicios anteriores intactos.
2. Inicializar la aplicación según la consigna; preparar entorno y scripts.
3. Implementar tipos, cliente, etiquetas, paginación y manejo de errores.
4. Construir listado, filtros, búsqueda y navegación sin recarga.
5. Construir detalle, cambios de estado y etapa y gestión de notas.
6. Incorporar formularios de alta y edición, validación y feedback.
7. Verificar tipos, lint, build y flujos funcionales, incluidas escrituras simuladas y comprobaciones responsive y de accesibilidad; documentar resultados.

## 4. Archivos afectados

### Nuevos

- `uis/talent-pipeline-tracker/`: configuración Next.js, código de interfaz, cliente, tipos, estilos, documentación y archivo de bloqueo.
- `uis/talent-pipeline-tracker/.env.example`: configuración pública de ejemplo.
- `specs/04-talent-pipeline-tracker/plan.md` y `tasks.md`.

### Modificados

- `specs/04-talent-pipeline-tracker/spec.md`: precisión del contrato y criterios agrupados.
- `memory-bank/progress.md`: únicamente resultados verificados del ejercicio.

### Excluidos

Documentos originales de requisitos, contextos empresariales, ejercicios anteriores y configuración del devcontainer. `.env.local` se crea localmente y no se incluye en Git.

## 5. Verificaciones y validaciones

### Durante implementación

- Verificar rutas, parámetros de búsqueda, respuestas paginadas y ausencia de valores crudos visibles.
- Probar validación de formularios, carga, error y éxito, notas solo en detalle y actualización sin recarga.
- No enviar solicitudes de escritura durante la validación mientras el backend siga siendo compartido. Revisar en código los payloads POST, PUT, PATCH y DELETE sin ejecutarlos.

### Al finalizar

- Ejecutar TypeScript, ESLint y build de producción; registrar resultados reales.
- Comprobar rutas por HTTP, tipos, lint y build; usar GET de solo lectura para contrastar la API. La revisión de teclado, navegación interactiva y visualización responsive requiere un navegador compatible.
- Contrastar 39 IDs con evidencia concreta, diferenciar lectura real de revisión estática y registrar cualquier limitación.
- Revisar Git, exclusión de `.env.local`, archivos generados, datos personales y secretos; no hacer commit, push ni merge.

## 6. Riesgos y mitigación

- **API compartida y datos personales:** usar datos de prueba simulados para escrituras y no guardar respuestas reales.
- **Contrato incompleto:** GET contrastados previamente; errores y respuesta de creación de notas sin esquema documentado se tratan genéricamente.
- **Paginación y cambios concurrentes:** recorrer páginas hasta `total` y evitar prometer consistencia transaccional que la API no garantiza.
- **Disponibilidad y CORS:** comunicar fallos de red; verificar el origen real sin presuponer políticas no documentadas.
- **Accesibilidad y responsive:** controles etiquetados, foco visible, estados anunciados y revisión en varios tamaños.

## 7. Orden de implementación

La implementación sigue la secuencia SDD, configuración, datos, listado, detalle, formularios y validación. Cada fase depende de la anterior y se marca completa solo cuando su verificación corresponda.

## 8. Referencias

- `spec.md`, `tasks.md`, documentos originales en `utils/requirements/04-talent-pipeline-tracker/`.
- `docs/SPEC_DRIVEN_DEVELOPMENT.md` y plantillas `specs/_template/`.
- `https://playground.4geeks.com/tracker/api/v1/docs` y `/openapi.json`.
