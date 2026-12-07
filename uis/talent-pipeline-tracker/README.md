# Talent Pipeline Tracker

Interfaz interna de TrackFlow People & Talent para consultar candidaturas de Asistente de Dirección en Zaragoza. La aplicación consume el backend compartido del curso; no incluye backend propio.

## Requisitos

- Node.js 20.9 o posterior y npm.
- Acceso a la API del ejercicio: `https://playground.4geeks.com/tracker/api/v1`.

## Instalación y configuración

Desde esta carpeta:

```bash
npm install
```

Copia `.env.example` a `.env.local` y configura la URL pública:

```dotenv
NEXT_PUBLIC_API_URL=https://playground.4geeks.com/tracker/api/v1
```

`.env.local` está excluido de Git. No añadas credenciales ni datos personales a los archivos del proyecto.

## Ejecución

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Para comprobar la versión optimizada:

```bash
npm run build
npm start
```

## Funcionalidades

- Listado de todas las candidaturas disponibles, con filtros por estado y etapa y búsqueda por nombre o email.
- Detalle con datos del perfil, actualización del estado/etapa y consulta/alta/eliminación de notas internas.
- Formularios para registrar y editar candidaturas.
- Estados de carga y mensajes de error/éxito en operaciones asíncronas.
- Etiquetas legibles en español para los códigos de estado y etapa del API.

## Validación disponible

```bash
npx tsc --noEmit
npm run lint
npm run build
```

La integración de lectura puede comprobarse con solicitudes GET a la API. No se envían solicitudes de escritura durante la validación porque el backend es compartido. Las operaciones POST, PUT, PATCH y DELETE requieren un entorno o registros de prueba autorizados para verificarse funcionalmente. Las comprobaciones de interacción visual y responsive quedan pendientes de un navegador de pruebas compatible.

## Documentación

- Especificación, plan y tareas: `../../specs/04-talent-pipeline-tracker/`.
- Requisitos académicos y briefing específico: `../../utils/requirements/04-talent-pipeline-tracker/`.
- Contrato API: [Swagger](https://playground.4geeks.com/tracker/api/v1/docs).
