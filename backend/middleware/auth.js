import jwt from 'jsonwebtoken';

/**
 * Verifica el JWT enviado en el header Authorization: Bearer <token>.
 */
export function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Acceso no autorizado',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Acceso no autorizado',
    });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new Error('JWT_SECRET no configurado en el entorno'));
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.user = {
      id: decoded.sub,
      email: decoded.email,
    };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Sesión inválida o expirada',
    });
  }
}
