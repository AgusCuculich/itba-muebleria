import { createContext, useContext, useState } from 'react';
import { loginUser, registerUser } from '../services/api';

const AUTH_STORAGE_KEY = 'hermanos_jota_auth';

const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { token: null, user: null };

    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.token === 'string' &&
      parsed.token &&
      parsed.user &&
      typeof parsed.user.email === 'string'
    ) {
      return { token: parsed.token, user: parsed.user };
    }
    return { token: null, user: null };
  } catch {
    return { token: null, user: null };
  }
}

function saveStoredSession(session) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignoramos errores de cuota o acceso restringido a localStorage
  }
}

function clearStoredSession() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignoramos errores de acceso restringido a localStorage
  }
}

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(readStoredSession);

  const login = async (email, password) => {
    const data = await loginUser({ email, password });
    const nextSession = { token: data.token, user: data.user };
    setSession(nextSession);
    saveStoredSession(nextSession);
    return data;
  };

  const register = async (email, password) => {
    const data = await registerUser({ email, password });
    const nextSession = { token: data.token, user: data.user };
    setSession(nextSession);
    saveStoredSession(nextSession);
    return data;
  };

  const logout = () => {
    setSession({ token: null, user: null });
    clearStoredSession();
  };

  const value = {
    user: session.user,
    token: session.token,
    isAuthenticated: Boolean(session.token && session.user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }
  return context;
};
