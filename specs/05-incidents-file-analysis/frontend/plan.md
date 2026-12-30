# Plan de implementación — Incident File Analysis: frontend

## 1. Objetivo y alcance

Implementar un dashboard interno de incidencias en `uis/backoffice/`, conectado mediante un proxy privado al backend existente. El dashboard mostrará únicamente métricas agregadas y permitirá descargar el CSV generado por FastAPI.

No se modificará el backend ni se desarrollarán autenticación, bases de datos, servicios externos o funcionalidades multiusuario. Este documento describe trabajo futuro.

### Referencias

- [Especificación del frontend](spec.md).
- [Tareas del frontend](tasks.md).
- [Consigna académica](../../../utils/requirements/05-incidents-file-analysis/requirements.md).
- [Briefing de TrackFlow](../../../utils/requirements/05-incidents-file-analysis/trackflow-BRIEFING.es.md).
- [Especificación del backend](../backend/spec.md) y [API existente](../../../services/api/main.py).
- [Identidad visual corporativa](../../../uis/website/src/input.css) y [configuración del tracker](../../../uis/talent-pipeline-tracker/package.json), como referencias sin modificar.

## 2. Arquitectura y archivos previstos

```text
uis/backoffice/
  package.json, package-lock.json       # configuración y bloqueo del proyecto
  tsconfig.json, next.config.ts          # TypeScript y Next.js
  eslint.config.mjs                      # comprobación de código
  app/
    globals.css, layout.tsx, page.tsx    # estilos y navegación
    incidents/page.tsx                   # dashboard
    api/incidents/analyze/route.ts       # proxy POST
    api/incidents/results/export/route.ts # proxy GET
  components/
    incident-upload.tsx
    incident-summary.tsx
    incident-breakdowns.tsx
  lib/incidents-api.ts
  types/incidents.ts
```

La creación futura de la configuración Next.js y sus dependencias imprescindibles está aprobada para la implementación. Utilizar versiones compatibles con el tracker existente sin modificarlo. Los nombres pueden ajustarse si una convención de Next.js exige un archivo adicional imprescindible, sin ampliar el alcance.

El navegador enviará peticiones al mismo origen de Next.js. Las rutas de servidor reenviarán a FastAPI usando `TRACKFLOW_BACKEND_URL`, variable privada sin prefijo `NEXT_PUBLIC_`. El backend permanece en `127.0.0.1` y el frontend utiliza un puerto privado de Codespaces.

## 3. Decisiones técnicas

1. Usar Next.js, React y TypeScript; `fetch` y `FormData` nativos. No instalar librerías de gráficos ni clientes HTTP adicionales.
2. Tipar exactamente el resumen de la sección 4.3 del spec, incluidas las 25 causas, `count`, `percentage` y satisfacción con media nullable. No fijar métricas del briefing en el producto.
3. Transmitir el cuerpo multipart desde el proxy sin parsear ni acumular innecesariamente el archivo; conservar su `Content-Type` y límite. Enviar y devolver respuestas con `no-store`; no registrar cuerpos, nombres arbitrarios ni datos individuales.
4. Reenviar la descarga `text/csv` con `Content-Disposition` y sin persistir archivos. Traducir fallos de conexión a un error genérico; respetar los estados HTTP del backend cuando correspondan.
5. Gestionar en React estados inicial, archivo seleccionado, carga, éxito, error y cero válidos. Al iniciar una nueva carga limpiar el resultado visible y deshabilitar la descarga; mantenerla deshabilitada tras error y al recargar la página.
6. Usar barras CSS o SVG con valores textuales, etiquetas españolas, foco visible y contraste suficiente. Aplicar grafito, verde petróleo y coral de TrackFlow en una interfaz operativa responsive.

## 4. Secuencia de implementación

1. Preparar el proyecto y la navegación de incidencias sin alterar aplicaciones existentes.
2. Implementar los dos proxies y los tipos del contrato real; comprobar streaming, caché y errores sanitizados.
3. Implementar selección y envío, estados de operación y política de descarga.
4. Construir indicadores y desgloses dinámicos, incluidas las causas y los casos sin válidos.
5. Integrar la descarga agregada, comprobar responsive y accesibilidad y validar el conjunto frente a los ocho criterios.

El detalle verificable y las dependencias secuenciales se encuentran en [tasks.md](tasks.md).

## 5. Validación prevista

- Compilar Next.js y ejecutar la comprobación de tipos TypeScript y el lint disponibles en el proyecto.
- Comprobar el flujo completo con FastAPI privado y datos sintéticos: carga multipart, contrato JSON, errores `400`, `422`, `404` y desconexión, y descarga CSV equivalente al backend.
- Verificar cero válidos, `average: null`, distribución y 25 causas; comprobar que la descarga se deshabilita en carga y error y no muestra un resultado anterior como si fuera nuevo.
- Comprobar puertos privados de Codespaces, backend en loopback, ausencia de datos individuales en interfaz y logs, ausencia de persistencia intencionada y transmisión sin copia completa innecesaria.
- Revisar con navegador en escritorio y móvil: menú, selector por teclado, estados anunciados, foco visible, contraste, barras legibles y ausencia de desbordamientos. Usar datos sintéticos, no el CSV original.
- Contrastar la entrega con los requisitos académicos del frontend y los ocho criterios de aceptación; registrar cualquier comprobación no realizada sin afirmar que pasó.

### Comandos previstos durante implementación

Desde la raíz, iniciar el backend privado existente:

```bash
uv run --no-sync --project services/api uvicorn services.api.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Desde `uis/backoffice/`, una vez creados el proyecto y sus dependencias:

```bash
npm run build
./node_modules/.bin/tsc --noEmit
npm run lint
TRACKFLOW_BACKEND_URL=http://127.0.0.1:8000 npm run dev -- --hostname 127.0.0.1 --port 3001
```

La instalación de dependencias y estos comandos pertenecen a la implementación futura, no a la preparación SDD. El puerto del frontend debe configurarse como privado en Codespaces.

## 6. Privacidad, riesgos y límites

- El agente no debe abrir el CSV original ni recibir registros; usar datos sintéticos para comprobaciones automatizadas y mostrar solo agregados.
- No guardar el archivo en almacenamiento persistente del navegador o proxy. El backend puede usar recursos temporales multipart, sujetos a su limpieza existente.
- El resultado del backend es global por proceso: otra pestaña o cliente puede reemplazarlo. El servicio se limita a una persona y un proceso; no se promete aislamiento entre pestañas.
- Un puerto privado no añade autenticación. Verificar tanto su visibilidad en Codespaces como que FastAPI no esté expuesto públicamente.
- El streaming multipart y los límites reales de la plataforma deben verificarse en ejecución; si la plataforma obliga a acumular el archivo, detenerse y comunicar el bloqueo antes de cambiar el diseño aprobado.
- La configuración y dependencias futuras están autorizadas, pero no se instalan ni crean durante esta fase documental.
