# Ferretería ERP

Sistema web full-stack desarrollado como **proyecto universitario** para la gestión de inventario de una ferretería.

La aplicación permite administrar productos, categorías, proveedores, ubicaciones de almacén, entradas y salidas de productos, movimientos de inventario, alertas de stock y usuarios del sistema.

---

## Descripción

**Ferretería ERP** tiene como objetivo centralizar y facilitar el control del inventario de una ferretería mediante una aplicación web.

El sistema permite registrar y consultar las operaciones relacionadas con el ingreso y salida de productos, mantener el control del stock disponible y disponer de un historial de movimientos realizados sobre el inventario.

El proyecto está dividido en dos aplicaciones independientes dentro de un único repositorio:

* **Backend:** API desarrollada con NestJS y TypeScript.
* **Frontend:** aplicación web desarrollada con React, TypeScript y Vite.
* **Base de datos:** PostgreSQL.

---

## Tecnologías

### Backend

* Node.js
* TypeScript
* NestJS
* PostgreSQL
* API REST

### Frontend

* React
* TypeScript
* Vite
* HTML
* CSS

### Herramientas

* Git
* GitHub
* npm
* PostgreSQL
* pgAdmin 4
* Visual Studio Code

---

## Funcionalidades principales

El sistema contempla los siguientes módulos:

* Autenticación y control de acceso.
* Gestión de usuarios y roles.
* Gestión de productos.
* Gestión de categorías.
* Gestión de proveedores.
* Gestión de zonas de almacén.
* Gestión de ubicaciones dentro del almacén.
* Registro de entradas de productos.
* Registro de salidas de productos.
* Control de stock.
* Historial de movimientos de inventario.
* Alertas de stock.
* Reportes.
* Configuración general de la empresa.

---

## Estructura del proyecto

```text
ferreteria_erp/
│
├── backend/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── docs/
│   └── database/
│       ├── README.md
│       └── ferreteria_erp_schema.sql
│
└── README.md
```

---

# Instalación

## 1. Clonar el repositorio

```bash
git clone https://github.com/jesus-zr/ferreteria_erp.git
```

Ingresar al proyecto:

```bash
cd ferreteria_erp
```

---

## 2. Configurar la base de datos

El proyecto utiliza **PostgreSQL**.

Crear una base de datos vacía:

```bash
createdb -U postgres ferreteria_erp
```

Luego importar el esquema incluido en el proyecto:

### PowerShell

```powershell
psql -U postgres -d ferreteria_erp -f ".\docs\database\ferreteria_erp_schema.sql"
```

### Linux / macOS

```bash
psql -U postgres -d ferreteria_erp -f ./docs/database/ferreteria_erp_schema.sql
```

El archivo contiene únicamente la estructura de la base de datos y no incluye los datos utilizados durante el desarrollo.

Para información detallada sobre tablas, columnas, relaciones e importación del esquema consultar:

[Documentación de la base de datos](docs/database/README.md)

---

## 3. Configurar el backend

Ingresar al directorio:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

Crear el archivo de variables de entorno tomando como referencia:

```text
backend/.env.example
```

Por ejemplo:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_contraseña
DB_DATABASE=ferreteria_erp
```

Las variables exactas requeridas por el backend deben consultarse en el archivo `.env.example`.

Ejecutar el backend en modo desarrollo:

```bash
npm run start:dev
```

---

## 4. Configurar el frontend

Desde la raíz del proyecto:

```bash
cd frontend
```

Instalar las dependencias:

```bash
npm install
```

Crear el archivo `.env` tomando como referencia:

```text
frontend/.env.example
```

Ejecutar el frontend en modo desarrollo:

```bash
npm run dev
```

Vite mostrará en la terminal la dirección local desde la cual acceder a la aplicación.

---

# Base de datos

La base de datos utiliza PostgreSQL y está compuesta por los principales componentes del sistema de inventario.

Entre las tablas se encuentran:

```text
usuarios
categorias
productos
proveedores
zonas_almacen
ubicaciones
entradas
detalle_entrada
salidas
detalle_salida
movimientos_inventario
alertas_stock
configuracion
```

La documentación completa se encuentra en:

[`docs/database/README.md`](docs/database/README.md)

El esquema utilizado para reconstruir la base de datos se encuentra en:

[`docs/database/ferreteria_erp_schema.sql`](docs/database/ferreteria_erp_schema.sql)

---

# Arquitectura general

```text
┌─────────────────────────────┐
│          Frontend           │
│                             │
│    React + TypeScript       │
│           Vite              │
└──────────────┬──────────────┘
               │
               │ HTTP / API REST
               │
               ▼
┌─────────────────────────────┐
│           Backend           │
│                             │
│   NestJS + TypeScript       │
└──────────────┬──────────────┘
               │
               │
               ▼
┌─────────────────────────────┐
│       Base de Datos         │
│                             │
│        PostgreSQL           │
└─────────────────────────────┘
```

El frontend consume los servicios expuestos por la API del backend, mientras que el backend se encarga de la lógica del sistema y del acceso a PostgreSQL.

---

# Organización del repositorio

El proyecto utiliza un enfoque **monorepo**, manteniendo backend, frontend y documentación dentro de un único repositorio Git.

```text
ferreteria_erp
│
├── backend
│
├── frontend
│
└── docs
```

Esto permite mantener un único historial de cambios para el proyecto mientras cada componente conserva su propia estructura y dependencias.

---

# Documentación

La documentación específica de cada componente está disponible en:

* [Documentación del Backend](backend/README.md)
* [Documentación del Frontend](frontend/README.md)
* [Documentación de la Base de Datos](docs/database/README.md)

---

# Variables de entorno

Los archivos `.env` contienen configuraciones locales y credenciales, por lo que **no deben ser versionados en Git**.

El repositorio incluye archivos `.env.example` que sirven como referencia para configurar cada entorno:

```text
backend/.env.example
frontend/.env.example
```

Cada desarrollador debe crear sus propios archivos `.env` a partir de dichos ejemplos.

---

# Desarrollo con Git

Para trabajar únicamente sobre el backend:

```bash
cd backend

git add .
git commit -m "feat(backend): descripción del cambio"
git push
```

Para trabajar únicamente sobre el frontend:

```bash
cd frontend

git add .
git commit -m "feat(frontend): descripción del cambio"
git push
```

Aunque ambos proyectos pertenecen al mismo repositorio, los cambios pueden mantenerse separados mediante commits específicos.

---

# Estado del proyecto

Proyecto desarrollado con fines **académicos y universitarios**.

El sistema busca aplicar conceptos relacionados con:

* Desarrollo web full-stack.
* Diseño y consumo de APIs REST.
* Arquitectura modular.
* Modelado de bases de datos relacionales.
* Gestión de inventarios.
* Autenticación y autorización.
* Control de versiones con Git y GitHub.

---

# Autor

**Jesús Zelada**

GitHub: [@jesus-zr](https://github.com/jesus-zr)

---

## Nota

Este proyecto fue desarrollado con fines educativos y no representa necesariamente un sistema ERP destinado actualmente a un entorno de producción.
