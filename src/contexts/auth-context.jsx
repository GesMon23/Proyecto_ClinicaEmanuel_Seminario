import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '@/config/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ user: null, token: null, loading: true });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setAuth(a => ({ ...a, loading: false }));
      return;
    }
    api.get('/auth/me')
      .then(({ data }) => setAuth({ user: data, token, loading: false }))
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAuth({ user: null, token: null, loading: false });
      });
  }, []);

  const login = useCallback((token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setAuth({ user, token, loading: false });
  }, []);

  // Vuelve a leer el usuario (p. ej. tras cambiar las pestañas de uno de sus roles)
  const recargar = useCallback(async () => {
    const { data } = await api.get('/auth/me');
    localStorage.setItem('user', JSON.stringify(data));
    setAuth((a) => ({ ...a, user: data }));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ user: null, token: null, loading: false });
  }, []);

  // Valor estable: las pantallas que leen la sesión solo se vuelven a dibujar cuando la sesión cambia
  const valor = useMemo(() => ({ ...auth, login, logout, recargar }), [auth, login, logout, recargar]);

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  );
}
