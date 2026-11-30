# Hermanos Jota — Mueblería de Diseño y Carpintería Artesanal

Proyecto desarrollado para la diplomatura / curso de desarrollo web de **ITBA** (**Sprints 7 y 8**). Aplicación web fullstack compuesta por una API REST construida con **Node.js**, **Express 5**, **MongoDB/Mongoose 9**, autenticación **JWT** y control de acceso por roles (**RBAC**), junto a una Single Page Application (SPA) interactiva desarrollada con **React 19**, **Vite**, **React Router** y **Tailwind CSS v4**.

---

## 👥 Integrantes del Equipo

- **Agustina Cuculich**
- **Rodrigo Antelo**
- **Delfina Moschella**

---

## 🌐 Despliegue en Producción (Live Demo)

El proyecto se encuentra preparado y configurado para su despliegue continuo en la nube, desacoplando cliente y servidor:

| Servicio | Plataforma | Enlace de Acceso |
| :--- | :--- | :--- |
| **Frontend (Cliente)** | **Vercel** | [https://itba-muebleria.vercel.app](https://itba-muebleria.vercel.app) |
| **Backend (API REST)** | **Render** | [https://backend-itba-muebleria.onrender.com](https://backend-itba-muebleria.onrender.com) |
| **Base de Datos** | **MongoDB Atlas** | Cluster en la nube (MongoDB Atlas) |

---

## 📋 Tabla de Contenidos

1. [Enlaces de Despliegue](#-despliegue-en-producción-live-demo)
2. [Descripción del Proyecto](#-descripción-del-proyecto)
3. [Estructura del Proyecto](#-estructura-del-proyecto)
4. [Requisitos Previos](#-requisitos-previos)
5. [Instrucciones de Instalación y Ejecución](#-instrucciones-de-instalación-y-ejecución)
   - [Paso 1: Clonar el repositorio](#paso-1-clonar-el-repositorio)
   - [Paso 2: Servidor Backend (Node.js + Express + MongoDB)](#paso-2-servidor-backend-nodejs--express--mongodb)
   - [Paso 3: Servidor Frontend (Cliente)](#paso-3-servidor-frontend-cliente)
6. [Cuentas de Prueba (Testing)](#-cuentas-de-prueba-testing)
7. [Arquitectura y Decisiones Técnicas](#-arquitectura-y-decisiones-técnicas)
   - [Backend y Base de Datos (Node.js + Express 5 + MongoDB con Mongoose 9)](#backend-y-base-de-datos-nodejs--express-5--mongodb-con-mongoose-9)
   - [Frontend (React 19 + Vite + Tailwind CSS v4)](#frontend-react-19--vite--tailwind-css-v4)
   - [Contrato de API y Comunicación](#contrato-de-api-y-comunicación)
   - [Identidad Visual y Accesibilidad](#identidad-visual-y-accesibilidad)
8. [Resumen de Endpoints de la API](#-resumen-de-endpoints-de-la-api)
9. [Pruebas Automatizadas (Backend)](#-pruebas-automatizadas-backend)

---

## 📖 Descripción del Proyecto

**Hermanos Jota** es una mueblería y taller de carpintería artesanal fundada en 1960 en Buenos Aires bajo los principios de la corriente estética **Mid-Century Modern** y la sustentabilidad.

En esta etapa del proyecto (**Sprints 7 y 8**):
- **Base de Datos NoSQL y Persistencia:** Se utiliza **MongoDB** (mediante **Mongoose 9**) para almacenar de forma persistente el catálogo de productos, las cuentas de usuarios y los pedidos registrados.
- **API REST con CRUD Completo:** API modular en **Express 5** con operaciones de lectura, creación, edición y baja de productos (`GET`, `POST`, `PUT`, `DELETE`), generación automatizada de identificadores legibles (`slugs`) con `slugify` y validaciones estrictas de esquema.
- **Autenticación JWT y Control de Acceso por Roles (RBAC):** Registro e inicio de sesión con contraseñas encriptadas (`bcrypt`), tokens firmados con `jsonwebtoken` y diferenciación entre roles `cliente` y `administrador` para resguardar operaciones sensibles.
- **Gestión de Pedidos y Carrito Conectado:** Persistencia de compras en MongoDB asociadas al usuario autenticado, vaciado automático del carrito tras confirmar la compra e historial personal disponible en **Mis Pedidos**.
- **Seguridad en la API:** Protección frente a abuso y fuerza bruta con `express-rate-limit` (límite general en `/api` y límite estricto en endpoints de autenticación) junto con la configuración de `trust proxy` para producción en Render.
- **Frontend Protegido y Experiencia de Usuario:** SPA con React 19, Vite y React Router que incorpora contexto global de sesión (`AuthProvider`), protección de rutas (`ProtectedRoute`), notificaciones toast con `react-hot-toast`, ventana modal de perfil dinámica según rol (`ModalPerfil`) y páginas dedicadas de **Login**, **Registro**, **Acceso Denegado (`/403`)**, **Mi Perfil**, **Mis Pedidos** y **Panel de Administrador**.
- **Despliegue en la Nube:** Arquitectura desacoplada con el backend alojado en **Render** conectado a **MongoDB Atlas**, y el frontend desplegado en **Vercel**.

---

## 📂 Estructura del Proyecto

El repositorio adopta un esquema desacoplado cliente-servidor:

```text
itba-sprints-3-4/
├── backend/                          # Servidor API REST (Node.js + Express 5 + Mongoose 9)
│   ├── config/
│   │   └── db.js                     # Conexión y cierre seguro de MongoDB
│   ├── controllers/
│   │   ├── authController.js         # Registro, login (JWT) y perfil autenticado
│   │   └── orderController.js        # Creación, historial y gestión de estados de pedidos
│   ├── data/
│   │   └── products.js               # Datos iniciales para el catálogo de productos
│   ├── middleware/
│   │   ├── auth.js                   # Verificación de token JWT (Bearer)
│   │   ├── authorize.js              # Control de acceso por roles (RBAC)
│   │   ├── logger.js                 # Logging global de peticiones HTTP
│   │   └── rateLimiter.js            # Limitadores anti-DDoS (apiLimiter y authLimiter)
│   ├── models/
│   │   ├── orderModel.js             # Esquema y modelo de Pedido
│   │   ├── productModel.js           # Esquema y modelo de Producto (con slug automático)
│   │   └── userModel.js              # Esquema y modelo de Usuario
│   ├── public/
│   │   └── images/                   # Fotografías estáticas de productos
│   ├── routes/
│   │   ├── authRoutes.js             # Rutas de autenticación (/api/auth)
│   │   ├── orderRoutes.js            # Rutas de pedidos (/api/pedidos)
│   │   └── productRoutes.js          # Rutas del catálogo (/api/productos)
│   ├── scripts/
│   │   ├── seed.js                   # Carga inicial del catálogo de productos
│   │   └── seedUsers.js              # Creación de usuarios iniciales (admin y cliente)
│   ├── .env.example                  # Plantilla de variables de entorno del backend
│   ├── package.json
│   ├── server.js                     # Punto de entrada del servidor Express
│   └── test_sprint8.js               # Suite de pruebas automatizadas de integración (16 escenarios)
│
├── client/                           # Aplicación cliente SPA (React 19 + Vite + Tailwind v4)
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── AuthForm.css      # Estilos compartidos de formularios de autenticación
│   │   │   │   ├── AuthProvider.jsx  # Contexto global de sesión JWT
│   │   │   │   └── ProtectedRoute.jsx # Guardia de rutas privadas y por rol
│   │   │   ├── Boton/
│   │   │   ├── Footer/
│   │   │   ├── Layout/
│   │   │   ├── Navbar/
│   │   │   │   ├── ModalPerfil.jsx   # Menú modal contextual según el rol del usuario
│   │   │   │   └── NavBar.jsx
│   │   │   ├── PanelCarrito/         # Panel lateral de carrito conectado a POST /api/pedidos
│   │   │   ├── ProductCard/
│   │   │   └── ProductList/
│   │   ├── pages/
│   │   │   ├── Admin/
│   │   │   │   └── ProductForm.jsx   # Formulario de gestión de catálogo (solo administrador)
│   │   │   ├── Contacto/
│   │   │   ├── Forbidden/
│   │   │   │   └── Forbidden.jsx     # Vista de acceso denegado (/403)
│   │   │   ├── Home/
│   │   │   ├── Login/
│   │   │   │   └── LoginForm.jsx
│   │   │   ├── MisPedidos/           # Historial personal de compras del usuario
│   │   │   ├── Perfil/               # Vista de datos del usuario autenticado
│   │   │   ├── Producto/
│   │   │   ├── Productos/
│   │   │   └── Register/
│   │   │       └── RegisterForm.jsx
│   │   ├── services/
│   │   │   └── api.js                # Capa de comunicación HTTP con la API REST
│   │   ├── App.jsx                   # Definición de rutas (React Router) y <Toaster />
│   │   ├── index.css                 # Configuración del tema y estilos globales (Tailwind v4)
│   │   └── main.jsx                  # Punto de entrada de la aplicación React
│   ├── .env.example                  # Plantilla de variables de entorno de Vite
│   ├── package.json
│   └── vite.config.js
│
├── docs/                             # Documentación de arquitectura
│   └── api-contract.md               # Contrato de datos y especificación de endpoints
├── agents.md                         # Lineamientos generales y principios del proyecto
├── backend.md                        # Especificaciones de desarrollo backend
├── frontend.md                       # Manual de marca, diseño y desarrollo frontend
└── README.md                         # Documento principal del repositorio
```

---

## ⚙️ Requisitos Previos

Para ejecutar la aplicación en un entorno local, asegurate de tener instalado:
- **Node.js**: versión 18.0.0 o superior (recomendado Node 20 LTS o superior).
- **npm**: versión 9.0.0 o superior (incluido automáticamente con Node.js).
- **MongoDB**: una instancia local en ejecución o un cluster gratuito en [MongoDB Atlas](https://www.mongodb.com/atlas) con su URI de conexión.
- **Git**: para clonar y gestionar el repositorio.

---

## 🚀 Instrucciones de Instalación y Ejecución

Se recomienda abrir dos pestañas de terminal independientes: una para el **backend** y otra para el **frontend**.

### Paso 1: Clonar el repositorio

```bash
git clone https://github.com/AgusCuculich/itba-sprints-3-4.git
cd itba-sprints-3-4
```

---

### Paso 2: Servidor Backend (Node.js + Express + MongoDB)

El servidor backend gestiona la API REST conectada a MongoDB, la autenticación JWT, los pedidos y el servicio de imágenes estáticas de los productos.

1. Navegá al directorio del backend:
   ```bash
   cd backend
   ```

2. Instalá las dependencias del backend:
   ```bash
   npm install
   ```

3. Configurá las variables de entorno:
   Creá un archivo `.env` en la raíz de `backend/` a partir de `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Editá el archivo `.env` con los valores correspondientes:
   ```env
   PORT=3000
   MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/<database_name>
   JWT_SECRET=tu_secreto_para_firmar_jwt
   FRONTEND_URL=http://localhost:5173

   # Opcionales para inicializar usuarios de prueba con npm run seed:users
   ADMIN_NOMBRE=Administrador Hermanos Jota
   ADMIN_EMAIL=admin@hermanosjota.com
   ADMIN_PASSWORD=reemplazar_por_password_admin_segura
   CLIENT_NOMBRE=Cliente de Prueba
   CLIENT_EMAIL=cliente@hermanosjota.com
   CLIENT_PASSWORD=reemplazar_por_password_cliente_segura
   ```
   *(También podés utilizar una URI local en `MONGODB_URI`, por ejemplo: `mongodb://localhost:27017/muebleria_db`. Las variables `ADMIN_*` y `CLIENT_*` son opcionales para levantar el servidor, pero `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_EMAIL` y `CLIENT_PASSWORD` son requeridas si querés ejecutar `npm run seed:users`.)*

4. **Poblar la base de datos (Seeds iniciales):**
   - Para cargar el catálogo inicial de productos desde `backend/data/products.js` hacia MongoDB, ejecutá:
     ```bash
     npm run seed
     ```
     > Este script limpia la colección anterior e inserta los productos generando sus slugs automáticamente.
   - Para crear las cuentas iniciales de prueba (**administrador** y **cliente**) configuradas en tu `.env`, ejecutá:
     ```bash
     npm run seed:users
     ```
     > Este script es idempotente: crea los usuarios si no existen (con contraseñas hasheadas mediante `bcrypt`) y verifica que sus roles estén correctamente asignados.

5. Iniciá el servidor:
   - **En modo desarrollo (con carga automática de `.env`):**
     ```bash
     npm run dev
     ```
   - **En modo producción:**
     ```bash
     npm start
     ```

> ℹ️ El servidor backend se ejecutará en **`http://localhost:3000`**.  
> Podés verificar el correcto funcionamiento ingresando en tu navegador o cliente HTTP a:  
> `http://localhost:3000/api/productos`

---

### Paso 3: Servidor Frontend (Cliente)

El frontend está desarrollado con Vite y React 19, optimizado para recarga rápida en desarrollo (HMR).

1. En una nueva terminal, navegá a la carpeta del cliente desde la raíz del proyecto:
   ```bash
   cd client
   ```

2. Instalá las dependencias del frontend:
   ```bash
   npm install
   ```

3. *(Opcional / Entorno local)* Configurá las variables de entorno de Vite para conectar el cliente al backend local:
   - `VITE_API_URL=http://localhost:3000/api`
   - `VITE_IMAGE_URL=http://localhost:3000/images/`

4. Iniciá el servidor de desarrollo:
   ```bash
   npm run dev
   ```

5. Abrí tu navegador e ingresá a la URL provista por Vite:
   ```text
   http://localhost:5173
   ```

---

## 🔑 Cuentas de Prueba (Testing)

Al ejecutar `npm run seed:users` (o en el entorno de pruebas configurado) disponés de dos cuentas listas para testear ambos roles y verificar los permisos diferenciados de la aplicación:

| Rol | Nombre | Email | Contraseña | Acceso principal |
| :--- | :--- | :--- | :--- | :--- |
| **Administrador** (`administrador`) | Admin Hermanos Jota | `admin@hermanosjota.test` | `AdminJota2026!` | Gestión de catálogo (`/admin/crear-producto`), perfil y endpoints admin |
| **Cliente** (`cliente`) | Cliente Hermanos Jota | `cliente@hermanosjota.test` | `ClienteJota2026!` | Compra desde carrito, `/perfil` e historial en `/mis-pedidos` |

> ⚠️ **Nota:** Estas credenciales existen únicamente para pruebas académicas y de desarrollo; nunca deben reutilizarse en entornos productivos con datos reales.

---

## 🏗️ Arquitectura y Decisiones Técnicas

### Backend y Base de Datos (Node.js + Express 5 + MongoDB con Mongoose 9)

- **Stack y Seguridad:** API construida sobre **Express 5** y **Mongoose 9**, integrando `bcrypt` para hashing de contraseñas, `jsonwebtoken` para autenticación stateless, `express-rate-limit` para mitigación de abuso/fuerza bruta y `cors` configurado dinámicamente con `FRONTEND_URL`.
- **Conexión asíncrona y Graceful Shutdown:** La conexión a la base de datos se establece antes de iniciar la escucha del servidor Express (`connectToMongoDB()`). Se interceptan las señales `SIGINT` y `SIGTERM` para cerrar la conexión de forma segura (`disconnectFromMongoDB()`) sin dejar conexiones colgadas.
- **Modelos de Datos (Mongoose):**
  - **Producto (`productModel.js`):** campos `nombre` (requerido), `descripcion`, `precio` (requerido, mínimo `0`), `stock` (mínimo `0`), `imagen` y `slug` (único y requerido). Mediante un hook `pre('validate')` genera automáticamente un slug URL-friendly con `slugify` (`{ lower: true, strict: true }`). Los endpoints `GET`, `PUT` y `DELETE` admiten búsqueda dual por `_id` (`mongoose.Types.ObjectId.isValid()`) o por `slug`.
  - **Usuario (`userModel.js`):** campos `nombre`, `email` (único, en minúsculas y sin espacios), `password` (hasheada con `bcrypt` y excluida de todas las respuestas) y `rol` (`'cliente'` o `'administrador'`), más `timestamps`. En el registro público (`POST /api/auth/registro`) siempre se asigna `rol: 'cliente'`, ignorando cualquier rol enviado por el cliente.
  - **Pedido (`orderModel.js`):** referencia al `usuario` tomada exclusivamente desde `req.usuario.id` del JWT verificado, arreglo `items` validado (no vacío, con `{ productoId, nombre, cantidad, precio }`), `total` (mínimo `0`), `estado` inicial `'pendiente'` (enum: `pendiente`, `confirmado`, `en_preparacion`, `enviado`, `entregado`, `cancelado`) y `timestamps`.
- **Flujo JWT y Control de Acceso (RBAC):**
  - Al autenticarse en `POST /api/auth/login`, el servidor firma un token JWT con payload `{ id, nombre, email, rol }` y expiración de `24h` usando `JWT_SECRET`.
  - `middleware/auth.js`: exige el header `Authorization: Bearer <token>`, verifica la firma y adjunta el usuario decodificado en `req.usuario` (retorna `401 Unauthorized` si falta, es inválido o expiró).
  - `middleware/authorize.js`: encadenado tras `auth` (por ejemplo, `autorizarRol('administrador')`), valida el rol del usuario autenticado y devuelve `403 Forbidden` si no cuenta con permisos.
- **Rate Limiting y Proxy en Producción:**
  - `middleware/rateLimiter.js` define dos limitadores con headers estándar (`standardHeaders: true`, `legacyHeaders: false`):
    - **`apiLimiter`** (todas las rutas bajo `/api`): máximo **`100` peticiones cada `15 minutos`** por IP.
    - **`authLimiter`** (`POST /api/auth/registro` y `POST /api/auth/login`): máximo **`15` intentos cada `15 minutos`** por IP.
  - Se configura `app.set('trust proxy', 1)` en `server.js` para identificar correctamente la IP real del cliente detrás del proxy reverso de **Render**.
- **Manejo Centralizado de Errores:** Se capturan y formatean errores específicos sin exponer stack traces al cliente:
  - Errores de validación (`ValidationError` / `CastError`) → `400 Bad Request`.
  - Violación de índices únicos en MongoDB (código `11000`) → **`409 Conflict`**.
  - Errores no controlados → `500 Internal Server Error`.
- **Servicio de Archivos Estáticos:** Las fotografías de los muebles se sirven públicamente a través de `express.static('public')`, permitiendo su consumo bajo `/images/<nombre-archivo>`.

### Frontend (React 19 + Vite + Tailwind CSS v4)

- **Vite como Bundler:** Compilación ultrarrápida, soporte nativo de módulos ES (ESM) y Hot Module Replacement (HMR).
- **React 19 & Componentes Funcionales:** Componentes modulares con separación clara de responsabilidades y hooks de estado y ciclo de vida.
- **Gestión Global de Sesión (`AuthProvider`):**
  - Persiste el JWT en `localStorage` y lo decodifica/valida mediante `jwt-decode`.
  - Programa el cierre de sesión automático al vencer el token (`exp`) y sincroniza el estado de sesión entre múltiples pestañas escuchando el evento `storage`.
  - Expone `user`, `isAuthenticated`, `login`, `logout` y `getAuthHeaders()` a través del hook `useAuth()`.
- **Protección de Rutas (`ProtectedRoute`) y Mapa de Navegación (`App.jsx`):**
  - Ruteo declarativo con `createBrowserRouter` y un `Layout` compartido (`NavBar`, `<Outlet />`, `Footer`):
    - **Rutas públicas:** `/`, `/productos`, `/productos/:id`, `/contacto`, `/login`, `/registro`, `/403`.
    - **Rutas autenticadas (cualquier rol):** `/perfil`, `/mis-pedidos`.
    - **Rutas exclusivas de `administrador`:** `/admin/crear-producto`.
  - Redirige a `/login` si el usuario no está autenticado y a `/403` (`Forbidden`) si su rol no coincide con el requerido.
- **Experiencia de Usuario y Carrito Conectado:**
  - `ModalPerfil`: menú contextual dinámico en el `NavBar` que adapta sus accesos rápidos según el rol autenticado (`cliente` vs `administrador`).
  - `PanelCarrito`: conectado a `POST /api/pedidos`, registra la compra en MongoDB con el JWT del usuario y vacía el carrito automáticamente tras confirmar el pedido.
  - Notificaciones visuales no intrusivas mediante `react-hot-toast` (`<Toaster />`).
- **Capa de Servicios Aislada y Formularios Accesibles:** Llamadas HTTP centralizadas en `src/services/api.js` (con soporte de cancelación mediante `AbortController`) y formularios controlados con validación en tiempo real y atributos semánticos (`role="alert"`, `aria-live="polite"`, `aria-invalid`).

### Contrato de API y Comunicación

- Formato de respuesta JSON estandarizado:
  - Éxito: `{ "success": true, "data": ... }` (o `{ "mensaje": "...", "producto": ... }` en la creación de productos).
  - Error: `{ "success": false, "message": "..." }`.
- Códigos de estado HTTP semánticos: `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `429 Too Many Requests`, `500 Internal Server Error`.
- Documento de referencia completo en [docs/api-contract.md](docs/api-contract.md).

### Identidad Visual y Accesibilidad

- **Tailwind CSS v4 con `@theme`:** Sistema de diseño sin archivo de configuración externo, definido en `src/index.css` con tokens de la paleta **Mid-Century Modern**:
  - `siena` (`#A0522D`): Acentos principales, títulos y botones.
  - `salvia` (`#87A96B`): Acentos secundarios y sustentabilidad.
  - `alabastro` (`#F5E6D3`): Tono cálido de fondo principal.
  - `vara-de-oro` (`#D4A437`): Detalles y elementos destacados.
  - `rosa-polvoriento` (`#C47A6D`): Acentos suaves y alertas.
  - `carbon` (`#1A1A1A`): Color de textos principales con óptimo contraste.
- **Tipografía Editorial:** Integración mediante `@fontsource` de **Playfair Display** (títulos con impronta clásica y artesanal) e **Inter** (cuerpo de texto moderno y legible).
- **Accesibilidad (WCAG AA):** Ratios de contraste adecuados, soporte semántico y diseño responsivo para móviles, tablets y desktop.

---

## 🔌 Resumen de Endpoints de la API

### 1. Catálogo de Productos (`/api/productos`)

| Método | Endpoint | Acceso | Descripción | Body (Payload) | Código Exitoso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/productos` | Público | Obtiene el listado completo de productos | Ninguno | `200 OK` |
| `GET` | `/api/productos/:slug` | Público | Obtiene un producto por su `slug` o `_id` | Ninguno | `200 OK` (`404` si no existe) |
| `POST` | `/api/productos` | Solo `administrador` | Crea un nuevo producto en la base de datos | JSON con datos del producto | `201 Created` (`400`, `401`, `403`) |
| `PUT` | `/api/productos/:slug` | Solo `administrador` | Actualiza un producto existente por `slug` o `_id` | JSON con campos a modificar | `200 OK` (`400`, `401`, `403`, `404`) |
| `DELETE` | `/api/productos/:slug` | Solo `administrador` | Elimina un producto por su `slug` o `_id` | Ninguno | `200 OK` (`401`, `403`, `404`) |

### 2. Autenticación (`/api/auth`)

| Método | Endpoint | Acceso | Descripción | Body (Payload) | Código Exitoso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/registro` | Público (`authLimiter`) | Registra un usuario nuevo (asigna siempre rol `cliente`) | `{ nombre, email, password }` | `201 Created` (`400`, `409`, `429`) |
| `POST` | `/api/auth/login` | Público (`authLimiter`) | Inicia sesión y devuelve un token JWT válido por `24h` | `{ email, password }` | `200 OK` (`400`, `401`, `429`) |
| `GET` | `/api/auth/perfil` | Autenticado (JWT) | Devuelve el perfil del usuario autenticado (sin contraseña) | Ninguno | `200 OK` (`401`, `404`) |

### 3. Pedidos (`/api/pedidos`)

| Método | Endpoint | Acceso | Descripción | Body (Payload) | Código Exitoso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/pedidos` | Autenticado (JWT) | Registra un nuevo pedido asociado al usuario del token | `{ items, total }` | `201 Created` (`400`, `401`) |
| `GET` | `/api/pedidos/mis-pedidos` | Autenticado (JWT) | Obtiene el historial de pedidos del usuario autenticado | Ninguno | `200 OK` (`401`) |
| `GET` | `/api/pedidos` | Solo `administrador` | Lista todos los pedidos del e-commerce con datos del comprador | Ninguno | `200 OK` (`401`, `403`) |
| `PATCH` | `/api/pedidos/:id/estado` | Solo `administrador` | Actualiza el estado de un pedido según `ESTADOS_PEDIDO` | `{ estado }` | `200 OK` (`400`, `401`, `403`, `404`) |

Para ver la estructura detallada de cada payload, middlewares y ejemplos completos de respuesta, consultá el archivo [docs/api-contract.md](docs/api-contract.md).

---

## 🧪 Pruebas Automatizadas (Backend)

El backend incluye la suite de pruebas de integración [`backend/test_sprint8.js`](backend/test_sprint8.js), que levanta una instancia temporal de la API conectada a MongoDB y valida automáticamente **16 escenarios end-to-end**:

- Registro de usuario con asignación forzada del rol `cliente` y rechazo de emails duplicados (`409 Conflict`).
- Inicio de sesión válido con emisión de JWT y rechazo de credenciales inválidas (`401 Unauthorized`).
- Acceso al perfil protegido (`GET /api/auth/perfil`) sin token (`401`) y con token válido (`200`).
- Creación de pedidos (`POST /api/pedidos`): bloqueo sin token (`401`), validación de carrito vacío (`400`), alta exitosa (`201`) y consulta en `/api/pedidos/mis-pedidos`.
- Bloqueo RBAC (`403 Forbidden`) cuando un usuario con rol `cliente` intenta crear productos, listar todos los pedidos o modificar su estado.
- Login como `administrador`, flujo CRUD completo sobre `/api/productos` (`POST` → `PUT` → `DELETE`) y gestión administrativa de pedidos (`GET /api/pedidos` y `PATCH /api/pedidos/:id/estado` con estados válidos e inválidos).
- Verificación de headers de Rate Limiting en `/api` y bloqueo efectivo con `429 Too Many Requests` en `/api/auth/login`.
- Limpieza automática en MongoDB de todos los usuarios, pedidos y productos temporales creados durante la ejecución.

Para ejecutar la suite desde la carpeta `backend/` (con el archivo `.env` configurado):

```bash
cd backend
npm test
```
