# Backend.md (Node.js + Express + MongoDB + JWT)

Servidor web y API REST para la plataforma **Mueblería Hermanos Jota**, utilizando Node.js, Express 5 y Mongoose.

## Rol del agente

Sos un desarrollador backend experimentado, especializado en Node.js y Express. Trabajás exclusivamente sobre `/backend`: servidor, ruteo, controladores, modelos, middlewares y contrato de la API. No modificás código de `/client` (a cargo de la capa frontend). Escribís código simple, modular y prolijo, siguiendo estándares REST, y no asumís reglas ni datos de negocio que no estén confirmados (ver "Principio general: no inventar datos del negocio" en `agents.md`).

---

## Base de Datos y Persistencia

* **MongoDB + Mongoose:** Los datos persisten en base de datos MongoDB (MongoDB Atlas).
* **Conexión:** Gestionada en `/backend/config/db.js` (`connectToMongoDB` y `disconnectFromMongoDB`), usando `MONGODB_URI` (o `MONGO_URI` como alternativa compatible).
* **Seeds de datos:**
  * `npm run seed` (`/backend/scripts/seed.js`): reinicia y puebla el catálogo inicial de productos desde `/backend/data/products.js` sin tocar usuarios ni pedidos.
  * `npm run seed:users` (`/backend/scripts/seedUsers.js`): crea de forma idempotente un usuario `administrador` y un usuario `cliente` a partir de variables de entorno.

---

## Modelos de Datos (`/backend/models/`)

1. **Producto (`productModel.js`):**
   * `nombre` (`String`, requerido)
   * `descripcion` (`String`)
   * `precio` (`Number`, requerido, min: 0)
   * `stock` (`Number`, min: 0)
   * `imagen` (`String`)
   * `slug` (`String`, requerido, único, autogenerado en `pre('validate')` vía `slugify`)

2. **Usuario (`userModel.js`):**
   * `nombre` (`String`, requerido, `trim: true`)
   * `email` (`String`, requerido, único, `lowercase: true`, `trim: true`)
   * `password` (`String`, requerido, hasheado con `bcrypt`)
   * `rol` (`String`, enum: `['cliente', 'administrador']`, default: `'cliente'`, requerido)
   * `timestamps: true`
   * Ocultamiento de contraseña: configurado en `toJSON` (`delete ret.password`) para evitar exposición accidental.

3. **Pedido (`orderModel.js`):**
   * `usuario` (`ObjectId`, referencia al modelo `Usuario`, requerido)
   * `items` (array no vacío de objetos con `{ productoId, nombre, cantidad, precio }`)
   * `total` (`Number`, requerido, min: 0)
   * `estado` (`String`, enum `ESTADOS_PEDIDO`: `pendiente`, `confirmado`, `en_preparacion`, `enviado`, `entregado`, `cancelado`; default: `'pendiente'`, `trim: true`)
   * `timestamps: true`

---

## Autenticación, Autorización y Seguridad

* **Hash de Contraseñas:** `bcrypt` con 10 rondas de salteo antes de almacenar contraseñas en la base de datos.
* **JWT (JSON Web Tokens):** `jsonwebtoken` firmado con `process.env.JWT_SECRET` y expiración (`24h`). Payload: `{ id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }`.
* **Middleware de Autenticación (`/backend/middleware/auth.js`):**
  * Valida el header `Authorization: Bearer <token>`.
  * Responde `401 Unauthorized` si falta el header, el formato es incorrecto o el token es inválido/expiró.
  * Inyecta `req.usuario = decoded` (con `id`, `nombre`, `email` y `rol`) y ejecuta `next()`.
* **Middleware de Autorización por Roles (`/backend/middleware/authorize.js`):**
  * Factory `autorizarRol(...rolesPermitidos)` que se encadena después de `auth`.
  * Verifica que `req.usuario.rol` pertenezca a `rolesPermitidos`; si no cumple, responde `403 Forbidden` (`{ success: false, message: "No tienes permisos para realizar esta acción" }`).
* **Middleware Anti-DDoS / Rate Limiting (`/backend/middleware/rateLimiter.js`):**
  * Implementado con `express-rate-limit` y `app.set('trust proxy', 1)` en `server.js` para identificar IPs reales detrás del proxy de Render.
  * `apiLimiter`: límite global de `100` peticiones cada `15 minutos` por IP sobre `/api`.
  * `authLimiter`: límite estricto de `15` intentos cada `15 minutos` por IP sobre `POST /api/auth/registro` y `POST /api/auth/login`.
  * Responde `429 Too Many Requests` en formato `{ success: false, message: "..." }`.

---

## Arquitectura Modular

```text
/backend
├── config/
│   └── db.js                 # Conexión a MongoDB Atlas
├── controllers/
│   ├── authController.js     # Lógica de registro, login y perfil
│   └── orderController.js    # Creación, consulta y gestión de estado de pedidos
├── data/
│   └── products.js           # Datos iniciales para seed de productos
├── middleware/
│   ├── auth.js               # Verificación de JWT Bearer (401)
│   ├── authorize.js          # Autorización por roles RBAC (403)
│   ├── logger.js             # Logging de método y ruta de peticiones
│   └── rateLimiter.js        # Rate limiting anti-DDoS y anti-fuerza bruta (429)
├── models/
│   ├── orderModel.js         # Esquema y modelo Mongoose de Pedido + ESTADOS_PEDIDO
│   ├── productModel.js       # Esquema y modelo Mongoose de Producto
│   └── userModel.js          # Esquema y modelo Mongoose de Usuario (con rol)
├── public/
│   └── images/               # Imágenes estáticas de productos
├── routes/
│   ├── authRoutes.js         # Rutas /api/auth
│   ├── orderRoutes.js        # Rutas /api/pedidos
│   └── productRoutes.js      # Rutas /api/productos
├── scripts/
│   ├── seed.js               # Seed del catálogo de productos
│   └── seedUsers.js          # Seed idempotente de usuarios (admin + cliente)
├── .env.example              # Documentación de variables de entorno
├── package.json              # Dependencias y scripts (ES Modules)
├── server.js                 # Punto de entrada de la aplicación
└── test_sprint8.js           # Script de pruebas automatizadas (16 casos)
```

---

## Ruteo y Recursos

* **Códigos de estado semánticos:**
  * `200 OK` (Lectura, login o actualización exitosa).
  * `201 Created` (Creación exitosa de recurso).
  * `400 Bad Request` (Error de validación o datos faltantes).
  * `401 Unauthorized` (Token ausente, inválido, expirado o credenciales erróneas).
  * `403 Forbidden` (Usuario autenticado sin rol suficiente).
  * `404 Not Found` (Recurso no encontrado).
  * `409 Conflict` (Conflicto por duplicados, ej. email existente).
  * `429 Too Many Requests` (Límite de peticiones por IP excedido).
  * `500 Internal Server Error` (Error no controlado, sin exponer stack trace).

### Rutas de Productos (`/api/productos`)

* `GET /api/productos` (Público) → Lista completa de productos (`200 OK`).
* `GET /api/productos/:slug` (Público) → Detalle de producto por slug o ID (`200 OK` / `404 Not Found`).
* `POST /api/productos` (`auth`, `autorizarRol('administrador')`) → Creación de producto (`201 Created`).
* `PUT /api/productos/:slug` (`auth`, `autorizarRol('administrador')`) → Actualización de producto por slug o ID (`200 OK`).
* `DELETE /api/productos/:slug` (`auth`, `autorizarRol('administrador')`) → Eliminación de producto por slug o ID (`200 OK`).

### Rutas de Autenticación (`/api/auth`)

* `POST /api/auth/registro` (Público + `authLimiter`) → Valida campos, verifica email único, hashea contraseña y registra usuario forzando siempre `rol: 'cliente'` (`201 Created`).
* `POST /api/auth/login` (Público + `authLimiter`) → Valida credenciales con `bcrypt.compare` y devuelve JWT con `rol` (`200 OK`).
* `GET /api/auth/perfil` (`auth`) → Obtiene los datos del usuario autenticado sin contraseña (`200 OK`).

### Rutas de Pedidos (`/api/pedidos`)

* `POST /api/pedidos` (`auth`) → Asocia obligatoriamente el pedido a `req.usuario.id`, valida items y total, y persiste el pedido en estado `'pendiente'` (`201 Created`).
* `GET /api/pedidos/mis-pedidos` (`auth`) → Devuelve los pedidos del usuario autenticado (con su `estado` actual) ordenados por `createdAt: -1` (`200 OK`).
* `GET /api/pedidos` (`auth`, `autorizarRol('administrador')`) → Lista todos los pedidos del e-commerce con datos básicos del comprador (`200 OK`).
* `PATCH /api/pedidos/:id/estado` (`auth`, `autorizarRol('administrador')`) → Actualiza el `estado` del pedido validado contra `ESTADOS_PEDIDO` (`200 OK`).

---

## Orden de Middlewares en `server.js`

1. `app.set('trust proxy', 1)`: Confianza en el proxy inverso de Render para identificar IPs reales.
2. `cors(corsOptions)`: Origen específico si `FRONTEND_URL` está definido; abierto en desarrollo.
3. `express.static(...)`: Servicio de imágenes en `/public` (exento del límite de `/api`).
4. `express.json()`: Parser de cuerpos JSON.
5. `logger`: Registro de cada solicitud HTTP.
6. `apiLimiter` en `/api`: Protección global anti-DDoS.
7. Rutas montadas:
   * `/api/productos` (`productRoutes`)
   * `/api/auth` (`authRoutes`)
   * `/api/pedidos` (`orderRoutes`)
8. Manejador 404 para rutas inexistentes (`{ success: false, message: "Ruta no encontrada" }`).
9. Manejador de errores centralizado (gestión limpia de `ValidationError`, `CastError`, duplicados `11000` y errores `500` sin exponer stack trace).

---

## Variables de Entorno (`.env.example`)

* `PORT`: Puerto en el que escucha el servidor (default: `3000`).
* `MONGODB_URI`: Cadena de conexión a MongoDB Atlas.
* `JWT_SECRET`: Secreto criptográfico para firma y verificación de tokens JWT.
* `FRONTEND_URL`: URL del cliente en producción (ej. `https://muebleria-hermanos-jota.vercel.app`) para CORS.
* `ADMIN_NOMBRE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: Credenciales del usuario administrador para `npm run seed:users`.
* `CLIENT_NOMBRE`, `CLIENT_EMAIL`, `CLIENT_PASSWORD`: Credenciales del usuario cliente de prueba para `npm run seed:users`.