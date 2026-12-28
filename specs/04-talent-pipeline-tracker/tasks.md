# Tareas — Talent Pipeline Tracker

## Criterios globales de aceptación

- [ ] Los 39 criterios de `spec.md` tienen evidencia individual y las limitaciones se declaran.
- [ ] Tipos, lint, build y comprobaciones funcionales disponibles se ejecutan; no se mutan registros ajenos.
- [ ] Documentación, entorno y estado de Git reflejan el resultado real, sin secretos ni datos personales.

## Tareas principales

### Tarea 1: Completar y validar SDD

- **Dependencias:** requisitos originales y contrato verificado.
- **Archivos:** `spec.md`, `plan.md`, `tasks.md`.
- **Subtareas:** corregir contratos; agrupar aceptación; documentar arquitectura, riesgos y trazabilidad R01–R22, E01–E14, T01–T03.
- **Finalización y validación:** siete grupos con todos los IDs y documentos existentes antes de código.
- [x] Completada y validada.

### Tarea 2: Inicializar y configurar la aplicación

- **Dependencias:** tarea 1.
- **Archivos:** configuración, `package.json`, bloqueo, `.gitignore`, `.env.local`, `.env.example`.
- **Subtareas:** inicializar Next.js App Router con TypeScript, Tailwind y ESLint; configurar la URL pública sin subir `.env.local`.
- **Finalización y validación:** dependencias instaladas, scripts disponibles y exclusión de entorno verificada.
- **Resultado:** Next.js, TypeScript, Tailwind, ESLint, entorno de ejemplo y exclusión de `.env.local` comprobados.
- [x] Completada y validada.

### Tarea 3: Implementar modelos y acceso a datos

- **Dependencias:** tarea 2.
- **Archivos:** `types/`, `lib/`.
- **Subtareas:** definir modelos reales, etiquetas, cliente asíncrono, errores y carga de todas las páginas.
- **Finalización y validación:** comprobación de tipos y GET de lectura sin persistir datos reales.
- **Resultado:** tipos y contrato/forma GET revisados; el flujo de cliente dentro del navegador no se pudo ejecutar.
- [ ] Completada y validada.

### Tarea 4: Implementar listado y navegación

- **Dependencias:** tarea 3.
- **Archivos:** `app/`, componentes de listado y filtros.
- **Subtareas:** presentar campos, buscar, filtrar con `useSearchParams`, conservar contexto y mostrar carga/error.
- **Finalización y validación:** navegación y filtros sin recarga, datos paginados completos, etiquetas españolas, sin notas visibles.
- **Resultado:** código inspeccionado y rutas responden; la interacción y la ausencia de recarga quedan pendientes de navegador compatible.
- [ ] Completada y validada.

### Tarea 5: Implementar detalle y notas

- **Dependencias:** tarea 3 y rutas de tarea 4.
- **Archivos:** ruta dinámica y componentes del detalle y notas.
- **Subtareas:** presentar campos, cambiar estado/etapa por PATCH y consultar, añadir y eliminar notas.
- **Finalización y validación:** inspección de endpoints, etiquetas y feedback; escrituras no se envían a la API compartida.
- **Resultado:** código revisado; lectura GET comprobada sin mostrar datos personales. Mutaciones no verificadas funcionalmente.
- [ ] Completada y validada.

### Tarea 6: Implementar alta y edición

- **Dependencias:** tareas 3–5.
- **Archivos:** ruta de alta, formulario compartido y detalle.
- **Subtareas:** validar requeridos y formato, crear por POST, editar por PUT completo y mostrar resultados.
- **Finalización y validación:** inspección de validación y payloads; no ejecutar escrituras contra el backend compartido.
- **Resultado:** validación y código revisados; POST/PUT y feedback de navegador no verificados funcionalmente.
- [ ] Completada y validada.

### Tarea 7: Validar, documentar y auditar

- **Dependencias:** tareas 1–6.
- **Archivos:** README de aplicación, progreso y este documento.
- **Subtareas:** TypeScript, ESLint, build, rutas, accesibilidad y responsive; revisar secretos y Git; preparar evidencia de los 39 puntos.
- **Finalización y validación:** resultados reales documentados, limitaciones explícitas, tareas marcadas solo si fueron verificadas.
- **Resultado:** TypeScript, ESLint y build se ejecutan en esta fase; prueba visual/interactiva pendiente por entorno.
- [ ] Completada y validada.

## Restricciones generales

No modificar los contextos, ejercicios anteriores ni configuración del devcontainer; no añadir backend o funcionalidades ajenas; no hacer commit, push ni merge. No usar la API compartida para escrituras de prueba sin autorización.

## Referencias

- `spec.md`, `plan.md`, requisitos oficiales y `docs/SPEC_DRIVEN_DEVELOPMENT.md`.
