import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const refreshUser = useCallback(async () => {
    try { const { data } = await api.get('/auth/me'); setUser(data.user); }
    catch { setUser(null); }
    finally { setAuthLoading(false); }
  }, []);

  useEffect(() => { refreshUser(); }, [refreshUser]);

  const openAuth = useCallback((mode = 'login') => { setAuthMode(mode); setAuthOpen(true); }, []);
  const closeAuth = useCallback(() => setAuthOpen(false), []);
  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    setUser(data.user); setAuthOpen(false); return data.user;
  }, []);
  const register = useCallback(async (details) => {
    const { data } = await api.post('/auth/register', details);
    setUser(data.user); setAuthOpen(false); return data.user;
  }, []);
  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } finally { setUser(null); }
  }, []);

  const value = useMemo(() => ({ user, setUser, authLoading, authOpen, authMode, openAuth, closeAuth, setAuthMode, login, register, logout, refreshUser }),
    [user, authLoading, authOpen, authMode, openAuth, closeAuth, login, register, logout, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
