import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { jwtDecode } from 'jwt-decode';

const TOKEN_KEY = 'authToken';
// Tope de setTimeout (~24,8 días). Si el token dura más, el timer dispara
// logout en ese límite sin relanzarse; en la práctica los JWT duran horas.
const MAX_TIMEOUT = 2 ** 31 - 1;

export const AuthContext = createContext(null);

// Valida el token. Devuelve { user, expiresAt } o null si es inválido/vencido
const parseToken = (token) => {
  if (!token || typeof token !== 'string') return null;

  try {
    const { id, email, rol, nombre, exp } = jwtDecode(token);

    // exp viene en segundos, Date.now() en milisegundos
    if (!exp || exp * 1000 <= Date.now()) return null;

    return {
      user: { id, email, rol, nombre },
      expiresAt: exp * 1000,
    };
  } catch {
    return null; // token corrupto
  }
};

// Acceso a localStorage con try/catch (puede estar bloqueado en algunos navegadores)
const readStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const saveToken = (token) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    console.warn('No se pudo persistir la sesión');
  }
};

const removeToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // nada que borrar
  }
};

// Al cargar la página: restaura el token guardado si sigue siendo válido
const getInitialToken = () => {
  const storedToken = readStoredToken();

  if (parseToken(storedToken)) return storedToken;

  removeToken();
  return null;
};

export const AuthProvider = ({ children }) => {
  // Solo guardamos el token; el resto se calcula a partir de él
  const [token, setToken] = useState(getInitialToken);

  // Datos decodificados (se recalcula solo cuando cambia el token)
  const session = useMemo(() => parseToken(token), [token]);

  const logout = useCallback(() => {
    removeToken();
    setToken(null);
  }, []);

  // newToken es el token que devuelve el backend: se valida antes de guardar
  const login = useCallback((newToken) => {
    if (!parseToken(newToken)) {
      throw new Error('Token inválido o expirado');
    }

    saveToken(newToken);
    setToken(newToken);
  }, []);

  const getAuthHeaders = useCallback(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  // Cierra la sesión automáticamente cuando el token vence
  useEffect(() => {
    if (!session) return;

    const timeLeft = session.expiresAt - Date.now();

    if (timeLeft <= 0) {
      logout();
      return;
    }

    const timer = setTimeout(logout, Math.min(timeLeft, MAX_TIMEOUT));
    return () => clearTimeout(timer); // cancela el timer anterior
  }, [session, logout]);

  // Sincroniza la sesión entre pestañas (login/logout en otra pestaña).
  // El token se revalida en getInitialToken(), no pasa por login().
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === TOKEN_KEY) setToken(getInitialToken());
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const value = useMemo(
    () => ({
      // token no se expone: usar getAuthHeaders() para adjuntarlo a requests.
      // Exponerlo aumenta la superficie de filtrado accidental (logs, devtools).
      user: session?.user ?? null,       // { id, email, rol } o null
      isAuthenticated: Boolean(session), // true solo si el token es válido
      login,
      logout,
      getAuthHeaders,
    }),
    [session, login, logout, getAuthHeaders]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Atajo para usar el contexto: const { user, login } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }

  return context;
};