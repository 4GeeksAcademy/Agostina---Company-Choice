# Plan: Automatizacion de tareas para TrackFlow

## 1. Enfoque

Desarrollar el hito como paquete aislado en `packages/task-automation/`, sin dependencias externas ni cambios a manifiestos/configuraciones del monorepositorio. La especificacion es `specs/03-task-automation/spec.md`; la fuente de verdad tecnica es el briefing copiado en `utils/requirements/03-task-automation/requirements.md`.

## 2. Decisiones tecnicas

- TypeScript para modelos y funciones, con exportaciones publicas desde `src/index.ts`.
- Runner integrado `node:test` para las pruebas, sin incorporar framework.
- Los ejemplos de producto, transportista y envio del briefing seran los datos base de prueba.
- Filtros y ordenamientos seran puros; los desempates multicriterio se resolveran con comparadores genericos.
- Redondeo monetario y de puntuaciones a dos decimales exactamente donde lo pide la fuente.
- La demo sera HTML separado con Tailwind CSS por CDN y consumira los modulos compilados del paquete. No se conectara al sitio corporativo.
- No se agregaran reglas de validacion ajenas a las enumeradas por el briefing.

## 3. Fases y orden

1. Crear la copia de requisitos y documentar por separado consigna y criterios disponibles.
2. Completar `spec.md`, `plan.md` y `tasks.md` antes de implementar codigo.
3. Implementar los tipos oficiales y datos oficiales de ejemplo.
4. Implementar colecciones y auxiliares multicriterio/extremos.
5. Implementar busquedas, transformaciones y validaciones.
6. Exportar API publica y escribir pruebas automatizadas de funciones y bordes.
7. Crear la demo desacoplada y documentar el comando reproducible para verla.
8. Ejecutar pruebas, compilacion y revision de criterios; anotar como pendientes validaciones no disponibles.
9. Actualizar `memory-bank/progress.md` y marcar en `tasks.md` solo trabajo efectivamente verificado.

## 4. Archivos previstos

Nuevos:

- `utils/requirements/03-task-automation/requirements.md`
- `specs/03-task-automation/spec.md`
- `specs/03-task-automation/plan.md`
- `specs/03-task-automation/tasks.md`
- `packages/task-automation/README.md`
- `packages/task-automation/src/types/index.ts`
- `packages/task-automation/src/data/sampleData.ts`
- `packages/task-automation/src/utils/collections.ts`
- `packages/task-automation/src/utils/search.ts`
- `packages/task-automation/src/utils/transformations.ts`
- `packages/task-automation/src/utils/validations.ts`
- `packages/task-automation/src/index.ts`
- `packages/task-automation/tests/task-automation.test.cjs`
- `packages/task-automation/demo/index.html`
- `packages/task-automation/demo/app.js`
- `packages/task-automation/.gitignore`

Modificado:

- `memory-bank/progress.md`
- `specs/03-task-automation/tasks.md` segun resultados de verificacion

No se modifican ejercicios anteriores, configuraciones protegidas, commits ni remotos.

## 5. Validacion

- Revisar que firmas, entidades y unions coincidan con el briefing.
- Ejecutar pruebas de `node:test` contra compilacion CommonJS del paquete.
- Compilar TypeScript en modo estricto.
- Compilar modulos ES para la demo y servirla con Python HTTP server.
- Verificar filtros/ordenamientos sin mutacion, formulas, validaciones y casos extremos.
- Revisar que el briefing original no haya cambiado y que los cambios no incorporen secretos.

En el entorno inspeccionado `node` no esta en PATH. Se comprobara si existe otro compilador/runtime antes de concluir; si no existe, pruebas y compilacion quedaran pendientes y no se marcaran como completadas.

## 6. Riesgos y mitigaciones

- **Trazabilidad general:** los 37 criterios se incluyen en requirements.md y se verifican individualmente en la matriz de spec.md.
- **Toolchain ausente:** dejar comandos claros y no afirmar ejecuciones que no se realizaron.
- **Errores de redondeo de punto flotante:** aplicar `Math.round(value * 100) / 100` al resultado especificado.
- **Mutacion accidental:** copiar arrays antes de ordenar y probar que el orden original permanece intacto.
