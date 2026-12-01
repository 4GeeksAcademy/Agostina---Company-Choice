# Requisitos — Sitio Web Corporativo de TrackFlow

## ⚠️ NOTA RETROSPECTIVA

Este documento fue **reconstruido a posteriori** (después de la implementación) basado en evidencia existente:

- Commits en Git: merge 4b790b1
- Documentación: `uis/website/README.es.md`, código HTML/CSS/JS
- Código creado: `uis/website/` (HTML, Tailwind CSS, JavaScript vanilla)
- Fecha de reconstrucción: 2026-12-01

**Este NO es el briefing original**, sino una aproximación a los requisitos que se implementaron.

---

## 1. Contexto Empresarial

**Empresa:** TrackFlow — Logística de última milla y almacenamiento (2 países, 130 empleados, ~9M€ anuales)

**Problema empresarial:**
- TrackFlow no cuenta con presencia web corporativa pública
- Necesidad de landing page para clientes potenciales
- Necesidad de formulario de solicitud de servicios
- Contenido debe reflejar la propuesta de valor de la empresa

**Solución propuesta:** Crear sitio web corporativo B2B estático con landing page y formulario comercial.

---

## 2. Requisitos Funcionales

### 2.1 Landing Page (index.html)

**RF1.1:** Página principal corporativa
- Presentación de TrackFlow y su propuesta de valor
- Información sobre servicios de logística
- Mención de operaciones en Estados Unidos y España
- Información de contacto o call-to-action
- Diseño profesional y responsivo
- Información referenciada en `CONTEXT.es.md`

**RF1.2:** Contenido empresarial
- Nombre de la empresa, sector y ubicaciones
- Breve descripción de servicios
- Información de contacto o enlace a formulario
- Assets visuales (si es necesario)
- Debe ser coherente con briefing empresarial

---

### 2.2 Formulario Comercial (application.html)

**RF2.1:** Formulario de solicitud de servicios
- Recopilación de información de empresas interesadas
- Campos solicitados (empresa, contacto, teléfono, email, etc.)
- Validación en navegador (JavaScript vanilla)
- Aspecto y funcionalidad profesionales

**RF2.2:** Validación de entrada
- Validación de campos requeridos
- Validación de email
- Validación de teléfono (si es aplicable)
- Mensajes de error claros
- Validación mediante JavaScript vanilla (sin dependencias)

**RF2.3:** Comportamiento del formulario
- NO envía datos a servidor (sin backend)
- NO almacena datos (sin base de datos)
- Validación solo en navegador
- Formulario "demo" o "prototype"

---

### 2.3 Diseño y Estilos

**RF3.1:** Framework CSS (Tailwind)
- Estilos compilados desde Tailwind CSS
- Build script: `npm run build:css`
- Dev script: `npm run dev:css` (para desarrollo)
- CSS compilado generado en `assets/css/tailwind.css`
- Diseño responsivo (adaptable a móvil, tablet, desktop)

**RF3.2:** Convenciones de código
- HTML semántico y válido
- Clases Tailwind para estilos
- JavaScript vanilla (sin librerías externas innecesarias)
- Código legible y bien organizado

---

## 3. Requisitos No Funcionales

**RNF1:** Tecnologías permitidas
- HTML5 estático (sin frameworks como React, Vue, etc.)
- Tailwind CSS para estilos
- JavaScript vanilla (sin dependencias de UI complejas)
- Node.js y npm para build de estilos

**RNF2:** Restricciones de alcance
- SIN backend o APIs
- SIN base de datos
- SIN tracking de consumidores (analytics, cookies de terceros)
- SIN envío real del formulario
- SIN servicios de email integrados

**RNF3:** Contenido empresarial
- Basado exclusivamente en `CONTEXT.es.md`
- No inventar información sobre TrackFlow
- Mantener consistencia con briefing oficial

**RNF4:** Documentación de desarrollo
- README.es.md con instrucciones
- package.json con scripts de build
- Instrucciones claras para compilar estilos
- Instrucciones claras para ejecutar servidor local

**RNF5:** Compatibilidad y acceso
- Servidor estático Python: `python3 -m http.server 8000 --bind 0.0.0.0`
- Acceso local: `http://localhost:8000`
- Acceso en Codespaces: puerto 8000 visible desde pestaña Ports
- Funcional en navegadores modernos

---

## 4. Criterios de Aceptación

### Landing Page (index.html)
- [x] Archivo `index.html` creado
- [x] Contenido coherente con CONTEXT.es.md
- [x] Diseño profesional y responsivo
- [x] Incluye call-to-action o enlace a formulario
- [x] Accesible en `http://localhost:8000/`

### Formulario Comercial (application.html)
- [x] Archivo `application.html` creado
- [x] Campos de entrada apropiados (empresa, contacto, etc.)
- [x] Formulario HTML válido
- [x] Accesible en `http://localhost:8000/application.html`

### Validación (validation.js)
- [x] Archivo `validation.js` creado
- [x] Valida campos requeridos
- [x] Valida formato de email
- [x] Mensajes de error claros
- [x] Validación solo en navegador (sin servidor)
- [x] No envía datos a ningún lugar

### Estilos (Tailwind CSS)
- [x] `package.json` configurado
- [x] Tailwind CSS instalado como dependencia
- [x] Script `npm run build:css` funciona
- [x] Script `npm run dev:css` funciona
- [x] CSS compilado en `assets/css/tailwind.css`
- [x] Estilos aplicados correctamente
- [x] Diseño responsivo verificado

### Proyecto
- [x] Archivo `README.es.md` con instrucciones completas
- [x] Instrucciones de instalación (`npm install`)
- [x] Instrucciones de compilación (`npm run build:css`)
- [x] Instrucciones de desarrollo (`npm run dev:css`)
- [x] Instrucciones de ejecución (servidor Python)
- [x] Código visible en `uis/website/`

### Calidad
- [x] Sin secretos ni credenciales
- [x] Sin tracking de consumidores
- [x] Sin APIs externas
- [x] Contenido empresarial correcto
- [x] Código limpio y legible

---

## 5. Información Faltante o Limitada

### Información disponible:
✅ Contenido empresarial (CONTEXT.es.md)
✅ Alcance técnico (HTML + CSS + JS vanilla)
✅ Restricciones (sin backend, sin DB)
✅ Código implementado (visible en repositorio)
✅ README.es.md con instrucciones

### Información parcialmente disponible:
⚠️ Nombre exacto del ejercicio en curriculum
⚠️ Requisitos específicos de campos del formulario (reconstruidos del código)
⚠️ Criterios de diseño/UX (inferidos del Tailwind utilizado)
⚠️ Requisitos de responsividad (inferidos del Tailwind)

### Información NO disponible:
❌ Brief original exacto de la academia
❌ Mockups o wireframes de diseño
❌ Lista de campos del formulario especificados originalmente
❌ Criterios de aprobación específicos
❌ Cambios solicitados por revisor
❌ Duración del hito
❌ Número de iteraciones

---

## 6. Dependencias y Prerequisitos

**Dependencias externas:**
- Node.js (v14 o superior)
- npm (v6 o superior)
- Python 3 (para servidor estático)
- Navegador moderno (Chrome, Firefox, Safari, Edge)

**Requisitos previos:**
- Familiaridad con HTML5
- Conocimiento de CSS (Tailwind)
- Experiencia con JavaScript vanilla
- npm como gestor de paquetes

**Opcionales:**
- GitHub Codespaces (entorno de desarrollo)
- VS Code (editor de código)

---

## 7. Estructura del Proyecto

```
uis/website/
├── index.html                    # Landing page
├── application.html              # Formulario comercial
├── validation.js                 # Validación en navegador
├── package.json                  # Dependencias y scripts
├── package-lock.json             # Lock de dependencias
├── README.es.md                  # Instrucciones en español
├── .gitignore                    # Archivos ignorados
├── assets/
│   ├── css/
│   │   └── tailwind.css         # CSS compilado
│   └── [otros assets]
└── src/
    └── [estilos originales, si es necesario]
```

---

## 8. Referencias

- `CONTEXT.es.md`: Información empresarial de TrackFlow
- `uis/website/README.es.md`: Instrucciones técnicas
- `uis/website/package.json`: Configuración de dependencias
- Merge commit `4b790b1`: Código implementado
- `README.md` / `README.es.md` (raíz): Guía del monorepositorio
