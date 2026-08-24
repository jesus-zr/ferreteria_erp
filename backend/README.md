# Ferretería ERP - Backend

API de control de inventario construida con NestJS, TypeScript, PostgreSQL y TypeORM.

## Requisitos

- Node.js 20 o superior
- PostgreSQL con la base de datos `ferreteria_erp` ya creada

## Configuración local

1. Copia `.env.example` como `.env` y completa las credenciales.
2. Instala dependencias con `npm install`.
3. Ejecuta `npm run dev` para desarrollo con recarga automática o `npm start` para un arranque normal.
4. Comprueba la API en `GET http://localhost:3000/api`.
5. Comprueba la conexión a PostgreSQL en `GET http://localhost:3000/api/health`.

TypeORM tiene `synchronize: false` porque el esquema ya existe. Esto evita que el ORM modifique o elimine tablas de forma automática. Las entidades se incorporarán por módulo y deben mapear exactamente los nombres actuales de tablas y columnas.

## Seguridad de credenciales

Las contraseñas se almacenan mediante hashes bcrypt con un factor de costo de 12 y nunca se incluyen en las respuestas de la API. La creación de usuarios, el restablecimiento de contraseñas y el seed del administrador generan el hash antes de guardar la credencial.

Por compatibilidad con instalaciones iniciales, el inicio de sesión detecta una contraseña heredada en texto plano y, después de validarla correctamente, la reemplaza inmediatamente por un hash bcrypt. En entornos nuevos, genera o restablece el administrador mediante `npm run seed:admin`.

`JWT_SECRET` debe configurarse en cada entorno con un valor largo, aleatorio y exclusivo. No debe subirse al repositorio ni reutilizarse entre desarrollo y producción.

## Módulos previstos

- Autenticación y usuarios con roles `administrador`, `almacen` y `ventas`
- Categorías, productos, zonas y ubicaciones
- Proveedores y entradas
- Salidas/ventas
- Movimientos y trazabilidad del inventario
- Alertas de stock mínimo
- Configuración y reportes

## Autenticación

- `POST /api/auth/login`: autentica con correo y contraseña y devuelve un JWT.
- `GET /api/auth/perfil`: devuelve el usuario autenticado; requiere `Authorization: Bearer <token>`.

El registro administrador heredado con contraseña en texto plano se migra automáticamente a bcrypt después de su primer inicio de sesión correcto.

### Generar o restablecer el administrador

Define `SEED_ADMIN_NOMBRES`, `SEED_ADMIN_APELLIDOS`, `SEED_ADMIN_CORREO` y `SEED_ADMIN_PASSWORD` en `.env`. Luego ejecuta:

```bash
npm run seed:admin
```

El comando genera un hash bcrypt antes de guardar. Si el correo no existe, crea el administrador; si ya existe, restablece sus datos, lo activa y reemplaza su contraseña de forma segura.

## Gestión administrativa de usuarios

Todas las rutas requieren un token de `administrador`. Permiten gestionar exclusivamente cuentas con rol `almacen` o `ventas`; las cuentas administradoras continúan protegidas por el seed seguro.

- `POST /api/usuarios`: crea un usuario con contraseña bcrypt.
- `GET /api/usuarios`: lista usuarios con paginación.
- `GET /api/usuarios/:id`: consulta un usuario.
- `PATCH /api/usuarios/:id`: actualiza datos y rol.
- `PATCH /api/usuarios/:id/password`: restablece la contraseña.
- `DELETE /api/usuarios/:id`: desactiva la cuenta.
- `PATCH /api/usuarios/:id/reactivar`: reactiva la cuenta.
- `GET /api/usuarios?buscar=texto&rol=ventas&estado=true&pagina=1&limite=20`.

Las contraseñas nunca se devuelven en las respuestas de la API.

## Categorías

Todas las rutas requieren un token Bearer. Las consultas están disponibles para los tres roles; las operaciones de escritura requieren el rol `administrador`.

- `POST /api/categorias`: crea una categoría.
- `GET /api/categorias`: lista categorías.
- `GET /api/categorias?buscar=texto`: busca categorías por nombre.
- `GET /api/categorias/:id`: consulta una categoría.
- `PATCH /api/categorias/:id`: actualiza una categoría.
- `DELETE /api/categorias/:id`: elimina una categoría sin productos asociados.

## Zonas de almacén y ubicaciones

Todas las rutas requieren un token Bearer. Los tres roles pueden consultar; `administrador` y `almacen` pueden modificar.

- `POST|GET /api/zonas-almacen`
- `GET|PATCH|DELETE /api/zonas-almacen/:id`
- `GET /api/zonas-almacen?buscar=texto`
- `POST|GET /api/ubicaciones`
- `GET|PATCH|DELETE /api/ubicaciones/:id`
- `GET /api/ubicaciones?idZona=1&buscar=estante`

## Productos

Los tres roles pueden consultar productos. `administrador` y `almacen` pueden crear y actualizar; solamente `administrador` puede desactivar o reactivar.

- `POST|GET /api/productos`
- `GET|PATCH|DELETE /api/productos/:id`
- `PATCH /api/productos/:id/reactivar`
- `GET /api/productos?buscar=texto&idCategoria=1&idUbicacion=1`
- `GET /api/productos?stockBajo=true&pagina=1&limite=20`

El stock actual se inicializa con `stockInicial`. Después no se modifica desde este CRUD: las entradas y salidas serán las responsables de actualizarlo de manera transaccional.

## Proveedores

Las rutas requieren token Bearer y están disponibles para `administrador` y `almacen`.

- `POST|GET /api/proveedores`
- `GET|PATCH|DELETE /api/proveedores/:id`
- `GET /api/proveedores?buscar=texto&pagina=1&limite=20`

El RUC, cuando se proporciona, debe contener 11 dígitos y no puede repetirse.

## Entradas de inventario

Las rutas requieren token Bearer y están disponibles para `administrador` y `almacen`.

- `POST /api/entradas`: registra una entrada con sus detalles.
- `GET /api/entradas`: lista las entradas con paginación.
- `GET /api/entradas/:id`: consulta la entrada y sus productos.
- `GET /api/entradas?idProveedor=1&numeroFactura=F001&desde=2026-07-01&hasta=2026-07-31`.

La creación se ejecuta en una sola transacción: calcula los subtotales y el total, aumenta el stock, actualiza el precio de compra y registra un movimiento por producto. Las entradas no se editan ni eliminan para conservar la trazabilidad.

## Salidas de inventario

Los tres roles pueden consultar salidas; solamente `administrador` y `ventas` pueden registrarlas.

- `POST /api/salidas`: registra una salida y descuenta el stock.
- `GET /api/salidas`: lista las salidas con paginación.
- `GET /api/salidas/:id`: consulta una salida y sus productos.
- `GET /api/salidas?idUsuario=1&desde=2026-07-01&hasta=2026-07-31`.

El precio unitario se obtiene de `precioVenta`; no se acepta desde el cliente. La operación rechaza productos inactivos, sin precio o con stock insuficiente, y registra el movimiento de inventario dentro de la misma transacción.

## Movimientos de inventario

Los tres roles pueden consultar el historial. Los movimientos son registros de auditoría y no se crean, editan ni eliminan manualmente.

- `GET /api/movimientos-inventario`: lista el historial con paginación.
- `GET /api/movimientos-inventario/:id`: consulta un movimiento.
- `GET /api/movimientos-inventario?idProducto=1&tipo=entrada&idUsuario=1`.
- `GET /api/movimientos-inventario?buscar=martillo&desde=2026-07-01&hasta=2026-07-31`.

## Alertas de stock

Los tres roles pueden consultar alertas; `administrador` y `almacen` también pueden marcarlas como atendidas.

- `GET /api/alertas-stock`: lista las alertas con paginación.
- `GET /api/alertas-stock/:id`: consulta una alerta.
- `PATCH /api/alertas-stock/:id/atender`: marca una alerta como atendida.
- `GET /api/alertas-stock?idProducto=1&tipoAlerta=stock_bajo&atendida=false`.
- `GET /api/alertas-stock?buscar=martillo&pagina=1&limite=20`.

Las salidas crean o actualizan automáticamente una alerta cuando el stock llega al mínimo o a cero. Las entradas atienden las alertas pendientes cuando el stock vuelve a superar el mínimo.

## Configuración de la empresa

Los tres roles pueden consultar la configuración; solamente `administrador` puede crearla o actualizarla.

- `GET /api/configuracion`: devuelve la configuración o `null` si aún no existe.
- `PATCH /api/configuracion`: crea o actualiza el registro único.

El RUC debe contener 11 dígitos, la moneda se normaliza a mayúsculas, el correo a minúsculas y la zona horaria debe ser un identificador válido como `America/Lima`.

## Reportes y dashboard

- `GET /api/reportes/dashboard`: indicadores generales para los tres roles.
- `GET /api/reportes/resumen-operaciones?desde=2026-07-01&hasta=2026-07-31`: totales de entradas y salidas, solamente para `administrador`.
- `GET /api/reportes/productos-mas-vendidos?desde=2026-07-01&hasta=2026-07-31&limite=10`: ranking para `administrador` y `ventas`.

Si no se indican fechas, los reportes utilizan desde el primer día del mes actual hasta hoy.
