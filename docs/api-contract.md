# API Contract

Registro vivo del contrato de la API de **Mueblería Hermanos Jota**. Cada vez que se agregue o modifique un endpoint en `/backend`, se debe actualizar este archivo en el mismo cambio.

---

## Modelos de Datos

### 1. Producto

Esquema Mongoose ([`backend/models/productModel.js`](../backend/models/productModel.js)):

| Campo | Tipo | Requerido | Descripción | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Identificador único de MongoDB | `"65ab8f9e1234567890abcdef"` |
| `nombre` | `string` | Sí | Nombre comercial del producto | `"Aparador Uspallata"` |
| `descripcion` | `string` | No | Descripción detallada | `"Aparador de seis puertas fabricado en nogal sostenible..."` |
| `precio` | `number` | Sí (min: 0) | Precio en moneda local | `380000` |
| `stock` | `number` | No (min: 0) | Unidades disponibles en inventario | `4` |
| `imagen` | `string` | No | Nombre del archivo de imagen | `"aparador-uspallata.png"` |
| `slug` | `string` | Sí (único) | Slug autogenerado a partir del nombre | `"aparador-uspallata"` |

---

### 2. Usuario

Esquema Mongoose ([`backend/models/userModel.js`](../backend/models/userModel.js)):

| Campo | Tipo | Requerido | Descripción | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Identificador único generado por MongoDB | `"65ab8f9e1234567890abcdef"` |
| `nombre` | `string` | Sí | Nombre completo del usuario (`trim: true`) | `"Juan Pérez"` |
| `email` | `string` | Sí (único) | Correo electrónico (`unique: true`, `lowercase: true`, `trim: true`) | `"juan@example.com"` |
| `password` | `string` | Sí | Contraseña hasheada con `bcrypt` (nunca se expone en respuestas) | `"$2b$10$..."` |
| `rol` | `string` | Sí (default: `'cliente'`) | Rol del usuario: `'cliente'` o `'administrador'` | `"cliente"` |
| `createdAt` | `Date` | Auto | Fecha y hora de creación (`timestamps: true`) | `"2026-11-23T22:30:00.000Z"` |
| `updatedAt` | `Date` | Auto | Fecha y hora de última actualización | `"2026-11-23T22:30:00.000Z"` |

---

### 3. Pedido

Esquema Mongoose ([`backend/models/orderModel.js`](../backend/models/orderModel.js)):

| Campo | Tipo | Requerido | Descripción | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Identificador único del pedido | `"65ab8f9e0987654321fedcba"` |
| `usuario` | `ObjectId` | Sí | Referencia al `_id` del modelo `Usuario` autenticado | `"65ab8f9e1234567890abcdef"` |
| `items` | `array` | Sí (no vacío) | Lista de productos: `{ productoId, nombre, cantidad, precio }` | Ver detalle en endpoints |
| `total` | `number` | Sí (min: 0) | Monto total del pedido | `760000` |
| `estado` | `string` | No (default: `'pendiente'`) | Enum `ESTADOS_PEDIDO`: `pendiente`, `confirmado`, `en_preparacion`, `enviado`, `entregado`, `cancelado` | `"pendiente"` |
| `createdAt` | `Date` | Auto | Fecha y hora de creación (`timestamps: true`) | `"2026-11-23T22:35:00.000Z"` |
| `updatedAt` | `Date` | Auto | Fecha y hora de última actualización | `"2026-11-23T22:35:00.000Z"` |

---

## Middlewares de Seguridad

### 1. Autenticación JWT (`/backend/middleware/auth.js`)

Aplica a todas las rutas protegidas. Requiere el header HTTP:

```http
Authorization: Bearer <token_jwt>
```

- **Si falta el header o el formato no es `Bearer <token>` (`401 Unauthorized`):**
  ```json
  {
    "success": false,
    "message": "Token no proporcionado o formato inválido"
  }
  ```
- **Si el token es inválido o expiró (`401 Unauthorized`):**
  ```json
  {
    "success": false,
    "message": "Token inválido o expirado"
  }
  ```

### 2. Autorización por Roles (`/backend/middleware/authorize.js`)

Se encadena después de `auth` en rutas restringidas (por ejemplo `autorizarRol('administrador')`).

- **Si el usuario autenticado no tiene el rol requerido (`403 Forbidden`):**
  ```json
  {
    "success": false,
    "message": "No tienes permisos para realizar esta acción"
  }
  ```

### 3. Rate Limiting Anti-DDoS (`/backend/middleware/rateLimiter.js`)

- **`apiLimiter` (todas las rutas bajo `/api`):** máximo `100` peticiones cada `15 minutos` por IP.
  - Respuesta al exceder (`429 Too Many Requests`):
    ```json
    {
      "success": false,
      "message": "Demasiadas peticiones desde esta IP, intentá nuevamente más tarde"
    }
    ```
- **`authLimiter` (`POST /api/auth/registro` y `POST /api/auth/login`):** máximo `15` intentos cada `15 minutos` por IP.
  - Respuesta al exceder (`429 Too Many Requests`):
    ```json
    {
      "success": false,
      "message": "Demasiados intentos de autenticación, intentá nuevamente en 15 minutos"
    }
    ```

---

## Endpoints

### 1. Catálogo de Productos (`/api/productos`)

#### A. Obtener todos los productos
- **Método / Ruta:** `GET /api/productos`
- **Autenticación:** Pública.
- **Body esperado:** Ninguno (`N/A`).
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "6740...01",
        "nombre": "Aparador Uspallata",
        "descripcion": "Aparador de seis puertas fabricado en nogal sostenible...",
        "precio": 380000,
        "stock": 4,
        "imagen": "aparador-uspallata.png",
        "slug": "aparador-uspallata"
      }
    ]
  }
  ```

#### B. Obtener un producto por slug o ID
- **Método / Ruta:** `GET /api/productos/:slug`
- **Autenticación:** Pública.
- **Parámetros de ruta:** `slug` (slug del producto o su `_id` de MongoDB).
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "_id": "6740...01",
      "nombre": "Aparador Uspallata",
      "descripcion": "Aparador de seis puertas...",
      "precio": 380000,
      "stock": 4,
      "imagen": "aparador-uspallata.png",
      "slug": "aparador-uspallata"
    }
  }
  ```
- **Respuesta de error (`404 Not Found`):**
  ```json
  {
    "success": false,
    "message": "Producto no encontrado"
  }
  ```

#### C. Crear un nuevo producto
- **Método / Ruta:** `POST /api/productos`
- **Autenticación:** **Protegida — Solo `administrador`** (`auth` + `autorizarRol('administrador')`).
- **Body esperado:**
  ```json
  {
    "nombre": "Mesa de Roble Escandinava",
    "descripcion": "Detalles sobre materiales, origen y diseño...",
    "precio": 150000,
    "stock": 5,
    "imagen": "sillon-copacabana.png"
  }
  ```
- **Respuesta de éxito (`201 Created`):**
  ```json
  {
    "mensaje": "Producto creado con éxito",
    "producto": {
      "_id": "6740...02",
      "nombre": "Mesa de Roble Escandinava",
      "descripcion": "Detalles sobre materiales, origen y diseño...",
      "precio": 150000,
      "stock": 5,
      "imagen": "sillon-copacabana.png",
      "slug": "mesa-de-roble-escandinava"
    }
  }
  ```
- **Respuestas de error:** `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`.

#### D. Actualizar un producto por slug o ID
- **Método / Ruta:** `PUT /api/productos/:slug`
- **Autenticación:** **Protegida — Solo `administrador`** (`auth` + `autorizarRol('administrador')`).
- **Parámetros de ruta:** `slug` (slug del producto o su `_id` de MongoDB).
- **Body esperado:** Campos a modificar (ej. `{ "precio": 175000, "stock": 3 }`).
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "_id": "6740...02",
      "nombre": "Mesa de Roble Escandinava",
      "precio": 175000,
      "stock": 3,
      "slug": "mesa-de-roble-escandinava"
    }
  }
  ```
- **Respuestas de error:** `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

#### E. Eliminar un producto por slug o ID
- **Método / Ruta:** `DELETE /api/productos/:slug`
- **Autenticación:** **Protegida — Solo `administrador`** (`auth` + `autorizarRol('administrador')`).
- **Parámetros de ruta:** `slug` (slug del producto o su `_id` de MongoDB).
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "_id": "6740...02",
      "nombre": "Mesa de Roble Escandinava",
      "slug": "mesa-de-roble-escandinava"
    }
  }
  ```
- **Respuestas de error:** `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

---

### 2. Autenticación (`/api/auth`)

#### A. Registro de Usuario
- **Método / Ruta:** `POST /api/auth/registro`
- **Autenticación:** Pública (`authLimiter`).
- **Regla de seguridad:** Siempre asigna `rol: 'cliente'`, ignorando cualquier `rol` enviado en el body.
- **Body esperado:**
  ```json
  {
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "password": "PasswordSeguro123"
  }
  ```
- **Validaciones:**
  - `nombre`: string no vacío requerido.
  - `email`: string requerido con formato de email válido.
  - `password`: string requerido con longitud mínima de 6 caracteres.
- **Respuesta de éxito (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Usuario registrado exitosamente",
    "data": {
      "id": "65ab8f9e1234567890abcdef",
      "nombre": "Juan Pérez",
      "email": "juan@example.com",
      "rol": "cliente"
    }
  }
  ```
- **Respuestas de error:**
  - `400 Bad Request` (campos faltantes o contraseña menor a 6 caracteres).
  - `409 Conflict` (`"El email ya se encuentra registrado"`).
  - `429 Too Many Requests` (límite de `authLimiter` excedido).

#### B. Inicio de Sesión (Login)
- **Método / Ruta:** `POST /api/auth/login`
- **Autenticación:** Pública (`authLimiter`).
- **Body esperado:**
  ```json
  {
    "email": "juan@example.com",
    "password": "PasswordSeguro123"
  }
  ```
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "data": {
      "id": "65ab8f9e1234567890abcdef",
      "nombre": "Juan Pérez",
      "email": "juan@example.com",
      "rol": "cliente"
    }
  }
  ```
- **Respuestas de error:**
  - `400 Bad Request` (`"Email y contraseña requeridos"`).
  - `401 Unauthorized` (`"Credenciales inválidas"`).
  - `429 Too Many Requests` (límite de `authLimiter` excedido).

#### C. Obtener Perfil del Usuario Autenticado
- **Método / Ruta:** `GET /api/auth/perfil`
- **Autenticación:** **Protegida — `cliente` o `administrador`** (`auth`).
- **Body esperado:** Ninguno (`N/A`).
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "id": "65ab8f9e1234567890abcdef",
      "nombre": "Juan Pérez",
      "email": "juan@example.com",
      "rol": "cliente",
      "createdAt": "2026-11-23T22:30:00.000Z"
    }
  }
  ```
- **Respuestas de error:** `401 Unauthorized`, `404 Not Found`.

---

### 3. Pedidos (`/api/pedidos`)

#### A. Crear Pedido
- **Método / Ruta:** `POST /api/pedidos`
- **Autenticación:** **Protegida — `cliente` o `administrador`** (`auth`).
- **Body esperado:**
  ```json
  {
    "items": [
      {
        "productoId": "aparador-uspallata",
        "nombre": "Aparador Uspallata",
        "cantidad": 2,
        "precio": 380000
      }
    ],
    "total": 760000
  }
  ```
- **Notas de negocio:**
  - El usuario se toma **exclusivamente** de `req.usuario.id` extraído del JWT verificado.
  - Si `nombre` no es enviado en un item, se resuelve automáticamente desde el catálogo (por `_id` o `slug`).
  - `items` debe ser un array con al menos 1 elemento, `total` debe ser un número mayor o igual a 0 y `estado` arranca siempre en `'pendiente'`.
- **Respuesta de éxito (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Pedido registrado exitosamente",
    "data": {
      "_id": "65ab8f9e0987654321fedcba",
      "usuario": "65ab8f9e1234567890abcdef",
      "items": [
        {
          "productoId": "aparador-uspallata",
          "nombre": "Aparador Uspallata",
          "cantidad": 2,
          "precio": 380000
        }
      ],
      "total": 760000,
      "estado": "pendiente",
      "createdAt": "2026-11-23T22:35:00.000Z",
      "updatedAt": "2026-11-23T22:35:00.000Z"
    }
  }
  ```
- **Respuestas de error:** `400 Bad Request`, `401 Unauthorized`.

#### B. Obtener Mis Pedidos
- **Método / Ruta:** `GET /api/pedidos/mis-pedidos`
- **Autenticación:** **Protegida — `cliente` o `administrador`** (`auth`).
- **Descripción:** Devuelve todos los pedidos del usuario autenticado (con su `estado` actual), ordenados del más reciente al más antiguo (`createdAt: -1`).
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "65ab8f9e0987654321fedcba",
        "usuario": "65ab8f9e1234567890abcdef",
        "items": [
          {
            "productoId": "aparador-uspallata",
            "nombre": "Aparador Uspallata",
            "cantidad": 2,
            "precio": 380000
          }
        ],
        "total": 760000,
        "estado": "pendiente",
        "createdAt": "2026-11-23T22:35:00.000Z",
        "updatedAt": "2026-11-23T22:35:00.000Z"
      }
    ]
  }
  ```
- **Respuestas de error:** `401 Unauthorized`.

#### C. Obtener Todos los Pedidos
- **Método / Ruta:** `GET /api/pedidos`
- **Autenticación:** **Protegida — Solo `administrador`** (`auth` + `autorizarRol('administrador')`).
- **Descripción:** Devuelve todos los pedidos del e-commerce ordenados por `createdAt: -1`, incluyendo los datos básicos del comprador (`usuario: { _id, nombre, email }`).
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "65ab8f9e0987654321fedcba",
        "usuario": {
          "_id": "65ab8f9e1234567890abcdef",
          "nombre": "Juan Pérez",
          "email": "juan@example.com"
        },
        "items": [
          {
            "productoId": "aparador-uspallata",
            "nombre": "Aparador Uspallata",
            "cantidad": 2,
            "precio": 380000
          }
        ],
        "total": 760000,
        "estado": "pendiente",
        "createdAt": "2026-11-23T22:35:00.000Z",
        "updatedAt": "2026-11-23T22:35:00.000Z"
      }
    ]
  }
  ```
- **Respuestas de error:** `401 Unauthorized`, `403 Forbidden`.

#### D. Actualizar Estado de un Pedido
- **Método / Ruta:** `PATCH /api/pedidos/:id/estado`
- **Autenticación:** **Protegida — Solo `administrador`** (`auth` + `autorizarRol('administrador')`).
- **Parámetros de ruta:** `id` (`_id` del pedido).
- **Body esperado:**
  ```json
  {
    "estado": "confirmado"
  }
  ```
- **Valores válidos para `estado`:** `pendiente`, `confirmado`, `en_preparacion`, `enviado`, `entregado`, `cancelado`.
- **Respuesta de éxito (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Estado del pedido actualizado exitosamente",
    "data": {
      "_id": "65ab8f9e0987654321fedcba",
      "usuario": "65ab8f9e1234567890abcdef",
      "items": [
        {
          "productoId": "aparador-uspallata",
          "nombre": "Aparador Uspallata",
          "cantidad": 2,
          "precio": 380000
        }
      ],
      "total": 760000,
      "estado": "confirmado",
      "createdAt": "2026-11-23T22:35:00.000Z",
      "updatedAt": "2026-11-23T22:40:00.000Z"
    }
  }
  ```
- **Respuestas de error:** `400 Bad Request` (estado inválido o ID mal formado), `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.