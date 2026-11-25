import express from 'express';
import { crearPedido, obtenerMisPedidos } from '../controllers/orderController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas de pedidos están protegidas con el middleware auth
router.use(auth);

// POST /api/pedidos - Registrar nuevo pedido
router.post('/', crearPedido);

// GET /api/pedidos/mis-pedidos - Obtener historial de pedidos del usuario autenticado
router.get('/mis-pedidos', obtenerMisPedidos);

export default router;
