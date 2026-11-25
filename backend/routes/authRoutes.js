import express from 'express';
import { registrarUsuario, loginUsuario, obtenerPerfil } from '../controllers/authController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Rutas públicas
router.post('/registro', registrarUsuario);
router.post('/login', loginUsuario);

// Ruta protegida
router.get('/perfil', auth, obtenerPerfil);

export default router;
