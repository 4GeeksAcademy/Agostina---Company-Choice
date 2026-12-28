# Especificacion: Automatizacion de tareas para TrackFlow

## 1. Objetivo y alcance

Implementar utilidades TypeScript puras para los datos de productos, envios, transportistas y movimientos de inventario definidos por el briefing oficial de Programming Fundamentals. El codigo del ejercicio se ubicara en `packages/task-automation/` como paquete aislado del monorepositorio.

Incluye los cuatro modelos y sus tipos auxiliares, las 19 funciones obligatorias, utilidades genericas de filtrado/ordenamiento multicriterio y maximos/minimos, datos de ejemplo oficiales, pruebas automatizadas sin dependencias externas y una demo HTML con Tailwind CSS separada del sitio corporativo.

No incluye APIs, persistencia, integraciones reales ni reglas empresariales que no aparecen en el briefing.

## 2. Fuente y precedencia

La fuente de requisitos es `utils/requirements/03-task-automation/requirements.md`, copia del briefing original `trackflow-BRIEFING.en.md`. Los nombres, campos, tipos, valores permitidos, formulas y limites de las entidades y funciones obligatorias se rigen por esa fuente. No se derivan reglas de otras propuestas de modelado.

El briefing contiene 8 criterios especificos de aceptacion. Los 37 criterios generales de la academia se incorporaron a `utils/requirements/03-task-automation/requirements.md` y se auditaron con evidencias en la matriz de esta especificacion.

## 3. Contratos de datos

Implementar exactamente `Product`, `Shipment`, `Carrier` e `InventoryMovement`, junto con `Dimensions`, `ProductCategory`, `WarehouseLocation`, `ProductStatus`, `Destination`, `Country`, `ShipmentPriority`, `ShipmentStatus` y `MovementType`, con los campos y valores permitidos descritos en el briefing.

Las fechas de `Shipment.createdAt` y `InventoryMovement.timestamp` son `Date`. Los importes y tasas usan `number`; `Shipment.carrier` es `string | null`.

## 4. Funciones obligatorias

Las firmas publicas deben coincidir exactamente con las del briefing.

### `src/utils/collections.ts`

- `filterProductsByWarehouse(products: Product[], warehouse: WarehouseLocation): Product[]`
- `filterProductsByCategory(products: Product[], category: ProductCategory): Product[]`
- `filterLowStockProducts(products: Product[]): Product[]`
- `sortProductsByStock(products: Product[], order: "asc" | "desc"): Product[]`
- `sortCarriersByReliability(carriers: Carrier[], order: "asc" | "desc"): Carrier[]`

Los filtros mantienen el orden de entrada. Las ordenaciones devuelven una copia y no mutan el argumento.

### `src/utils/search.ts`

- `findProductBySKU(products: Product[], sku: string): Product | null`
- `findShipmentById(shipments: Shipment[], id: string): Shipment | null`
- `binarySearchProductByWeight(sortedProducts: Product[], targetWeight: number): number`

La busqueda SKU no distingue mayusculas/minusculas. La busqueda binaria recibe productos ordenados ascendentemente por peso.

### `src/utils/transformations.ts`

- `calculateShippingCost(shipment: Shipment, product: Product, carrier: Carrier): number`
- `scoreCarrierForShipment(carrier: Carrier, shipment: Shipment, product: Product): number`
- `selectBestCarrier(carriers: Carrier[], shipment: Shipment, product: Product): {carrier: Carrier, score: number, cost: number} | null`
- `countProductsByCategory(products: Product[]): Record<ProductCategory, number>`
- `calculateTotalInventoryValue(products: Product[]): number`
- `calculateAverageShipmentDistance(shipments: Shipment[]): number`
- `groupShipmentsByStatus(shipments: Shipment[]): Record<ShipmentStatus, Shipment[]>`
- `findTopCarriers(shipments: Shipment[], topN: number): Array<{carrier: string, count: number}>`

Se respetan literalmente las tarifas, recargos de prioridad, ponderaciones, umbral 50, redondeo a dos decimales, agrupaciones y orden descritos en el briefing. Los grupos de categorias y estados incluyen todas las claves permitidas aunque esten vacias.

### `src/utils/validations.ts`

- `validateProduct(product: Product): { valid: boolean, errors: string[] }`
- `validateShipment(shipment: Shipment): { valid: boolean, errors: string[] }`
- `validateCarrier(carrier: Carrier): { valid: boolean, errors: string[] }`

Se validan las reglas expresamente listadas para cada entidad. No se agregan restricciones comerciales inferidas.

## 5. Utilidades complementarias

Sin alterar las firmas anteriores, se exponen utilidades genericas para:

- Combinar predicados con semantica AND al filtrar.
- Ordenar por una lista priorizada de comparadores, como criterios de desempate.
- Obtener el minimo o maximo de una coleccion mediante selector numerico, devolviendo `null` si esta vacia.

Estas utilidades no agregan reglas de dominio y permiten cubrir operaciones multicriterio y extremos.

## 6. Datos de prueba y comportamiento de borde

Las pruebas parten de los tres productos, tres transportistas y el envio de ejemplo incluidos literalmente en el briefing. Solo se agregaran valores ficticios para escenarios necesarios: colecciones vacias, SKU con diferente capitalizacion, coincidencias/no coincidencias, empate, limites de validacion, stock cero, transportista nulo y `topN` no positivo.

Las funciones deben comportarse de forma determinista; los promedios de una lista vacia y los extremos de una lista vacia devolveran `0` y `null`, respectivamente. `findTopCarriers` con `topN <= 0` devuelve una lista vacia. Los filtros y ordenamientos no mutan sus entradas.

## 7. Organizacion

- `packages/task-automation/src/types/index.ts`: interfaces y tipos oficiales.
- `packages/task-automation/src/data/sampleData.ts`: ejemplos oficiales.
- `packages/task-automation/src/utils/`: funciones por responsabilidad.
- `packages/task-automation/src/index.ts`: exportaciones publicas.
- `packages/task-automation/tests/`: pruebas con el runner integrado de Node.
- `packages/task-automation/demo/`: HTML, Tailwind y visualizacion separada.

No se modificaran manifiestos o archivos de configuracion protegidos del monorepositorio ni ejercicios anteriores.

## 8. Criterios de aceptacion verificables

1. Los cuatro modelos y todos los tipos auxiliares mantienen nombres, campos, tipos y unions oficiales.
2. Las 19 funciones existen en sus archivos y mantienen firmas exactas.
3. Coste, puntuacion, seleccion y agregaciones respetan literalmente las formulas, ponderaciones, umbrales y redondeos del briefing.
4. Cada validador aplica las reglas especificadas y devuelve `valid` coherente con `errors`.
5. Los datos oficiales se usan en las pruebas; los datos extra son ficticios y limitados a casos de borde.
6. Filtrado multicriterio, ordenamiento multicriterio y minimo/maximo estan cubiertos mediante auxiliares sin modificar la API oficial.
7. Los filtros/ordenamientos conservan las entradas; las funciones no dependen de estado global.
8. La demo independiente permite ejecutar/visualizar operaciones y resultados usando el paquete.
9. Compilacion estricta y pruebas automatizadas ejecutadas: 9 pruebas aprobadas; compilacion ESM de demo verificada.
10. `memory-bank/progress.md` y este `tasks.md` reflejan unicamente el trabajo y las verificaciones realmente completados.

## 9. Matriz de trazabilidad de los 37 criterios

| ID | Criterio | Evidencia comprobada | Estado |
|---:|---|---|---|
| 1 | Interfaces de todas las entidades | `packages/task-automation/src/types/index.ts`: Product, Shipment, Carrier, InventoryMovement y auxiliares | Cumple |
| 2 | Filtrado por uno o mas criterios | `packages/task-automation/src/utils/collections.ts`: `filterByCriteria`; pruebas AND | Cumple |
| 3 | Ordenamiento ascendente, descendente y multicriterio | `packages/task-automation/src/utils/collections.ts`: tres ordenadores; pruebas de ambos sentidos | Cumple |
| 4 | Busqueda lineal | `packages/task-automation/src/utils/search.ts`: SKU e ID; pruebas hit/miss | Cumple |
| 5 | Busqueda binaria | `packages/task-automation/src/utils/search.ts`: prueba indice, ausencia y entrada vacia | Cumple |
| 6 | Conteos, totales, promedios, maximos y minimos | `packages/task-automation/src/utils/transformations.ts` y `collections.ts`: reportes y extremos; pruebas | Cumple |
| 7 | Validaciones especificas del negocio | `packages/task-automation/src/utils/validations.ts`; pruebas validas, limites e invalidos | Cumple |
| 8 | Tipos explicitos en parametros y retornos | Firmas explicitas en `packages/task-automation/src/`; `tsc --strict` aprobado | Cumple |
| 9 | Responsabilidad unica | `packages/task-automation/src/utils/{collections,search,transformations,validations}.ts` | Cumple |
| 10 | Comando TypeScript | `packages/task-automation/README.md`: `npm exec` fijado y compilacion estricta | Cumple |
| 11 | HTML con Tailwind CSS | `packages/task-automation/demo/index.html`: HTML responsive y Tailwind CDN | Cumple |
| 12 | Controles de filtro, busqueda, orden y reportes | `packages/task-automation/demo/app.js`: selector, almacen/SKU y operaciones de reporte | Cumple |
| 13 | Visualizacion clara | Resultado JSON, conteo/estado y salida accesible en `packages/task-automation/demo/index.html` | Cumple |
| 14 | Nombres descriptivos y convenciones TS | Convenciones en `packages/task-automation/src/types/index.ts` y `packages/task-automation/src/utils/` | Cumple |
| 15 | Pureza y ausencia de mutaciones | `collections.ts` copia arrays al ordenar; pruebas comparan entradas originales | Cumple |
| 16 | Comentarios pertinentes | Comentarios sobre recargo y ponderaciones en `packages/task-automation/src/utils/transformations.ts` | Cumple |
| 17 | Vacios, nulos y no encontrados | `packages/task-automation/tests/task-automation.test.cjs`: vacios, carrier nulo, validadores nulos y miss | Cumple |
| 18 | Uso adecuado de const y let | Uso revisado en `packages/task-automation/src/`; `let` solo en estado mutable | Cumple |
| 19 | Formato consistente | Diagnosticos del editor y compilacion estricta de `packages/task-automation/src/` | Cumple |
| 20 | Campos y tipos exactos | `packages/task-automation/src/types/index.ts` comparado con contratos del briefing | Cumple |
| 21 | Filtrado correcto | `packages/task-automation/tests/task-automation.test.cjs`: almacen, categoria, stock bajo y AND | Cumple |
| 22 | Ordenamiento correcto | `packages/task-automation/tests/task-automation.test.cjs`: asc/desc, reliability y no mutacion | Cumple |
| 23 | Busqueda lineal correcta | `packages/task-automation/tests/task-automation.test.cjs`: SKU case-insensitive, ID, vacio y miss | Cumple |
| 24 | Busqueda binaria indice o -1 | Pruebas de match, miss y array vacio | Cumple |
| 25 | Agregaciones correctas | Pruebas de categorias, valor total, distancia media, grupos y carriers top | Cumple |
| 26 | Validacion de datos invalidos | Pruebas de limites de producto, shipment, carrier y estructuras nulas | Cumple |
| 27 | Compilacion sin errores | `npm exec --package typescript@7.0.2 -- tsc --strict ...` aprobado | Cumple |
| 28 | Comandos de ejecucion documentados | `packages/task-automation/README.md`: test y demo con comandos reproducibles | Cumple |
| 29 | Archivos separados por responsabilidad | `packages/task-automation/src/{types,data,utils}`, `tests/`, `demo/` | Cumple |
| 30 | Funciones de responsabilidad unica | Funciones separadas en `packages/task-automation/src/utils/` | Cumple |
| 31 | Nombres descriptivos | API oficial y helpers descriptivos en `packages/task-automation/src/` | Cumple |
| 32 | Contexto de entidades exacto | Modelos y datos en `packages/task-automation/src/types/` y `packages/task-automation/src/data/` | Cumple |
| 33 | Validaciones de TrackFlow | Reglas del briefing en `packages/task-automation/src/utils/validations.ts` | Cumple |
| 34 | Reportes adaptados a TrackFlow | Reportes en `packages/task-automation/src/utils/transformations.ts` | Cumple |
| 35 | Sin dependencias globales en funciones | Funciones en `packages/task-automation/src/utils/` reciben datos y no mantienen estado | Cumple |
| 36 | Casos limite correctos | `packages/task-automation/tests/task-automation.test.cjs`: vacios, null, umbrales, misses y topN no positivo | Cumple |
| 37 | Buenas practicas TS, sin any innecesarios | Compilacion estricta; busqueda de `any` en `packages/task-automation/src/` sin resultados | Cumple |

### Resultado de validacion

- `npm exec --yes --package typescript@7.0.2 -- tsc --strict --target ES2022 --module Node16 --moduleResolution Node16 --outDir packages/task-automation/dist packages/task-automation/src/index.ts`: correcto.
- `node --test packages/task-automation/tests/task-automation.test.cjs`: 9 aprobadas, 0 fallidas.
- Compilacion ESM estricta de `src/index.ts` para la demo: correcta; endpoint local `/demo/` y modulo ESM responden HTTP 200.
- Requisito de ejecucion: Node.js 24+ y npm 11+; TypeScript no requiere instalacion global.
