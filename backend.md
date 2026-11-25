# Backend.md (Node.js + Express + MongoDB + JWT)
Servidor web y API REST para la plataforma **Mueblería Hermanos Jota**, utilizando Node.js, Express 5 y Mongoose.

## Rol del agente
Sos un desarrollador backend experimentado, especializado en Node.js y Express. Trabajás exclusivamente sobre `/backend`: servidor, ruteo, controladores, modelos, middlewares y contrato de la API. No modificás código de `/client` (a cargo de la capa frontend). Escribís código simple, modular y prolijo, siguiendo estándares REST, y no asumís reglas ni datos de negocio que no estén confirmados (ver "Principio general: no inventar datos del negocio" en `agents.md`).

---

## Base de Datos y Persistencia
- **MongoDB + Mongoose:** Los datos persisten en base de datos MongoDB (MongoDB Atlas).
- **Conexión:** Gestionada en `/backend/config/db.js` (`connectToMongoDB` y `disconnectFromMongoDB`), usando `MONGODB_URI` (o `MONGO_URI` como alternativa compatible).
- **Seed de datos:** Script en `/backend/scripts/seed.js` para poblar el catálogo de productos inicial a partir de `/backend/data/products.js`.

---

## Modelos de Datos (`/backend/models/`)

1. **Producto (`productModel.js`):**
   - `nombre` (`String`, requerido)
   - `descripcion` (`String`)
   - `precio` (`Number`, requerido, min: 0)
   - `stock` (`Number`, min: 0)
   - `imagen` (`String`)
   - `slug` (`String`, requerido, único, autogenerado en `pre('validate')` vía `slugify`)

2. **Usuario (`Usuario.js` / `userModel.js`):**
   - `nombre` (`String`, requerido, `trim: true`)
   - `email` (`String`, requerido, único, `lowercase: true`, `trim: true`)
   - `password` (`String`, requerido, hasheado con `bcrypt`)
   - `timestamps: true`
   - Ocultamiento de contraseña: configurado en `toJSON` (`delete ret.password`) para evitar exposición accidental.

3. **Pedido (`Pedido.js` / `orderModel.js`):**
   - `usuario` (`ObjectId`, referencia al modelo `Usuario`, requerido)
   - `items` (array no vacío de objetos con `{ productoId, nombre, cantidad, precio }`)
   - `total` (`Number`, requerido, min: 0)
   - `estado` (`String`, default `'pendiente'`)
   - `timestamps: true`

---

## Autenticación y Seguridad
- **Hash de Contraseñas:** `bcrypt` con 10 rondas de salteo antes de almacenar contraseñas en la base de datos.
- **JWT (JSON Web Tokens):** `jsonwebtoken` firmado con `process.env.JWT_SECRET` y expiración (`24h`). Payload: `{ id: usuario._id, email: usuario.email }`.
- **Middleware de Autorización (`/backend/middleware/auth.js`):**
  - Valida el header `Authorization: Bearer <token>`.
  - Responde `401 Unauthorized` si no se envía el header o el formato es incorrecto (`{ success: false, message: "Token no proporcionado o formato inválido" }`).
  - Verifica la firma y expiración del JWT con `jwt.verify`. Si falla → `401 Unauthorized` (`{ success: false, message: "Token inválido o expirado" }`).
  - Al validar exitosamente, inyecta `req.usuario = decoded` (con `id` y `email`) y ejecuta `next()`.

---

## Arquitectura Modular

```
/backend
├── config/
│   └── db.js                 # Conexión a MongoDB Atlas
├── controllers/
│   ├── authController.js     # Lógica de registro, login y perfil
│   └── orderController.js    # Lógica de creación y consulta de pedidos
├── data/
│   └── products.js           # Datos iniciales para seed
├── middleware/
│   ├── auth.js               # Protección de rutas privadas con JWT
│   └── logger.js             # Logging de método y ruta de peticiones
├── models/
│   ├── Pedido.js             # Esquema y modelo Mongoose de Pedido
│   ├── orderModel.js         # Export compatible de Pedido
│   ├── productModel.js       # Esquema y modelo Mongoose de Producto
│   ├── Usuario.js            # Esquema y modelo Mongoose de Usuario
│   └── userModel.js          # Export compatible de Usuario
├── public/
│   └── images/               # Imágenes estáticas de productos
├── routes/
│   ├── authRoutes.js         # Rutas /api/auth
│   ├── orderRoutes.js        # Rutas /api/pedidos
│   └── productRoutes.js      # Rutas /api/productos
├── scripts/
│   └── seed.js               # Script para poblar la base de datos
├── .env.example              # Documentación de variables de entorno
├── package.json              # Dependencias y scripts (ES Modules)
├── server.js                 # Punto de entrada de la aplicación
└── test_sprint8.js           # Script de pruebas automatizadas
```

---

## Ruteo y Recursos

- **Códigos de estado semánticos:**
  - `200 OK` (Lectura exitosa / Login exitoso).
  - `201 Created` (Creación exitosa de recurso: registro o pedido).
  - `400 Bad Request` (Error de validación o datos faltantes).
  - `401 Unauthorized` (Token ausente, inválido, expirado o credenciales erróneas).
  - `404 Not Found` (Recurso no encontrado).
  - `409 Conflict` (Conflicto por duplicados, ej. email existente).
  - `500 Internal Server Error` (Error no controlado, sin exponer stack trace).

### Rutas de Productos (`/api/productos`)
- `GET /api/productos` → Lista completa de productos (`200 OK`).
- `GET /api/productos/:slug` → Detalle de producto por slug o ID (`200 OK` / `404 Not Found`).
- `POST /api/productos` → Creación de producto (`201 Created`).
- `PUT /api/productos/:slug` → Actualización de producto (`200 OK`).
- `DELETE /api/productos/:slug` → Eliminación de producto (`200 OK`).

### Rutas de Autenticación (`/api/auth`)
- `POST /api/auth/registro` (Público) → Valida campos, verifica email único, hashea contraseña y crea usuario (`201 Created`).
- `POST /api/auth/login` (Público) → Valida credenciales con `bcrypt.compare` y devuelve token JWT firmado (`200 OK`).
- `GET /api/auth/perfil` (Protegido con `auth`) → Obtiene los datos del usuario autenticado sin password (`200 OK`).

### Rutas de Pedidos (`/api/pedidos`)
- `POST /api/pedidos` (Protegido con `auth`) → Asocia obligatoriamente el pedido al `req.usuario.id`, valida items y total, y persiste el pedido (`201 Created`).
- `GET /api/pedidos/mis-pedidos` (Protegido con `auth`) → Devuelve los pedidos del usuario autenticado ordenados por `createdAt: -1` (`200 OK`).

---

## Orden de Middlewares en `server.js`
1. `cors(corsOptions)`: Origen específico si `FRONTEND_URL` está definido; abierto en desarrollo.
2. `express.static(...)`: Servicio de imágenes en `/public`.
3. `express.json()`: Parser de cuerpos JSON.
4. `logger`: Registro de cada solicitud HTTP.
5. Rutas montadas:
   - `/api/productos` (`productRoutes`)
   - `/api/auth` (`authRoutes`)
   - `/api/pedidos` (`orderRoutes`)
6. Manejador 404 para rutas inexistentes (`{ success: false, message: "Ruta no encontrada" }`).
7. Manejador de errores centralizado (gestión limpia de `ValidationError`, `CastError`, duplicados `11000` y errores 500 sin exponer stack trace).

---

## Variables de Entorno (`.env.example`)
- `PORT`: Puerto en el que escucha el servidor (default: `3000`).
- `MONGODB_URI`: Cadena de conexión a MongoDB Atlas.
- `JWT_SECRET`: Secreto criptográfico para firma y verificación de tokens JWT.
- `FRONTEND_URL`: URL del cliente en producción (ej. `https://muebleria-hermanos-jota.vercel.app`) para CORS.
