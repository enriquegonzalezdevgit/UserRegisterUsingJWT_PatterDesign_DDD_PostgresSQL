# API de usuarios con JWT y PostgreSQL

API REST en Node.js y Express, organizada en capas (dominio, aplicación, infraestructura y rutas).

## Puesta en marcha

Requiere Node.js 20.6 o superior y PostgreSQL.

```bash
npm install
cp .env.example .env      # completa los valores
createdb crud_users
psql crud_users -f db/schema.sql
npm start
```

## Endpoints

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/users` | Público (registro) |
| POST | `/jwt/login` | Público, devuelve el token |
| GET | `/users`, `/users/:id` | Token |
| PUT, DELETE | `/users/:id` | Token del propio usuario |

El token se envía en la cabecera `Authorization: Bearer <token>`.

## Pruebas

Necesitan una base de datos accesible con las variables `DB_*`:

```bash
DB_PASSWORD=... npm test
```
