# Propuesta de Arquitectura del Backend — TrackFlow

**Versión:** 1.0  
**Fecha:** 2026-12-28  
**Proyecto:** AI Engineering — 4Geeks Academy  
**Empresa:** TrackFlow — Logística de última milla y almacenamiento

---

## 1. Introducción, Contexto Empresarial y Objetivo

### 1.1 Contexto empresarial

TrackFlow es una empresa de logística de última milla y gestión de almacenes fundada en 2009, con operaciones en Estados Unidos (Los Ángeles) y España (Zaragoza). La empresa cuenta con aproximadamente 130 empleados y factura alrededor de 9 millones de euros anuales.

TrackFlow proporciona servicios integrales de logística B2B a marcas de e-commerce:

- Almacenamiento y preparación de pedidos
- Distribución y seguimiento de envíos
- Gestión de devoluciones
- Integración con una red de 8 transportistas internacionales

**Departamentos clave:**

- **Operaciones de Almacén** (Ana Whitfield): 70 operarios, gestión de inventario
- **Última Milla y Transportistas** (Carlos Vega): Selección y seguimiento de envíos
- **Logística Inversa** (Sofía Ramos): Gestión de devoluciones (18-25% del volumen)
- **Atención al Cliente** (Valentina Cruz): 15 agentes, consultas de clientes
- **Comercial** (Miguel Torres): Relación con clientes, renovación de contratos
- **Tecnología** (Andrés Kim): 7 personas en Zaragoza, arquitectura y sistemas
- **Dirección Ejecutiva** (Thomas Harry): Toma de decisiones estratégicas

### 1.2 Situación actual

La infraestructura tecnológica de TrackFlow es el resultado de crecimiento no planificado:

- Dos sistemas de gestión de almacenes (SGA) diferentes en LAX y ZGZ, sin visibilidad compartida
- ERP corporativo de principios de los años 2010
- Scripts de Python punto a punto sin documentación
- Bases de datos en dos proveedores cloud distintos
- Integraciones ad-hoc entre sistemas
- Procesos manuales para generación de informes
- Falta de telemetría centralizada y alertas automáticas

### 1.3 Objetivo de este documento

Este documento propone una arquitectura backend centralizada que permita:

- Integrar los sistemas dispersos de TrackFlow en una plataforma unificada
- Proporcionar visibilidad en tiempo real de operaciones en ambos países
- Automatizar procesos clave: reserva de stock, selección de transportista, aprobación de devoluciones
- Facilitar la toma de decisiones ejecutivas mediante dashboards y KPIs
- Preparar la infraestructura para incorporar soluciones de Inteligencia Artificial

**Alcance:** Arquitectura y diseño del backend. No incluye implementación, configuración de infraestructura ni instalación de dependencias.

**Naturaleza de este documento:**

Este es un **documento de propuesta arquitectónica**, no un contrato ni compromiso vinculante. Contiene:

- **Requisitos académicos:** Análisis de problemas de negocio, comparación de arquitecturas, modelo de datos, diseño de endpoints.
- **Decisiones arquitectónicas propuestas:** Tecnologías seleccionadas (FastAPI, PostgreSQL, SQLAlchemy, etc.), patrones de diseño, estrategia de autenticación.
- **Funcionalidades propuestas:** 5 dominios, 23 entidades, 54+ endpoints, RBAC con 7 roles.
- **Funcionalidades futuras (apartadas):** Microservicios, Redis, Celery, GraphQL, integraciones avanzadas.

En una próxima fase de implementación, estas propuestas pueden ser refinadas, ajustadas o descartadas en función de requisitos reales, limitaciones técnicas verificadas, o cambios en las prioridades del negocio.

---

## 2. Problemas de Negocio y Necesidades Funcionales

### 2.1 Problemas identificados por departamento

#### Operaciones de Almacén (Ana Whitfield)

| Problema                                          | Impacto                           | Necesidad                      |
| ------------------------------------------------- | --------------------------------- | ------------------------------ |
| Dos SGA sin visibilidad compartida de inventario  | No se sabe stock total disponible | API de inventario unificada    |
| Pedidos llegan por email, transcritos manualmente | Errores, retrasos                 | Pipeline de ingesta de pedidos |
| Picking con listas en papel                       | Discrepancias frecuentes          | Dashboard de operaciones       |
| Ausencia de alertas de stock bajo                 | Roturas de stock                  | Alertas automáticas            |

#### Última Milla y Transportistas (Carlos Vega)

| Problema                              | Impacto                         | Necesidad                            |
| ------------------------------------- | ------------------------------- | ------------------------------------ |
| Asignación manual de transportista    | Lentitud, decisiones subóptimas | Motor de selección automática        |
| Seguimiento distribuido en 8 portales | Visibilidad fragmentada         | Endpoint unificado de tracking       |
| Sin datos históricos de rendimiento   | Decisiones ciegas               | Dashboard de rendimiento             |
| Integración manual con transportistas | Propensión a errores            | Agregación de APIs de transportistas |

#### Logística Inversa (Sofía Ramos)

| Problema                           | Impacto                            | Necesidad                        |
| ---------------------------------- | ---------------------------------- | -------------------------------- |
| Revisión manual de cada devolución | Cuello de botella (18-25% volumen) | Motor de aprobación automática   |
| Criterios inconsistentes           | Decisiones arbitrarias             | Reglas configurables por cliente |
| Sin visibilidad sobre patrones     | Problemas no detectados            | Análisis de devoluciones         |

#### Atención al Cliente (Valentina Cruz)

| Problema                              | Impacto                   | Necesidad                       |
| ------------------------------------- | ------------------------- | ------------------------------- |
| 80% de consultas serían automáticas   | Desperdicio de recursos   | Motor de respuestas automáticas |
| Sin base de conocimiento centralizada | Respuestas inconsistentes | FAQ y base de conocimiento      |
| Cobertura solo horario de oficina     | Clientes frustrados       | Sistema de tickets unificado    |

#### Dirección Ejecutiva (Thomas Harry)

| Problema                                | Impacto                            | Necesidad                  |
| --------------------------------------- | ---------------------------------- | -------------------------- |
| Informe manual cada domingo (3-4 horas) | Proceso lento, error-prone         | Automatización de reportes |
| Datos con 1-2 días de antigüedad        | Decisiones sobre información vieja | KPIs en tiempo real        |
| Sin comparativas entre países           | Visión parcial del negocio         | Dashboard ejecutivo global |
| Sin alertas automáticas                 | Reacción tardía a problemas        | Sistema de alertas         |

### 2.2 Dominios de negocio propuestos

La arquitectura se organiza alrededor de **5 dominios de negocio independientes**:

```
┌─────────────────────────────────────────────────────────────┐
│                    Backend TrackFlow                         │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐ │
│  │   INVENTORY    │  │   SHIPMENT     │  │    RETURN      │ │
│  │                │  │                │  │                │ │
│  │ • Productos    │  │ • Pedidos      │  │ • Solicitudes  │ │
│  │ • Stock        │  │ • Envíos       │  │ • Inspecciones │ │
│  │ • Almacenes    │  │ • Tracking     │  │ • Disposición  │ │
│  │ • Movimientos  │  │ • Transportes  │  │ • Recogidas    │ │
│  │ • Alertas      │  │ • Selección    │  │                │ │
│  └────────────────┘  └────────────────┘  └────────────────┘ │
│                                                               │
│  ┌────────────────┐  ┌────────────────────────────────────┐ │
│  │       CX       │  │      ANALYTICS & ALERTS            │ │
│  │                │  │                                    │ │
│  │ • Consultas    │  │ • KPIs                             │ │
│  │ • Tickets      │  │ • Reglas de alerta                 │ │
│  │ • FAQ          │  │ • Alertas generadas                │ │
│  │ • Respuestas   │  │ • Reportes                         │ │
│  │   automáticas  │  │ • Dashboard ejecutivo              │ │
│  └────────────────┘  └────────────────────────────────────┘ │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │          AUTH (Módulo Transversal)                      │ │
│  │  • Autenticación JWT • Autorización RBAC                │ │
│  │  • Gestión de roles y permisos                          │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Comparación de Arquitecturas

### 3.1 Alternativas consideradas

#### **Opción 1: MVC (Model-View-Controller)**

**Funcionamiento:**

- **Model:** Acceso a datos y persistencia
- **View:** Presentación (JSON para API)
- **Controller:** Orquestación de solicitudes

**Responsabilidades separadas:**

- Presentación (JSON) ← Controllers
- Lógica de negocio ← Models
- Persistencia ← ORM/Database

**Ventajas:**

- Patrón simple y bien conocido
- Rápido para prototipos
- Fácil de entender

**Desventajas:**

- Controllers tienden a crecer y asumir lógica de negocio
- Difícil separar lógica transversal
- Modelos se acoplan a la base de datos
- Escalabilidad limitada con múltiples dominios
- Cambios en un modelo afectan todo el flujo

**Adecuación a TrackFlow:** ⚠️ **No recomendado** — TrackFlow tiene 5 dominios separados (Inventory, Shipment, Return, CX, Analytics) que necesitan independencia. MVC haría que todo se mezcle en controllers grandes.

---

#### **Opción 2: Arquitectura por Capas**

**Funcionamiento:**

```
┌──────────────────────────────────────┐
│   API Layer (routers/endpoints)      │  ← Validación entrada, formato respuesta
├──────────────────────────────────────┤
│   Service Layer (business logic)     │  ← Reglas de negocio, orquestación
├──────────────────────────────────────┤
│   Repository Layer (data access)     │  ← Consultas, abstracción ORM
├──────────────────────────────────────┤
│   Database Layer                     │  ← Persistencia
└──────────────────────────────────────┘
```

**Responsabilidades separadas:**

- **API Layer:** Validación de entrada, formato de respuesta, autenticación
- **Service Layer:** Reglas de negocio, orquestación, transacciones
- **Repository Layer:** Consultas a BD, mapeo ORM ↔ Python
- **Database:** Persistencia de datos

**Ventajas:**

- Separación clara de responsabilidades
- Facilita testing unitario de cada capa
- Escalable para proyectos medianos
- Mantenible y documentable
- Compatible con organización por dominios

**Desventajas:**

- Requiere disciplina para no violar separación
- Puede resultar en "capas vacías" para operaciones simples
- Cambios requieren actualizar múltiples capas

**Adecuación a TrackFlow:** ✅ **Recomendado para MVP** — Funciona bien con organización por dominios. Balance cost-benefit entre simplicidad y estructura. Preparado para evolucionar.

---

#### **Opción 3: Arquitectura Hexagonal (Puertos y Adaptadores)**

**Funcionamiento:**

```
        ┌───────────────────────────┐
        │   Application Core        │
        │  • Business Logic         │
        │  • Domain Models          │
        └───────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │   Ports (Interfaces)  │
        └───────────┬───────────┘
                    │
    ┌───────────────┼───────────────┐
    │   Adapters (Implementations)   │
    │  • REST Adapter                │
    │  • Database Adapter            │
    │  • Message Queue Adapter       │
    └────────────────────────────────┘
```

**Responsabilidades separadas:**

- **Core:** Lógica independiente de frameworks
- **Ports:** Interfaces que define el core
- **Adapters:** Implementaciones específicas de tecnología

**Ventajas:**

- Core totalmente independiente de frameworks
- Fácil cambiar de tecnología (BD, framework)
- Testeable sin infraestructura externa
- Escalable con múltiples dominios
- Ideal para proyectos de larga duración

**Desventajas:**

- Requiere disciplina arquitectónica
- Más código que MVC para un MVP
- Curva de aprendizaje pronunciada
- Puede ser "over-engineering" inicial

**Adecuación a TrackFlow:** ⭐ **Excelente a largo plazo** — TrackFlow es proyecto de 2+ años. Ideal si se esperan cambios de requisitos. Requiere inversión inicial en arquitectura.

---

#### **Opción 4: Serverless**

**Funcionamiento:**

- Funciones Lambda (AWS), Cloud Functions (Google), Functions (Azure)
- Cada endpoint es una función independiente
- Escalado automático, pago por ejecución

**Ventajas:**

- Escalado automático sin gestión de infraestructura
- Costo bajo para carga variable
- Despliegue simple

**Desventajas:**

- Cold starts pueden afectar latencia
- Complejidad en gestión de estado compartido
- Difícil para operaciones de larga duración
- Vendor lock-in fuerte
- Costoso para carga predecible (como TrackFlow)
- Difícil debuggear en local
- Control limitado de infraestructura

**Adecuación a TrackFlow:** ❌ **No recomendado** — TrackFlow tiene carga predecible (horarios de oficina). Serverless es costoso para carga consistente. Cold starts problemáticos para dashboard ejecutivo.

---

### 3.2 Comparación visual

| Criterio                        | MVC        | Capas    | Hexagonal  | Serverless |
| ------------------------------- | ---------- | -------- | ---------- | ---------- |
| Facilidad inicial               | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐     | ⭐⭐⭐⭐   |
| Mantenibilidad                  | ⭐⭐⭐     | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐     |
| Testabilidad                    | ⭐⭐⭐     | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐     |
| Escalabilidad (código)          | ⭐⭐       | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Escalabilidad (infraestructura) | Manual     | Manual   | Manual     | Automática |
| Costo (carga predecible)        | Bajo       | Bajo     | Bajo       | Alto       |
| Flexibilidad tecnológica        | Media      | Media    | Alta       | Baja       |
| **Para TrackFlow MVP**          | ⚠️         | ✅       | ⭐         | ❌         |

---

## 4. Arquitectura Seleccionada: Justificación, Ventajas y Desventajas

### 4.1 Decisión: Arquitectura por Capas organizada por Dominios

**Se selecciona la arquitectura por capas con organización por dominios de negocio.**

### 4.2 Justificación

1. **Fase actual:** TrackFlow está en fase de transformación digital y necesita una arquitectura que soporte crecimiento
2. **Múltiples dominios:** 5 dominios independientes (Inventory, Shipment, Return, CX, Analytics) se benefician de separación clara
3. **Equipo de 7 personas:** Necesita claridad arquitectónica sin complejidad excesiva
4. **Stack existente:** Python y experiencia en scripts facilita FastAPI + SQLAlchemy
5. **Preparado para evolución:** Puede migrar a Hexagonal o microservicios sin refactorización mayor
6. **Balance cost-benefit:** Más rápido que Hexagonal, más mantenible que MVC

### 4.3 Ventajas para TrackFlow

✅ Separación clara de responsabilidades entre capas  
✅ Facilita testing unitario de cada capa de forma independiente  
✅ Permite que varios equipos trabajen en paralelo (cada dominio)  
✅ Reduce acoplamiento entre dominios de negocio  
✅ Documentable y auditable  
✅ Compatible con monorepo existente  
✅ Stack Python/FastAPI bien soportado  
✅ Facilita onboarding de nuevos desarrolladores

### 4.4 Desventajas y mitigaciones

| Desventaja                                    | Mitigación                                          |
| --------------------------------------------- | --------------------------------------------------- |
| Puede resultar en "capas vacías"              | Mantener solo capas necesarias, simplicidad primero |
| Cambios requieren actualizar múltiples capas  | Usar DTOs y mantener interfaces claras              |
| Requiere disciplina para no violar separación | Code review, testing de integración, documentación  |
| Performance si capas no están optimizadas     | Lazy loading, índices, caché (fase 2)               |

---

## 5. Dominios de Negocio y Responsabilidades

### 5.1 Dominio: Inventory (Gestión de Inventario)

**Responsabilidades:**

- Gestionar catálogo de productos (SKU, dimensiones, peso, precio)
- Mantener stock por almacén (LAX y ZGZ)
- Registrar movimientos de inventario (entrada, salida, reserva, ajuste)
- Generar alertas cuando stock cae bajo umbral
- Garantizar visibilidad unificada de inventario en ambos almacenes

**Interfaz de negocio:**

- Consultar stock total disponible de un producto
- Reservar stock para un pedido
- Registrar recepción de proveedor
- Generar alerta de stock bajo
- Validar que no haya stock negativo

---

### 5.2 Dominio: Shipment (Gestión de Envíos)

**Responsabilidades:**

- Recibir y registrar nuevos pedidos
- Crear envíos con asignación automática de transportista
- Mantener registro unificado de tracking
- Consultar estado de envío (público y privado)
- Generar etiquetas de envío
- Registrar eventos de tracking desde transportistas

**Interfaz de negocio:**

- Crear nuevo pedido desde sistema cliente
- Generar envío y seleccionar transportista óptimo
- Consultar tracking público (sin autenticación)
- Actualizar estado de envío
- Sincronizar tracking desde transportistas (futuro)

---

### 5.3 Dominio: Return (Gestión de Devoluciones)

**Responsabilidades:**

- Registrar solicitudes de devolución
- Aplicar reglas de aprobación automática
- Coordinar inspección de productos devueltos
- Determinar disposición (restock, reacondicionamiento, donación, desecho)
- Programar recogida del producto

**Interfaz de negocio:**

- Crear solicitud de devolución
- Aprobar o rechazar según reglas
- Registrar inspección y estado del producto
- Generar instrucción de disposición
- Programar recogida

---

### 5.4 Dominio: Customer Experience (Experiencia del Cliente)

**Responsabilidades:**

- Recibir consultas de clientes (tracking, devoluciones, otros)
- Generar respuestas automáticas cuando sea posible
- Gestionar tickets de soporte interno
- Mantener base de FAQ actualizada
- Coordinar con otros dominios para resolver consultas

**Interfaz de negocio:**

- Crear consulta pública (sin autenticación)
- Obtener tracking automáticamente
- Crear ticket de soporte
- Agregar notas a ticket
- Buscar en FAQ

---

### 5.5 Dominio: Analytics & Alerts (Análisis y Alertas)

**Responsabilidades:**

- Calcular KPIs de rendimiento (volumen, entregas, devoluciones)
- Mantener reglas de alerta configurables
- Generar alertas cuando se cumplen condiciones
- Compilar reportes ejecutivos
- Proporcionar dashboard de KPIs

**Interfaz de negocio:**

- Consultar KPIs por período, almacén, país
- Crear regla de alerta
- Listar y reconocer alertas
- Generar reporte bajo demanda
- Acceso a dashboard ejecutivo

---

### 5.6 Módulo Transversal: Auth (Autenticación y Autorización)

**Responsabilidades:**

- Validar credenciales de usuario (email/password)
- Generar tokens JWT
- Validar tokens en cada solicitud
- Gestionar roles y permisos
- Implementar matriz de acceso (RBAC)

**Interfaz de negocio:**

- Login con email/password
- Refrescar token expirado
- Logout
- Verificar permisos antes de cada operación

---

## 6. Modelo de Datos: Entidades, Atributos, Relaciones y Restricciones

### 6.1 Convenciones

- **Claves primarias:** UUID (evita exposición de IDs secuenciales, mejor para replicación)
- **Timestamps:** `created_at`, `updated_at` en cada tabla (UTC)
- **Soft delete:** `deleted_at` nullable para recuperabilidad
- **Enums:** Almacenados como strings en BD para flexibilidad
- **Relaciones:** Foreign Keys con restricciones ON DELETE (cascade o set null según contexto)
- **Unicidad:** Considerando contexto B2B (SKU único por cliente, pedido único por cliente)

---

### 6.2 Dominio: Inventory

#### **Product** (Productos)

```
Tabla: products
├─ id: UUID (PK)
├─ client_id: UUID (FK) [NUEVO: vinculación a cliente]
├─ sku: String (NOT NULL, UNIQUE con client_id)
├─ name: String (NOT NULL)
├─ category: String (enum)
├─ weight_kg: Float (NOT NULL, > 0)
├─ dimensions_cm: JSON {length, width, height} (nullable)
├─ unit_price: Decimal (NOT NULL, >= 0)
├─ supplier_id: UUID (FK, nullable)
├─ is_active: Boolean (default true)
├─ created_at: DateTime
├─ updated_at: DateTime
└─ deleted_at: DateTime (nullable, soft delete)

UNIQUE(client_id, sku)  ← SKU único por cliente, no global
```

#### **Warehouse** (Almacenes)

```
Tabla: warehouses
├─ id: UUID (PK)
├─ code: String (UNIQUE: 'LAX', 'ZGZ')
├─ name: String (NOT NULL)
├─ location_country: Enum ['US', 'ES'] (NOT NULL)
├─ address: String
├─ capacity_m3: Integer (metros cúbicos)
├─ is_active: Boolean (default true)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **Stock** (Inventario de productos por almacén)

```
Tabla: stock
├─ id: UUID (PK)
├─ product_id: UUID (FK → products)
├─ warehouse_id: UUID (FK → warehouses)
├─ quantity_available: Integer (>= 0, NOT NULL)
├─ quantity_reserved: Integer (>= 0, NOT NULL)
│   └─ Cantidad comprometida por pedidos
├─ reorder_point: Integer (umbral para alerta)
├─ last_count_date: DateTime (último recuento físico, nullable)
├─ created_at: DateTime
└─ updated_at: DateTime

UNIQUE(product_id, warehouse_id)
CONSTRAINT: quantity_available >= 0
CONSTRAINT: quantity_reserved >= 0
CONSTRAINT: quantity_available + quantity_reserved = total
```

#### **InventoryMovement** (Movimientos de stock)

```
Tabla: inventory_movements
├─ id: UUID (PK)
├─ product_id: UUID (FK → products)
├─ warehouse_id: UUID (FK → warehouses)
├─ quantity: Integer (NOT NULL)
│   └─ Positivo (entrada) o negativo (salida)
├─ movement_type: Enum
│   ├─ 'RECEIPT' (Recepción de proveedor)
│   ├─ 'SHIPMENT_RESERVE' (Reserva por envío)
│   ├─ 'SHIPMENT_PICKUP' (Recogida en almacén)
│   ├─ 'RETURN_RECEIPT' (Devolución recibida)
│   ├─ 'ADJUSTMENT' (Ajuste manual)
│   ├─ 'DAMAGE' (Dañado)
│   └─ 'COUNT' (Recuento físico)
├─ reference_id: UUID (FK nullable)
│   └─ shipment_id, return_id, o NULL
├─ notes: String (nullable)
├─ created_by_user_id: UUID (FK → users)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **StockAlert** (Alertas de stock bajo)

```
Tabla: stock_alerts
├─ id: UUID (PK)
├─ product_id: UUID (FK → products)
├─ warehouse_id: UUID (FK → warehouses)
├─ alert_type: Enum ['LOW_STOCK', 'OUT_OF_STOCK', 'OVERSTOCK']
├─ threshold_quantity: Integer (NOT NULL)
├─ severity: Enum ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
├─ status: Enum ['ACTIVE', 'ACKNOWLEDGED', 'RESOLVED']
├─ notified_at: DateTime (nullable)
├─ resolved_at: DateTime (nullable)
├─ created_at: DateTime
└─ updated_at: DateTime
```

**Relaciones Inventory:**

- Product ↔ Stock: uno a muchos (un producto: varios stocks, uno por almacén)
- Warehouse ↔ Stock: uno a muchos
- Product ↔ InventoryMovement: uno a muchos
- Stock ↔ InventoryMovement: (implícita, referenciada por product_id + warehouse_id)
- Product ↔ StockAlert: uno a muchos

---

### 6.3 Dominio: Shipment

#### **Customer** (Clientes, referencia transversal)

```
Tabla: customers
├─ id: UUID (PK)
├─ client_name: String (nombre de marca, NOT NULL)
├─ contact_email: String
├─ country: Enum ['US', 'ES']
├─ is_active: Boolean (default true)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **Order** (Pedidos)

```
Tabla: orders
├─ id: UUID (PK)
├─ customer_id: UUID (FK → customers)
├─ order_number: String (NOT NULL)
│   └─ UNIQUE(customer_id, order_number)
├─ warehouse_origin_id: UUID (FK → warehouses, nullable)
│   └─ Almacén desde el que se preparará
├─ total_weight_kg: Float (calculado, >= 0)
├─ total_value: Decimal (>= 0)
├─ status: Enum
│   ├─ 'RECEIVED'
│   ├─ 'PROCESSING'
│   ├─ 'READY_FOR_SHIPMENT'
│   ├─ 'SHIPPED'
│   └─ 'CANCELLED'
├─ received_at: DateTime
├─ shipped_at: DateTime (nullable)
├─ created_at: DateTime
└─ updated_at: DateTime

UNIQUE(customer_id, order_number)
```

#### **OrderItem** (Líneas de pedido) [NUEVA ENTIDAD]

```
Tabla: order_items
├─ id: UUID (PK)
├─ order_id: UUID (FK → orders, ON DELETE CASCADE)
├─ product_id: UUID (FK → products)
├─ quantity: Integer (NOT NULL, > 0)
├─ unit_price: Decimal (NOT NULL, >= 0)
├─ subtotal: Decimal (quantity * unit_price)
├─ created_at: DateTime
└─ updated_at: DateTime

CONSTRAINT: quantity > 0
```

**Justificación OrderItem:** Garantiza integridad referencial entre pedido y productos. Permite:

- Auditoría de precio unitario al momento del pedido (puede cambiar en Product)
- Cálculo correcto de peso y valor total
- Consultas de historial de pedidos por producto
- Validación antes de reservar stock

#### **Shipment** (Envíos)

```
Tabla: shipments
├─ id: UUID (PK)
├─ order_id: UUID (FK → orders, NOT NULL)
├─ tracking_number: String (UNIQUE, NOT NULL)
├─ origin_warehouse_id: UUID (FK → warehouses)
├─ destination_address: JSON
│   └─ {street, city, postal_code, country}
├─ recipient_name: String (NOT NULL)
├─ recipient_email: String (NOT NULL)
├─ recipient_phone: String
├─ weight_kg: Float (NOT NULL, > 0)
├─ dimensions_cm: JSON {length, width, height} (nullable)
├─ value: Decimal (NOT NULL, >= 0)
├─ priority: Enum ['STANDARD', 'EXPRESS', 'OVERNIGHT']
├─ status: Enum
│   ├─ 'PENDING_CARRIER'
│   ├─ 'ASSIGNED'
│   ├─ 'PICKED_UP'
│   ├─ 'IN_TRANSIT'
│   ├─ 'DELIVERED'
│   ├─ 'DELIVERY_FAILED'
│   └─ 'RETURNED'
├─ carrier_id: UUID (FK → carriers, nullable)
├─ carrier_tracking_number: String (nullable)
├─ estimated_delivery_date: DateTime (nullable)
├─ actual_delivery_date: DateTime (nullable)
├─ cost_base: Decimal (NOT NULL, >= 0)
├─ cost_surcharge: Decimal (default 0, >= 0)
├─ cost_total: Decimal (cost_base + cost_surcharge)
├─ created_at: DateTime
└─ updated_at: DateTime

UNIQUE(tracking_number)
```

#### **Carrier** (Transportistas)

```
Tabla: carriers
├─ id: UUID (PK)
├─ code: String (UNIQUE: 'UPS', 'FEDEX', 'DHL', 'MRW', 'SEUR', etc.)
├─ name: String (NOT NULL)
├─ api_key: String (encrypted, sensitive)
├─ api_endpoint: String (nullable, para futuras integraciones)
├─ countries_served: JSON (array: ['US', 'ES', ...])
├─ weight_limits_kg: JSON {min, max}
├─ base_rate_per_kg: Decimal (USD, >= 0)
├─ surcharge_express_percent: Decimal (%, default 0)
├─ surcharge_overnight_percent: Decimal (%, default 0)
├─ reliability_score: Float (0-100, histórico)
├─ is_active: Boolean (default true)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **CarrierSelection** (Decisión de transportista)

```
Tabla: carrier_selections
├─ id: UUID (PK)
├─ shipment_id: UUID (FK → shipments, UNIQUE, ON DELETE CASCADE)
├─ carrier_id: UUID (FK → carriers)
├─ score: Float (0-100, puntuación del algoritmo)
├─ reason: String (explicación humana de la selección)
├─ cost_base: Decimal
├─ cost_surcharge: Decimal
├─ cost_total: Decimal
├─ selected_at: DateTime
├─ created_at: DateTime
└─ updated_at: DateTime

UNIQUE(shipment_id)  ← Un solo carrier seleccionado por envío
```

#### **TrackingEvent** (Eventos de seguimiento)

```
Tabla: tracking_events
├─ id: UUID (PK)
├─ shipment_id: UUID (FK → shipments)
├─ carrier_id: UUID (FK → carriers)
├─ event_type: Enum
│   ├─ 'PICKED_UP'
│   ├─ 'IN_TRANSIT'
│   ├─ 'DELIVERY_ATTEMPT'
│   ├─ 'DELIVERED'
│   ├─ 'FAILED_DELIVERY'
│   ├─ 'RETURNED_TO_SENDER'
│   └─ 'DELAYED'
├─ location: JSON {latitude, longitude, city, country} (nullable)
├─ description: String
├─ timestamp_occurred: DateTime (cuándo pasó en transportista)
├─ timestamp_synced: DateTime (cuándo sincronizamos)
├─ created_at: DateTime
└─ updated_at: DateTime
```

**Relaciones Shipment:**

- Customer ↔ Order: uno a muchos
- Order ↔ OrderItem: uno a muchos (cascade)
- Order ↔ Shipment: uno a muchos (un pedido puede split en varios shipments)
- Shipment ↔ Carrier: muchos a uno (asignación)
- Shipment ↔ CarrierSelection: uno a uno
- Shipment ↔ TrackingEvent: uno a muchos

---

### 6.4 Dominio: Return

#### **ReturnRequest** (Solicitudes de devolución)

```
Tabla: return_requests
├─ id: UUID (PK)
├─ return_number: String (UNIQUE)
├─ shipment_id: UUID (FK → shipments)
├─ customer_id: UUID (FK → customers)
├─ reason: Enum
│   ├─ 'DEFECTIVE'
│   ├─ 'WRONG_ITEM'
│   ├─ 'NOT_AS_DESCRIBED'
│   ├─ 'CUSTOMER_CHANGE_MIND'
│   ├─ 'DAMAGED_IN_TRANSIT'
│   └─ 'OTHER'
├─ reason_details: String (nullable)
├─ status: Enum
│   ├─ 'REQUESTED'
│   ├─ 'PENDING_APPROVAL'
│   ├─ 'APPROVED'
│   ├─ 'REJECTED'
│   ├─ 'IN_RECOLLECT'
│   ├─ 'RECEIVED'
│   ├─ 'INSPECTED'
│   └─ 'PROCESSED'
├─ approval_rule_id: UUID (FK nullable)
│   └─ Regla automática que se aplicó (si aplica)
├─ approved_by_user_id: UUID (FK nullable)
│   └─ Usuario que aprobó (si manual)
├─ approval_notes: String (nullable)
├─ requested_at: DateTime
├─ approved_at: DateTime (nullable)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **ReturnInspection** (Inspecciones de producto devuelto)

```
Tabla: return_inspections
├─ id: UUID (PK)
├─ return_request_id: UUID (FK → return_requests)
├─ product_id: UUID (FK → products)
├─ quantity_returned: Integer (NOT NULL, > 0)
├─ product_condition: Enum
│   ├─ 'NEW'
│   ├─ 'LIKE_NEW'
│   ├─ 'GOOD'
│   ├─ 'FAIR'
│   ├─ 'DAMAGED'
│   ├─ 'UNUSABLE'
│   └─ 'NOT_RECEIVED'
├─ photo_urls: JSON (array de URLs)
├─ notes: String (nullable)
├─ inspected_by_user_id: UUID (FK)
├─ inspected_at: DateTime
├─ created_at: DateTime
└─ updated_at: DateTime

CONSTRAINT: quantity_returned > 0
```

#### **ReturnDisposition** (Destino del producto devuelto)

```
Tabla: return_dispositions
├─ id: UUID (PK)
├─ inspection_id: UUID (FK → return_inspections, UNIQUE)
├─ disposition_type: Enum
│   ├─ 'RESTOCK' (Devolver a inventario)
│   ├─ 'REFURBISH' (Reacondicionamiento)
│   ├─ 'DONATE' (Donación)
│   ├─ 'RECYCLE' (Reciclaje)
│   └─ 'SCRAP' (Desecho)
├─ refund_amount: Decimal (nullable, si procede)
├─ refund_status: Enum
│   ├─ 'PENDING'
│   ├─ 'PROCESSED'
│   └─ 'FAILED'
├─ refund_processed_at: DateTime (nullable)
├─ created_at: DateTime
└─ updated_at: DateTime

UNIQUE(inspection_id)  ← Una disposición por inspección
```

#### **ReturnRecollect** (Recogida del producto)

```
Tabla: return_recollects
├─ id: UUID (PK)
├─ return_request_id: UUID (FK → return_requests, UNIQUE)
├─ shipment_id: UUID (FK → shipments, nullable)
│   └─ Envío de recogida creado
├─ carrier_id: UUID (FK → carriers, nullable)
├─ tracking_number: String (nullable)
├─ status: Enum
│   ├─ 'PENDING'
│   ├─ 'SCHEDULED'
│   ├─ 'PICKED_UP'
│   ├─ 'IN_TRANSIT'
│   └─ 'RECEIVED'
├─ scheduled_date: DateTime (nullable)
├─ picked_up_at: DateTime (nullable)
├─ received_at: DateTime (nullable)
├─ notes: String (nullable)
├─ created_at: DateTime
└─ updated_at: DateTime

UNIQUE(return_request_id)  ← Una recogida por devolución
```

**Relaciones Return:**

- Shipment ↔ ReturnRequest: uno a muchos
- Customer ↔ ReturnRequest: uno a muchos
- ReturnRequest ↔ ReturnInspection: uno a muchos
- ReturnInspection ↔ ReturnDisposition: uno a uno (cascade)
- ReturnRequest ↔ ReturnRecollect: uno a uno (cascade)

---

### 6.5 Dominio: Customer Experience

#### **Inquiry** (Consultas de clientes públicas)

```
Tabla: inquiries
├─ id: UUID (PK)
├─ inquiry_type: Enum
│   ├─ 'TRACKING'
│   ├─ 'RETURN'
│   ├─ 'DAMAGE'
│   ├─ 'DELIVERY_ISSUE'
│   └─ 'OTHER'
├─ customer_name: String (NOT NULL)
├─ customer_email: String (NOT NULL)
├─ customer_phone: String (nullable)
├─ reference_number: String (nullable)
│   └─ tracking_number, return_number, etc.
├─ content: String (NOT NULL)
├─ language: Enum ['EN', 'ES'] (default: EN)
├─ country: Enum ['US', 'ES']
├─ status: Enum
│   ├─ 'NEW'
│   ├─ 'AUTO_RESPONDED'
│   ├─ 'ASSIGNED_TO_AGENT'
│   ├─ 'AWAITING_CUSTOMER'
│   └─ 'RESOLVED'
├─ response_type: Enum ['AUTO', 'MANUAL', null]
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **Ticket** (Tickets de soporte interno)

```
Tabla: tickets
├─ id: UUID (PK)
├─ ticket_number: String (UNIQUE)
├─ inquiry_id: UUID (FK → inquiries, ONE-TO-ONE)
├─ assigned_to_user_id: UUID (FK nullable)
├─ priority: Enum ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
├─ status: Enum
│   ├─ 'OPEN'
│   ├─ 'IN_PROGRESS'
│   ├─ 'AWAITING_CUSTOMER'
│   ├─ 'RESOLVED'
│   └─ 'CLOSED'
├─ internal_notes: Text (nullable)
├─ created_at: DateTime
├─ resolved_at: DateTime (nullable)
└─ updated_at: DateTime

UNIQUE(inquiry_id)
```

#### **TicketMessage** (Mensajes en tickets)

```
Tabla: ticket_messages
├─ id: UUID (PK)
├─ ticket_id: UUID (FK → tickets)
├─ sender_type: Enum ['CUSTOMER', 'AGENT', 'SYSTEM']
├─ sender_id: UUID (FK nullable, usuario si sender_type=AGENT)
├─ content: String (NOT NULL)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **FAQEntry** (Preguntas frecuentes)

```
Tabla: faq_entries
├─ id: UUID (PK)
├─ question: String (NOT NULL)
├─ answer: String (NOT NULL)
├─ category: Enum
│   ├─ 'TRACKING'
│   ├─ 'RETURN'
│   ├─ 'DELIVERY'
│   ├─ 'PAYMENT'
│   └─ 'OTHER'
├─ language: Enum ['EN', 'ES']
├─ display_order: Integer (para ordenamiento)
├─ is_active: Boolean (default true)
├─ created_at: DateTime
└─ updated_at: DateTime
```

**Relaciones CX:**

- Inquiry ↔ Ticket: uno a uno
- Ticket ↔ TicketMessage: uno a muchos
- FAQEntry: standalone

---

### 6.6 Dominio: Analytics & Alerts

#### **KPIMetric** (Indicadores clave de rendimiento)

```
Tabla: kpi_metrics
├─ id: UUID (PK)
├─ metric_name: Enum
│   ├─ 'ORDERS_RECEIVED'
│   ├─ 'ORDERS_SHIPPED'
│   ├─ 'DELIVERIES_ON_TIME'
│   ├─ 'DELIVERIES_LATE'
│   ├─ 'DELIVERIES_FAILED'
│   ├─ 'RETURNS_REQUESTED'
│   ├─ 'RETURNS_APPROVED'
│   ├─ 'INVENTORY_STOCKOUTS'
│   ├─ 'AVG_DELIVERY_TIME_HOURS'
│   └─ 'CARRIER_RELIABILITY_SCORE'
├─ metric_value: Float (NOT NULL)
├─ warehouse_id: UUID (FK nullable)
├─ carrier_id: UUID (FK nullable)
├─ country: Enum ['US', 'ES'] (nullable)
├─ period: Enum ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']
├─ metric_date: Date (NOT NULL)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **AlertRule** (Reglas de alerta configurables)

```
Tabla: alert_rules
├─ id: UUID (PK)
├─ rule_name: String (NOT NULL)
├─ condition_type: Enum
│   ├─ 'THRESHOLD' (valor absoluto)
│   ├─ 'THRESHOLD_CHANGE' (cambio vs período anterior)
│   └─ 'ANOMALY' (desviación estadística)
├─ metric_name: Enum (mismo que KPIMetric)
├─ operator: Enum ['GT', 'LT', 'EQ', 'GTE', 'LTE']
├─ threshold_value: Float
├─ severity: Enum ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
├─ warehouse_id: UUID (FK nullable)
├─ carrier_id: UUID (FK nullable)
├─ country: Enum ['US', 'ES'] (nullable)
├─ notify_emails: JSON (array: ['email1@...', 'email2@...'])
├─ is_active: Boolean (default true)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **Alert** (Alertas generadas)

```
Tabla: alerts
├─ id: UUID (PK)
├─ alert_rule_id: UUID (FK → alert_rules)
├─ metric_name: Enum
├─ metric_value: Float
├─ severity: Enum ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
├─ message: String
├─ status: Enum
│   ├─ 'TRIGGERED'
│   ├─ 'ACKNOWLEDGED'
│   ├─ 'RESOLVED'
│   └─ 'DISMISSED'
├─ triggered_at: DateTime
├─ acknowledged_at: DateTime (nullable)
├─ acknowledged_by_user_id: UUID (FK nullable)
├─ resolved_at: DateTime (nullable)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **ReportTemplate** (Plantillas de reportes)

```
Tabla: report_templates
├─ id: UUID (PK)
├─ template_name: String (NOT NULL)
├─ report_type: Enum
│   ├─ 'EXECUTIVE_SUMMARY'
│   ├─ 'OPERATIONS_DAILY'
│   ├─ 'CARRIER_PERFORMANCE'
│   ├─ 'RETURNS_ANALYSIS'
│   └─ 'INVENTORY_STATUS'
├─ frequency: Enum ['DAILY', 'WEEKLY', 'MONTHLY']
├─ schedule_cron: String (ej: '0 7 * * MON')
├─ metrics_included: JSON (array de metric_name)
├─ recipient_emails: JSON (array)
├─ is_active: Boolean (default true)
├─ created_at: DateTime
└─ updated_at: DateTime
```

#### **Report** (Reportes generados)

```
Tabla: reports
├─ id: UUID (PK)
├─ template_id: UUID (FK → report_templates)
├─ report_type: Enum
├─ period_start: Date
├─ period_end: Date
├─ content: JSON (payload completo del reporte)
├─ generated_at: DateTime
├─ sent_at: DateTime (nullable)
├─ created_at: DateTime
└─ updated_at: DateTime
```

**Relaciones Analytics:**

- AlertRule ↔ Alert: uno a muchos
- ReportTemplate ↔ Report: uno a muchos

---

### 6.7 Módulo Transversal: Auth

#### **User** (Usuarios del sistema)

```
Tabla: users
├─ id: UUID (PK)
├─ email: String (UNIQUE, NOT NULL)
├─ password_hash: String (hashed con bcrypt, NOT NULL)
├─ full_name: String (NOT NULL)
├─ is_active: Boolean (default true)
├─ warehouse_id: UUID (FK nullable)
│   └─ Si está restringido a un almacén
├─ created_at: DateTime
└─ updated_at: DateTime

UNIQUE(email)
```

#### **Role** (Roles del sistema)

```
Tabla: roles
├─ id: UUID (PK)
├─ role_name: Enum
│   ├─ 'WAREHOUSE_OPERATOR'
│   ├─ 'WAREHOUSE_MANAGER'
│   ├─ 'CUSTOMER_SERVICE'
│   ├─ 'MANAGER'
│   ├─ 'EXECUTIVE'
│   ├─ 'ADMIN'
│   └─ 'SYSTEM'
├─ description: String (nullable)
└─ is_active: Boolean (default true)

UNIQUE(role_name)
```

#### **UserRole** (Asignación de roles a usuarios)

```
Tabla: user_roles
├─ user_id: UUID (FK → users, ON DELETE CASCADE)
├─ role_id: UUID (FK → roles)
└─ PRIMARY KEY(user_id, role_id)
```

#### **Permission** (Permisos granulares, opcional para futuro)

```
Tabla: permissions
├─ id: UUID (PK)
├─ permission_code: String (UNIQUE: 'inventory.read', 'shipment.create')
├─ description: String
└─ is_active: Boolean (default true)

[Tabla RolePermission: role_id, permission_id]
```

**Relaciones Auth:**

- User ↔ Warehouse: muchos a uno (nullable)
- User ↔ Role: muchos a muchos (via UserRole)
- Role ↔ Permission: muchos a muchos (futuro)

---

### 6.8 Cardinalidades Resumen

| Relación                             | Cardinalidad                                     |
| ------------------------------------ | ------------------------------------------------ |
| Product ↔ Stock                      | 1 a muchos (1 producto: N stocks, 1 por almacén) |
| Warehouse ↔ Stock                    | 1 a muchos                                       |
| Product ↔ InventoryMovement          | 1 a muchos                                       |
| Product ↔ StockAlert                 | 1 a muchos                                       |
| Customer ↔ Order                     | 1 a muchos                                       |
| Order ↔ OrderItem                    | 1 a muchos (cascade)                             |
| Order ↔ Shipment                     | 1 a muchos (1 pedido puede split)                |
| Shipment ↔ Carrier                   | muchos a 1                                       |
| Shipment ↔ CarrierSelection          | 1 a 1 (única)                                    |
| Shipment ↔ TrackingEvent             | 1 a muchos                                       |
| Shipment ↔ ReturnRequest             | 1 a muchos                                       |
| ReturnRequest ↔ ReturnInspection     | 1 a muchos                                       |
| ReturnInspection ↔ ReturnDisposition | 1 a 1 (única)                                    |
| ReturnRequest ↔ ReturnRecollect      | 1 a 1 (única)                                    |
| Inquiry ↔ Ticket                     | 1 a 1 (única)                                    |
| Ticket ↔ TicketMessage               | 1 a muchos                                       |
| AlertRule ↔ Alert                    | 1 a muchos                                       |
| ReportTemplate ↔ Report              | 1 a muchos                                       |
| User ↔ Warehouse                     | muchos a 1 (nullable)                            |
| User ↔ Role                          | muchos a muchos                                  |

---

## 7. Base de Datos: Propuesta y Justificación

### 7.1 Base de datos seleccionada: PostgreSQL 14+

**PostgreSQL es la base de datos relacional propuesta para TrackFlow.**

### 7.2 Justificación

1. **Datos altamente relacionados:** Múltiples dominios con FK complejas (Stock → Warehouse & Product, Shipment → Order & Carrier, Return → Shipment, etc.)

2. **Garantías ACID necesarias:** Transacciones críticas:
   - Reserva de stock + creación de envío (atomicidad)
   - Aprobación de devolución + disposición (consistencia)
   - Cambio de estado no regresivo (restricciones)

3. **Capacidad de agregación:** KPIs y reportes requieren:
   - JOINs complejos entre dominios
   - GROUP BY, SUM, AVG sobre múltiples tablas
   - Consultas analíticas (window functions)

4. **Escalabilidad de escritura:** TrackFlow con 2 almacenes escribiendo simultáneamente:
   - Múltiples pedidos siendo procesados
   - Movimientos de stock concurrentes
   - Eventos de tracking en tiempo real
   - PostgreSQL maneja bien esta concurrencia

5. **Ecosystem en Python/FastAPI:**
   - Excelente integración con SQLAlchemy (ORM)
   - Alembic para migraciones versionadas
   - psycopg2/psycopg3 como drivers maduros
   - Comunidad Python amplia

6. **Operacional y escalable:**
   - Ambos almacenes (LAX y ZGZ) pueden compartir una instancia con replicación
   - Backups incrementales
   - Punto único de verdad para datos

---

### 7.3 Alternativas consideradas y rechazadas

**MongoDB (NoSQL):**

- ❌ Devoluciones requieren transacciones distribuidas (Shipment → Return → Inspection)
- ❌ Stock debe ser consistente entre almacenes (ACID necesario)
- ❌ Reportes requieren JOINs complejos imposibles en document stores

**SQLite (para desarrollo local):**

- ✅ Permitido para desarrollo local (sin restricciones)
- ⚠️ No recomendado para producción (acceso concurrente limitado)
- ⏳ PostgreSQL recomendado desde inicio para coherencia dev-prod

---

### 7.4 Separación de modelos: Persistencia vs. API

**La arquitectura distingue entre:**

1. **Modelos de Persistencia (en BD)** — SQLAlchemy ORM
   - Incluyen campos técnicos: `id`, `created_at`, `updated_at`, `deleted_at`
   - Contienen Foreign Keys y relaciones
   - Pueden incluir campos internos: `approval_rule_id`, `inspected_by_user_id`
   - Enums como strings en BD

2. **Esquemas de Entrada (Pydantic)** — Validación de entrada
   - Solo campos que el cliente envía
   - Validaciones: formato email, rango números, longitudes
   - Transformación de datos si necesario

3. **Esquemas de Salida (Pydantic)** — Respuesta JSON
   - Todos los campos relevantes para el cliente
   - Excluyen campos sensibles: contraseñas, credenciales API
   - Enums con etiquetas legibles (traducidas si es necesario)
   - Campos calculados: `total`, `days_until_delivery`

**Ejemplo — Dominio Shipment, Entidad Shipment:**

| Aspecto                   | BD (SQLAlchemy Model) | API Input (Pydantic) | API Output (Pydantic)   |
| ------------------------- | --------------------- | -------------------- | ----------------------- |
| `id`                      | UUID (PK)             | —                    | ✓ UUID (read-only)      |
| `tracking_number`         | String (UNIQUE)       | —                    | ✓ String                |
| `order_id`                | UUID (FK)             | ✓ UUID               | — (nested Order)        |
| `carrier_id`              | UUID (FK)             | ✓ UUID               | — (nested Carrier)      |
| `carrier_tracking_number` | String, nullable      | —                    | ✓ String, nullable      |
| `status`                  | Enum (SQL)            | —                    | ✓ Enum (string legible) |
| `weight_kg`               | Float                 | ✓ Float              | ✓ Float                 |
| `cost_total`              | Decimal (calculado)   | —                    | ✓ Decimal               |
| `created_at`              | DateTime              | —                    | ✓ DateTime              |
| `created_by_user_id`      | UUID (FK)             | —                    | ✗ No exponer            |

---

## 8. Estructura de Carpetas del Backend en `services/`

### 8.1 Propuesta de estructura

```
services/
│
└── trackflow-backend/                      ← Nombre del servicio
    ├── pyproject.toml                      ← Definición del proyecto (uv)
    ├── uv.lock                             ← Lock de dependencias (versionado)
    ├── README.md                           ← Documentación del servicio
    ├── Dockerfile                          ← Para despliegue (futuro)
    ├── .env.example                        ← Plantilla de variables de entorno
    │
    ├── src/
    │   ├── __init__.py
    │   ├── main.py                         ← Entry point FastAPI, inicialización
    │   │
    │   ├── config/
    │   │   ├── __init__.py
    │   │   ├── settings.py                 ← Configuración por ambiente (dev, prod)
    │   │   ├── database.py                 ← Conexión a BD, sesiones SQLAlchemy
    │   │   └── security.py                 ← Configuración de autenticación JWT
    │   │
    │   ├── common/
    │   │   ├── __init__.py
    │   │   ├── exceptions.py               ← Excepciones personalizadas
    │   │   ├── constants.py                ← Enums, valores globales
    │   │   ├── dependencies.py             ← Inyección de dependencias FastAPI
    │   │   ├── pagination.py               ← Modelos de paginación reutilizables
    │   │   ├── responses.py                ← Envelopes de respuesta estándar
    │   │   └── decorators.py               ← Decoradores reutilizables
    │   │
    │   ├── middleware/
    │   │   ├── __init__.py
    │   │   ├── logging.py                  ← Logging centralizado
    │   │   ├── error_handler.py            ← Manejo global de excepciones
    │   │   ├── cors.py                     ← Configuración de CORS
    │   │   └── auth.py                     ← Validación de JWT en requests
    │   │
    │   ├── auth/                           ← MÓDULO: Autenticación
    │   │   ├── __init__.py
    │   │   ├── models.py                   ← User, Role, Permission (SQLAlchemy)
    │   │   ├── schemas.py                  ← LoginRequest, Token, UserOut (Pydantic)
    │   │   ├── service.py                  ← Lógica de autenticación, validación
    │   │   ├── router.py                   ← POST /auth/login, POST /auth/refresh
    │   │   └── utils.py                    ← Generación JWT, hashing de passwords
    │   │
    │   ├── inventory/                      ← DOMINIO 1: INVENTORY
    │   │   ├── __init__.py
    │   │   ├── models.py                   ← Product, Warehouse, Stock, etc.
    │   │   ├── schemas.py                  ← Pydantic: ProductCreate, ProductOut, etc.
    │   │   ├── service.py                  ← Lógica: reserve_stock, check_low_stock
    │   │   ├── repository.py               ← Acceso BD: save, find_by_sku, etc.
    │   │   └── router.py                   ← GET /api/v1/products, POST /stock-movement
    │   │
    │   ├── shipment/                       ← DOMINIO 2: SHIPMENT
    │   │   ├── __init__.py
    │   │   ├── models.py                   ← Order, Shipment, Carrier, etc.
    │   │   ├── schemas.py                  ← Pydantic models
    │   │   ├── service.py                  ← Lógica: select_carrier, create_shipment
    │   │   ├── carrier_service.py          ← Integración con APIs de transportistas
    │   │   ├── repository.py               ← Acceso BD
    │   │   └── router.py                   ← POST /orders, GET /shipments/{id}
    │   │
    │   ├── return_/                        ← DOMINIO 3: RETURN (nombre return_ evita conflicto)
    │   │   ├── __init__.py
    │   │   ├── models.py                   ← ReturnRequest, Inspection, Disposition
    │   │   ├── schemas.py                  ← Pydantic models
    │   │   ├── service.py                  ← Lógica: approve_return, calculate_disposition
    │   │   ├── approval_rules.py           ← Motor de aprobación automática
    │   │   ├── repository.py               ← Acceso BD
    │   │   └── router.py                   ← POST /returns, PATCH /returns/{id}
    │   │
    │   ├── customer_experience/            ← DOMINIO 4: CX
    │   │   ├── __init__.py
    │   │   ├── models.py                   ← Inquiry, Ticket, FAQ
    │   │   ├── schemas.py                  ← Pydantic models
    │   │   ├── service.py                  ← Lógica: create_inquiry, resolve_ticket
    │   │   ├── auto_response.py            ← Motor de respuestas automáticas
    │   │   ├── repository.py               ← Acceso BD
    │   │   └── router.py                   ← POST /inquiries, GET /faq
    │   │
    │   ├── analytics/                      ← DOMINIO 5: ANALYTICS & ALERTS
    │   │   ├── __init__.py
    │   │   ├── models.py                   ← KPIMetric, AlertRule, Alert, Report
    │   │   ├── schemas.py                  ← Pydantic models
    │   │   ├── service.py                  ← Lógica: calculate_kpi, trigger_alert
    │   │   ├── kpi_calculator.py           ← Cálculo de indicadores
    │   │   ├── alert_engine.py             ← Motor de alertas
    │   │   ├── report_generator.py         ← Generación de reportes
    │   │   ├── repository.py               ← Acceso BD
    │   │   └── router.py                   ← GET /kpis, GET /reports, POST /alerts
    │   │
    │   └── data_pipeline/                  ← Utilidad: Integración de datos
    │       ├── __init__.py
    │       ├── email_parser.py             ← Parser de emails (futuro)
    │       ├── tracking_sync.py            ← Sync de tracking (futuro)
    │       └── scheduler.py                ← Tareas programadas (futuro)
    │
    ├── tests/
    │   ├── __init__.py
    │   ├── conftest.py                     ← Fixtures pytest, configuración de testing
    │   ├── test_inventory/
    │   │   ├── test_stock_reservation.py
    │   │   └── test_low_stock_alert.py
    │   ├── test_shipment/
    │   │   ├── test_carrier_selection.py
    │   │   └── test_order_creation.py
    │   ├── test_return/
    │   │   └── test_return_approval.py
    │   ├── test_integration/
    │   │   └── test_full_order_flow.py
    │   └── fixtures/
    │       ├── inventory.py
    │       ├── shipment.py
    │       ├── return_.py
    │       └── users.py
    │
    └── migrations/                         ← Alembic para versionado de BD
        ├── versions/
        │   ├── 001_initial_schema.py       ← Esquema inicial
        │   ├── 002_add_stock_alert.py      ← Futuras migraciones
        │   └── ...
        ├── env.py                          ← Configuración de Alembic
        ├── script.py.mako                  ← Template de migración
        └── alembic.ini                     ← Configuración de Alembic
```

---

### 8.2 Responsabilidad de cada componente

| Componente          | Ubicación                     | Responsabilidad                                                |
| ------------------- | ----------------------------- | -------------------------------------------------------------- |
| **main.py**         | `src/main.py`                 | Inicializar FastAPI, registrar routers, configurar middlewares |
| **models.py**       | `src/{dominio}/models.py`     | Definiciones SQLAlchemy de tablas (ORM)                        |
| **schemas.py**      | `src/{dominio}/schemas.py`    | Validación Pydantic para entrada/salida de API                 |
| **service.py**      | `src/{dominio}/service.py`    | Lógica de negocio, reglas, orquestación, transacciones         |
| **repository.py**   | `src/{dominio}/repository.py` | Acceso a datos, consultas, mapeo ORM ↔ Python                  |
| **router.py**       | `src/{dominio}/router.py`     | Endpoints HTTP, gestión de solicitudes/respuestas              |
| **settings.py**     | `src/config/settings.py`      | Configuración por ambiente (dev, prod)                         |
| **database.py**     | `src/config/database.py`      | Conexión a BD, sesiones, engine                                |
| **security.py**     | `src/config/security.py`      | Autenticación, generación JWT, roles                           |
| **dependencies.py** | `src/common/dependencies.py`  | Inyección de dependencias FastAPI                              |
| **exceptions.py**   | `src/common/exceptions.py`    | Excepciones personalizadas del dominio                         |
| **middleware**      | `src/middleware/`             | Cross-cutting concerns (logging, CORS, error handling)         |

---

## 9. Responsabilidades de Router, Service, Repository, Model y Schema

### 9.1 Router (Endpoints HTTP)

**Ubicación:** `src/{dominio}/router.py`

**Responsabilidades:**

- Recibir solicitudes HTTP
- Validar que el usuario esté autenticado (JWT válido)
- Validar que el usuario tenga permisos para la operación
- Parsear parámetros de entrada (body, query, path)
- Llamar al Service correspondiente
- Formatear respuesta en JSON
- Manejar excepciones específicas del endpoint

**Ejemplo conceptual:**

```python
@router.post("/orders", response_model=OrderOut)
async def create_order(
    order_in: OrderCreate,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service)
):
    # Verificar autenticación (ya hecha por Depends)
    # Verificar autorización
    if not current_user.has_permission("shipment.create_order"):
        raise HTTPException(status_code=403)

    # Llamar al service
    result = await service.create_order(order_in, current_user)

    # Retornar en formato standarizado
    return OrderOut(**result.dict())
```

---

### 9.2 Service (Lógica de Negocio)

**Ubicación:** `src/{dominio}/service.py`

**Responsabilidades:**

- Implementar reglas de negocio
- Orquestar flujos complejos (ej: crear envío → seleccionar transportista → reservar stock)
- Gestionar transacciones
- Validar invariantes de dominio
- Coordinar entre repositorios si necesario
- Lanzar excepciones de negocio cuando algo viole las reglas

**Ejemplo conceptual:**

```python
class OrderService:
    def __init__(self, order_repo, inventory_repo):
        self.order_repo = order_repo
        self.inventory_repo = inventory_repo

    async def create_order(self, order_in: OrderCreate, user: User) -> Order:
        # Validar reglas de negocio
        if order_in.total_value <= 0:
            raise InvalidOrderError("Order value must be positive")

        # Validar stock (consultando inventory)
        for item in order_in.items:
            stock = self.inventory_repo.get_stock(item.product_id, user.warehouse_id)
            if stock.quantity_available < item.quantity:
                raise InsufficientStockError(f"Only {stock.quantity_available} available")

        # Reservar stock (transacción)
        order = Order(**order_in.dict(), created_by=user.id)
        self.order_repo.save(order)

        for item in order_in.items:
            self.inventory_repo.reserve_stock(item.product_id, item.quantity, user.warehouse_id)

        return order
```

---

### 9.3 Repository (Acceso a Datos)

**Ubicación:** `src/{dominio}/repository.py`

**Responsabilidades:**

- Encapsular acceso a base de datos
- Preparar queries SQL eficientes
- Mapear resultados BD ↔ Python
- Manejar transacciones a bajo nivel (commit, rollback)
- Gestionar índices y optimizaciones

**Ejemplo conceptual:**

```python
class StockRepository:
    def __init__(self, db_session):
        self.db = db_session

    def get_stock(self, product_id: UUID, warehouse_id: UUID) -> Stock:
        return self.db.query(Stock).filter(
            Stock.product_id == product_id,
            Stock.warehouse_id == warehouse_id
        ).first()

    def reserve_stock(self, product_id: UUID, quantity: int, warehouse_id: UUID):
        stock = self.get_stock(product_id, warehouse_id)
        stock.quantity_reserved += quantity
        self.db.commit()
```

---

### 9.4 Model (ORM SQLAlchemy)

**Ubicación:** `src/{dominio}/models.py`

**Responsabilidades:**

- Definir estructura de tablas (columnas, tipos, restricciones)
- Expresar relaciones entre entidades
- Validaciones a nivel de BD (NOT NULL, UNIQUE, CHECK)
- Mapeo de enums a BD

**Ejemplo conceptual:**

```python
class Stock(Base):
    __tablename__ = "stock"

    id = Column(UUID, primary_key=True, default=uuid4)
    product_id = Column(UUID, ForeignKey("products.id"), nullable=False)
    warehouse_id = Column(UUID, ForeignKey("warehouses.id"), nullable=False)
    quantity_available = Column(Integer, nullable=False, default=0, check("quantity_available >= 0"))
    quantity_reserved = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('product_id', 'warehouse_id', name='uq_product_warehouse'),
    )
```

---

### 9.5 Schema (Pydantic)

**Ubicación:** `src/{dominio}/schemas.py`

**Responsabilidades:**

- Validar estructura de datos de entrada
- Generar esquema JSON automático (OpenAPI)
- Transformar datos si es necesario
- Definir esquemas de salida con campos legibles

**Ejemplo conceptual:**

```python
class OrderCreate(BaseModel):
    customer_id: UUID
    items: list[OrderItemCreate]

    @field_validator('items')
    def validate_items(cls, v):
        if not v or len(v) == 0:
            raise ValueError("At least one item required")
        return v

class OrderOut(BaseModel):
    id: UUID
    order_number: str
    total_value: Decimal
    status: str
    created_at: datetime

    class Config:
        from_attributes = True  # mapeo automático desde ORM
```

---

## 10. Diseño de Endpoints REST

### 10.1 Convenciones de API

**Versionado:** `/api/v1` (permitir versiones futuras)
**Formato:** JSON
**Autenticación:** Bearer Token (JWT) en header `Authorization`
**Respuesta base:**

```json
{
  "success": true,
  "data": {
    /* payload */
  },
  "timestamp": "2024-12-28T10:30:00Z"
}
```

---

### 10.2 Endpoints por Dominio

#### **DOMINIO: INVENTORY**

| Método | Ruta                                                  | Descripción                                        | Auth | Permisos                    |
| ------ | ----------------------------------------------------- | -------------------------------------------------- | ---- | --------------------------- |
| GET    | `/api/v1/products`                                    | Listar productos con paginación y filtros          | ✅   | `inventory.read`            |
| POST   | `/api/v1/products`                                    | Crear nuevo producto                               | ✅   | `inventory.create`          |
| GET    | `/api/v1/products/{id}`                               | Obtener detalles de un producto                    | ✅   | `inventory.read`            |
| PUT    | `/api/v1/products/{id}`                               | Actualizar producto                                | ✅   | `inventory.update`          |
| GET    | `/api/v1/stock`                                       | Consultar stock (filtrable por warehouse, product) | ✅   | `inventory.read`            |
| GET    | `/api/v1/stock/search?sku={sku}`                      | Buscar stock por SKU en ambos almacenes            | ✅   | `inventory.read`            |
| POST   | `/api/v1/stock-movements`                             | Registrar movimiento (reserva, entrada, etc.)      | ✅   | `inventory.create_movement` |
| GET    | `/api/v1/stock-movements?product_id=X&warehouse_id=Y` | Histórico de movimientos                           | ✅   | `inventory.read`            |
| GET    | `/api/v1/stock-alerts`                                | Listar alertas de bajo stock                       | ✅   | `inventory.read`            |
| PATCH  | `/api/v1/stock-alerts/{id}`                           | Marcar alerta como reconocida/resuelta             | ✅   | `inventory.update_alert`    |

**Parámetros de consulta:**

- `page=1&limit=20` (paginación)
- `warehouse_id=LAX` (filtro)
- `category=electronics` (filtro)
- `search=PROD-001` (búsqueda en SKU/nombre)

---

#### **DOMINIO: SHIPMENT**

| Método | Ruta                                        | Descripción                                            | Auth | Permisos                |
| ------ | ------------------------------------------- | ------------------------------------------------------ | ---- | ----------------------- |
| POST   | `/api/v1/orders`                            | Crear nuevo pedido                                     | ✅   | `shipment.create_order` |
| GET    | `/api/v1/orders`                            | Listar pedidos (filtrable por estado, customer)        | ✅   | `shipment.read`         |
| GET    | `/api/v1/orders/{id}`                       | Obtener detalles de un pedido                          | ✅   | `shipment.read`         |
| PATCH  | `/api/v1/orders/{id}`                       | Cambiar estado de un pedido                            | ✅   | `shipment.update`       |
| POST   | `/api/v1/shipments`                         | Crear envío (selecciona transportista automáticamente) | ✅   | `shipment.create`       |
| GET    | `/api/v1/shipments`                         | Listar envíos (filtrable por estado, prioridad)        | ✅   | `shipment.read`         |
| GET    | `/api/v1/shipments/{id}`                    | Obtener detalles del envío                             | ✅   | `shipment.read`         |
| PATCH  | `/api/v1/shipments/{id}`                    | Actualizar estado del envío                            | ✅   | `shipment.update`       |
| GET    | `/api/v1/tracking/{tracking_number}`        | Consultar estado de envío (PÚBLICO, sin auth)          | ❌   | —                       |
| GET    | `/api/v1/tracking/{tracking_number}/events` | Eventos de tracking (PÚBLICO)                          | ❌   | —                       |
| GET    | `/api/v1/carriers`                          | Listar transportistas disponibles                      | ✅   | `shipment.read`         |
| GET    | `/api/v1/carriers/performance`              | Dashboard de rendimiento de transportistas             | ✅   | `shipment.read`         |

**Aclaraciones:**

- Endpoints `/tracking/{tracking_number}` son públicos (sin autenticación) para permitir consulta por URL
- No exponen datos personales del remitente, solo información del envío
- El cliente recibe solo: estado, ubicación actual, fecha estimada de entrega

---

#### **DOMINIO: RETURN**

| Método | Ruta                                               | Descripción                                        | Auth | Permisos                   |
| ------ | -------------------------------------------------- | -------------------------------------------------- | ---- | -------------------------- |
| POST   | `/api/v1/returns`                                  | Crear solicitud de devolución                      | ✅   | `return.create`            |
| GET    | `/api/v1/returns`                                  | Listar devoluciones (filtrable por estado, reason) | ✅   | `return.read`              |
| GET    | `/api/v1/returns/{id}`                             | Obtener detalles de devolución                     | ✅   | `return.read`              |
| PATCH  | `/api/v1/returns/{id}`                             | Cambiar estado (ej: de PENDING a APPROVED)         | ✅   | `return.update`            |
| POST   | `/api/v1/returns/{id}/inspections`                 | Registrar inspección del producto                  | ✅   | `return.inspect`           |
| GET    | `/api/v1/returns/{id}/inspections`                 | Obtener inspecciones de una devolución             | ✅   | `return.read`              |
| PATCH  | `/api/v1/returns/{id}/inspections/{inspection_id}` | Actualizar resultado de inspección                 | ✅   | `return.update_inspection` |
| POST   | `/api/v1/returns/{id}/recollect`                   | Programar recogida del producto                    | ✅   | `return.update`            |
| GET    | `/api/v1/returns-analysis`                         | Análisis de devoluciones (dashboard)               | ✅   | `analytics.read`           |

---

#### **DOMINIO: CUSTOMER EXPERIENCE**

| Método | Ruta                            | Descripción                                     | Auth        | Permisos                                      |
| ------ | ------------------------------- | ----------------------------------------------- | ----------- | --------------------------------------------- |
| POST   | `/api/v1/inquiries`             | Crear consulta del cliente (PÚBLICO)            | ❌          | —                                             |
| GET    | `/api/v1/inquiries/{id}`        | Obtener detalles de consulta                    | ⚠️ Token+ID | Cliente propietario o `customer_service.read` |
| GET    | `/api/v1/tickets`               | Listar tickets (filtrable por asignado, estado) | ✅          | `customer_service.read`                       |
| GET    | `/api/v1/tickets/{id}`          | Obtener detalles de ticket                      | ✅          | `customer_service.read`                       |
| POST   | `/api/v1/tickets/{id}/messages` | Agregar mensaje a ticket                        | ✅          | `customer_service.update`                     |
| PATCH  | `/api/v1/tickets/{id}`          | Cambiar estado o prioridad                      | ✅          | `customer_service.update`                     |
| POST   | `/api/v1/tickets/{id}/close`    | Cerrar ticket                                   | ✅          | `customer_service.update`                     |
| GET    | `/api/v1/faq`                   | Listar FAQ (PÚBLICO)                            | ❌          | —                                             |
| GET    | `/api/v1/faq/search?q=tracking` | Buscar en FAQ (PÚBLICO)                         | ❌          | —                                             |

**Aclaraciones:**

- Inquiry es creada por cliente público (sin login)
- Si cliente quiere ver su propia inquiry, genera token temporal o usa email
- Tickets son internos (solo staff)

---

#### **DOMINIO: ANALYTICS & ALERTS**

| Método | Ruta                                                   | Descripción                                              | Auth | Permisos                  |
| ------ | ------------------------------------------------------ | -------------------------------------------------------- | ---- | ------------------------- |
| GET    | `/api/v1/kpis`                                         | Obtener KPIs (filtrable por período, warehouse, country) | ✅   | `analytics.read`          |
| GET    | `/api/v1/kpis/compare?period1=2024-01&period2=2024-02` | Comparar KPIs entre períodos                             | ✅   | `analytics.read`          |
| GET    | `/api/v1/kpis/by-country`                              | KPIs agrupados por país                                  | ✅   | `analytics.read`          |
| GET    | `/api/v1/alerts`                                       | Listar alertas generadas (filtrable por severidad)       | ✅   | `analytics.read`          |
| PATCH  | `/api/v1/alerts/{id}`                                  | Reconocer o resolver una alerta                          | ✅   | `analytics.update_alert`  |
| GET    | `/api/v1/alert-rules`                                  | Listar reglas de alerta                                  | ✅   | `analytics.read`          |
| POST   | `/api/v1/alert-rules`                                  | Crear regla de alerta                                    | ✅   | `analytics.create_rule`   |
| PUT    | `/api/v1/alert-rules/{id}`                             | Actualizar regla de alerta                               | ✅   | `analytics.update_rule`   |
| DELETE | `/api/v1/alert-rules/{id}`                             | Eliminar regla de alerta                                 | ✅   | `analytics.delete_rule`   |
| GET    | `/api/v1/reports`                                      | Listar reportes generados                                | ✅   | `analytics.read`          |
| POST   | `/api/v1/reports`                                      | Generar reporte bajo demanda                             | ✅   | `analytics.create_report` |
| GET    | `/api/v1/reports/{id}/download`                        | Descargar reporte (PDF/Excel)                            | ✅   | `analytics.read`          |

---

#### **MÓDULO: AUTH (Autenticación y Autorización)**

| Método | Ruta                   | Descripción                             | Auth             |
| ------ | ---------------------- | --------------------------------------- | ---------------- |
| POST   | `/api/v1/auth/login`   | Iniciar sesión con email/password       | ❌               |
| POST   | `/api/v1/auth/refresh` | Refrescar JWT token expirado            | ⚠️ Refresh token |
| POST   | `/api/v1/auth/logout`  | Cerrar sesión (invalidar refresh token) | ✅               |
| GET    | `/api/v1/auth/me`      | Obtener datos del usuario autenticado   | ✅               |

---

### 10.3 Respuestas Estándar

**Respuesta exitosa (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid...",
    "name": "...",
    "status": "..."
  },
  "timestamp": "2024-12-28T10:30:00Z"
}
```

**Respuesta con paginación (200):**

```json
{
  "success": true,
  "data": [
    { "id": "...", "name": "..." },
    { "id": "...", "name": "..." }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  },
  "timestamp": "2024-12-28T10:30:00Z"
}
```

**Respuesta de error (4xx/5xx):**

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "No hay stock suficiente para el producto ABC123",
    "details": {
      "product_id": "...",
      "requested": 100,
      "available": 45
    }
  },
  "timestamp": "2024-12-28T10:30:00Z"
}
```

---

### 10.4 Códigos HTTP

| Código | Escenario                                       |
| ------ | ----------------------------------------------- |
| `200`  | OK — Operación exitosa                          |
| `201`  | Created — Recurso creado                        |
| `204`  | No Content — Éxito sin payload                  |
| `400`  | Bad Request — Entrada inválida                  |
| `401`  | Unauthorized — Autenticación requerida          |
| `403`  | Forbidden — Autorización insuficiente           |
| `404`  | Not Found — Recurso no existe                   |
| `409`  | Conflict — Violación de constraints             |
| `422`  | Unprocessable Entity — Validación Pydantic      |
| `429`  | Too Many Requests — Rate limiting               |
| `500`  | Internal Server Error — Excepción no controlada |
| `503`  | Service Unavailable — BD caída                  |

---

## 11. Ejemplo Conceptual: Recorrido de una Solicitud a Través de las Capas

**Escenario:** Cliente B2B crea pedido y sistema selecciona transportista automáticamente.

```
┌─────────────────────────────────────────────────────────────────────┐
│                      FRONTEND (Next.js)                             │
├─────────────────────────────────────────────────────────────────────┤
│  Usuario hace clic en "Create Order" (con items seleccionados)       │
│                          │                                           │
│                          │ POST /api/v1/orders                       │
│                          │ { customer_id, items: [...] }             │
│                          ▼                                           │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    BACKEND (FastAPI)                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  API LAYER (router.py):                                             │
│  ├─ Recibe POST /api/v1/orders                                      │
│  ├─ Extrae Authorization header → JWT token                         │
│  ├─ Valida token (mediante middleware/dependencies)                 │
│  ├─ Verifica user tiene permiso 'shipment.create_order'            │
│  └─ Parsea body como OrderCreate (Pydantic valida)                 │
│                          │                                           │
│                          ▼                                           │
│  SERVICE LAYER (service.py):                                        │
│  ├─ Recibe OrderCreate validado                                     │
│  ├─ Valida reglas de negocio:                                       │
│  │   └─ ¿Existen items? ¿Precios válidos?                           │
│  ├─ Consulta InventoryRepository:                                   │
│  │   └─ ¿Hay stock disponible de cada producto?                     │
│  │   └─ ¿En el warehouse del usuario?                               │
│  ├─ Si algún producto no tiene stock → lanza InsufficientStockError │
│  ├─ Crea entidad Order (domain model)                               │
│  └─ Coordina: Save Order + Reserve Stock (transacción)              │
│                          │                                           │
│                          ▼                                           │
│  REPOSITORY LAYER (repository.py):                                  │
│  ├─ Recibe Order + operación "reserve_stock"                        │
│  ├─ Consulta BD (SQLAlchemy):                                       │
│  │   └─ SELECT * FROM stock WHERE product_id=X, warehouse_id=Y      │
│  ├─ Mapea resultado: ORM Model → Python dict                        │
│  ├─ Valida stock suficiente (double-check)                          │
│  ├─ Actualiza: quantity_reserved += requested                       │
│  ├─ Inserta en orders tabla                                         │
│  ├─ Inserta en order_items tabla (cada línea)                       │
│  ├─ Inserta en inventory_movements (auditoría)                      │
│  └─ Realiza COMMIT de transacción                                   │
│                          │                                           │
│                          ▼                                           │
│  DATABASE (PostgreSQL):                                             │
│  ├─ Tablas actualizadas: orders, order_items, stock, inventory...  │
│  └─ Restricciones ACID garantizan consistencia                     │
│                          │                                           │
│                          ▼                                           │
│  SERVICE LAYER (retorna):                                           │
│  ├─ Recibe Order creado (con ID)                                    │
│  ├─ Consulta ShipmentService.select_carrier():                      │
│  │   ├─ Obtiene productos del Order → peso, destino                 │
│  │   ├─ Consulta disponibilidad de transportistas                   │
│  │   ├─ Calcula scoring: distancia, peso, prioridad, coste          │
│  │   └─ Selecciona carrier óptimo                                   │
│  ├─ Crea Shipment con carrier_id                                    │
│  ├─ Reserva stock (cantidad) del warehouse origin                   │
│  └─ Retorna Order + Shipment al Router                              │
│                          │                                           │
│                          ▼                                           │
│  API LAYER (router.py):                                             │
│  ├─ Recibe Order + Shipment del Service                             │
│  ├─ Mapea ORM Models → Pydantic schemas (OrderOut, ShipmentOut)    │
│  ├─ Enriquece respuesta con datos relacionados (Carrier info)       │
│  ├─ Serializa a JSON                                                │
│  └─ Retorna HTTP 201 Created                                        │
│                          │                                           │
│                          ▼                                           │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                               │
├─────────────────────────────────────────────────────────────────────┤
│  Recibe respuesta 201:                                              │
│  {                                                                   │
│    "success": true,                                                 │
│    "data": {                                                        │
│      "order_id": "uuid-12345",                                      │
│      "tracking_number": "TRACKXYZ789",                              │
│      "carrier": "FedEx",                                            │
│      "estimated_delivery": "2024-12-30",                            │
│      "cost": 29.99                                                  │
│    }                                                                │
│  }                                                                   │
│                                                                     │
│  Usuario ve confirmación en pantalla ✓                              │
│  Frontend refresca listado de órdenes                               │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Validaciones y lógica en cada capa:**

| Capa             | Qué valida                                            |
| ---------------- | ----------------------------------------------------- |
| **API (Router)** | ✓ Formato JSON ✓ Autenticación ✓ Autorización         |
| **Service**      | ✓ Stock disponible ✓ Reglas de negocio ✓ Orquestación |
| **Repository**   | ✓ Consultas eficientes ✓ Integridad referencial       |
| **Database**     | ✓ NOT NULL ✓ UNIQUE ✓ FK constraints ✓ ACID           |

---

## 12. Comunicación Frontend-Backend mediante REST y JSON

### 12.1 Arquitectura de comunicación

**Protocolo:** API REST sobre HTTP/HTTPS  
**Formato:** JSON  
**Versionado:** `/api/v1` (permitir v2 en futuro)  
**Ubicación de API:** Backend FastAPI en `services/trackflow-backend`  
**Ubicación de Frontend:** Aplicaciones Next.js en `uis/`

**Independencia en monorepo:**

```
monorepo/
├── uis/
│   ├── website/                    ← Sitio corporativo (Hito 1, estático)
│   ├── talent-pipeline-tracker/    ← Panel de personas (Hito 3, consume API externa academia)
│   └── [future-apps]/              ← Futuras apps, consumirán backend propio
│
├── services/
│   ├── trackflow-backend/          ← Backend centralizado (Hito 5 futuro)
│   └── [other-services]/           ← Otros servicios en el futuro
```

**Independencia de despliegue:**

- Frontend puede desplegar sin esperar backend
- Backend puede desarrollarse sin esperar UI
- APIs claramente documentadas (OpenAPI/Swagger)
- Versiones de API explícitas

---

### 12.2 Configuración de cliente HTTP

**En Next.js** (`uis/{app}/lib/api.ts`):

```typescript
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
let accessToken: string | null = null; // Almacenado en memoria

export async function apiCall(endpoint: string, options: RequestInit = {}) {
  const token = accessToken; // Token en memoria

  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new APIError(response.status, error);
  }

  return response.json();
}
```

---

### 12.3 Gestión de Autenticación (JWT)

**Estrategia seleccionada: JWT (JSON Web Tokens)**

**¿Por qué JWT?**

- ✅ Stateless (backend no guarda sesiones)
- ✅ Funciona bien con frontend y backend separados
- ✅ Mejor escalabilidad
- ✅ Móvil-friendly
- ⚠️ Requiere HTTPS en producción

**Flujo de autenticación:**

```
Frontend (Next.js)                    Backend (FastAPI)
     │                                      │
     │── POST /auth/login ──────────────────→│
     │   { email, password }                 │
     │                            Validar credenciales
     │                                      │
     │←─ 200 OK ───────────────────────────── │
     │   {                                   │
     │     access_token: "eyJhbGc...",       │
     │     refresh_token: "eyJhbGc...",      │
     │     expires_in: 3600,                 │
     │     token_type: "Bearer"              │
     │   }                                   │
     │                                      │
     │ [Guardar access_token en memoria (variable JS)]
     │ [Guardar refresh_token en HttpOnly cookie]
     │                                      │
     │── GET /api/v1/products ───────────────→│
     │   Headers: {                          │
     │     Authorization: "Bearer eyJhbGc..."│
     │   }                                   │
     │                           Validar JWT
     │                                      │
     │←─ 200 OK ───────────────────────────── │
     │   { data: [...], ... }                │
```

**Almacenamiento de tokens — Estrategia propuesta:**

| Token           | Almacenamiento                           | Duración | Propósito              |
| --------------- | ---------------------------------------- | -------- | ---------------------- |
| `access_token`  | Memoria del navegador (variable JS)      | 1 hora   | Usar en cada solicitud |
| `refresh_token` | HttpOnly cookie, Secure, SameSite=Strict | 7 días   | Renovar access_token   |

**Protección contra ataques:**

- **XSS (Cross-Site Scripting):** `refresh_token` en HttpOnly cookie previene acceso desde JavaScript malicioso. `access_token` en memoria se pierde si la pestaña se cierra, limitando exposición.
- **CSRF (Cross-Site Request Forgery):** HttpOnly + SameSite=Strict previene inyección de cookies en solicitudes cross-site.
- **Revocación de sesiones:** Invalidar `refresh_token` en BD revoca todas las sesiones del usuario.
- **Renovación:** Cliente envía `refresh_token` → Backend valida → genera nuevo `access_token` → continúa operación.

**Limitaciones y consideraciones:**

- Si el navegador se cierra, `access_token` en memoria se pierda; usuario debe re-autenticarse. Esta es una limitación aceptable para seguridad.
- `refresh_token` persiste en cookie hasta expiración, permitiendo "silent refresh" sin intervención del usuario.
- En caso de compromiso del servidor, `refresh_token` debe ser rotado y todos los tokens existentes invalidados.
- Esta estrategia es compatible con aplicaciones monopágina (SPA) y requiere HTTPS en producción.

---

### 12.4 Validación de JWT en FastAPI

```python
# src/config/security.py
from fastapi.security import HTTPBearer, HTTPAuthenticationCredentials
from jose import jwt, JWTError

security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthenticationCredentials = Depends(security)) -> User:
    token = credentials.credentials
    try:
        payload = jwt.decode(
            token,
            os.getenv("JWT_SECRET_KEY"),
            algorithms=["HS256"]
        )
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")

        # Consultar usuario en BD
        user = db.query(User).filter(User.id == user_id).first()
        if not user or not user.is_active:
            raise HTTPException(status_code=401, detail="User not found or inactive")

        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Token expired or invalid")
```

---

### 12.5 Manejo de errores

**Códigos HTTP definidos:**

| Código | Escenario                     | Acción del cliente               |
| ------ | ----------------------------- | -------------------------------- |
| `200`  | Éxito                         | Procesar datos                   |
| `201`  | Creado                        | Procesar datos, actualizar lista |
| `400`  | Entrada inválida              | Mostrar errores de validación    |
| `401`  | No autenticado                | Redirigir a login                |
| `403`  | Autorización insuficiente     | Mostrar "Acceso denegado"        |
| `404`  | Recurso no existe             | Mostrar "No encontrado"          |
| `409`  | Conflicto (ej: SKU duplicado) | Mostrar error de constraint      |
| `422`  | Validación Pydantic           | Mostrar errores de campo         |
| `429`  | Rate limit                    | Esperar y reintentar             |
| `500`  | Error del servidor            | Mostrar "Error interno"          |
| `503`  | Servicio no disponible        | Mostrar "Servicio offline"       |

**Ejemplo de manejo en Next.js:**

```typescript
try {
  const response = await apiCall("/orders", { method: "POST", body });
  setSuccess(true);
  setTimeout(() => router.push("/orders"), 2000);
} catch (error) {
  if (error instanceof APIError) {
    if (error.status === 401) {
      // Token expirado → refrescar o redirigir a login
      redirect("/login");
    } else if (error.status === 422) {
      // Errores de validación
      setValidationErrors(error.details);
    } else if (error.status === 403) {
      // Sin permiso
      setError("No tienes permiso para esta acción");
    } else {
      // Error genérico
      setError(error.message);
    }
  }
}
```

---

## 13. Variables de Entorno, CORS, Autenticación, Autorización y Gestión de Errores

### 13.1 Variables de entorno

**Backend** (`services/trackflow-backend/.env`):

```env
# Base de datos
DATABASE_URL=postgresql://user:password@localhost:5432/trackflow_dev

# JWT
JWT_SECRET_KEY=your-secret-key-min-32-chars-generated-securely
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=1
REFRESH_TOKEN_EXPIRATION_DAYS=7

# Aplicación
APP_NAME=TrackFlow Backend
APP_VERSION=0.1.0
ENV=development
DEBUG=true
LOG_LEVEL=INFO

# CORS (orígenes permitidos)
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:8080

# Email (futuro)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@trackflow.com
SMTP_PASSWORD=***

# Transportistas (futuro)
UPS_API_KEY=***
FEDEX_API_KEY=***
```

**Frontend** (`uis/{app}/.env.local`):

```env
# API URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Versión de app
NEXT_PUBLIC_VERSION=0.1.0
```

**Nunca comitear `.env` — usar `.env.example` como plantilla**

---

### 13.2 Configuración de CORS

**En FastAPI** (`src/config/settings.py` y `src/main.py`):

```python
from fastapi.middleware.cors import CORSMiddleware

# Configuración separada por ambiente
if os.getenv("ENV") == "production":
    ALLOWED_ORIGINS = [
        "https://app.trackflow.com",
        "https://dashboard.trackflow.com",
    ]
else:
    ALLOWED_ORIGINS = [
        "http://localhost:3000",    # Next.js local
        "http://localhost:3001",    # Next.js alt
        "http://localhost:8080",    # Otra app
    ]

# Aplicar middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,         # Permitir cookies HttpOnly
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
    max_age=600,                    # 10 minutos de preflight cache
)
```

**Aclaración:** CORS **no es autenticación ni autorización**. Solo controla qué navegadores pueden hacer solicitudes. Toda solicitud debe validar JWT.

---

### 13.3 Autorización basada en roles (RBAC)

**Matriz de roles y permisos:**

| Rol                  | Descripción                | Permisos principales                                            |
| -------------------- | -------------------------- | --------------------------------------------------------------- |
| `warehouse_operator` | Operario de almacén        | Ver productos, consultar stock, registrar movimientos           |
| `warehouse_manager`  | Responsable de almacén     | Todo warehouse_operator + crear productos, aprobar devoluciones |
| `customer_service`   | Agente de atención         | Ver inquiries, crear/gestionar tickets, ver FAQ                 |
| `manager`            | Responsable de operaciones | Acceso a todos los datos y operaciones (excepto admin)          |
| `executive`          | Dirección ejecutiva        | Acceso de solo lectura a dashboards de KPIs, alertas, reportes  |
| `admin`              | Administrador del sistema  | Acceso total + gestionar usuarios, roles, configuración         |
| `system`             | Tareas automáticas         | Usado por scheduler, integraciones automatizadas                |

**Validación de permisos en endpoints:**

```python
# Usando decoradores
@router.post("/orders", response_model=OrderOut)
async def create_order(
    order_in: OrderCreate,
    current_user: User = Depends(get_current_user),
):
    # Verificar permiso específico
    if not current_user.has_permission("shipment.create_order"):
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    # Verificar restricción por warehouse (si aplica)
    if current_user.warehouse_id and current_user.warehouse_id != order_in.warehouse_id:
        raise HTTPException(status_code=403, detail="Cannot access other warehouses")

    # ... resto de lógica
```

**Restricciones por contexto:**

- **warehouse_operator:** Solo puede ver/modificar su almacén
- **warehouse_manager:** Puede ver ambos almacenes si lo necesita
- **executive:** Puede ver datos agregados de ambos países
- **customer_service:** Solo puede ver tickets asignados o sin asignar

---

### 13.4 Gestión de errores

**Excepciones personalizadas** (`src/common/exceptions.py`):

```python
class TrackFlowError(Exception):
    """Base para errores de negocio"""
    pass

class InsufficientStockError(TrackFlowError):
    code = "INSUFFICIENT_STOCK"

class DuplicateSKUError(TrackFlowError):
    code = "DUPLICATE_SKU"

class UnauthorizedAccessError(TrackFlowError):
    code = "UNAUTHORIZED_ACCESS"
```

**Global Exception Handler** (`src/middleware/error_handler.py`):

```python
@app.exception_handler(TrackFlowError)
async def trackflow_error_handler(request, exc):
    return JSONResponse(
        status_code=400,
        content={
            "success": False,
            "error": {
                "code": exc.code,
                "message": str(exc),
                "details": getattr(exc, 'details', {})
            },
            "timestamp": datetime.utcnow().isoformat()
        }
    )

@app.exception_handler(Exception)
async def generic_error_handler(request, exc):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "Internal server error",
            },
            "timestamp": datetime.utcnow().isoformat()
        }
    )
```

---

## 14. Diferencias entre Desarrollo y Producción

| Aspecto            | Desarrollo                          | Producción                                     |
| ------------------ | ----------------------------------- | ---------------------------------------------- |
| **HTTPS**          | ❌ HTTP (localhost)                 | ✅ HTTPS obligatorio                           |
| **DEBUG**          | ✅ True (stack traces)              | ❌ False (información mínima)                  |
| **BD**             | Local PostgreSQL o SQLite           | PostgreSQL managed (RDS/Azure/Google)          |
| **JWT Secret**     | Secreto débil local ("debug")       | Secreto fuerte (256-bit, variables de entorno) |
| **CORS Origins**   | localhost:3000, localhost:3001, ... | app.trackflow.com, dashboard.trackflow.com     |
| **Logs**           | Console                             | ELK / CloudWatch / Stackdriver                 |
| **Rate Limiting**  | Deshabilitado                       | Habilitado (100 req/min por IP)                |
| **Email**          | Mock (no envía)                     | SMTP real                                      |
| **Tracking Sync**  | Manual (endpoint de prueba)         | Automático cada 15 min (futuro)                |
| **Cache**          | Deshabilitado                       | Redis (futuro)                                 |
| **Monitorización** | Logs locales                        | Datadog / New Relic / Prometheus               |
| **Backups**        | Manuales                            | Automáticos diarios                            |

---

## 15. Riesgos Técnicos

### 15.1 Riesgo 1: Inconsistencia de Stock entre Almacenes

| Aspecto                      | Descripción                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Riesgo**                   | Stock de un producto está de 10 unidades en LAX y 5 en ZGZ. Cliente A reserva 8 en LAX, cliente B reserva 6 en ZGZ. Ambas reservas se aceptan porque consultan almacenes separados (si no hay sincronización). Total comprometido: 14, disponible: 15. Sistema cree que todo está OK, pero cuando llega el picking, no hay stock.                                                                                    |
| **Causa**                    | Falta de sincronización en tiempo real entre dos sistemas SGA diferentes (LAX y ZGZ). Las reservas no se coordininan. Consultas a BD sin transacción ACID.                                                                                                                                                                                                                                                           |
| **Consecuencia**             | Sobreventa, envíos parciales, clientes insatisfechos, multas por SLA incumplido. Dificultad para rastrear dónde se perdió la unidad. Frustración operativa.                                                                                                                                                                                                                                                          |
| **Estrategia de Prevención** | ✅ **Transacciones ACID en PostgreSQL centralizado.** Todas las reservas actualizan la misma tabla Stock con LOCK FOR UPDATE. ✅ Consultar stock total (LAX + ZGZ) antes de reservar. ✅ Test de concurrencia: simular 100 clientes reservando simultáneamente del mismo SKU. ✅ Alertas automáticas si stock reservado > stock total. ✅ Recuentos físicos periódicos (semanal/mensual) para detectar desviaciones. |

---

### 15.2 Riesgo 2: Pérdida o Desfase de Datos de Tracking de Transportista

| Aspecto                      | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Riesgo**                   | Envío está en tránsito. Sistema pide tracking a UPS. UPS responde "Delivery attempted - left with neighbor". Guardamos evento. Cliente ve status en tracking público. Pero luego UPS actualiza: "Returned to sender" y nosotros no nos enteramos porque sync falló o fue manual. Cliente ve status antiguo y va a buscar a casa del vecino (situación incómoda).                                                                                                                                                                                                              |
| **Causa**                    | Sync manual de tracking (si falla, no hay reintento). API de UPS fuera o timeout. Lógica de reintento débil. No hay verificación de estado anterior vs. estado nuevo.                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Consecuencia**             | Información desactualizada al cliente, reclamaciones, satisfacción baja. Riesgo de devoluciones no detectadas. Duplicación de trabajo (cliente llama preocupado).                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Estrategia de Prevención** | ✅ **Sync programado de tracking cada 15 minutos** (futuro: APScheduler o Celery beat). ✅ Si falla, reintentar con backoff exponencial (1 min, 2 min, 4 min, luego detener). ✅ Logs detallados: qué se trajo, qué cambió, qué error si hay. ✅ Validar que eventos nuevos no violen el workflow (ej: no pasar de "Delivered" a "In Transit"). ✅ Monitorización con alertas si sync lleva >5 minutos o falla 3+ veces. ✅ Testing: simular timeouts y fallos parciales de API transportista. ✅ Dashboard interno de "Shipments with stale tracking" (actualización > 24h). |

---

### 15.3 Riesgo 3: Acoplamiento de Reglas de Negocio entre Dominios

| Aspecto                      | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Riesgo**                   | Motor de selección de transportista necesita datos de Inventory (peso del envío). Motor de aprobación de devoluciones necesita datos de Shipment (destinatario original). Si un dominio cambia su modelo, el otro rompe. Ejemplos: cambiar peso de Float a Decimal, renombrar "carrier_id" a "transport_id", agregar nuevo campo requerido.                                                                                                                                                                                                                                                                       |
| **Causa**                    | Falta de abstracciones entre dominios. DTOs que mezclan modelos de distintos dominios. Services que directamente acceden a modelos de otros dominios.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Consecuencia**             | Cambios simples en un dominio causan cascadas de cambios en otros. Mayor riesgo de bugs. Difícil escalar (si mañana hay microservicios, está todo acoplado). Deuda técnica rápida.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Estrategia de Prevención** | ✅ **Separación clara de responsabilidades entre dominios.** Cada dominio tiene su propio models.py y schemas.py. ✅ Si Shipment necesita datos de Inventory, usa un **Data Transfer Object (DTO) mínimo** definido en común/. ✅ No pasar modelos SQLAlchemy entre dominios, usar schemas Pydantic. ✅ Versionado de schemas: si cambias Inventory.weight, creas v1.1 manteniendo backward compatibility. ✅ Tests de integración entre dominios: verificar que si Inventory cambia, Shipment sigue funcionando. ✅ API contracts documentados (OpenAPI). ✅ Code review enfocado en dependencias entre módulos. |

---

### 15.4 Riesgo 4: Exposición de Autenticación Débil o Configuración CORS Incorrecta

| Aspecto                      | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Riesgo**                   | CORS está abierto a `"*"` (cualquier origen puede acceder). JWT secret es "password123" guardado en código. Token no tiene expiración. Script malicioso en http://malicious-site.com puede acceder a datos de clientes (inventario, tracking, devoluciones).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Causa**                    | Configuración por defecto insegura. JWT secret débil o compartido en repositorio. No validar audience del token. Expiración no configurada. No usar HTTPS.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Consecuencia**             | Acceso no autorizado a datos sensibles (inventario, tracking, devoluciones). Fraude, robo de datos, violación de privacidad. Incumplimiento de GDPR/SOC2. Reputación dañada. Demandas de clientes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Estrategia de Prevención** | ✅ **CORS restrictivo:** permitir solo orígenes conocidos (app.trackflow.com, dashboard.trackflow.com). Nunca `"*"`. ✅ **JWT secret fuerte:** mínimo 32 caracteres aleatorios, generado con `secrets.token_urlsafe()`. ✅ Guardar secrets en variables de entorno, NUNCA en código. ✅ **Expiración de tokens:** access_token 1 hora, refresh_token 7 días. ✅ **HttpOnly cookies para refresh_token:** protege contra XSS. ✅ **HTTPS obligatorio en producción:** Secure + SameSite flags en cookies. ✅ Testing: intentar acceder desde origen no permitido, verificar que falla. ✅ Auditoría regular de tokens (logs de login, logout, refresh). ✅ Rotación de JWT secret cada 90 días (con período de gracia). ✅ Validar que no hay tokens en git history. ✅ Usar secret manager (AWS Secrets Manager, etc.) en producción. |

---

### 15.5 Riesgo 5: Rendimiento de Consultas en Reportes Ejecutivos y Dashboards

| Aspecto                      | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Riesgo**                   | Dashboard ejecutivo carga "KPIs de ambos países para esta semana". Query SELECT SUM(shipments.value) FROM shipments JOIN orders ... GROUP BY country hace full table scan de 10M filas de Shipment. Tarda 30 segundos. Frontend timeout, usuario ve error. Thomas (CEO) espera el dashboard para su reunión de 10:00 y no llega.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Causa**                    | Sin índices en columnas frecuentes (created_at, country). Falta de materialized views para KPIs. No hay caché. Query N+1 (si obtiene 100 shipments, hace 100 queries de order). Falta de agregación previa.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Consecuencia**             | Dashboard ejecutivo lento e inusable. Retraso en toma de decisiones. Mala experiencia de usuario. Backend saturado por queries caras. Frustración ejecutiva.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Estrategia de Prevención** | ✅ **Índices estratégicos en BD:** (created_at, country), (shipment.status), (product.warehouse_id). ✅ Usar EXPLAIN ANALYZE en PostgreSQL para identificar queries lentas. ✅ **Eager loading en SQLAlchemy:** `joinedload(Shipment.order)` para evitar N+1. ✅ **Materialized views para KPIs:** tabla pre-calculada que se actualiza nightly (o cada hora). Query a MV: milisegundos. ✅ **Caché en Redis (futuro):** KPIs actuales guardados en caché, invalidar si hay cambio. ✅ **Paginación en listados:** no traer 10M filas, paginar por defecto. ✅ **Testing de rendimiento:** con dataset realista (1-10M filas), medir tiempo de query bajo carga. ✅ **Monitorización:** logs de queries lentas (>1s), alertas si promedio excede umbral. ✅ **Vistas separadas:** dashboard ejecutivo usa MV (rápido), reportes detallados usan queries normales (más precisas, menos frecuentes). |

---

### 15.6 Tabla resumen de riesgos

| #   | Riesgo                             | Causa                                     | Consecuencia                                          | Prevención                                                    |
| --- | ---------------------------------- | ----------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Inconsistencia de stock            | Falta de sincronización entre almacenes   | Sobreventa, insatisfacción cliente                    | ✅ Transacciones ACID centralizadas, testing de concurrencia  |
| 2   | Tracking desactualizado            | Sync manual o fallos no reintenados       | Información incorrecta al cliente                     | ✅ Sync automático cada 15 min, reintento exponencial, logs   |
| 3   | Acoplamiento entre dominios        | Falta de separación de responsabilidades  | Cambios en cascada, dificultad de escalado            | ✅ DTOs separados, no pasar modelos entre dominios, testing   |
| 4   | Autenticación débil / CORS abierto | Configuración insegura, secrets en código | Acceso no autorizado, fraude, violación de privacidad | ✅ CORS restrictivo, JWT fuerte, secrets en env, HTTPS        |
| 5   | Rendimiento de reportes            | Sin índices, query N+1, falta de caché    | Dashboard lento, decisiones retrasadas                | ✅ Índices, eager loading, materialized views, caché (futuro) |

---

## 16. Decisiones Arquitectónicas Finales, Alcance Inicial Recomendado y Evolución Futura

### 16.1 Resumen de decisiones arquitectónicas

**Decisiones Aprobadas:**

✅ **Arquitectura:** Por capas organizada por dominios  
✅ **Monolito:** Modular y escalable, preparado para futuro crecimiento  
✅ **Stack:** Python + FastAPI + PostgreSQL + SQLAlchemy + Pydantic  
✅ **Frontend:** Next.js (para apps que lo requieran)  
✅ **API:** REST versionada en `/api/v1`  
✅ **Autenticación:** JWT tokens con refresh tokens en HttpOnly cookies  
✅ **Autorización:** RBAC (Role-Based Access Control) con permisos granulares  
✅ **Documentación API:** OpenAPI/Swagger generado automáticamente  
✅ **Dependencias:** Gestionadas con `uv` y versionadas en `uv.lock`  
✅ **Migraciones BD:** Alembic para versionado y trazabilidad  
✅ **Independencia:** Frontend y backend separados dentro del monorepo

---

### 16.2 Tecnologías propuestas (sin instalar aún)

| Componente                  | Tecnología      | Versión Mínima | Justificación                                        |
| --------------------------- | --------------- | -------------- | ---------------------------------------------------- |
| **Framework Backend**       | FastAPI         | 0.104+         | Moderno, rápido, type hints, OpenAPI automático      |
| **Lenguaje**                | Python          | 3.11+          | Existente en TrackFlow, equipo familiarizado         |
| **ORM**                     | SQLAlchemy      | 2.0+           | Maduro, flexible, soporta transacciones complejas    |
| **Base de datos**           | PostgreSQL      | 14+            | Relacional, ACID, índices, escalable                 |
| **Validación**              | Pydantic        | 2.0+           | Integrado con FastAPI, validación rigurosa           |
| **Migraciones**             | Alembic         | 1.12+          | Control de versiones de BD, reversible               |
| **Testing**                 | pytest          | 7.0+           | Estándar de facto en Python, fixtures, fácil mocking |
| **Autenticación**           | PyJWT + passlib | 3.3.0 / 1.7.4  | JWT tokens, hashing seguro                           |
| **Gestión de dependencias** | uv              | latest         | Rápido, determinístico, compatible con pip           |
| **Servidor ASGI**           | Uvicorn         | 0.24+          | Servidor ASGI estándar para FastAPI                  |

---

### 16.3 Alcance funcional recomendado (MVP - Fase 1)

**Mínimo viable para que TrackFlow comience operaciones:**

#### **Dominio: Inventory (Completo)**

- ✅ Crear/editar/listar productos
- ✅ Consultar stock global (ambos almacenes)
- ✅ Registrar movimientos de stock (entrada, salida, reserva)
- ✅ Alertas de stock bajo
- ⏳ Parser de email: aplazar a fase 1.5

#### **Dominio: Shipment (Completo)**

- ✅ Crear pedidos (manual via API)
- ✅ Crear envíos con selección automática de transportista
- ✅ Consultar tracking público (sin autenticación)
- ⏳ Sync automático de tracking: aplazar a fase 1.5 (prioritario)
- ⏳ Integración real con APIs transportistas: aplazar a fase 2

#### **Dominio: Return (Básico)**

- ✅ Solicitar devolución
- ✅ Motor de aprobación automática (reglas básicas)
- ✅ Inspección manual (registrar estado)
- ⏳ Clasificación por IA: aplazar a fase 2

#### **Dominio: CX (Básico)**

- ✅ Crear consultas públicamente
- ✅ Respuestas automáticas para tracking
- ✅ FAQ básica
- ⏳ Sistema de tickets avanzado: aplazar a fase 1.5

#### **Dominio: Analytics (Básico)**

- ✅ Cálculo básico de KPIs (pedidos, entregas, devoluciones)
- ✅ Dashboard con KPIs por país
- ⏳ Alertas automáticas: aplazar a fase 1.5
- ⏳ Reportes programados: aplazar a fase 2

#### **Módulo: Auth (Completo)**

- ✅ Login con email/password
- ✅ JWT tokens y refresh tokens
- ✅ RBAC con 7 roles básicos
- ✅ Logout

**Alcance MVP:** Backend centralizado con 5 dominios funcionales, autenticación JWT, RBAC y endpoints REST básicos (ver sección 16.3).

---

### 16.4 Funcionalidades explícitamente fuera del MVP

**Aplazadas hasta tener necesidad real:**

❌ Microservicios o arquitectura distribuida  
❌ Redis o caché distribuido  
❌ Celery o colas de tareas  
❌ Kafka o event streaming  
❌ APScheduler o scheduling avanzado  
❌ GraphQL como alternativa a REST  
❌ WebSockets para notificaciones en tiempo real  
❌ Integraciones reales con transportistas (APIs simuladas)  
❌ Automatizaciones avanzadas de correo electrónico  
❌ Clasificación mediante IA o ML  
❌ RAG o búsqueda semántica  
❌ Infraestructura cloud adicional (CDN, load balancers)  
❌ Sistemas avanzados de monitorización (Datadog, New Relic)  
❌ Multi-idioma en respuestas automáticas (iniciar solo con inglés)  
❌ OAuth2 con Google/Microsoft  
❌ Autenticación de dos factores  
❌ Auditoría granular de cambios

---

### 16.5 Roadmap de evolución

**Fase 1 (MVP):** Backend centralizado con 5 dominios funcionales

- Endpoints REST para Inventory, Shipment, Return, CX y Analytics
- Autenticación JWT y RBAC
- Modelo de datos con 23 entidades
- Validación y error handling

**Fase 1.5 (Mejoras operativas):** Funcionalidades complementarias

- Sync automático de tracking desde transportistas
- Sistema de tickets avanzado
- Alertas automáticas configurables
- Reportes programados (PDF)

**Fase 2 (IA y análisis):** Capacidades inteligentes

- Asistente ejecutivo de IA (consultas en lenguaje natural sobre KPIs)
- Clasificación de devoluciones por ML
- Análisis de patrones y anomalías
- Recomendaciones de transportista mejoradas

**Fase 3+ (Escalabilidad):** Evolución arquitectónica

- Microservicios: considerar cuando la complejidad operativa lo justifique
- GraphQL como alternativa a REST para dashboards específicos
- Sistema de colas (Celery) para operaciones asincrónicas pesadas
- Caché distribuido (Redis) para datos de acceso frecuente
- Portal móvil nativo para operarios
- Integración con ERP legacy o sistemas existentes

---

### 16.6 Dependencias de ejercicios anteriores

**Sitio Web Corporativo (Hito 1):**

- Ubicación: `uis/website/`
- Estado: Completado y integrado en main
- Cambios requeridos: Ninguno — mantener como está

**Task Automation (Hito 2):**

- Ubicación: `packages/task-automation/`
- Estado: Implementado en rama feature/domain-models
- Cambios requeridos: Ninguno — mantener como referencia de domain models

**Talent Pipeline Tracker (Hito 3):**

- Ubicación: `uis/talent-pipeline-tracker/`
- Estado: Implementado, consume API externa de academia
- Cambios requeridos: Ninguno — mantener como está
- **Aclaración importante:** Este frontend consumirá la API compartida de la academia durante el Hito 3. Cuando el backend TrackFlow esté listo (futuro), podría migrar a consumir ese backend, pero **NO es parte de este ejercicio**. El TPC seguirá siendo una aplicación interna que consume APIs externas mientras sea necesario.

---

## 17. Conclusión

Esta propuesta de arquitectura del backend de TrackFlow proporciona:

✅ **Análisis empresarial riguroso** — Problemas de TrackFlow mapeados a funcionalidades del backend  
✅ **Comparación de arquitecturas** — Por qué Capas > MVC/Hexagonal/Serverless para este caso  
✅ **Modelo de datos completo** — 5 dominios, 23 entidades, relaciones y restricciones definidas  
✅ **Estructura clara** — Separación por capas y dominios en FastAPI  
✅ **Diseño REST extenso** — 54+ endpoints organizados por dominio con RBAC  
✅ **Comunicación bien definida** — JWT, CORS, error handling, variables de entorno  
✅ **Riesgos técnicos identificados** — 5 riesgos concretos con estrategias de mitigación  
✅ **Hoja de ruta clara** — Fase 1 (MVP), mejoras operativas, inteligencia y escalabilidad evolutiva

**Propósito de esta propuesta:**

Esta arquitectura constituye el fundamento académico y técnico para un futuro hito de implementación del backend de TrackFlow. Las decisiones, entidades, endpoints y componentes aquí descritos son recomendaciones basadas en análisis riguroso de las necesidades empresariales y mejores prácticas de arquitectura de software.

Cualquier implementación futura podrá adaptar, refinar o descartar elementos de esta propuesta según necesidades reales verificadas, límites técnicos encontrados, o cambios en la estrategia empresarial.

---

**Documento completado:** 2026-12-28  
**Versión:** 1.0  
**Estado:** Propuesta consolidada para aprobación y futura implementación  
**Restricción de alcance:** Este documento es de **diseño y propuesta arquitectónica solamente**. No incluye especificaciones de implementación, plan de desarrollo, lista de tareas, instalación de dependencias, ni cambios a código existente.
