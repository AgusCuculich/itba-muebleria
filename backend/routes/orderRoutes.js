import express from 'express';
import {
  crearPedido,
  obtenerMisPedidos,
  obtenerTodosLosPedidos,
  actualizarEstadoPedido
} from '../controllers/orderController.js';
import auth from '../middleware/auth.js';
import autorizarRol from '../middleware/authorize.js';

const router = express.Router();

// Todas las rutas de pedidos están protegidas con el middleware auth
router.use(auth);

// POST /api/pedidos - Registrar nuevo pedido
router.post('/', crearPedido);

// GET /api/pedidos/mis-pedidos - Obtener historial de pedidos del usuario autenticado
router.get('/mis-pedidos', obtenerMisPedidos);

// GET /api/pedidos - Obtener todos los pedidos (Solo administrador)
router.get('/', autorizarRol('administrador'), obtenerTodosLosPedidos);

// PATCH /api/pedidos/:id/estado - Actualizar estado de un pedido (Solo administrador)
router.patch('/:id/estado', autorizarRol('administrador'), actualizarEstadoPedido);

export default router;
