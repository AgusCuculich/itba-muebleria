import 'dotenv/config';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import cors from 'cors';
import logger from './middleware/logger.js';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { connectToMongoDB, disconnectFromMongoDB } from './config/db.js';
import { apiLimiter } from './middleware/rateLimiter.js';

// Asegurar carga de variables de entorno si se ejecuta desde la raíz o dentro de /backend
dotenv.config({ path: path.join(import.meta.dirname, '.env') });

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

// Configuración de CORS (origen de producción o abierto para desarrollo local/Vercel)
const corsOptions = process.env.FRONTEND_URL
  ? { origin: process.env.FRONTEND_URL }
  : {};
app.use(cors(corsOptions));

// 1. Archivos estáticos (imágenes de los productos)
app.use(express.static(path.join(import.meta.dirname, 'public')));

// 2. Parser JSON
app.use(express.json());

// 3. Middleware de logging global
app.use(logger);

// 4. Rate Limiting global para la API (anti-DDoS)
app.use('/api', apiLimiter);

// 5. Rutas
app.use('/api/productos', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/pedidos', orderRoutes);

// 6. Manejador de estado 404 para rutas no definidas
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: "Ruta no encontrada"
  });
});

// 7. Manejador de errores centralizado (sin exponer stack traces)
app.use((err, req, res, next) => {
  console.error('[Error Handler]', err);

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const mensajes = Object.values(err.errors || {}).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: mensajes.length > 0 ? mensajes.join(', ') : err.message
    });
  }

  // Error de formato / CastError de Mongoose (ej. ObjectId inválido)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Identificador con formato inválido: ${err.value}`
    });
  }

  // Error de clave duplicada en MongoDB (código 11000)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || {})[0] || 'campo';
    return res.status(409).json({
      success: false,
      message: `El valor para el campo '${campo}' ya se encuentra registrado`
    });
  }

  // Error con status explícito o fallback 500
  const statusCode = err.status || err.statusCode || 500;
  const message = statusCode === 500 ? 'Error interno del servidor' : err.message;

  res.status(statusCode).json({
    success: false,
    message
  });
});

// Iniciar conexión y luego servidor
async function startServer() {
  await connectToMongoDB();

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
}

startServer();

// Cierre graceful al presionar Ctrl+C o apagar proceso
process.on('SIGINT', async () => {
  await disconnectFromMongoDB();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await disconnectFromMongoDB();
  process.exit(0);
});