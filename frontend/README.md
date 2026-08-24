# Ferretería Frontend

Frontend del sistema de control de inventario para Ferretería Comercial J&P
Huascarán S.R.L.

## Requisitos

- Node.js 24 o una versión LTS compatible.
- Backend disponible en `http://localhost:3000/api`.

## Desarrollo

```powershell
npm.cmd install
npm.cmd run dev
```

La aplicación queda disponible en `http://localhost:5173`.

Al iniciar, el frontend valida cualquier token persistido mediante
`GET /auth/perfil`. Sin una sesión válida redirige automáticamente a `/login`.

## Verificación

```powershell
npm.cmd run lint
npm.cmd run build
```
