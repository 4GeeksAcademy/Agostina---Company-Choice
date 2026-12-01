# spec.md — Sitio Web Corporativo de TrackFlow

## ⚠️ NOTA RETROSPECTIVA

Este documento fue **reconstruido a posteriori** basado en:
- Commits en Git: merge `4b790b1`
- Documentación: `uis/website/README.es.md`, código HTML/CSS/JS
- Código creado: `uis/website/` con landing page y formulario

**Este NO es el documento original de especificación**, sino una reconstrucción de lo que fue implementado.

---

## 1. Visión General

### Objetivo
Crear sitio web corporativo B2B estático para TrackFlow que presente la empresa a potenciales clientes, incluya una landing page y un formulario de solicitud de servicios.

### Scope
**Incluye:**
- ✅ Landing page (index.html) con información de empresa
- ✅ Formulario comercial (application.html) para solicitud de servicios
- ✅ Validación de formulario en navegador (validation.js)
- ✅ Estilos profesionales con Tailwind CSS
- ✅ Diseño responsivo (móvil, tablet, desktop)
- ✅ Servidor estático local para development

**Excluye:**
- ❌ Backend o APIs
- ❌ Base de datos
- ❌ Envío real del formulario
- ❌ Almacenamiento de datos
- ❌ Tracking/Analytics de consumidores
- ❌ Integración con servicios de email

### Resultados esperados
Un sitio web corporativo funcional, profes ional y coherente con la identidad de TrackFlow, accesible localmente y listo para hosting estático futuro.

---

## 2. Requisitos Funcionales Implementados

### RF1: Landing Page (index.html)

**Componentes:**
1. Presentación de TrackFlow
2. Información de servicios (almacenamiento, preparación de pedidos, distribución, devoluciones)
3. Mención de operaciones en Estados Unidos y España
4. Call-to-action o enlace al formulario
5. Información de contacto
6. Diseño profesional y responsivo

**Funcionalidad:**
- Accesible en `http://localhost:8000/`
- Contenido basado en CONTEXT.es.md
- Coherente con identidad empresarial de TrackFlow

---

### RF2: Formulario Comercial (application.html)

**Componentes:**
1. Campos de entrada (empresa, contacto, teléfono, email, etc.)
2. Validación en navegador
3. Interfaz profesional
4. Accesible desde landing page

**Funcionalidad:**
- Validación de campos requeridos
- Validación de formato de email
- Validación de teléfono (si es aplicable)
- Mensajes de error claros
- NO envía datos a servidor
- NO almacena datos

---

### RF3: Validación JavaScript (validation.js)

**Componentes:**
1. Validación de campos requeridos
2. Validación de email
3. Validación de teléfono
4. Validación de longitud de campos
5. Mensajes de error amigables

**Funcionalidad:**
- Validación solo en navegador (vanilla JavaScript, sin librerías)
- Eventos `submit` interceptados
- Prevención de envío sin validación
- Interfaz de usuario responsiva

---

### RF4: Estilos con Tailwind CSS

**Componentes:**
1. Compilación de estilos desde Tailwind CSS
2. Build script: `npm run build:css`
3. Dev script: `npm run dev:css`
4. CSS compilado en `assets/css/tailwind.css`

**Funcionalidad:**
- Clases Tailwind aplicadas a HTML
- Diseño responsivo (breakpoints móvil, tablet, desktop)
- Coherencia visual con identidad de TrackFlow
- Fácil mantenimiento y extensión

---

## 3. Requisitos No Funcionales Implementados

| RNF | Implementación |
|-----|-----------------|
| **Tecnologías** | HTML5 estático, Tailwind CSS, JavaScript vanilla |
| **Framework** | Ninguno (HTML estático, no React/Vue) |
| **Backend** | Ninguno (formulario solo valida, no envía) |
| **Base de datos** | Ninguna |
| **Dependencias** | Node.js + npm (solo para compilar CSS) |
| **Servidor** | Python 3 built-in HTTP server |
| **Contenido** | Basado en CONTEXT.es.md, sin inventar |
| **Seguridad** | Sin credenciales, tracking ni APIs |
| **Documentación** | README.es.md con instrucciones completas |

---

## 4. Arquitectura y Decisiones Técnicas

### 4.1 Organización del Código

**Decisión 1: HTML estático sin frameworks**
- HTML5 semántico
- Estructura clara y mantenible
- Sem dependencias de UI complejas

**Justificación:**
- Rápido de desarrollar
- Fácil de desplegar (archivos estáticos)
- Requisito del ejercicio

**Decisión 2: Tailwind CSS para estilos**
- Framework CSS utility-first
- Build local: `npm run build:css`
- Dev watch: `npm run dev:css`

**Justificación:**
- Fácil de usar y personalizar
- Responsive sin escribir media queries
- Resultados visuales profesionales

### 4.2 Decisiones sobre Funcionalidad

**Decisión 3: Validación solo en navegador**
- JavaScript vanilla (sin jQuery, React, etc.)
- Intercepta submit del formulario
- Muestra errores en UI

**Justificación:**
- No hay backend para procesar
- Rápida respuesta al usuario
- Mantiene arquitectura simple

**Decisión 4: NO enviar datos a servidor**
- Formulario es "demo" o "prototype"
- Validación solo local
- No almacena nada

**Justificación:**
- Requisito del ejercicio (sin backend)
- Propósito es demostrar UI/UX, no funcionalidad de envío real

### 4.3 Integración con Existente

**Decisión 5: Ubicación en uis/website/**
- Respeta estructura del monorepositorio
- Separado de futuro backoffice
- Fácil de expandir

**Justificación:**
- README.md plantilla sugiere uis/website/ para web pública
- Coherente con arquitectura

---

## 5. Criterios de Aceptación (Implementados)

### Landing Page
- ✅ Archivo `index.html` creado
- ✅ Contenido coherente con CONTEXT.es.md
- ✅ Información de empresa incluida
- ✅ Mención de servicios incluida
- ✅ Ubicaciones (USA, España) mencionadas
- ✅ Call-to-action o enlace a formulario incluido
- ✅ Información de contacto o enlace incluido
- ✅ Diseño profesional y responsivo
- ✅ Accesible en http://localhost:8000/

### Formulario Comercial
- ✅ Archivo `application.html` creado
- ✅ Campos de entrada apropiados (empresa, contacto, teléfono, email, mensaje)
- ✅ Formulario HTML válido
- ✅ Accesible en http://localhost:8000/application.html
- ✅ Interfaz profesional
- ✅ Coherente con landing page

### Validación (validation.js)
- ✅ Archivo `validation.js` creado
- ✅ Valida campos requeridos
- ✅ Valida formato de email (patrón regex o HTML5 validation)
- ✅ Valida teléfono (opcional o formato específico)
- ✅ Mensajes de error claros y amigables
- ✅ Validación solo en navegador
- ✅ No envía datos a ningún servidor
- ✅ No almacena datos

### Estilos (Tailwind CSS)
- ✅ Archivo `package.json` configurado
- ✅ Tailwind CSS instalado como dependencia
- ✅ Script `npm run build:css` funciona
- ✅ Script `npm run dev:css` funciona (watch mode)
- ✅ CSS compilado generado en `assets/css/tailwind.css`
- ✅ Estilos Tailwind aplicados correctamente
- ✅ Diseño responsivo verificado en móvil/tablet/desktop

### Documentación
- ✅ Archivo `README.es.md` creado
- ✅ Instrucciones de requisitos documentadas
- ✅ Instrucciones de instalación (`npm install`)
- ✅ Instrucciones de compilación (`npm run build:css`)
- ✅ Instrucciones de desarrollo (`npm run dev:css`)
- ✅ Instrucciones de ejecución (servidor Python)
- ✅ Instrucciones de acceso (localhost:8000)
- ✅ Instrucciones para Codespaces (puerto 8000)
- ✅ Alcance claramente definido (sin backend, sin DB)

### Calidad General
- ✅ Sin credenciales, tokens ni claves
- ✅ Sin tracking de consumidores
- ✅ Sin APIs externas
- ✅ Contenido empresarial correcto
- ✅ Código limpio y legible
- ✅ HTML5 válido
- ✅ CSS válido (Tailwind)
- ✅ JavaScript sin errores

---

## 6. Restricciones Técnicas

### Restricciones de Tecnología
- Usar HTML5 estático (sin React, Vue, Angular)
- Usar Tailwind CSS para estilos
- Usar JavaScript vanilla (sin jQuery, Bootstrap, etc.)
- Usar Node.js + npm solo para compilar CSS

### Restricciones de Alcance
- SIN backend o APIs REST
- SIN base de datos
- SIN envío real del formulario
- SIN almacenamiento de datos
- SIN tracking/analytics de consumidores
- SIN servicios de email integrados
- SIN autenticación

### Restricciones de Contenido
- Basado ÚNICAMENTE en CONTEXT.es.md
- No inventar información sobre TrackFlow
- Mantener consistencia con briefing oficial
- Respetar nombres de personas, ubicaciones, etc.

### Restricciones de Implementación
- Validación SOLO en navegador (lado cliente)
- JavaScript vanilla (sin frameworks complejos)
- Código legible y bien estructurado
- Sin dependencias NPM innecesarias

---

## 7. Integración con Existente

### Respeto a Estructura del Monorepositorio
- Ubicado en `uis/website/` (correcto según README.es.md)
- No duplica carpetas existentes
- Futuro backoffice irá en `uis/backoffice/`

### Coherencia con Documentación Existente
- Contenido basado en CONTEXT.es.md
- Respeta arquitectura del monorepositorio
- Pueden coexistir con futuras aplicaciones

### Decisiones Futuras
- Futuras versiones pueden agregarse a uis/website/ o nueva carpeta uis/backoffice/
- CSS puede expandirse o modularizarse
- Formulario puede conectarse a API cuando exista backend

---

## 8. Referencias

- `utils/requirements/02-website/requirements.md` — Requisitos completos
- `uis/website/README.es.md` — Instrucciones técnicas
- `uis/website/package.json` — Configuración NPM
- `CONTEXT.es.md` — Información empresarial de TrackFlow
- Merge commit `4b790b1` — Código implementado
- `README.md` / `README.es.md` (raíz) — Guía del monorepositorio
