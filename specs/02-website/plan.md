# plan.md — Sitio Web Corporativo de TrackFlow

## ⚠️ NOTA RETROSPECTIVA

Este documento fue **reconstruido a posteriori** basado en:
- Commits en Git: merge `4b790b1`
- Código: Estructura de archivos en `uis/website/`
- Documentación: `README.es.md`

**Este NO es el plan original**, sino una reconstrucción del orden de implementación.

---

## 1. Visión General del Plan

### Objetivo
Crear sitio web corporativo B2B con landing page, formulario comercial y validación en navegador.

### Duración estimada
Aproximadamente 2-3 sesiones de desarrollo (basado en commits observados)

### Hitos internos
1. Estructura base de proyecto
2. Landing page (index.html)
3. Formulario (application.html)
4. Validación (validation.js)
5. Estilos Tailwind CSS
6. Documentación y deployment local

---

## 2. Decisiones Técnicas

### Tecnologías Utilizadas
- **HTML5** — Estructura semántica
- **Tailwind CSS** — Framework utility-first para estilos
- **JavaScript vanilla** — Validación de formulario
- **Node.js + npm** — Gestor de dependencias para Tailwind
- **Python 3** — Servidor estático local
- **Git** — Control de versiones

### Componentes Creados/Modificados
- Creado: `uis/website/index.html`
- Creado: `uis/website/application.html`
- Creado: `uis/website/validation.js`
- Creado: `uis/website/package.json`
- Creado: `uis/website/package-lock.json`
- Creado: `uis/website/README.es.md`
- Creado: `uis/website/.gitignore`
- Creado: `uis/website/assets/css/tailwind.css` (compilado)
- Creado: `uis/website/assets/` (estructura para assets)
- Creado: `uis/website/src/` (estilos originales, si es necesario)
- Modificado: (ninguno)
- Eliminado: (ninguno)

### Dependencias y Prerequisitos
- Node.js v14+ instalado
- npm v6+ instalado
- Python 3 instalado
- Navegador moderno (Chrome, Firefox, Safari, Edge)
- Git y acceso a GitHub

---

## 3. Pasos de Implementación

### Fase 1: Preparación del Proyecto
**Objetivo:** Crear estructura base y configurar herramientas

1. **Crear estructura de carpetas**
   - Carpeta base: `uis/website/`
   - Subcarpeta: `uis/website/assets/css/`
   - Subcarpeta: `uis/website/src/`
   - Duración: ~5 min
   - Verificación: Carpetas visibles en repositorio

2. **Configurar package.json**
   - Nombre: `@trackflow/website`
   - Scripts: build:css, dev:css
   - Dependencias: tailwindcss, autoprefixer
   - Duración: ~15 min
   - Verificación: `npm install` funciona sin errores

3. **Crear .gitignore**
   - Ignorar node_modules/
   - Ignorar archivos temporales
   - Duración: ~5 min
   - Verificación: `git status` no muestra node_modules

4. **Crear rama de trabajo**
   - `git switch -c feature/website` (o similar)
   - Duración: ~5 min
   - Verificación: `git branch` muestra rama activa

---

### Fase 2: Crear Landing Page
**Objetivo:** Implementar index.html con contenido de TrackFlow

5. **Crear index.html**
   - Estructura HTML5 semántica
   - Head: meta tags, links a CSS, title
   - Body: secciones (header, hero, servicios, footer)
   - Contenido: Basado en CONTEXT.es.md
   - Duración: ~40 min
   - Verificación: Documento válido, abre en navegador

6. **Agregar call-to-action**
   - Botón o enlace al formulario (application.html)
   - Texto coherente con propuesta de TrackFlow
   - Duración: ~10 min
   - Verificación: Enlace funciona

7. **Validar contenido**
   - Verificar información de empresa
   - Verificar ubicaciones (USA, España)
   - Verificar servicios mencionados
   - Duración: ~10 min
   - Verificación: Contenido coherente con CONTEXT.es.md

---

### Fase 3: Crear Formulario Comercial
**Objetivo:** Implementar application.html con validación

8. **Crear application.html**
   - Estructura HTML5
   - Formulario con campos (empresa, contacto, teléfono, email, mensaje)
   - Form element con id/name para JavaScript
   - Duración: ~30 min
   - Verificación: Formulario HTML válido

9. **Crear validation.js**
   - Función para validar campos requeridos
   - Función para validar email
   - Función para validar teléfono (si es necesario)
   - Event listener en submit del formulario
   - Mensajes de error amigables
   - Duración: ~40 min
   - Verificación: Validación funciona en navegador

10. **Integrar validation.js**
    - Script tag en application.html
    - Verificar que se ejecuta al cargar página
    - Duración: ~10 min
    - Verificación: Console muestra script cargado

11. **Crear formulario demo**
    - Formulario no envía a servidor
    - Validación solo en navegador
    - Interfaz clara y profesional
    - Duración: ~20 min
    - Verificación: Formulario funciona localmente

---

### Fase 4: Aplicar Estilos con Tailwind
**Objetivo:** Estilizar con Tailwind CSS para diseño profesional

12. **Configurar Tailwind**
    - tailwind.config.js (si es necesario)
    - Configurar content paths
    - Duración: ~15 min
    - Verificación: Configuración válida

13. **Compilar estilos base**
    - `npm run build:css` genera tailwind.css
    - CSS compilado en `assets/css/tailwind.css`
    - Duración: ~5 min
    - Verificación: Archivo tailwind.css creado

14. **Aplicar clases Tailwind a index.html**
    - Clases para layout, tipografía, colores, espacios
    - Diseño responsivo (sm:, md:, lg: breakpoints)
    - Duración: ~40 min
    - Verificación: Página se ve profesional, responsiva

15. **Aplicar clases Tailwind a application.html**
    - Clases para formulario, inputs, botones
    - Diseño consistente con landing page
    - Duración: ~30 min
    - Verificación: Formulario se ve profesional, responsivo

16. **Verificar responsividad**
    - Probar en móvil (narrow viewport)
    - Probar en tablet (medium viewport)
    - Probar en desktop (wide viewport)
    - Duración: ~20 min
    - Verificación: Funciona en todos los tamaños

17. **Verificar consistencia visual**
    - Paleta de colores coherente
    - Tipografía consistente
    - Espaciado coherente
    - Duración: ~15 min
    - Verificación: Sitio se ve profesional

---

### Fase 5: Documentación e Instrucciones
**Objetivo:** Crear README.es.md con instrucciones completas

18. **Crear README.es.md**
    - Descripción breve del proyecto
    - Requisitos (Node.js, npm, Python 3)
    - Instrucciones de instalación (`npm install`)
    - Instrucciones de compilación (`npm run build:css`)
    - Instrucciones de desarrollo (`npm run dev:css`)
    - Instrucciones de ejecución (servidor Python)
    - Instrucciones de acceso (localhost:8000)
    - Instrucciones para Codespaces
    - Alcance del proyecto
    - Duración: ~30 min
    - Verificación: Documento completo, instrucciones claras

---

### Fase 6: Validación Local
**Objetivo:** Verificar que todo funciona correctamente

19. **Iniciar servidor Python**
    - `python3 -m http.server 8000 --bind 0.0.0.0`
    - Verificar que responde
    - Duración: ~5 min
    - Verificación: Servidor se inicia sin errores

20. **Acceder a landing page**
    - Abrir `http://localhost:8000/`
    - Verificar que carga correctamente
    - Duración: ~5 min
    - Verificación: Landing page visible

21. **Acceder a formulario**
    - Clic en link/botón hacia formulario
    - Abrir `http://localhost:8000/application.html`
    - Verificar que carga correctamente
    - Duración: ~5 min
    - Verificación: Formulario visible

22. **Probar validación**
    - Intentar submit sin llenar campos
    - Intentar submit con email inválido
    - Verificar mensajes de error
    - Llenar correctamente y verificar comportamiento
    - Duración: ~10 min
    - Verificación: Validación funciona como se esperaba

23. **Probar responsividad en navegador**
    - Redimensionar ventana
    - Probar en mobile (Dev tools)
    - Verificar que diseño se adapta
    - Duración: ~10 min
    - Verificación: Sitio se ve bien en todos los tamaños

24. **Validar seguridad**
    - Verificar que no hay credenciales en código
    - Verificar que formulario no envía datos
    - Verificar que no hay tracking scripts
    - Duración: ~10 min
    - Verificación: Security audit completado

---

### Fase 7: Git y GitHub
**Objetivo:** Versionar cambios y crear PR

25. **Revisar git status**
    - Listar todos los archivos nuevos/modificados
    - Verificar que solo cambios esperados
    - Duración: ~5 min
    - Verificación: `git status` limpio

26. **Crear commits descriptivos**
    - Commits separados por tema (HTML, CSS, JS, docs)
    - Mensajes en español, descriptivos
    - Duración: ~15 min
    - Verificación: Histórico de commits coherente

27. **Subir rama a GitHub**
    - `git push -u origin feature/website` (u otra rama)
    - Duración: ~5 min
    - Verificación: Rama visible en GitHub

28. **Abrir Pull Request**
    - PR hacia main con descripción en español
    - Incluir enlace a README.es.md
    - Duración: ~10 min
    - Verificación: PR abierta, cambios listos para revisión

---

## 4. Archivos Afectados

### Nuevos archivos creados
```
uis/website/
├── index.html                                    ← Nuevo
├── application.html                            ← Nuevo
├── validation.js                               ← Nuevo
├── package.json                                ← Nuevo
├── package-lock.json                           ← Nuevo (generado por npm)
├── README.es.md                                ← Nuevo
├── .gitignore                                  ← Nuevo
├── assets/
│   └── css/
│       └── tailwind.css                        ← Nuevo (compilado)
└── src/
    └── [estilos originales, si es necesario]   ← Opcional
```

### Archivos NO modificados
- README.es.md (raíz) - intacto
- README.md (raíz) - intacto
- Código de Hito 1 - intacto
- CONTEXT.es.md - intacto

---

## 5. Verificaciones y Validaciones

### Durante implementación
- [ ] HTML es válido (W3C validator)
- [ ] CSS compila sin errores
- [ ] JavaScript no tiene errores (console limpia)
- [ ] Formulario valida correctamente
- [ ] Diseño es responsivo (mobile, tablet, desktop)
- [ ] Contenido es correcto (basado en CONTEXT.es.md)
- [ ] No hay credenciales ni datos sensibles

### Al finalizar
- [ ] Servidor Python se inicia sin errores
- [ ] Landing page es accesible en localhost:8000
- [ ] Formulario es accesible en localhost:8000/application.html
- [ ] Validación funciona en navegador
- [ ] Diseño se ve profesional
- [ ] README.es.md tiene instrucciones completas
- [ ] Git status limpio
- [ ] Pull Request abierta

---

## 6. Riesgos y Mitigación

### Riesgo 1: Tailwind CSS no compila
- **Probabilidad:** Baja
- **Impacto:** Sitio sin estilos
- **Mitigación:** Seguir documentación oficial de Tailwind, verificar package.json

### Riesgo 2: Formulario no valida
- **Probabilidad:** Baja
- **Impacto:** Usuario puede enviar datos inválidos
- **Mitigación:** Probar extensamente, considerar HTML5 validation como fallback

### Riesgo 3: Contenido incorrecto (no coherente con CONTEXT.es.md)
- **Probabilidad:** Media
- **Impacto:** Información empresarial incorrecta
- **Mitigación:** Leer CONTEXT.es.md completamente antes de escribir contenido

### Riesgo 4: Responsividad falla en algún tamaño
- **Probabilidad:** Media
- **Impacto:** Sitio no se ve bien en móvil o tablet
- **Mitigación:** Probar en múltiples dispositivos/tamaños, usar Tailwind responsively

---

## 7. Orden de Implementación

La implementación debe seguir este orden (dependencias):

1. **Preparación (pasos 1-4)** — Crear estructura, configurar NPM
   - Requisito previo: Acceso a repositorio
   
2. **Landing page (pasos 5-7)** — Crear index.html con contenido
   - Requisito previo: Preparación completada
   
3. **Formulario (pasos 8-11)** — Crear application.html + validation.js
   - Requisito previo: Landing page base creada
   
4. **Estilos (pasos 12-17)** — Tailwind CSS en ambas páginas
   - Requisito previo: HTML estructura creada
   
5. **Documentación (paso 18)** — README.es.md
   - Requisito previo: Todo lo anterior
   
6. **Validación local (pasos 19-24)** — Probar todo funciona
   - Requisito previo: Código completo
   
7. **Git y PR (pasos 25-28)** — Versionar y subir a GitHub
   - Requisito previo: Validación completada

---

## 8. Referencias

- `specs/02-website/spec.md` — Especificación técnica
- `specs/02-website/tasks.md` — Tareas detalladas
- `utils/requirements/02-website/requirements.md` — Requisitos completos
- `uis/website/README.es.md` — Instrucciones técnicas
- `CONTEXT.es.md` — Información empresarial de TrackFlow
- Merge commit `4b790b1` — Código implementado
