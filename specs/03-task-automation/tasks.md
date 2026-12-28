# Tareas: Automatizacion de tareas para TrackFlow

Las marcas `[x]` indican trabajo realizado y verificado. Los elementos pendientes no se consideran completados aunque exista una implementacion sin poder ejecutarla.

## Criterios de aceptacion globales

- [x] Los 37 criterios generales estan incorporados y verificados con evidencia en la matriz de `spec.md`.
- [x] Tipos oficiales seguros y exactos.
- [x] Las 19 funciones mantienen firmas y resultados del briefing.
- [x] Casos vacios, nulos, invalidos, limites y empates cubiertos.
- [x] Las tres validaciones implementan las reglas expresas.
- [x] Funciones en los modulos correspondientes y convenciones TypeScript coherentes.
- [x] Ordenamientos y filtros no mutan arrays; las funciones son puras.
- [x] Datos oficiales usados como base de pruebas; extras limitados a casos de borde.
- [x] Utilidades multicriterio y de minimo/maximo cubiertas.
- [x] Demo Tailwind independiente ejecutable y conectada al paquete.
- [x] Pruebas automatizadas ejecutadas.
- [x] Compilacion TypeScript estricta ejecutada.
- [x] `memory-bank/progress.md` refleja resultados reales; no se modifican ejercicios anteriores.

## Tareas verificables

### 1. Preservar y registrar requisitos

- [x] `requirements.md` contiene una copia byte a byte del briefing oficial antes de la seccion complementaria.
- [x] Consigna general y 8 criterios de aceptacion del briefing estan en una seccion diferenciada.
- [x] Incorporar los 37 criterios generales exactos proporcionados por la desarrolladora y contrastarlos con la implementacion.

### 2. Crear especificacion

- [x] `spec.md` identifica la fuente oficial, alcance, contratos, funciones y criterios verificables.
- [x] La lista completa de 37 criterios se incorpora y cada punto cuenta con evidencia en la matriz de trazabilidad.

### 3. Crear plan de implementacion

- [x] `plan.md` define decisiones, fases, archivos, validaciones y limitaciones.
- [x] El orden pone toda la documentacion antes de la implementacion.

### 4. Implementar los modelos y ejemplos oficiales

- [x] Definir `Product`, `Shipment`, `Carrier`, `InventoryMovement` y todos los tipos auxiliares con nombres, campos, tipos y valores exactos.
- [x] Conservar los datos oficiales de productos, carriers y shipment para las pruebas.

### 5. Implementar colecciones y auxiliares

- [x] Implementar las cinco funciones de colecciones obligatorias.
- [x] Incorporar y cubrir filtrado multicriterio, ordenamiento multicriterio y minimo/maximo sin cambiar firmas oficiales.
- [x] Comprobar que filtros y ordenamientos no mutan las entradas.

### 6. Implementar busquedas

- [x] Implementar las tres funciones de busqueda con comparacion de SKU insensible a mayusculas y busqueda binaria ascendente.

### 7. Implementar transformaciones

- [x] Implementar las ocho transformaciones con formulas, ponderaciones, corte, orden y redondeo exactos.
- [x] Cubrir arrays vacios, transportistas nulos y topes no positivos.

### 8. Implementar validaciones

- [x] Implementar los tres validadores aplicando las reglas enumeradas en el briefing, sin reglas inferidas.

### 9. Pruebas, API y demo

- [x] Exportar la API publica del paquete.
- [x] Probar las 19 funciones, helpers y bordes con `node:test` y datos oficiales.
- [x] Crear demo HTML + Tailwind separada que invoque los modulos compilados.
- [x] Ejecutar pruebas automatizadas y compilacion TypeScript estricta.
- [x] Confirmar el comando y URL para visualizar la demo en Codespaces.

### 10. Cierre del hito

- [x] Verificar los 8 criterios especificos del briefing y los 37 criterios generales de la academia; evidencias en la matriz de `spec.md`.
- [x] Confirmar que el briefing original permanece intacto y que no se modificaron ejercicios anteriores ni archivos protegidos.
- [x] Actualizar `memory-bank/progress.md` con trabajo, validaciones pendientes y limitaciones reales.

## Evidencias de auditoria

- [x] C1, C8, C14, C20, C32, C37: tipos y contratos en `packages/task-automation/src/types/index.ts`; compilacion estricta y busqueda de `any` sin resultados.
- [x] C2, C3, C15, C21, C22: filtros y ordenadores en `packages/task-automation/src/utils/collections.ts`; pruebas AND, ambos sentidos y no mutacion.
- [x] C4, C5, C23, C24: busquedas en `packages/task-automation/src/utils/search.ts`; pruebas de match, miss, indice, -1 y vacios.
- [x] C6, C25, C34: agregaciones en `transformations.ts` y extremos en `collections.ts`; resultados comparados en pruebas.
- [x] C7, C26, C33: reglas en `packages/task-automation/src/utils/validations.ts`; pruebas de limites e inputs invalidos/nulos.
- [x] C9, C29, C30, C31: separacion en `packages/task-automation/src/{utils,types,data}`, `tests/` y `demo/`.
- [x] C10, C27, C28: comandos con `npm exec` fijado en `packages/task-automation/README.md`; compilacion ejecutada sin `tsc` global.
- [x] C11, C12, C13: controles y salida en `packages/task-automation/demo/index.html` y `demo/app.js`; build ESM y recursos HTTP 200.
- [x] C16, C17, C18, C19, C35, C36: comentarios utiles en formulas, tipos explicitos, const/let, formato, pureza y casos limite revisados; pruebas 9/9.
