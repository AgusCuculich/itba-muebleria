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

Esquema Mongoose ([`backend/models/Usuario.js`](../backend/models/Usuario.js) / `backend/models/userModel.js`):

| Campo | Tipo | Requerido | Descripción | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Identificador único generado por MongoDB | `"65ab8f9e1234567890abcdef"` |
| `nombre` | `string` | Sí | Nombre completo del usuario (`trim: true`) | `"Juan Pérez"` |
| `email` | `string` | Sí (único) | Correo electrónico (`unique: true`, `lowercase: true`, `trim: true`) | `"juan@example.com"` |
| `password` | `string` | Sí | Contraseña hasheada con `bcrypt` (nunca se expone en respuestas) | `"$2b$10$..."` |
| `createdAt` | `Date` | Auto | Fecha y hora de creación (`timestamps: true`) | `"2026-11-23T22:30:00.000Z"` |
| `updatedAt` | `Date` | Auto | Fecha y hora de última actualización | `"2026-11-23T22:30:00.000Z"` |

---

### 3. Pedido

Esquema Mongoose ([`backend/models/Pedido.js`](../backend/models/Pedido.js) / `backend/models/orderModel.js`):

| Campo | Tipo | Requerido | Descripción | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Identificador único del pedido | `"65ab8f9e0987654321fedcba"` |
| `usuario` | `ObjectId` | Sí | Referencia al `_id` del modelo `Usuario` autenticado | `"65ab8f9e1234567890abcdef"` |
| `items` | `array` | Sí (no vacío) | Lista de productos: `{ productoId, nombre, cantidad, precio }` | Ver detalle en endpoints |
| `total` | `number` | Sí (min: 0) | Monto total del pedido | `760000` |
| `estado` | `string` | No (default: `'pendiente'`) | Estado del pedido (`pendiente`, `pagado`, etc.) | `"pendiente"` |
| `createdAt` | `Date` | Auto | Fecha y hora de creación (`timestamps: true`) | `"2026-11-23T22:35:00.000Z"` |
| `updatedAt` | `Date` | Auto | Fecha y hora de última actualización | `"2026-11-23T22:35:00.000Z"` |

---

## Middleware de Autorización (`/backend/middleware/auth.js`)

Aplica a todas las rutas protegidas. Requiere el header HTTP:
```http
Authorization: Bearer <token_jwt>
```

- **Si falta el header o el formato no es `Bearer <token>`:**
  - Código: `401 Unauthorized`
  - Body:
    ```json
    {
      "success": false,
      "message": "Token no proporcionado o formato inválido"
    }
    ```
- **Si el token es inválido o expiró:**
  - Código: `401 Unauthorized`
  - Body:
    ```json
    {
      "success": false,
      "message": "Token inválido o expirado"
    }
    ```

---

## Endpoints

### 1. Catálogo de Productos (`/api/productos`)

#### A. Obtener todos los productos
- **Método / Verbo HTTP:** `GET`
- **Ruta:** `/api/productos`
- **Autenticación:** Pública (No requiere token).
- **Body esperado:** Ninguno (`N/A`).
- **Respuesta de éxito (200 OK):**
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
- **Método / Verbo HTTP:** `GET`
- **Ruta:** `/api/productos/:slug`
- **Autenticación:** Pública.
- **Parámetros de ruta:** `slug` (slug del producto o su `_id` de MongoDB).
- **Respuesta de éxito (200 OK):**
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
- **Respuesta de error (404 Not Found):**
  ```json
  {
    "success": false,
    "message": "Producto no encontrado"
  }
  ```

---

### 2. Autenticación (`/api/auth`)

#### A. Registro de Usuario
- **Método / Verbo HTTP:** `POST`
- **Ruta:** `/api/auth/registro`
- **Autenticación:** Pública.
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
- **Respuesta de éxito (201 Created):**
  ```json
  {
    "success": true,
    "message": "Usuario registrado exitosamente",
    "data": {
      "id": "65ab8f9e1234567890abcdef",
      "nombre": "Juan Pérez",
      "email": "juan@example.com"
    }
  }
  ```
- **Respuestas de error:**
  - `400 Bad Request` (campos faltantes o contraseña menor a 6 caracteres):
    ```json
    {
      "success": false,
      "message": "La contraseña es obligatoria y debe tener al menos 6 caracteres"
    }
    ```
  - `409 Conflict` (el email ya está registrado):
    ```json
    {
      "success": false,
      "message": "El email ya se encuentra registrado"
    }
    ```

#### B. Inicio de Sesión (Login)
- **Método / Verbo HTTP:** `POST`
- **Ruta:** `/api/auth/login`
- **Autenticación:** Pública.
- **Body esperado:**
  ```json
  {
    "email": "juan@example.com",
    "password": "PasswordSeguro123"
  }
  ```
- **Respuesta de éxito (200 OK):**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "data": {
      "id": "65ab8f9e1234567890abcdef",
      "nombre": "Juan Pérez",
      "email": "juan@example.com"
    }
  }
  ```
- **Respuestas de error:**
  - `400 Bad Request` (campos faltantes):
    ```json
    {
      "success": false,
      "message": "Email y contraseña requeridos"
    }
    ```
  - `401 Unauthorized` (usuario inexistente o contraseña incorrecta):
    ```json
    {
      "success": false,
      "message": "Credenciales inválidas"
    }
    ```

#### C. Obtener Perfil del Usuario Autenticado
- **Método / Verbo HTTP:** `GET`
- **Ruta:** `/api/auth/perfil`
- **Autenticación:** **Protegida** (`Authorization: Bearer <token>`).
- **Body esperado:** Ninguno (`N/A`).
- **Respuesta de éxito (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "65ab8f9e1234567890abcdef",
      "nombre": "Juan Pérez",
      "email": "juan@example.com",
      "createdAt": "2026-11-23T22:30:00.000Z"
    }
  }
  ```
- **Respuestas de error:**
  - `401 Unauthorized` (token no provisto, inválido o expirado).
  - `404 Not Found`:
    ```json
    {
      "success": false,
      "message": "Usuario no encontrado"
    }
    ```

---

### 3. Pedidos (`/api/pedidos`)

#### A. Crear Pedido
- **Método / Verbo HTTP:** `POST`
- **Ruta:** `/api/pedidos`
- **Autenticación:** **Protegida** (`Authorization: Bearer <token>`).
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
  - El usuario se toma **exclusivamente** de `req.usuario.id` extraído del JWT verificado. Nunca se confía en un `usuarioId` provisto en el body.
  - Si `nombre` no es enviado en un item, se resuelve automáticamente desde el catálogo.
  - `items` debe ser un array con al menos 1 elemento.
  - `total` debe ser un número mayor o igual a 0.
- **Respuesta de éxito (201 Created):**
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
- **Respuestas de error:**
  - `400 Bad Request` (carrito vacío, items inválidos o total no válido):
    ```json
    {
      "success": false,
      "message": "El pedido debe contener al menos un producto"
    }
    ```
  - `401 Unauthorized` (token no provisto, inválido o expirado).

#### B. Obtener Mis Pedidos
- **Método / Verbo HTTP:** `GET`
- **Ruta:** `/api/pedidos/mis-pedidos`
- **Autenticación:** **Protegida** (`Authorization: Bearer <token>`).
- **Descripción:** Devuelve todos los pedidos realizados por el usuario autenticado, ordenados cronológicamente del más reciente al más antiguo (`createdAt: -1`).
- **Body esperado:** Ninguno (`N/A`).
- **Respuesta de éxito (200 OK):**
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
- **Respuestas de error:**
  - `401 Unauthorized` (token no provisto, inválido o expirado).
