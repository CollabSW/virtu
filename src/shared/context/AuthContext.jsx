import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { setUnauthorizedHandler } from '../services/apiClient';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUser] = useState(null);
  const [cargandoSesion, setLoading] = useState(true);
  const [errorSesion, setError] = useState(null);
  const restoreId = useRef(0);

  const reintentarSesion = useCallback(async () => {
    const id = ++restoreId.current;
    setLoading(true);
    setError(null);
    try {
      const user = await authService.restoreSession();
      if (id === restoreId.current) setUser(user);
    } catch (error) {
      if (id === restoreId.current) setError(error);
    } finally {
      if (id === restoreId.current) setLoading(false);
    }
  }, []);

  const login = useCallback(async (username, password) => {
    const user = await authService.login(username, password);
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const invalidateRestore = useCallback(() => {
    restoreId.current++;
  }, []);

  useEffect(() => {
    const startup = { cancelled: false };
    Promise.resolve().then(() => {
      if (!startup.cancelled) void reintentarSesion();
    });
    const unsubscribe = setUnauthorizedHandler(() => logout().catch(() => {}));
    return () => {
      startup.cancelled = true;
      invalidateRestore();
      unsubscribe();
    };
  }, [reintentarSesion, logout, invalidateRestore]);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        rol: usuario?.rol ?? null,
        estaAutenticado: Boolean(usuario),
        cargandoSesion,
        errorSesion,
        reintentarSesion,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must run inside AuthProvider');
  return value;
}
