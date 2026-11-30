import express from 'express';
import {
  registrarUsuario,
  loginUsuario,
  obtenerPerfil
} from '../controllers/authController.js';
import auth from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// POST /api/auth/registro (Público + rate limit estricto)
router.post('/registro', authLimiter, registrarUsuario);

// POST /api/auth/login (Público + rate limit estricto)
router.post('/login', authLimiter, loginUsuario);

// GET /api/auth/perfil (Protegido con JWT)
router.get('/perfil', auth, obtenerPerfil);

export default router;