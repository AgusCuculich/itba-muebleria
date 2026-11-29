import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './AuthProvider';

/**
 * ProtectedRoute — guarda declarativa para rutas que requieren autenticación
 * o un rol específico.
 *
 * Props:
 *   requiredRol  (string | undefined) — si se pasa, el usuario además debe
 *                tener ese rol. Si no se pasa, solo verifica que esté autenticado.
 *   redirectTo   (string)             — a dónde redirigir si no cumple; por
 *                defecto '/login'.
 *
 * Uso en el router:
 *   // Solo autenticado:
 *   { element: <ProtectedRoute />, children: [...] }
 *
 *   // Solo admin:
 *   { element: <ProtectedRoute requiredRol="admin" />, children: [...] }
 */
export const ProtectedRoute = ({ requiredRol, redirectTo = '/login' }) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Guarda la ruta original para redirigir de vuelta tras el login
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (requiredRol && user?.rol !== requiredRol) {
    // Autenticado pero sin el rol necesario → página de acceso denegado
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
};
