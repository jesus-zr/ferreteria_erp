# Base de Datos — Ferretería ERP

## Descripción

Este directorio contiene la documentación y el esquema de la base de datos utilizada por **Ferretería ERP**, un proyecto universitario full-stack orientado a la gestión del inventario de una ferretería.

La base de datos permite gestionar:

* Productos.
* Categorías.
* Proveedores.
* Zonas y ubicaciones de almacén.
* Entradas de inventario.
* Salidas de inventario.
* Movimientos de stock.
* Alertas de stock.
* Usuarios y roles.
* Configuración general de la empresa.

El archivo `ferreteria_erp_schema.sql` contiene únicamente la **estructura de la base de datos**. No incluye los registros utilizados durante el desarrollo.

---

## Tecnologías

* **Sistema gestor:** PostgreSQL
* **Versión utilizada durante el desarrollo:** PostgreSQL 18.4
* **Base de datos:** `ferreteria_erp`
* **Esquema:** `public`
* **Codificación:** UTF-8

---

## Estructura del directorio

```text
docs/
└── database/
    ├── README.md
    └── ferreteria_erp_schema.sql
```

### `README.md`

Contiene la documentación técnica de la base de datos, incluyendo su estructura, tablas, relaciones e instrucciones de instalación.

### `ferreteria_erp_schema.sql`

Contiene la definición SQL necesaria para crear las tablas, secuencias, restricciones, índices y relaciones de la base de datos.

El archivo no contiene datos.

---

# Instalación de la base de datos

## Requisitos

Antes de realizar la importación es necesario contar con:

* PostgreSQL instalado.
* Cliente `psql` disponible desde la terminal.
* Usuario de PostgreSQL con permisos para crear bases de datos.
* El archivo `ferreteria_erp_schema.sql`.

Los siguientes ejemplos utilizan el usuario administrativo `postgres`.

---

## 1. Crear la base de datos

Desde PowerShell, CMD o una terminal:

```bash
createdb -U postgres ferreteria_erp
```

Se solicitará la contraseña del usuario `postgres` si la autenticación del servidor lo requiere.

También es posible crearla entrando primero a PostgreSQL:

```bash
psql -U postgres
```

Y posteriormente:

```sql
CREATE DATABASE ferreteria_erp;
```

Para salir:

```sql
\q
```

> Si la base de datos `ferreteria_erp` ya existe, no es necesario volver a crearla.

---

## 2. Importar el esquema

Ubicarse en:

```text
docs/database/
```

y ejecutar:

```bash
psql -U postgres -d ferreteria_erp -f ferreteria_erp_schema.sql
```

Desde la raíz del proyecto también se puede ejecutar:

```bash
psql -U postgres -d ferreteria_erp -f "./docs/database/ferreteria_erp_schema.sql"
```

En PowerShell:

```powershell
psql -U postgres -d ferreteria_erp -f ".\docs\database\ferreteria_erp_schema.sql"
```

El proceso creará automáticamente:

* Tipos enumerados.
* Tablas.
* Secuencias.
* Claves primarias.
* Restricciones `UNIQUE`.
* Índices.
* Claves foráneas.
* Relaciones entre tablas.

La importación no agrega los registros utilizados durante el desarrollo.

---

## 3. Verificar la importación

Conectarse a la base:

```bash
psql -U postgres -d ferreteria_erp
```

Listar las tablas:

```sql
\dt
```

Se deberán mostrar las tablas correspondientes al esquema `public`.

Para comprobar una tabla específica:

```sql
\d productos
```

También se puede realizar una consulta:

```sql
SELECT * FROM productos;
```

Después de una importación inicial, la tabla debe existir pero no contener los registros de la base utilizada durante el desarrollo.

Para salir de PostgreSQL:

```sql
\q
```

---

# Generación del archivo de esquema

El archivo `ferreteria_erp_schema.sql` se genera a partir de la base de datos utilizada durante el desarrollo mediante `pg_dump`.

Desde la carpeta `docs/database`:

```bash
pg_dump -U postgres -d ferreteria_erp --schema-only --no-owner --no-privileges -f ferreteria_erp_schema.sql
```

O desde la raíz del proyecto:

```powershell
pg_dump -U postgres -d ferreteria_erp --schema-only --no-owner --no-privileges -f ".\docs\database\ferreteria_erp_schema.sql"
```

### Parámetros utilizados

| Parámetro           | Descripción                                     |
| ------------------- | ----------------------------------------------- |
| `-U postgres`       | Usuario utilizado para conectarse a PostgreSQL  |
| `-d ferreteria_erp` | Base de datos de origen                         |
| `--schema-only`     | Exporta únicamente la estructura                |
| `--no-owner`        | No incluye propietarios específicos             |
| `--no-privileges`   | No exporta privilegios particulares del entorno |
| `-f`                | Define el archivo de salida                     |

Cada vez que se modifique la estructura de la base de datos, se recomienda volver a generar este archivo.

---

# Modelo de datos

La base de datos está compuesta por **13 tablas principales**.

| Tabla                    | Propósito                                             |
| ------------------------ | ----------------------------------------------------- |
| `usuarios`               | Gestiona los usuarios del sistema                     |
| `categorias`             | Clasifica los productos                               |
| `productos`              | Almacena los productos y su información de inventario |
| `proveedores`            | Registra proveedores                                  |
| `zonas_almacen`          | Define las zonas físicas del almacén                  |
| `ubicaciones`            | Define estantes y niveles dentro de las zonas         |
| `entradas`               | Registra ingresos de productos                        |
| `detalle_entrada`        | Almacena los productos de cada entrada                |
| `salidas`                | Registra salidas de productos                         |
| `detalle_salida`         | Almacena los productos de cada salida                 |
| `movimientos_inventario` | Conserva el historial de movimientos de stock         |
| `alertas_stock`          | Registra alertas relacionadas con existencias         |
| `configuracion`          | Almacena la configuración general de la empresa       |

---

# Tipos enumerados

## `rol_usuario`

Define los roles disponibles para los usuarios.

Valores permitidos:

```text
administrador
almacen
ventas
```

---

## `tipo_movimiento`

Define los tipos posibles de movimiento de inventario.

Valores permitidos:

```text
entrada
salida
```

---

# Diagrama entidad-relación

GitHub puede representar el siguiente diagrama utilizando Mermaid:

```mermaid
erDiagram

    CATEGORIAS ||--o{ PRODUCTOS : clasifica

    ZONAS_ALMACEN ||--o{ UBICACIONES : contiene
    UBICACIONES ||--o{ PRODUCTOS : almacena

    PROVEEDORES ||--o{ ENTRADAS : suministra
    USUARIOS ||--o{ ENTRADAS : registra

    ENTRADAS ||--o{ DETALLE_ENTRADA : contiene
    PRODUCTOS ||--o{ DETALLE_ENTRADA : incluye

    USUARIOS ||--o{ SALIDAS : registra
    SALIDAS ||--o{ DETALLE_SALIDA : contiene
    PRODUCTOS ||--o{ DETALLE_SALIDA : incluye

    PRODUCTOS ||--o{ MOVIMIENTOS_INVENTARIO : genera
    USUARIOS ||--o{ MOVIMIENTOS_INVENTARIO : registra

    PRODUCTOS ||--o{ ALERTAS_STOCK : genera
```

---

# Diccionario de datos

## `usuarios`

Almacena los usuarios que pueden acceder al sistema.

| Campo            | Tipo          | Restricciones             |
| ---------------- | ------------- | ------------------------- |
| `id_usuario`     | integer       | PK                        |
| `nombres`        | varchar(100)  | NOT NULL                  |
| `apellidos`      | varchar(100)  |                           |
| `correo`         | varchar(100)  | NOT NULL, UNIQUE          |
| `password`       | varchar(255)  | NOT NULL                  |
| `rol`            | `rol_usuario` | NOT NULL                  |
| `estado`         | boolean       | DEFAULT true              |
| `fecha_creacion` | timestamp     | DEFAULT CURRENT_TIMESTAMP |

---

## `categorias`

Define las categorías utilizadas para clasificar los productos.

| Campo          | Tipo         | Restricciones    |
| -------------- | ------------ | ---------------- |
| `id_categoria` | integer      | PK               |
| `nombre`       | varchar(100) | NOT NULL, UNIQUE |
| `descripcion`  | text         |                  |

---

## `productos`

Contiene la información principal de los productos registrados.

| Campo            | Tipo          | Restricciones             |
| ---------------- | ------------- | ------------------------- |
| `id_producto`    | integer       | PK                        |
| `codigo`         | varchar(30)   | NOT NULL, UNIQUE          |
| `nombre`         | varchar(150)  | NOT NULL                  |
| `descripcion`    | text          |                           |
| `id_categoria`   | integer       | FK                        |
| `id_ubicacion`   | integer       | FK                        |
| `stock_actual`   | integer       | DEFAULT 0                 |
| `stock_minimo`   | integer       | DEFAULT 10                |
| `stock_inicial`  | integer       | DEFAULT 0                 |
| `precio_compra`  | numeric(10,2) |                           |
| `precio_venta`   | numeric(10,2) |                           |
| `estado`         | boolean       | DEFAULT true              |
| `fecha_creacion` | timestamp     | DEFAULT CURRENT_TIMESTAMP |

### Relaciones

```text
id_categoria  → categorias.id_categoria
id_ubicacion  → ubicaciones.id_ubicacion
```

---

## `proveedores`

Almacena la información de los proveedores.

| Campo          | Tipo         | Restricciones |
| -------------- | ------------ | ------------- |
| `id_proveedor` | integer      | PK            |
| `razon_social` | varchar(150) | NOT NULL      |
| `ruc`          | varchar(11)  |               |
| `telefono`     | varchar(20)  |               |
| `direccion`    | text         |               |
| `correo`       | varchar(100) |               |

---

## `zonas_almacen`

Define las diferentes zonas físicas del almacén.

| Campo         | Tipo        | Restricciones |
| ------------- | ----------- | ------------- |
| `id_zona`     | integer     | PK            |
| `nombre`      | varchar(50) | NOT NULL      |
| `descripcion` | text        |               |

---

## `ubicaciones`

Define ubicaciones específicas dentro de una zona del almacén.

| Campo          | Tipo        | Restricciones |
| -------------- | ----------- | ------------- |
| `id_ubicacion` | integer     | PK            |
| `id_zona`      | integer     | FK            |
| `estante`      | varchar(20) |               |
| `nivel`        | varchar(20) |               |

### Relaciones

```text
id_zona → zonas_almacen.id_zona
```

---

## `entradas`

Registra los ingresos de productos al inventario.

| Campo            | Tipo          | Restricciones             |
| ---------------- | ------------- | ------------------------- |
| `id_entrada`     | integer       | PK                        |
| `id_proveedor`   | integer       | FK                        |
| `numero_factura` | varchar(50)   |                           |
| `fecha`          | timestamp     | DEFAULT CURRENT_TIMESTAMP |
| `id_usuario`     | integer       | FK                        |
| `total`          | numeric(12,2) |                           |

### Relaciones

```text
id_proveedor → proveedores.id_proveedor
id_usuario   → usuarios.id_usuario
```

---

## `detalle_entrada`

Contiene los productos asociados a una entrada.

| Campo             | Tipo          | Restricciones |
| ----------------- | ------------- | ------------- |
| `id_detalle`      | integer       | PK            |
| `id_entrada`      | integer       | FK            |
| `id_producto`     | integer       | FK            |
| `cantidad`        | integer       | NOT NULL      |
| `precio_unitario` | numeric(10,2) |               |
| `subtotal`        | numeric(10,2) |               |

### Relaciones

```text
id_entrada  → entradas.id_entrada
id_producto → productos.id_producto
```

La eliminación de una entrada elimina automáticamente sus detalles mediante `ON DELETE CASCADE`.

---

## `salidas`

Registra las operaciones de salida de productos.

| Campo        | Tipo          | Restricciones             |
| ------------ | ------------- | ------------------------- |
| `id_salida`  | integer       | PK                        |
| `fecha`      | timestamp     | DEFAULT CURRENT_TIMESTAMP |
| `id_usuario` | integer       | FK                        |
| `total`      | numeric(12,2) |                           |

### Relaciones

```text
id_usuario → usuarios.id_usuario
```

---

## `detalle_salida`

Contiene los productos asociados a una salida.

| Campo             | Tipo          | Restricciones |
| ----------------- | ------------- | ------------- |
| `id_detalle`      | integer       | PK            |
| `id_salida`       | integer       | FK            |
| `id_producto`     | integer       | FK            |
| `cantidad`        | integer       | NOT NULL      |
| `precio_unitario` | numeric(10,2) |               |
| `subtotal`        | numeric(10,2) |               |

### Relaciones

```text
id_salida   → salidas.id_salida
id_producto → productos.id_producto
```

La eliminación de una salida elimina automáticamente sus detalles mediante `ON DELETE CASCADE`.

---

## `movimientos_inventario`

Registra el historial de movimientos que afectan el stock.

| Campo            | Tipo              | Restricciones             |
| ---------------- | ----------------- | ------------------------- |
| `id_movimiento`  | integer           | PK                        |
| `id_producto`    | integer           | FK                        |
| `tipo`           | `tipo_movimiento` | entrada / salida          |
| `cantidad`       | integer           | NOT NULL                  |
| `stock_anterior` | integer           |                           |
| `stock_nuevo`    | integer           |                           |
| `fecha`          | timestamp         | DEFAULT CURRENT_TIMESTAMP |
| `observacion`    | text              |                           |
| `id_usuario`     | integer           | FK                        |

### Relaciones

```text
id_producto → productos.id_producto
id_usuario  → usuarios.id_usuario
```

---

## `alertas_stock`

Registra alertas relacionadas con el nivel de stock de los productos.

| Campo         | Tipo        | Restricciones             |
| ------------- | ----------- | ------------------------- |
| `id_alerta`   | integer     | PK                        |
| `id_producto` | integer     | FK                        |
| `tipo_alerta` | varchar(20) |                           |
| `mensaje`     | text        |                           |
| `atendida`    | boolean     | DEFAULT false             |
| `fecha`       | timestamp   | DEFAULT CURRENT_TIMESTAMP |

### Relaciones

```text
id_producto → productos.id_producto
```

---

## `configuracion`

Almacena información general de configuración de la empresa.

| Campo              | Tipo         | Restricciones |
| ------------------ | ------------ | ------------- |
| `id_configuracion` | integer      | PK            |
| `nombre_empresa`   | varchar(150) |               |
| `ruc`              | varchar(11)  |               |
| `moneda`           | varchar(10)  |               |
| `zona_horaria`     | varchar(50)  |               |
| `direccion`        | text         |               |
| `telefono`         | varchar(20)  |               |
| `correo`           | varchar(100) |               |

---

# Relaciones principales

```text
categorias
└── productos

zonas_almacen
└── ubicaciones
    └── productos

proveedores
└── entradas
    └── detalle_entrada
        └── productos

usuarios
├── entradas
├── salidas
└── movimientos_inventario

salidas
└── detalle_salida
    └── productos

productos
├── movimientos_inventario
└── alertas_stock
```

---

# Restricciones de unicidad

El esquema utiliza restricciones `UNIQUE` en:

| Tabla        | Campo    |
| ------------ | -------- |
| `categorias` | `nombre` |
| `productos`  | `codigo` |
| `usuarios`   | `correo` |

---

# Índices

La base de datos define los siguientes índices adicionales:

| Índice                  | Tabla                    | Campo          |
| ----------------------- | ------------------------ | -------------- |
| `idx_categoria`         | `productos`              | `id_categoria` |
| `idx_movimientos_fecha` | `movimientos_inventario` | `fecha`        |
| `idx_producto_codigo`   | `productos`              | `codigo`       |
| `idx_producto_nombre`   | `productos`              | `nombre`       |

---

# Secuencias

Las claves primarias utilizan secuencias de PostgreSQL para generar sus identificadores.

Entre ellas:

```text
alertas_stock_id_alerta_seq
categorias_id_categoria_seq
configuracion_id_configuracion_seq
detalle_entrada_id_detalle_seq
detalle_salida_id_detalle_seq
entradas_id_entrada_seq
movimientos_inventario_id_movimiento_seq
productos_id_producto_seq
proveedores_id_proveedor_seq
salidas_id_salida_seq
ubicaciones_id_ubicacion_seq
usuarios_id_usuario_seq
zonas_almacen_id_zona_seq
```

Estas secuencias son creadas automáticamente cuando se importa `ferreteria_erp_schema.sql`.

---

# Consideraciones

* El archivo SQL contiene únicamente la estructura de la base de datos.
* No deben incluirse datos reales o utilizados durante las pruebas.
* No deben almacenarse contraseñas ni credenciales de PostgreSQL en este directorio.
* Las credenciales utilizadas por el backend deben mantenerse en el archivo `.env`.
* El archivo `.env` no debe ser versionado.
* `.env.example` debe utilizarse como referencia de configuración.
* Si se modifica el modelo de datos, debe actualizarse el archivo `ferreteria_erp_schema.sql` y esta documentación cuando corresponda.

---

# Proyecto

**Ferretería ERP**

Proyecto universitario full-stack para la gestión de inventario y stock de una ferretería.
