# Tareas — Incident File Analysis: frontend

Los criterios de aceptación (CA) corresponden a la sección 6 de la [especificación](spec.md); la arquitectura y validaciones se detallan en el [plan](plan.md).

## [x] T01 — Preparar proyecto y navegación

- **Objetivo:** crear la aplicación independiente y el acceso a Incidencias.
- **Archivos previstos:** `uis/backoffice/package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `app/layout.tsx`, `app/page.tsx` y `app/incidents/page.tsx`.
- **Dependencias:** inicio autorizado de la implementación.
- **Pasos:** comprobar primero configuraciones reutilizables; crear Next.js, React y TypeScript con versiones compatibles con el tracker, sin modificarlo; añadir navegación accesible.
- **Comprobaciones:** el proyecto arranca en entorno privado y el menú abre la página mediante teclado.
- **CA asociados:** 1, 7 y 8.
- **Condición de cierre:** estructura y navegación funcionales, sin cambios en aplicaciones anteriores.
- **Evidencia parcial:** compilación, lint y rutas locales verificados. Queda pendiente comprobar la navegación por teclado en un navegador; se continuó por autorización expresa del desarrollador.

## [x] T02 — Implementar contrato y proxies privados

- **Objetivo:** conectar el frontend al backend real sin exponer su puerto ni sus datos.
- **Archivos previstos:** `uis/backoffice/types/incidents.ts`, `lib/incidents-api.ts`, `app/api/incidents/analyze/route.ts`, `app/api/incidents/results/export/route.ts`.
- **Dependencias:** T01.
- **Pasos:** tipar el JSON y las 25 causas; usar `TRACKFLOW_BACKEND_URL` solo en servidor; transmitir multipart y la descarga en streaming, sin almacenamiento persistente o caché y con errores genéricos.
- **Comprobaciones:** con datos sintéticos, contrastar claves, estados HTTP, contenido y cabeceras con FastAPI; verificar ausencia de cuerpos o nombres en logs.
- **CA asociados:** 2, 6 y 8.
- **Condición de cierre:** ambos proxies cumplen el contrato y el backend permanece privado.
- **Evidencia:** pruebas locales con datos sintéticos de JSON, 25 causas, CSV, `400`, `422`, `404`, `502` y `no-store`; el backend recibió el primer fragmento antes del cierre de la carga y los registros comprobados no contenían datos sintéticos individuales.

## [x] T03 — Incorporar carga y estados

- **Objetivo:** permitir seleccionar y analizar un CSV de forma accesible.
- **Archivos previstos:** `uis/backoffice/components/incident-upload.tsx`, `app/incidents/page.tsx` y `lib/incidents-api.ts`.
- **Dependencias:** T02.
- **Pasos:** añadir selector accesible y, si resulta sencillo, arrastre opcional; gestionar estado inicial, carga, éxito y error; impedir solicitudes simultáneas desde la página y liberar referencias al archivo.
- **Comprobaciones:** operar por teclado y verificar multipart, avisos accesibles y descarga deshabilitada durante carga y tras fallo.
- **CA asociados:** 1, 2, 6, 7 y 8.
- **Condición de cierre:** el flujo de carga funciona sin persistir datos ni mostrar registros individuales.
- **Evidencia parcial:** selector y estados implementados, tipados y presentes en el HTML inicial; pruebas sintéticas verificaron el envío con nombre fijo y errores sanitizados. Queda pendiente la interacción por teclado y navegador.

## [x] T04 — Construir indicadores y desgloses

- **Objetivo:** visualizar el resumen dinámico de la API.
- **Archivos previstos:** `uis/backoffice/components/incident-summary.tsx`, `components/incident-breakdowns.tsx` y `app/incidents/page.tsx`.
- **Dependencias:** T03.
- **Pasos:** mostrar total, válidos, inválidos, media, categorías, estados, países, puntuaciones y causas con etiquetas españolas; utilizar CSS o SVG sin librería de gráficos.
- **Comprobaciones:** contrastar contra respuestas sintéticas; verificar ceros, `null`, las 25 causas y que las causas pueden sumar más que los inválidos.
- **CA asociados:** 3, 4, 5 y 7.
- **Condición de cierre:** todos los indicadores coinciden con la respuesta y son legibles sin depender del color.
- **Evidencia:** renderizado con una respuesta sintética real y con cero válidos; cantidades, porcentajes, media nula, puntuaciones y las 25 causas se expresan también como texto.

## [x] T05 — Integrar descarga agregada

- **Objetivo:** descargar el CSV del último análisis exitoso mostrado en la página actual.
- **Archivos previstos:** `uis/backoffice/app/incidents/page.tsx`, `lib/incidents-api.ts` y componentes existentes si se necesitan.
- **Dependencias:** T04.
- **Pasos:** conectar la acción al proxy GET, respetar la descarga del backend y mantenerla deshabilitada antes del éxito, durante una nueva carga y tras error.
- **Comprobaciones:** comparar el CSV recibido con la respuesta del backend; comprobar `404`, fallo de red y estado tras recargar la página.
- **CA asociados:** 6, 7 y 8.
- **Condición de cierre:** descarga funcional y estados de indisponibilidad comunicados sin datos individuales.
- **Evidencia parcial:** CSV del proxy idéntico al backend, respuestas `404` y `502` y descarga simulada comprobadas; quedan pendientes la descarga mediante botón y sus estados en navegador.

## [x] T06 — Ajustar responsive y accesibilidad

- **Objetivo:** completar la experiencia corporativa en móvil y escritorio.
- **Archivos previstos:** `uis/backoffice/app/globals.css` y componentes del dashboard.
- **Dependencias:** T05.
- **Pasos:** aplicar grafito, verde petróleo y coral; adaptar rejillas y barras; revisar etiquetas, foco, contraste y anuncios de estado.
- **Comprobaciones:** navegar con teclado y revisar escritorio y móvil sin superposiciones ni valores expresados solo por color.
- **CA asociados:** 1, 5 y 7.
- **Condición de cierre:** interfaz legible y operable en ambos tamaños con estados accesibles.
- **Evidencia parcial:** estilos responsive, etiquetas, foco y avisos implementados; los pares principales de colores superan 4,5:1. Quedan pendientes las comprobaciones visuales y por teclado en escritorio y móvil.

## [x] T07 — Validar integración y criterios

- **Objetivo:** verificar la entrega completa frente al spec y la consigna académica.
- **Archivos previstos:** sin archivos permanentes adicionales de prueba previstos.
- **Dependencias:** T06.
- **Pasos:** ejecutar compilación, TypeScript y lint; comprobar con backend privado y datos sintéticos los dos proxies, errores, ausencia de válidos y privacidad; revisar los ocho criterios.
- **Comprobaciones:** verificar transmisión sin acumulación innecesaria, puertos privados, `no-store`, ausencia de datos individuales en interfaz y logs, y descarga idéntica al backend.
- **CA asociados:** 1, 2, 3, 4, 5, 6, 7 y 8.
- **Condición de cierre:** los ocho criterios y requisitos académicos aplicables están verificados, o se comunican expresamente los bloqueos y comprobaciones pendientes.
- **Evidencia parcial:** compilación, TypeScript, lint, integración sintética con FastAPI, equivalencia CSV, errores, streaming, `no-store`, redirecciones y privacidad de puertos comprobados. Pendiente completar la revisión manual de navegación, carga, descarga, estados, accesibilidad y diseño responsive en navegador.

## Validación manual final — 30/12/2026

Se completaron las comprobaciones manuales del frontend en GitHub Codespaces:

- Navegación y controles mediante teclado.
- Carga y análisis del CSV académico.
- Coincidencia de las métricas con el briefing: 100 registros, 95 válidos, 5 inválidos y satisfacción media de 3,06/5.
- Visualización de categorías, estados, países, satisfacción y causas de invalidez.
- Descarga del CSV agregado.
- Gestión de errores y estados de disponibilidad.
- Diseño responsive en escritorio y móvil.

Las comprobaciones manuales complementan las pruebas técnicas previamente documentadas.

Se obtuvieron las dos capturas requeridas para la entrega académica: ejecución del script y dashboard con el análisis cargado.
